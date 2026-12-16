import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import sources from "./beequip-sources.json" with { type: "json" };

function isSprite(bytes: Buffer) {
  if (bytes.length <= 32 || bytes.length > 1024 * 1024) return false;
  const png = bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a";
  const webp =
    bytes.toString("ascii", 0, 4) === "RIFF" &&
    bytes.toString("ascii", 8, 12) === "WEBP";
  return png || webp;
}

// Resolve once per build. The offline shell serves only same-origin artwork.
export async function prepareSprites() {
  const dir = new URL("./src/assets/beequips/", import.meta.url);
  const root = fileURLToPath(dir);
  const cache = join(root, ".cache");
  mkdirSync(cache, { recursive: true });
  const jobs = Object.entries(sources);
  const missing: string[] = [];
  async function worker() {
    while (jobs.length) {
      const [id, urls] = jobs.pop()!;
      if (existsSync(join(root, id + ".png"))) continue;
      const png = join(cache, id + ".png");
      const webp = join(cache, id + ".webp");
      const cached = [png, webp].some(
        (path) => existsSync(path) && isSprite(readFileSync(path)),
      );
      if (cached) continue;
      let found = false;
      for (const url of urls) {
        try {
          const r = await fetch(url, { signal: AbortSignal.timeout(5500) });
          if (!r.ok) continue;
          const bytes = Buffer.from(await r.arrayBuffer());
          if (!isSprite(bytes)) continue;
          writeFileSync(bytes[0] === 0x89 ? png : webp, bytes);
          found = true;
          break;
        } catch {
          // Try the alternate source when a host is offline.
        }
      }
      if (!found) missing.push(id);
    }
  }
  await Promise.all(Array.from({ length: 6 }, worker));
  if (missing.length) {
    const message = "Beequip sprites unavailable: " + missing.join(", ");
    if (process.env.CF_PAGES === "1") throw Error(message);
    console.warn(message + ". Using offline illustrations.");
  }
}
