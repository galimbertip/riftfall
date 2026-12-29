// RIFTFALL · GPverse — service worker
// Cambia CACHE a ogni nuova versione (uguale a VERSIONE in js/version.js)
const CACHE = 'riftfall-V.0.4.0';
const FILE = [
  './', 'index.html', 'css/style.css', 'manifest.webmanifest',
  'js/main.js', 'js/version.js', 'js/data.js', 'js/figure.js', 'js/base.js', 'js/combat.js', 'js/audio.js',
  'js/forme.js', 'js/colossi.js', 'js/mondo.js', 'js/icone.js',
  'vendor/three.module.min.js', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon.svg'
];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILE))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('riftfall-') && x !== CACHE).map(x => caches.delete(x)))));
  self.clients.claim();
});
// prima la rete (così gli aggiornamenti arrivano subito), poi la cache se sei offline
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(r => { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); return r; })
      .catch(() => caches.match(e.request))
  );
});
