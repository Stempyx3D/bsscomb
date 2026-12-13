import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { App } from "./App";
import { mount } from "./studio.js";
import { storage } from "./persistence";
import "./style.css";
async function start() {
  const [store, faces] = await Promise.all([storage(), import("./faces.json")]);
  const root = createRoot(document.body);
  flushSync(() => root.render(<App />));
  mount(store, faces.default);
  if (import.meta.env.PROD && "serviceWorker" in navigator)
    navigator.serviceWorker
      .register("./sw.js")
      .catch(() => console.warn("Offline cache unavailable"));
}
void start();
