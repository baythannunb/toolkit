/* Engineer's Toolkit offline cache. Change the version number each release so phones pick up the update. */
var CACHE='toolkit-6.2.3';
var FILES=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','icon-light-180.png','icon-light-192.png','icon-light-512.png','lib/jspdf.umd.min.js','lib/jszip.min.js','lib/pdf.min.js','lib/pdf.worker.min.js'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(FILES)}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==CACHE&&k.indexOf('toolkit-vpav-')!==0&&k.indexOf('ppm-')!==0}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){
 if(e.request.method!=='GET')return;
 if(new URL(e.request.url).origin!==location.origin)return;
 if(new URL(e.request.url).pathname.indexOf('/vpav/')>=0||new URL(e.request.url).pathname.indexOf('/ppm/')>=0)return; /* the VP-AV version has its own service worker */
 if(new URL(e.request.url).pathname.slice(-12)==='version.json')return;
 var nav=e.request.mode==='navigate'||/\/(index\.html)?$/.test(new URL(e.request.url).pathname);
 if(nav){/* pages: newest copy first, so an update shows on the next open; the saved copy is used offline or on a slow signal */
  e.respondWith(new Promise(function(res){var done=false;
   function cached(){caches.match('index.html').then(function(h){if(!done&&h){done=true;res(h)}})}
   var t=setTimeout(cached,3000);
   fetch(e.request).then(function(r){clearTimeout(t);if(r&&r.ok){var cp=r.clone();caches.open(CACHE).then(function(c){c.put('index.html',cp)});if(!done){done=true;res(r)}}else cached()}).catch(function(){clearTimeout(t);cached()})}));return}
 e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(function(hit){
  var net=fetch(e.request).then(function(r){if(r&&r.ok&&new URL(e.request.url).origin===location.origin){var cp=r.clone();caches.open(CACHE).then(function(c){c.put(e.request,cp)})}return r}).catch(function(){return hit});
  return hit||net}))});
