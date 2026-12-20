import { test, expect } from "@playwright/test";
import { createServer } from "node:http";
import { readFile, readdir } from "node:fs/promises";
import { extname } from "node:path";
test("a complete update reloads independently offline without interrupting another tab", async ({
  page: p,
  context,
  browserName,
}) => {
  test.skip(browserName !== "chromium");
  let next = false;
  let broken = "";
  const root = "apps/web/dist/";
  const policy = (await readFile(root + "_headers", "utf8"))
    .split("Content-Security-Policy: ")[1]!
    .split("\n")[0]!
    .trim();
  const files = new Map<string, Buffer>();
  for (const dir of ["", "assets/"]) {
    for (const entry of await readdir(root + dir, { withFileTypes: true })) {
      if (!entry.isFile()) continue;
      const name = dir + entry.name;
      files.set(name, await readFile(root + name));
    }
  }
  const server = createServer((req, res) => {
    // Pages redirects explicit index documents to their directory URL.
    if (req.url === "/index.html") {
      res.writeHead(308, { Location: "/" });
      res.end();
      return;
    }
    const file = req.url === "/" ? "index.html" : req.url!.slice(1);
    try {
      const bytes = files.get(file);
      if (!bytes) throw Error();
      if (file.endsWith(".png") || file.endsWith(".webp")) {
        res.writeHead(200, {
          "Content-Type": "image/" + extname(file).slice(1),
          "Cache-Control": "no-store",
        });
        res.end(bytes);
        return;
      }
      let data = bytes.toString("utf8");
      if (broken && file === "sw.js")
        data = data.replace(
          'const key=prefix+"',
          'const key=prefix+"' + broken + "-",
        );
      if (broken && file.startsWith("assets/index-") && file.endsWith(".js")) {
        if (broken === "missing") throw Error();
        res.writeHead(200, {
          "Content-Type": "text/html",
          "Cache-Control": "no-store",
        });
        res.end(files.get("index.html")!);
        return;
      }
      if (next && file === "sw.js")
        data = data.replace('const key=prefix+"', 'const key=prefix+"next-');
      const types: Record<string, string> = {
        ".html": "text/html",
        ".css": "text/css",
        ".js": "text/javascript",
        ".webmanifest": "application/manifest+json",
        ".svg": "image/svg+xml",
      };
      res.writeHead(200, {
        "Content-Type": types[extname(file)] || "text/plain",
        "Cache-Control": "no-store",
        "Content-Security-Policy": policy,
      });
      res.end(data);
    } catch {
      res.writeHead(404);
      res.end();
    }
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  try {
    const addr = server.address();
    if (!addr || typeof addr === "string") throw Error();
    const u = "http://127.0.0.1:" + addr.port + "/";
    await p.goto(u);
    await p.click("#go17");
    await p.waitForFunction(() => !!navigator.serviceWorker.controller);
    await p.click("[data-tool=e]");
    await p.click('[data-cell="45"]');
    await expect(p.locator("#saveState")).toHaveAttribute("data-saved", "true");
    await p.reload();
    await expect(p.locator('[data-cell="45"]')).toHaveAccessibleName(/Empty/i);
    for (const fault of ["missing", "fallback"]) {
      broken = fault;
      const result = await p.evaluate(async () => {
        const reg = await navigator.serviceWorker.ready;
        const failed = new Promise<string>((resolve) => {
          reg.addEventListener(
            "updatefound",
            () => {
              const worker = reg.installing!;
              worker.addEventListener("statechange", () => {
                if (["activated", "redundant"].includes(worker.state))
                  resolve(worker.state);
              });
            },
            { once: true },
          );
        });
        await reg.update();
        return failed;
      });
      expect(result).toBe("redundant");
      await expect(p.locator("#refreshBuild")).toBeHidden();
    }
    broken = "";
    await context.setOffline(true);
    await p.reload();
    await expect(p.locator('[data-cell="45"]')).toHaveAccessibleName(/Empty/i);
    // A feature never opened online must still have its lazy chunk offline.
    await p.click("#openPrefs10");
    await expect(p.locator("#cats10")).toBeVisible();
    await p.keyboard.press("Escape");
    await context.setOffline(false);
    const other = await context.newPage();
    await other.goto(u);
    await other.waitForSelector("#board");
    await other.click("#openPrefs10");
    await expect(other.locator("dialog[open]")).toBeVisible();
    next = true;
    await p.evaluate(async () => {
      await (await navigator.serviceWorker.ready).update();
    });
    const button = p.locator("#refreshBuild");
    await expect(button).toContainText("Update ready");
    await expect(other.locator("#refreshBuild")).toContainText("Update ready");
    await expect(other.locator("dialog[open]")).toBeVisible();
    await other.keyboard.press("Escape");
    await other
      .locator("#saveState")
      .evaluate((el) => el.setAttribute("data-saved", "false"));
    await other.click("#refreshBuild");
    await expect(other.locator("#refreshBuild")).toContainText("Save changes");

    await context.setOffline(true);
    await Promise.all([p.waitForEvent("load"), button.click()]);
    await expect(p.locator('[data-cell="45"]')).toHaveAccessibleName(/Empty/i);
    await expect(button).toBeHidden();
    await expect(other.locator("#refreshBuild")).toContainText("Save changes");
    await other.close();
  } finally {
    server.close();
    server.closeAllConnections();
  }
});
