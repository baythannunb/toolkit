/* Courtroom Survey offline cache. The version number changes each release so phones pick up the update. */
var CACHE='crs-1.0.2';
var FILES=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','lib/jszip.min.js'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(FILES)}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==CACHE&&k.indexOf('crs-')===0}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){var r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 if(r.mode==='navigate'){e.respondWith(new Promise(function(res){var done=false,t=setTimeout(function(){if(!done){done=true;caches.match('index.html').then(function(c){c?res(c):fetch(r).then(res)})}},4000);
  fetch(r).then(function(x){clearTimeout(t);if(x&&x.ok){var cp=x.clone();caches.open(CACHE).then(function(c){c.put('index.html',cp)});if(!done){done=true;res(x)}}else if(!done){done=true;caches.match('index.html').then(function(c){res(c||x)})}}).catch(function(){clearTimeout(t);if(!done){done=true;caches.match('index.html').then(function(c){res(c||Response.error())})}})}));return}
 e.respondWith(caches.match(r).then(function(c){var net=fetch(r).then(function(x){if(x&&x.ok){var cp=x.clone();caches.open(CACHE).then(function(ch){ch.put(r,cp)})}return x}).catch(function(){return c});return c||net}))});
