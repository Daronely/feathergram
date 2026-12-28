import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
const files = [
  "apple-touch-icon.png",
  ...readdirSync("dist/assets").map((file) => "assets/" + file),
];
const version = createHash("sha256")
  .update(readFileSync("dist/index.html"))
  .update(files.join())
  .digest("hex")
  .slice(0, 12);
const shell = files.filter(
  (path) => !path.includes("client-") && !path.endsWith(".wasm"),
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
 const home=path===''||path==='index.html'
 if(!home&&!files.includes(path))return
 event.respondWith((async()=>{
 const cache=await caches.open(version)
 const hit=await cache.match(home?base:req)
 if(hit)return hit
 const result=await fetch(req)
 if(result.ok&&!result.redirected)await cache.put(req,result.clone()).catch(()=>{})
 return result
 })())
})
`,
);
