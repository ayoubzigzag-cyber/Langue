// Soins de la progression : une entrée abîmée est écartée, jamais tout le reste. Partagé par les deux langues. Essayé par essais/secours.js.
const nb = x => typeof x === "number" && Number.isFinite(x), objet = x => !!x && typeof x === "object" && !Array.isArray(x);
const carte = c => objet(c) && ["a", "u", "l", "s", "d", "n", "e", "t"].every(k => c[k] === undefined || nb(c[k])) && (c.q || nb(c.u) || nb(c.a));
export const entiere = s => objet(s) && objet(s.cards) && objet(s.days);
// renvoie { s, perdus } : la progression saine et la liste de ce qui a été écarté (« cards.house », « days.20810 »)
export function soigner(brut, vide) {
  const s = { ...vide, ...brut }, perdus = [];
  const trier = (nom, bon) => { const o = Object.create(null); if (!objet(s[nom])) { if (s[nom] !== undefined && s[nom] !== null) perdus.push(nom); s[nom] = {}; return; } for (const k of Object.keys(s[nom])) bon(s[nom][k], k) ? o[k] = s[nom][k] : perdus.push(nom + "." + k); s[nom] = { ...o }; };
  trier("cards", carte); trier("days", (d, k) => /^\d+$/.test(k) && objet(d) && nb(d.n)); trier("g", carte); trier("b", x => objet(x) && nb(x.j));
  for (const k in s.days) { const d = s.days[k]; if (d.s !== undefined && !(d.s >= 0)) s.days[k] = { ...d, s: 0 }; if (d.m !== undefined && !objet(d.m)) delete s.days[k].m; if (d.c !== undefined && !objet(d.c)) delete s.days[k].c; }
  if (!Array.isArray(s.x)) s.x = []; s.x = s.x.filter(m => objet(m) && typeof m.w === "string" && typeof m.e === "string"); if (!objet(s.set)) s.set = { ...vide.set }; if (s.test && (!objet(s.test) || !nb(s.test.at))) s.test = null; if (s.oral && !objet(s.oral)) s.oral = null; if (!nb(s.rec)) s.rec = 0; if (!nb(s.reset)) s.reset = 0;
  return { s, perdus };
}
// série de jours : un jour manqué par semaine ne la casse pas, même quand c'est hier (avant, elle disparaissait le lendemain puis revenait)
export function serie(S, j) {
  let n = 0, k = S.days[j]?.n ? j : j - 1, joker = Infinity; const debut = k;
  for (; ; k--) { if (S.days[k]?.n) n++; else if ((n || k === debut) && joker - k >= 7 && S.days[k - 1]?.n) joker = k; else return n; }
}
