import { defineConfig } from "vite";
import { createHash } from "node:crypto";

// Each build has an isolated cache. A new worker waits until existing tabs close.
export default defineConfig({
  base: "./",
  build: { cssMinify: false },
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
          this.emitFile({
            type: "asset",
            fileName: "sw.js",
            source: `
 const prefix="bsscomb-shell-"+self.registration.scope+"::"
 const key=prefix+"${digest.digest("hex").slice(0, 20)}"
 const shell=${JSON.stringify(files)}
 self.addEventListener("install",e=>e.waitUntil(caches.open(key).then(c=>c.addAll(shell))))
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
