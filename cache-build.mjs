import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
const files = [
  "feather-touch.png",
  ...readdirSync("dist/assets").map((file) => "assets/" + file),
];
const version = createHash("sha256")
  .update(readFileSync("dist/index.html"))
  .update(files.join())
  .digest("hex")
  .slice(0, 12);
const shell = files.filter(
  (path) =>
    (!path.includes("client-") &&
      !path.endsWith(".wasm") &&
      !path.endsWith(".jpg")) ||
    /^assets\/[0-9]+-/.test(path),
);
writeFileSync(
  "dist/sw.js",
  `
const version='feather-${version}',files=${JSON.stringify(files)},shell=${JSON.stringify(shell)}
const base=self.registration.scope
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(version)
 await cache.addAll([...shell,new Request(base,{cache:'reload'})])
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('feather-')&&key!==version)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET'||!req.url.startsWith(base))return
 const path=req.url.slice(base.length)
 const home=['','index.html','?demo=1','index.html?demo=1'].includes(path)
 if(!home&&!files.includes(path))return
 event.respondWith((async()=>{
 const cache=await caches.open(version)
 // Only versioned same-origin static assets are eligible. Crossorigin module
 // requests may carry Origin when the initial cache fill did not.
 const hit=await cache.match(home?base:req,{ignoreVary:!home})
 if(hit)return hit
 const result=await fetch(req)
 if(result.ok&&!result.redirected)await cache.put(req,result.clone()).catch(()=>{})
 return result
 })())
})
`,
);
