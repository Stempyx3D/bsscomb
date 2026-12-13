import type { storage } from "./persistence";
export async function monitorUpdates(
  store: Awaited<ReturnType<typeof storage>>,
) {
  const sw = navigator.serviceWorker;
  const registration = await sw.register("./sw.js", { updateViaCache: "none" });
  let requested = false;
  const banner = document.createElement("button");
  banner.id = "refreshBuild";
  banner.hidden = true;
  document.body.append(banner);
  const message = (en: string, uk: string) => {
    banner.textContent = document.documentElement.lang === "uk" ? uk : en;
    banner.hidden = false;
  };
  function show() {
    if (sw.controller && registration.waiting)
      message("Update ready · Reload", "Є оновлення · Перезавантажити");
  }
  function watch() {
    const installing = registration.installing;
    installing?.addEventListener("statechange", show);
    show();
  }
  watch();
  registration.addEventListener("updatefound", watch);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      show();
      void registration.update().catch(() => {});
    }
  });
  const saved = () =>
    !store.unavailable &&
    !store.saving &&
    !document.querySelector("dialog[open]") &&
    document.getElementById("saveState")?.dataset.saved === "true";
  banner.onclick = () => {
    if (!saved())
      return message(
        "Save your work and close dialogs first · Retry",
        "Збережіть зміни й закрийте вікна · Повторити",
      );
    if (!registration.waiting) {
      location.reload();
      return;
    }
    requested = true;
    registration.waiting.postMessage("activate-if-alone");
  };
  sw.addEventListener("message", (e) => {
    if (e.data === "other-editors") {
      requested = false;
      message(
        "Close other editor tabs · Retry",
        "Закрийте інші вкладки редактора · Повторити",
      );
    }
  });
  sw.addEventListener("controllerchange", () => {
    if (!requested) return;
    if (saved()) location.reload();
    else
      message(
        "Save before reloading · Retry",
        "Збережіть зміни перед оновленням · Повторити",
      );
  });
}
