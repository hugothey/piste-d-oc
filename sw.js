/* Piste d’Òc — service worker : appli disponible sans réseau + tuiles IGN gardées */
const VERSION = "pistedoc-v5";
const APP = ["./", "index.html", "manifest.webmanifest", "traces.js", "icons/icon-192.png", "icons/icon-512.png",
  "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js"];
const TUILES = "pistedoc-tuiles";   // cartes vues en ligne (limitées)
const PACKS = "pistedoc-packs";     // cartes téléchargées volontairement (jamais effacées automatiquement)
const MAX_TUILES = 6000;

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(APP)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== TUILES && k !== PACKS).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
async function trim() {
  const c = await caches.open(TUILES), keys = await c.keys();
  for (let i = 0; i < keys.length - MAX_TUILES; i++) await c.delete(keys[i]);
}
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // Tuiles de carte : d'abord le téléphone, sinon le réseau (et on garde une copie)
  if (url.host === "data.geopf.fr") {
    e.respondWith(caches.open(TUILES).then(async c => {
      const pack = await (await caches.open(PACKS)).match(req.url);
      if (pack) return pack;
      const hit = await c.match(req.url);
      if (hit) return hit;
      try { const r = await fetch(req); if (r.ok || r.type === "opaque") { c.put(req.url, r.clone()); trim(); } return r; }
      catch (err) { return new Response("", { status: 504 }); }
    }));
    return;
  }
  // Pages : réseau d'abord (pour avoir la dernière version), sinon la copie gardée
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then(r => { if (r.ok) { const cp = r.clone(); caches.open(VERSION).then(c => c.put("index.html", cp)); } return r; })
      .catch(() => caches.match("index.html")));
    return;
  }
  // Le reste (icônes, Leaflet, polices) : copie gardée, sinon réseau
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok && (url.origin === location.origin || url.host === "cdnjs.cloudflare.com")) {
      const cp = r.clone(); caches.open(VERSION).then(c => c.put(req, cp));
    }
    return r;
  })));
});
/* Piste d’Òc — service worker : appli disponible sans réseau + tuiles IGN gardées */
const VERSION = "pistedoc-v4";
const APP = ["./", "index.html", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png",
  "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js"];
const TUILES = "pistedoc-tuiles";   // cartes vues en ligne (limitées)
const PACKS = "pistedoc-packs";     // cartes téléchargées volontairement (jamais effacées automatiquement)
const MAX_TUILES = 6000;

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(APP)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== TUILES && k !== PACKS).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
async function trim() {
  const c = await caches.open(TUILES), keys = await c.keys();
  for (let i = 0; i < keys.length - MAX_TUILES; i++) await c.delete(keys[i]);
}
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // Tuiles de carte : d'abord le téléphone, sinon le réseau (et on garde une copie)
  if (url.host === "data.geopf.fr") {
    e.respondWith(caches.open(TUILES).then(async c => {
      const pack = await (await caches.open(PACKS)).match(req.url);
      if (pack) return pack;
      const hit = await c.match(req.url);
      if (hit) return hit;
      try { const r = await fetch(req); if (r.ok || r.type === "opaque") { c.put(req.url, r.clone()); trim(); } return r; }
      catch (err) { return new Response("", { status: 504 }); }
    }));
    return;
  }
  // Pages : réseau d'abord (pour avoir la dernière version), sinon la copie gardée
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then(r => { if (r.ok) { const cp = r.clone(); caches.open(VERSION).then(c => c.put("index.html", cp)); } return r; })
      .catch(() => caches.match("index.html")));
    return;
  }
  // Le reste (icônes, Leaflet, polices) : copie gardée, sinon réseau
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok && (url.origin === location.origin || url.host === "cdnjs.cloudflare.com")) {
      const cp = r.clone(); caches.open(VERSION).then(c => c.put(req, cp));
    }
    return r;
  })));
});
