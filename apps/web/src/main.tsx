import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { App } from "./App";
import { mount } from "./studio.js";
import { storage } from "./persistence";
import "./style.css";
import "./panels.css";
import { monitorUpdates } from "./updates";

async function start() {
  const [store, faces] = await Promise.all([
    storage(),
    import("./faces.json").then((m) => m.default),
  ]);
  const root = createRoot(document.body);
  flushSync(() => root.render(<App />));
  mount(store, faces);
  if (import.meta.env.PROD && "serviceWorker" in navigator)
    monitorUpdates(store).catch(() =>
      console.warn("Offline cache unavailable"),
    );
}
void start();
