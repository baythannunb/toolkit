/* Engineer's Toolkit offline cache. This file is the same in every release, so the phone never swaps the saved copy by itself.
   A new version only arrives when you tap Update now, which clears the saved copy and this worker, then loads the new one. */
var CACHE='toolkit-static';
var FILES=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','icon-light-180.png','icon-light-192.png','icon-light-512.png','lib/jspdf.umd.min.js','lib/jszip.min.js','lib/pdf.min.js','lib/pdf.worker.min.js'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return Promise.all(FILES.map(function(f){return fetch(new Request(f,{cache:'reload'})).then(function(r){if(!r.ok)throw new Error(f);return c.put(f,r)})}))}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==CACHE&&k.indexOf('toolkit-')===0&&k.indexOf('toolkit-vpav-')!==0}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){
 if(e.request.method!=='GET')return;
 var u=new URL(e.request.url);
 if(u.origin!==location.origin)return;
 if(u.pathname.indexOf('/vpav/')>=0||u.pathname.indexOf('/ppm/')>=0||u.pathname.indexOf('/crs/')>=0)return; /* the VP-AV version has its own service worker */
 if(u.pathname.slice(-12)==='version.json')return;
 if(e.request.cache==='reload'||e.request.cache==='no-store')return; /* a request that asks the server goes to the server */
 var nav=e.request.mode==='navigate'||/\/(index\.html)?$/.test(u.pathname);
 e.respondWith(caches.match(nav?'index.html':e.request,{ignoreSearch:true}).then(function(hit){
  if(hit)return hit;
  return fetch(e.request).then(function(r){if(r&&r.ok){var cp=r.clone();caches.open(CACHE).then(function(c){c.put(e.request,cp)})}return r})}))});
