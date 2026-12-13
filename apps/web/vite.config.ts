import { defineConfig } from "vite";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

// Each build has an isolated cache. A new worker waits until existing tabs close.
export default defineConfig({
  base: "./",
  build: { cssMinify: false },
  css: {
    postcss: {
      plugins: [
        {
          postcssPlugin: "editor-whole-pixels",
          // Keep the original measurements readable in the stylesheet. Round each
          // length individually, leaving breakpoints, hairlines and SVGs alone.
          Declaration(decl) {
            if (
              !decl.source?.input.file?.endsWith("style.css") ||
              (/^(letter-spacing|stroke|border(-\w+)?$|outline$|box-shadow)/.test(
                decl.prop,
              ) &&
                !decl.prop.endsWith("radius")) ||
              decl.value.includes("var(--ui-factor)")
            )
              return;
            decl.value = decl.value.replace(
              /(?<![\d.])(-?\d+)px\b/g,
              (length, number) =>
                Math.abs(Number(number)) < 2 || Math.abs(Number(number)) > 2000
                  ? length
                  : `round(nearest, ${length} * var(--ui-factor), 1px)`,
            );
          },
        },
      ],
    },
  },
  plugins: [
    {
      name: "offline-shell",
      apply: "build",
      generateBundle: {
        order: "post",
        handler(_, bundle) {
          const files = Object.keys(bundle).filter((k) => !k.endsWith(".map"));
          const digest = createHash("sha256");
          for (const name of files.sort()) {
            const file = bundle[name]!;
            digest
              .update(name)
              .update(file.type === "chunk" ? file.code : file.source);
          }
          for (const asset of ["mark.svg", "manifest.webmanifest"]) {
            files.push(asset);
            digest.update(
              readFileSync(new URL("./public/" + asset, import.meta.url)),
            );
          }
          this.emitFile({
            type: "asset",
            fileName: "sw.js",
            source: `
 const prefix="bsscomb-shell-"+self.registration.scope+"::"
 const key=prefix+"${digest.digest("hex").slice(0, 20)}"
 const shell=${JSON.stringify(files)}
 self.addEventListener("install",e=>e.waitUntil(caches.open(key).then(c=>c.addAll(shell))))
 self.addEventListener("message",e=>{
 if(e.data!=="activate-if-alone"||!e.source)return
 e.waitUntil((async()=>{
 const open=(await self.clients.matchAll({type:"window",includeUncontrolled:true})).filter(c=>c.url.startsWith(self.registration.scope))
 if(open.length===1&&open[0].id===e.source.id)await self.skipWaiting()
 else e.source.postMessage("other-editors")
 })())
 })
 self.addEventListener("activate",e=>e.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==key)await caches.delete(name)
 await self.clients.claim()
 })()))
 self.addEventListener("fetch",e=>{
 if(e.request.method!=="GET"||!e.request.url.startsWith(self.registration.scope))return
 const req=e.request.mode==="navigate"?"index.html":e.request.url.slice(self.registration.scope.length)
 if(!shell.includes(req))return
 e.respondWith(caches.open(key).then(async c=>(await c.match(req,{ignoreVary:true}))||fetch(e.request)))
 })
 `,
          });
        },
      },
    },
  ],
});
