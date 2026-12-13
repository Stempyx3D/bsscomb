/* global requestAnimationFrame, performance, document, MouseEvent */
import process from "node:process";
import console from "node:console";
import { chromium } from "@playwright/test";
import { preview } from "vite";
const server = await preview({
  root: "apps/web",
  preview: { host: "127.0.0.1", port: 4195, strictPort: true },
});
try {
  for (const channel of process.argv.length > 2
    ? process.argv.slice(2)
    : ["chromium"]) {
    const b = await chromium.launch(channel === "chromium" ? {} : { channel });
    try {
      for (const [width, height] of [
        [1366, 800],
        [390, 844],
      ]) {
        const p = await b.newPage({
          viewport: { width, height },
          hasTouch: width < 500,
        });
        await p.goto("http://127.0.0.1:4195");
        await p.click("#go17");
        await p.click("[data-tool=e]");
        const result = await p.evaluate(async () => {
          const samples = [];
          const frame = () =>
            new Promise((resolve) => requestAnimationFrame(resolve));
          for (let i = 0; i < 12; i++) {
            const start = performance.now();
            const slot = document.querySelector('[data-cell="45"]');
            slot.dispatchEvent(new MouseEvent("click", { bubbles: true }));
            await frame();
            await frame();
            if (
              !document
                .querySelector('[data-cell="45"]')
                .ariaLabel.includes("Empty")
            )
              throw Error("Erase failed");
            samples.push(Math.round(performance.now() - start));
            document.querySelector("#undo").click();
            await frame();
            await frame();
          }
          return samples.sort((a, b) => a - b);
        });
        console.log(
          channel,
          width,
          "erase to second animation frame, ms",
          result.join(","),
        );
        await p.close();
      }
    } finally {
      await b.close();
    }
  }
} finally {
  await server.close();
}
