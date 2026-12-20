/* global console,document,requestAnimationFrame,MutationObserver,MouseEvent,Event,performance */
import { chromium } from "@playwright/test";
import { preview } from "vite";
const server = await preview({
  root: "apps/web",
  preview: { host: "127.0.0.1", port: 4358, strictPort: true },
});
const b = await chromium.launch();
try {
  for (const phone of [false, true]) {
    const p = await b.newPage({
      isMobile: phone,
      hasTouch: phone,
      viewport: phone
        ? { width: 390, height: 844 }
        : { width: 1440, height: 900 },
      serviceWorkers: "block",
    });
    const cd = await p.context().newCDPSession(p);
    await cd.send("Emulation.setCPUThrottlingRate", { rate: phone ? 4 : 1 });
    await p.goto("http://127.0.0.1:4358/");
    await p.click("#go17");
    await p.waitForSelector('#saveState[data-saved="true"]', {
      state: "attached",
    });
    p.on("pageerror", (e) => {
      throw e;
    });
    console.log(
      phone ? "phone" : "pc",
      await p.evaluate(async () => {
        const q = (s) => document.querySelector(s),
          frame = () => new Promise(requestAnimationFrame),
          out = { nodes: document.querySelectorAll("*").length };
        const obs = new MutationObserver(() => {});
        obs.observe(document.body, {
          subtree: true,
          childList: true,
          attributes: true,
        });
        for (const type of ["select", "level", "switchTool", "level20Tabs"]) {
          if (type === "level20Tabs") {
            q('[data-tool="v"]').click();
            for (let j = 1; j < 20; j++) {
              q("#tabs6 [data-op=new]").click();
              await frame();
            }
            if (document.querySelectorAll("#tabList .doc6").length !== 20)
              throw Error("Expected 20 hives");
            q("#tabList .doc6 [data-op=switch]").click();
            await frame();
          }
          const editing = type.startsWith("level");
          const startLevel = type === "level20Tabs" ? 10 : 18;
          const vals = [],
            n = [],
            ms = [];
          for (let i = 0; i < 21; i++) {
            const slot = q('[data-cell="' + (45 + (i % 5)) + '"]');
            if (editing) {
              slot.dispatchEvent(new MouseEvent("click", { bubbles: true }));
              q("#editStats").click();
            }
            await frame();
            obs.takeRecords();
            const t = performance.now();
            if (type === "select")
              slot.dispatchEvent(new MouseEvent("click", { bubbles: true }));
            else if (editing) {
              const input = q("#beeEdit [data-field=level]");
              input.value = String(startLevel + Math.floor(i / 5));
              input.dispatchEvent(new Event("change", { bubbles: true }));
            } else q('[data-tool="' + (i % 2 ? "v" : "g") + '"]').click();
            const dt = performance.now() - t;
            void document.body.offsetWidth;
            const end = performance.now();
            const mutations = obs.takeRecords();
            let changes = 0;
            for (const m of mutations) {
              changes += m.addedNodes.length + m.removedNodes.length;
            }
            if (
              editing &&
              !q('[data-cell="' + (45 + (i % 5)) + '"]')
                .getAttribute("aria-label")
                .includes(String(startLevel + Math.floor(i / 5)))
            )
              throw Error("Level did not change");
            if (
              type === "select" &&
              !q(".chosen[data-cell='" + (45 + (i % 5)) + "']")
            )
              throw Error("Selection did not change");
            if (
              type === "switchTool" &&
              q("#canvas").dataset.mode !== (i % 2 ? "v" : "g")
            )
              throw Error("Tool did not change");
            await frame();
            if (i) {
              vals.push(end - t);
              ms.push(dt);
              n.push(changes);
            }
            if (editing) q("#closeBee").click();
          }
          const median = (a) =>
            Number(
              a.sort((a, b) => a - b)[Math.floor(a.length / 2)].toFixed(2),
            );
          out[type] = {
            layoutIncludedMs: median(vals),
            p95Ms: Number(vals[Math.ceil(vals.length * 0.95) - 1].toFixed(2)),
            handlerMs: median(ms),
            childChanges: median(n),
          };
        }
        return out;
      }),
    );
    await p.close();
  }
} finally {
  await b.close();
  await server.close();
}
