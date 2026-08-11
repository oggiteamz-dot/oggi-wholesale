/* OGGI Wholesale — minimal service worker.
   Its ONLY job is to exist and answer fetch events, because that's what
   Chrome/Android requires before it will offer the native "Install app"
   button. It deliberately does NOT cache anything.
   Why: this app gets real security fixes pushed to it (see the July 2026
   lockdown). A caching service worker could keep serving an old, insecure
   copy to someone's phone after a fix goes out. Always-fetch-from-network
   means an install button costs nothing in exchange for that. */
self.addEventListener('install', function(e){ self.skipWaiting(); });
self.addEventListener('activate', function(e){ self.clients.claim(); });
self.addEventListener('fetch', function(e){
  e.respondWith(fetch(e.request).catch(function(){
    return new Response('Offline — reconnect and reload.', { status: 503, headers: { 'Content-Type': 'text/plain' } });
  }));
});
