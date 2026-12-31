// L'anglais de Mille : la mémoire, le choix des mots et l'oral viennent de logique.js, intact. Ici, une correction plus juste de ce qui est écrit.
// Avant, un vrai mot proche passait pour une faute de frappe : « decrease » pour « increase », « She work ». Trouvé par le relecteur anglais le 31/12/2026.
export * from "./logique.js";
import { serie as serieDe } from "./soin.js"; import { jour } from "./logique.js"; export const serie = (S, j = jour()) => serieDe(S, j);
import { norme, cible, phrase, oralise, formes, conjugable, questionForme as question0 } from "./logique.js"; import { coquille } from "./frappe.js"; import { EN } from "./pieges.js";
let CONNUS = new Set(); const mots = s => norme(s.replaceAll("*", "")).split(" ");
export function definir(liste, gram = []) {
  CONNUS = new Set(); const noter = s => mots(s).forEach(x => CONNUS.add(x));
  for (const m of liste) { noter(m.w); noter(m.e); m.v?.forEach(v => noter(v[0])); if (conjugable(m)) { const f = formes(m.w); [f.base, f.s, f.passe, f.pp, f.ing].forEach(noter); } }
  for (const g of gram) for (const q of g.q) noter(q.e);
}
// « got » est juste aussi pour « gotten » : c'est même la forme normale avec l'accent britannique, donc jamais un piège
export function questionForme(v, type, accent) {
  const r = question0(v, type); if (v !== "get" || type !== "pp") return r; const bon = accent === "GB" ? "got" : "gotten"; return { ...r, bon, o: [bon, "getted", "getting"] };
}
const connu = a => CONNUS.has(a) || EN.has(a);
export function corriger(saisie, m) {
  const b = norme(cible(m)), gr = m.p === "g", brut = norme(saisie), a = gr || b.startsWith("to ") ? brut : brut.replace(/^to /, "");
  if (!a || (m.o || []).some(x => norme(x) === a)) return { note: 1 };
  if (a === b || oralise(a) === oralise(b)) return { note: 3 };
  if (!gr) { const f = conjugable(m) ? formes(m.w) : null; if (a === norme(m.w) || f && [f.base, f.s, f.passe, f.pp, f.ing].includes(a)) return { note: 2, quoi: "forme" }; }
  if (b.includes("'") && !a.includes("'") && a === b.replaceAll("'", "")) return { note: 2, quoi: "faute" };   // le clavier de l'iPhone cache l'apostrophe
  return coquille(a, b, connu, gr) ? { note: 2, quoi: "faute" } : { note: 1 };
}
