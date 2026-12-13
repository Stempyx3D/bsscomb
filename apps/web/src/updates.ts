import type { storage } from "./persistence";

export async function monitorUpdates(
  store: Awaited<ReturnType<typeof storage>>,
) {
  const sw = navigator.serviceWorker;
  let controller = sw.controller;
  const banner = document.createElement("button");
  banner.id = "refreshBuild";
  banner.hidden = true;
  document.body.append(banner);
  let blocked = false;
  function label() {
    const uk = document.documentElement.lang === "uk";
    banner.textContent = blocked
      ? uk
        ? "Збережіть зміни та закрийте діалоги · Повторити"
        : "Save changes and close dialogs · Retry"
      : uk
        ? "Є оновлення · Перезавантажити"
        : "Update ready · Reload";
  }
  new MutationObserver(label).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang"],
  });
  sw.addEventListener("controllerchange", () => {
    // The first install claims a page already running the current build.
    if (controller && sw.controller && controller !== sw.controller) {
      blocked = false;
      label();
      banner.hidden = false;
    }
    controller = sw.controller;
  });
  banner.onclick = () => {
    if (
      store.unavailable ||
      store.saving ||
      document.querySelector("dialog[open]") ||
      document.getElementById("saveState")?.dataset.saved !== "true"
    ) {
      blocked = true;
      label();
      return;
    }
    location.reload();
  };
  const registration = await sw.register("./sw.js", { updateViaCache: "none" });
  function check() {
    if (!document.hidden && navigator.onLine && !registration.installing)
      void registration.update().catch(() => {});
  }
  document.addEventListener("visibilitychange", check);
  window.addEventListener("online", check);
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) check();
  });
  window.setInterval(check, 5 * 60 * 1000);
}
