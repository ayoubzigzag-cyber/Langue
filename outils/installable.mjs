// Fabrique la version de Mille à poser sur l'écran d'accueil de l'iPhone, à partir du dossier du projet d'origine, qui n'est pas modifié.
// Usage : node outils/installable.mjs <dossier mille-anglais> [dossier de sortie]   (demande python3 et Pillow pour les icônes)
import fs from "node:fs"; import path from "node:path"; import crypto from "node:crypto"; import { execFileSync } from "node:child_process";
const src = path.resolve(process.argv[2]), out = path.resolve(process.argv[3] || "."), app = f => path.join(src, "app", f);
let h = fs.readFileSync(app("index.html"), "utf8");
const change = (a, b) => { const n = h.split(a).length - 1; if (n !== 1) throw new Error(`Trouvé ${n} fois au lieu d'une : ${a.slice(0, 80)}`); h = h.replace(a, () => b); };

h = h.replace(/<meta name="claude:search"[^>]*>\n/, "");
change("<title>Mille</title>\n", `<title>Mille</title>
<meta name="robots" content="noindex">
<meta name="theme-color" content="#000000">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Mille">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icone-180.png">
<link rel="icon" href="icone-192.png">
`);
// iOS ouvre une page trop courte de la hauteur de la barre d'état (bug WebKit 301108)
change("html,body{height:100%}", `@media(display-mode:standalone){html{min-height:min(100lvh,calc(100% + env(safe-area-inset-top,0px)))}}
dialog.sauv{width:min(94vw,520px);border:0;border-radius:32px;padding:22px;color:var(--ink);background:#14161ef2;box-shadow:inset 0 0 0 1px #ffffff2b,0 20px 60px #000c}dialog.sauv::backdrop{background:#000a}dialog.sauv h2{margin-bottom:8px}dialog.sauv textarea{width:100%;height:120px;margin:14px 0;border:0;border-radius:18px;padding:12px;background:#ffffff14;font-size:16px;resize:none}dialog.sauv .btn{margin-top:10px}dialog.sauv input[type=file]{width:100%;margin-top:14px;font-size:15px}
html,body{height:100%}`);
// téléphone neuf : proposer de récupérer sa progression avant de refaire le test
change('data-a="zero">Je débute, partir de zéro</button>', 'data-a="zero">Je débute, partir de zéro</button><button class="btn ghost" data-a="sauvegarde">Récupérer ma progression</button>');
// la discussion avec Claude n'existe que dans Claude
change(`["chat", "mic", "Discuter avec Claude", "À ton niveau, avec tes fautes corrigées"], `, "");
change(`"Synchronisée avec ton compte Claude, sur tous tes appareils." : "Sur cet appareil seulement pour le moment."}</small></span></div>`, `"" : "Ta progression est sur ce téléphone. Copie-la de temps en temps."}</small></span><button class="btn quiet" style="width:auto;min-height:44px;font-size:calc(16*var(--u))" data-a="sauvegarde">Ouvrir</button></div>`);
change("/* ============ démarrage ============ */", `/* ============ version installée : sauvegarde et mises à jour ============ */
A.sauvegarde = () => {
  document.querySelector("dialog.sauv")?.remove();
  const d = document.createElement("dialog"), texte = JSON.stringify({ mille: 1, S: etatDe("en"), nl: etatDe("nl") }), f = new File([texte], "mille-" + new Date().toLocaleDateString("sv") + ".json", { type: "application/json" });
  let partage = false; try { partage = !!navigator.canShare?.({ files: [f] }); } catch { }
  d.className = "sauv"; d.innerHTML = \`<h2>Sauvegarde</h2><p class="mut sm">Garder ta progression :</p>\${partage ? '<button class="btn quiet" data-q="fichier">Enregistrer un fichier</button>' : ""}<button class="btn quiet" data-q="copie">Copier en texte</button><p class="mut sm" style="margin-top:20px">Récupérer une progression : choisis le fichier, ou colle le texte.</p><input type="file" accept=".json,.txt,application/json,text/plain" aria-label="Fichier de sauvegarde"><textarea aria-label="Texte de sauvegarde" autocapitalize="off" autocomplete="off" spellcheck="false"></textarea><button class="btn" data-q="rendre">Récupérer</button><button class="btn ghost" data-q="fermer">Fermer</button>\`;
  const z = d.querySelector("textarea");
  const rendreS = () => {
    let o = null, nl = null; try { o = JSON.parse(z.value.trim()); nl = o.nl || null; if (typeof o.json === "string") o = JSON.parse(o.json); o = o.S || o; } catch { }
    const objet = x => x && typeof x === "object" && !Array.isArray(x);
    if (!objet(o) || !objet(o.cards) || !objet(o.days)) return toast("Ce n'est pas une sauvegarde de Mille, ou elle est incomplète.");
    const n = rendreDe("en", o) + (nl ? rendreDe("nl", nl) : 0); voix = null; choisirVoix(); d.close(); ui = { v: S.test ? "home" : "hello" }; rendre(); scrollTo(0, 0); toast("Progression récupérée : " + pl(n, "mot"));
  };
  d.querySelector("input").onchange = async e => { const x = e.target.files[0]; if (x) { z.value = await x.text(); rendreS(); } };
  d.onclick = async e => {
    const q = e.target.dataset.q; if (q === "fermer" || e.target === d) d.close(); if (q === "rendre") rendreS();
    if (q === "copie") { try { await navigator.clipboard.writeText(texte); d.close(); toast("Copié. Colle-le dans une note pour le garder."); } catch { z.value = texte; z.focus(); z.select(); toast("Touche le texte, puis choisis Copier."); } }
    if (q === "fichier") try { await navigator.share({ files: [f] }); d.close(); } catch (x) { if (x.name !== "AbortError") toast("Le partage n'a pas marché. Copie le texte à la place."); }
  };
  d.addEventListener("close", () => d.remove()); document.body.append(d); d.showModal();
};
{ const s = navigator.serviceWorker, deja = s?.controller; s?.register("sw.js").then(r => r.update()).catch(() => { });
  s?.addEventListener("controllerchange", () => { if (deja && !["ses", "test", "bilan", "eclair", "hist", "parler"].includes(ui.v) && !document.querySelector("dialog[open]")) location.reload(); }); navigator.storage?.persist?.().catch(() => { }); }

/* ============ démarrage ============ */`);

fs.mkdirSync(out, { recursive: true });
const copies = ["logique.js", "terre.js", "bilans.js", "mots.json", "structures.json", "voyage.json", "terre.png", "lignes.webp", "coeurs.webp", "lignes-nl.webp", "coeurs-nl.webp", "logique-en.js", "frappe.js", "pieges.js", "soin.js", "ordre.js", "logique-nl.js", "contenu-nl.js", "bilans-nl.js", "mots-nl.json", "structures-nl.json", "voyage-nl.json", "pays-bas.png"]; for (const f of copies) fs.copyFileSync(app(f), path.join(out, f));
fs.writeFileSync(path.join(out, "index.html"), h);
execFileSync("python3", ["-c", `
from PIL import Image
i=Image.open(${JSON.stringify(path.join(src, "logo/mille-noir-1024.png"))}).convert('RGB')
for t in (180,192,512): i.resize((t,t),Image.LANCZOS).save(${JSON.stringify(out)}+'/icone-%d.png'%t)`]);
fs.writeFileSync(path.join(out, "manifest.webmanifest"), JSON.stringify({ name: "Mille", short_name: "Mille", description: "Apprendre l'anglais et le néerlandais", lang: "fr", start_url: "./", scope: "./", display: "standalone", orientation: "portrait", background_color: "#000000", theme_color: "#000000", icons: [192, 512].map(t => ({ src: `icone-${t}.png`, sizes: `${t}x${t}`, type: "image/png" })) }));
const F = ["index.html", ...copies, "icone-180.png", "icone-192.png", "icone-512.png", "manifest.webmanifest"], e = crypto.createHash("sha256"); for (const f of F) e.update(fs.readFileSync(path.join(out, f)));
fs.writeFileSync(path.join(out, "sw.js"), `// Garde toute l'appli sur le téléphone. Une nouvelle version se télécharge en fond.
const V = "mille-${e.digest("hex").slice(0, 10)}", F = ${JSON.stringify(["./", ...F.slice(1)])};
self.addEventListener("install", e => e.waitUntil(caches.open(V).then(c => c.addAll(F.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("mille-") && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(V).then(async c => await c.match(e.request.mode === "navigate" ? "./" : e.request, { ignoreSearch: true }) || fetch(e.request)));
});
`);
fs.writeFileSync(path.join(out, ".nojekyll"), "");
console.log("Version installable dans " + out);
