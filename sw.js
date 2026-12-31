// Garde toute l'appli sur le téléphone. Une nouvelle version se télécharge en fond.
const V = "mille-e30ea3dd0c", F = ["./","logique.js","terre.js","bilans.js","mots.json","structures.json","voyage.json","terre.png","lignes.webp","coeurs.webp","lignes-nl.webp","coeurs-nl.webp","logique-en.js","frappe.js","pieges.js","soin.js","ordre.js","logique-nl.js","contenu-nl.js","bilans-nl.js","mots-nl.json","structures-nl.json","voyage-nl.json","pays-bas.png","icone-180.png","icone-192.png","icone-512.png","manifest.webmanifest"];
self.addEventListener("install", e => e.waitUntil(caches.open(V).then(c => c.addAll(F.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("mille-") && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(V).then(async c => await c.match(e.request.mode === "navigate" ? "./" : e.request, { ignoreSearch: true }) || fetch(e.request)));
});
