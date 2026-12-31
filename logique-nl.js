// Le néerlandais de Mille : la même mémoire et le même choix des mots que l'anglais (logique.js, intact). Ici, seulement ce qui dépend de la langue.
export * from "./logique.js";
import { serie as serieDe } from "./soin.js"; import { jour } from "./logique.js"; export const serie = (S, j = jour()) => serieDe(S, j);
import { norme, distance, cible, phrase, NIVEAUX } from "./logique.js"; import { coquille } from "./frappe.js"; import { NL } from "./pieges.js";

let PAR = {}, CONNUS = new Map(); const nu = w => w.replace(/^(de|het) (?=\S)/, "");
// tous les mots de la liste, avec leurs formes : un vrai mot néerlandais n'est jamais pris pour une faute de frappe (kopen, lopen, koken)
export function definir(mots, gram = []) {
  PAR = Object.fromEntries(mots.map(m => [m.w, m])); CONNUS = new Map();
  for (const m of mots) for (const x of [nu(m.w), cible(m), ...(m.c || [])]) { const k = norme(x); CONNUS.set(k, (CONNUS.get(k) || new Set()).add(m.w)); }
  VRAIS = new Set([...mots.map(m => m.e), ...gram.flatMap(g => g.q.map(q => q.e))].flatMap(e => norme(e.replaceAll("*", "")).split(" ")));
}
let VRAIS = new Set(); const connu = a => CONNUS.has(a) || VRAIS.has(a) || NL.has(a);

/* ---------- formes des verbes : elles viennent de la liste ---------- */
export const conjugable = m => m.p === "v" && !!m.c;
export function formes(w) { const [ik, s, passe, pp] = PAR[w]?.c || [w, w, w, w]; return { base: w, ik, s, passe, pp }; }
const dur = r => /(t|k|f|s|ch|p)$/.test(r);                                               // 't kofschip : -te après ces lettres, -de sinon
export function questionForme(w, type) {
  const f = formes(w), [r, ...reste] = f.ik.split(" "), fin = reste.length ? " " + reste.join(" ") : "", x = reste.join(""), bon = f[type];
  const faux = { passe: [r + (dur(r) ? "de" : "te") + fin, f.ik, x + f.pp.replace(x, ""), f.s], pp: [x + "ge" + r + (dur(r) ? "d" : "t"), w, f.passe, f.s], s: [f.ik, w, f.passe], ik: [f.s, w, f.passe] }[type];
  return { bon, o: [bon, ...[...new Set(faux)].filter(y => y !== bon).slice(0, 2)], f };
}

/* ---------- entendre et comparer ---------- */
const NB = "nul een twee drie vier vijf zes zeven acht negen tien elf twaalf dertien veertien vijftien zestien zeventien achttien negentien twintig".split(" "), DIZ = { 30: "dertig", 40: "veertig", 50: "vijftig", 60: "zestig", 70: "zeventig", 80: "tachtig", 90: "negentig", 100: "honderd" };
// jij et je, wij et we, 't et het : la même chose à l'oreille comme à l'écrit
export const oralise = s => ` ${norme(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/-/g, " ")} `.replace(/ 't(?= )/g, " het").replace(/ 'n(?= )/g, " een").replace(/ 'k(?= )/g, " ik").replace(/ m'n(?= )/g, " mijn").replace(/ z'n(?= )/g, " zijn").replace(/ d'r(?= )/g, " haar")
  .replace(/ jij(?= )/g, " je").replace(/ wij(?= )/g, " we").replace(/ zij(?= )/g, " ze").replace(/ mij(?= )/g, " me").replace(/ dankjewel(?= )/g, " dank je wel").replace(/ ok(?= )/g, " oke")
  .replace(/ (\d+)(?= )/g, (t, n) => " " + (NB[n] || DIZ[n] || n)).replace(/\s+/g, " ").trim();

export function corriger(saisie, m) {
  const b = norme(cible(m)), art = /^(de|het|een) (?=\S)/, brut = norme(saisie), a = art.test(b) ? brut : brut.replace(art, "");
  if (!a || (m.o || []).some(x => norme(x) === a)) return { note: 1 };                     // un piège reste un piège, même proche (je, jij)
  if (a === b || oralise(a) === oralise(b)) {
    const dit = brut.match(/^(de|het) /)?.[1], juste = m.p === "n" && m.w.match(/^(de|het) /)?.[1], pluriel = juste && b !== norme(nu(m.w));
    return dit && juste && dit !== juste && !pluriel ? { note: 2, quoi: "article" } : { note: 3 };
  }
  if (m.p !== "g" && (a === norme(nu(m.w)) || (m.c || []).some(x => norme(x) === a))) return { note: 2, quoi: "forme" };
  // en grammaire, une lettre change tout (woon, woont) : la terminaison n'est jamais pardonnée
  if (b.includes("'") && !connu(a) && a === b.replaceAll("'", "").trim()) return { note: 2, quoi: "faute" };   // le clavier de l'iPhone cache l'apostrophe
  return coquille(a, b, connu, m.p === "g") ? { note: 2, quoi: "faute" } : { note: 1 };
}
// les mots prononcés, jamais l'orthographe : le micro écrit « d » pour « t » sans prévenir
const oreille = w => w.replace(/dt?$/, "t").replace(/ij|ei/g, "y").replace(/ou|au/g, "u");
export function entendre(dits, m) {
  const visee = [oralise(cible(m)), oralise(nu(m.w)), ...(m.p === "n" ? [oralise(m.w)] : [])], mots = phrase(m).split(" "); let mieux = { ok: false, mots: mots.map(w => [w, false]), n: -1 };
  for (const d of dits) {
    const dit = oralise(d).split(" "), la = w => oralise(w).split(" ").every(x => dit.some(y => y === x || oreille(y) === oreille(x) || x.length > 4 && distance(x, y) === 1)), r = mots.map(w => [w, la(w)]), n = r.filter(x => x[1]).length, ok = visee.some(la) && n >= mots.length / 2;
    if (ok > mieux.ok || ok === mieux.ok && n > mieux.n) mieux = { ok, mots: r, n };
  }
  return mieux;
}
export const compris = (dits, groupes) => dits.some(d => groupes.every(g => g.split("|").some(o => ` ${oralise(d)}`.includes(" " + o))));
export { NIVEAUX };
