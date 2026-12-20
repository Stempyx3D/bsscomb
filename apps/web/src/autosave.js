/* global localStorage, window, document */
const messages = {
  conflict:
    "Unsaved · Another tab saved changes. Keep both to save separate hives.",
  quota: "Unsaved · Browser storage is full. Free space and retry.",
  write: "Unsaved · Local save failed. Retry or back up this hive.",
  blocked:
    "Unsaved · Cannot read browser storage. Allow site storage and retry.",
  damaged:
    "Unsaved · Saved hives could not be read. The original is protected.",
  invalid: "Unsaved · Cannot prepare this workspace. Back up your hive.",
};
const prefix = "bsscomb.unsaved.";

// Keep the live editor and its undo stack intact. Give divergent copies
// independent IDs so their snapshots stay with the right hive.
export function combine(current, incoming, uid, suffix) {
  const result = {
    ...current,
    docs: [...current.docs],
    closed: [...current.closed],
    snaps: [...current.snaps],
  };
  const existing = new Map(
    [...current.docs, ...current.closed].map((d) => [d.id, d]),
  );
  const owners = new Map();
  const signature = ({ state, log, history, redo, ...meta }) =>
    JSON.stringify([meta, state, log, history, redo]);
  for (const group of ["docs", "closed"]) {
    for (const hive of incoming[group]) {
      const old = existing.get(hive.id);
      if (!old) result[group].push(hive);
      else if (
        !current[group].includes(old) ||
        signature(old) !== signature(hive)
      ) {
        const id = uid();
        owners.set(hive.id, id);
        result[group].push({ ...hive, id, name: hive.name + suffix });
      }
    }
  }
  const known = new Set(current.snaps.map((s) => JSON.stringify(s)));
  for (const snap of incoming.snaps) {
    const copy = owners.has(snap.owner)
      ? { ...snap, owner: owners.get(snap.owner) }
      : snap;
    if (!known.has(JSON.stringify(copy))) result.snaps.push(copy);
  }
  if (Array.isArray(incoming.recent8)) {
    const recent = current.recent8 ?? [];
    const seen = new Set(recent.map((item) => JSON.stringify(item)));
    result.recent8 = [
      ...recent,
      ...incoming.recent8.filter((item) => !seen.has(JSON.stringify(item))),
    ];
  }
  return result;
}

export function autosave({
  store,
  $,
  tr,
  uid,
  workspace,
  merge,
  save,
  backup,
}) {
  const own = prefix + uid(),
    drafts = [],
    restoring = [];
  let compact = false,
    busy = false,
    state,
    automatic = false,
    extra = "",
    backed = false;
  try {
    drafts.push(
      ...Object.keys(localStorage).filter((k) => k.startsWith(prefix)),
    );
  } catch {
    /* Storage can be disabled. */
  }
  function protect() {
    try {
      localStorage.setItem(own, JSON.stringify(workspace()));
      backed = true;
    } catch {
      backed = false;
    }
  }
  function render() {
    const failed = !!messages[state],
      offer = (state === "saved" || failed) && (drafts.length > 0 || !!extra);
    if (!failed) compact = false;
    $("savePanel").dataset.compact = String(compact);
    $("toggleWarning").setAttribute("aria-expanded", String(!compact));
    const label = $("saveState");
    label.dataset.saved = String(state === "saved");
    label.dataset.failed = String(failed);
    label.textContent = failed
      ? [
          tr(messages[state]),
          automatic ? tr("Retrying automatically…") : "",
          backed ? "" : tr("Keep this tab open."),
          extra,
        ]
          .filter(Boolean)
          .join(" ")
      : tr(
          state === "off"
            ? "Autosave off"
            : state === "saving"
              ? "Saving…"
              : "Saved locally",
        );
    $("saveActions").hidden = !failed && !offer;
    $("draftPrompt").hidden = !offer;
    $("draftPrompt").textContent =
      extra || tr("An unsaved workspace is available.");
    for (const [id, text, show] of [
      ["retrySave", "Retry", failed],
      ["keepBoth", "Keep both", state === "conflict"],
      ["saveBackup", "Save .bssc", failed],
      [
        "toggleWarning",
        compact ? "Unsaved · Show options" : "Minimize warning",
        failed,
      ],
      ["restoreDraft", "Restore draft", offer && drafts.length > 0],
      ["laterDraft", "Later", offer],
    ]) {
      const button = $(id);
      button.hidden = !show;
      button.disabled = busy;
      if (show) button.textContent = tr(text);
    }
  }
  store.subscribe((status, retrying) => {
    if (status !== state) compact = false;
    state = status;
    automatic = retrying;
    if (messages[state]) protect();
    if (state === "saved") {
      try {
        if (backed) localStorage.removeItem(own);
        for (const draft of restoring)
          if (localStorage.getItem(draft.key) === draft.raw)
            localStorage.removeItem(draft.key);
      } catch {
        /* A redundant copy is safe. */
      }
      backed = false;
      restoring.length = 0;
    }
    render();
  });
  // A pending asynchronous transaction may never finish on mobile.
  // pagehide also queues display-only settings. Do not mistake that
  // final settings write for an outstanding hive edit on visibilitychange.
  let leaving = false;
  window.addEventListener("pageshow", () => {
    leaving = false;
  });
  window.addEventListener("pagehide", () => {
    leaving = true;
    if (state === "saving" || messages[state]) protect();
  });
  async function recover() {
    busy = true;
    extra = "";
    render();
    try {
      await store.reconcile((raw) => {
        if (raw) merge(raw);
      });
      save();
    } catch {
      extra = tr("Recovery failed. Stored hives were left untouched.");
    } finally {
      busy = false;
      render();
    }
  }
  document.addEventListener("visibilitychange", () => {
    if (!leaving && document.hidden && state === "saving") protect();
  });
  $("toggleWarning").onclick = () => {
    compact = !compact;
    render();
  };
  $("keepBoth").onclick = recover;
  $("retrySave").onclick = () => {
    if (state === "blocked" || state === "damaged") return recover();
    extra = "";
    save();
    store.retry();
  };
  $("saveBackup").onclick = backup;
  $("laterDraft").onclick = () => {
    drafts.length = 0;
    extra = "";
    render();
  };
  $("restoreDraft").onclick = () => {
    const key = drafts[0];
    extra = "";
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        merge(raw);
        restoring.push({ key, raw });
      }
      drafts.shift();
      save();
    } catch {
      // Skip this entry for this session only. Never erase unreadable data.
      drafts.shift();
      extra = tr(
        drafts.length
          ? "Unreadable draft kept. Try the next draft."
          : "Recovery failed. Stored hives were left untouched.",
      );
      render();
    }
  };
}
