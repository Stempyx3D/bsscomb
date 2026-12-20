/* global document, window, ResizeObserver, requestAnimationFrame */
// Keep real, keyed buttons in the viewport. Empty grid-spanning spacers stand
// in for whole rows. Rows with wrapping text learn their heights as we scroll.
export function windowedList(root, afterRender = () => {}) {
  const heights = new Map(),
    markup = new WeakMap();
  let items = [],
    mounted = new Map(),
    rows = [],
    offsets = [],
    width = 0,
    columns = 0,
    gap = 0,
    frame,
    start = -1,
    end = -1;
  const spacer = () => {
    const el = document.createElement("div");
    el.className = "virtualSpace";
    el.setAttribute("aria-hidden", "true");
    return el;
  };
  const top = spacer(),
    bottom = spacer();
  function layout() {
    const w = root.clientWidth,
      cols = root.classList.contains("grid") ? 3 : 1;
    if (w !== width || cols !== columns) {
      width = w;
      columns = cols;
      heights.clear();
      start = -1;
    }
    const css = window.getComputedStyle(root);
    gap = parseFloat(css.rowGap) || 0;
    const estimate =
      columns === 1
        ? 108
        : Math.max(
            40,
            (width - (parseFloat(css.paddingRight) || 0) - 2 * gap) / 3,
          );
    rows = [];
    for (const item of items) {
      let row = rows.at(-1);
      if (!row || item.full || row[0].full || row.length === columns) {
        row = [];
        rows.push(row);
      }
      row.push(item);
    }
    offsets = [0];
    for (const row of rows)
      offsets.push(
        offsets.at(-1) +
          gap +
          Math.max(
            ...row.map(
              (item) => heights.get(item.key) ?? (item.full ? 38 : estimate),
            ),
          ),
      );
  }
  function measure() {
    let changed = false;
    for (const [key, el] of mounted) {
      const h = el.offsetHeight;
      if (!h) continue;
      const style = window.getComputedStyle(el);
      const size =
        h +
        (parseFloat(style.marginTop) || 0) +
        (parseFloat(style.marginBottom) || 0);
      if (heights.get(key) !== size) {
        heights.set(key, size);
        changed = true;
      }
    }
    if (changed) schedule();
  }
  const observer = new ResizeObserver(measure);
  function render(force = false, target = null) {
    if (!items.length) return;
    if (items.length <= 24) {
      if (!force) return;
      observer.disconnect();
      rows = items.map((item) => [item]);
      mount(0, rows.length, true, false);
      return;
    }
    layout();
    const y = root.scrollTop,
      viewport = root.clientHeight || 560;
    const anchor = target === null ? y : offsets[target];
    let first = 0,
      last = rows.length;
    const pad = Math.max(180, viewport * 0.4);
    while (first + 1 < last && offsets[first + 1] < anchor - pad) first++;
    while (last > first + 1 && offsets[last - 1] > anchor + viewport + pad)
      last--;
    const pinEnd =
      target === null && y > 0 && y + viewport >= root.scrollHeight - 2;
    if (pinEnd) {
      last = rows.length;
      first = Math.min(first, last - 1);
      while (first > 0 && offsets[last] - offsets[first] < viewport + pad)
        first--;
    }
    top.style.height = Math.max(0, offsets[first] - gap) + "px";
    bottom.style.height =
      Math.max(0, offsets.at(-1) - offsets[last] - gap) + "px";
    if (!force && start === first && end === last) {
      if (pinEnd) root.scrollTop = root.scrollHeight;
      return;
    }
    mount(first, last, force, pinEnd);
  }
  function mount(first, last, force, pinEnd) {
    start = first;
    end = last;
    const next = new Map(),
      nodes = [];
    if (first) nodes.push(top);
    for (const row of rows.slice(first, last))
      for (const item of row) {
        let el = mounted.get(item.key);
        if (force || !el) {
          const html = item.html();
          if (!el || markup.get(el) !== html) {
            const template = document.createElement("template");
            template.innerHTML = html;
            el = template.content.firstElementChild;
            markup.set(el, html);
          }
        }
        next.set(item.key, el);
        nodes.push(el);
      }
    if (last < rows.length) nodes.push(bottom);
    const keep = new Set(nodes);
    for (const el of [...root.children])
      if (!keep.has(el)) {
        observer.unobserve(el);
        el.remove();
      }
    let cursor = root.firstElementChild;
    for (const el of nodes) {
      if (el === cursor) cursor = cursor.nextElementSibling;
      else root.insertBefore(el, cursor);
      if (items.length > 24 && el !== top && el !== bottom)
        observer.observe(el);
    }
    mounted = next;
    afterRender();
    if (pinEnd) root.scrollTop = root.scrollHeight;
  }
  function schedule() {
    frame ??= requestAnimationFrame(() => {
      frame = null;
      render();
    });
  }
  new ResizeObserver(schedule).observe(root);
  root.addEventListener("scroll", schedule, { passive: true });
  function reveal(key) {
    const i = rows.findIndex((row) => row.some((x) => x.key === key));
    if (i < 0) return;
    render(true, i);
    const el = mounted.get(key);
    el?.scrollIntoView({ block: "nearest" });
    return el;
  }
  // Navigate through unmounted rows as well as currently rendered buttons.
  root.addEventListener(
    "keydown",
    (event) => {
      const { key } = event;
      if (
        !items.length ||
        ![
          "End",
          "Home",
          "ArrowUp",
          "ArrowDown",
          "ArrowLeft",
          "ArrowRight",
          "Tab",
        ].includes(key)
      )
        return;
      const buttons = () =>
        [...root.querySelectorAll("button:not(:disabled)")].filter(
          (el) => el.getClientRects().length,
        );
      const back = key === "ArrowUp" || key === "ArrowLeft" || event.shiftKey;
      let destination;
      if (key === "Home" || key === "End") {
        reveal(items[key === "Home" ? 0 : items.length - 1].key);
        destination = buttons().at(key === "Home" ? 0 : -1);
      } else {
        const current = buttons(),
          i = current.indexOf(event.target);
        if (i < 0 || (key === "Tab" && root.id === "list")) return;
        destination = current[i + (back ? -1 : 1)];
        if (!destination) {
          const row = rows[back ? start - 1 : end];
          if (!row) return;
          const node = reveal((back ? row.at(-1) : row[0]).key);
          destination = buttons()
            .filter((b) => node?.contains(b))
            .at(back ? -1 : 0);
        } else if (key === "Tab") return;
      }
      if (destination) {
        event.preventDefault();
        event.stopImmediatePropagation();
        destination.focus();
      }
    },
    true,
  );
  return {
    set(next) {
      items = next;
      if (!items.length) {
        observer.disconnect();
        mounted.clear();
        root.replaceChildren();
        start = -1;
        return;
      }
      if (heights.size > items.length * 3 + 100) heights.clear();
      render(true);
    },
    invalidate: (el) => markup.delete(el),
    reveal,
    refresh: () => {
      columns = 0;
      render(true);
    },
  };
}
