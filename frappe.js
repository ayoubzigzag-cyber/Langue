// Une faute de frappe, ou un autre mot ? Partagé par l'anglais et le néerlandais.
// distance entre deux mots ; deux lettres inversées (recieve) ne comptent que pour une faute
export function ecart(a, b) {
  let p2, p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const q = [i]; for (let k = 1; k <= b.length; k++) { q[k] = Math.min(p[k] + 1, q[k - 1] + 1, p[k - 1] + (a[i - 1] === b[k - 1] ? 0 : 1)); if (i > 1 && k > 1 && a[i - 1] === b[k - 2] && a[i - 2] === b[k - 1]) q[k] = Math.min(q[k], p2[k - 2] + 1); } p2 = p; p = q; }
  return p[b.length];
}
const PREFIXES = ["un", "in", "im", "ir", "il", "dis", "non", "on"], contraire = (a, b) => PREFIXES.some(x => a === x + b || b === x + a);
const FINS = ["s", "es", "d", "ed", "n", "en", "t", "e", "r", "er", "ing"], terminaison = (a, b) => FINS.some(x => a === b + x || b === a + x);
// vrai si « a » est « b » mal tapé. connu(mot) : un vrai mot n'est jamais une faute de frappe. strict : en grammaire, la terminaison est justement la question
export function coquille(a, b, connu, strict) {
  const x = a.split(" "), y = b.split(" "); if (x.length !== y.length) return a.replace(/[ -]/g, "") === b.replace(/[ -]/g, "") && !(x.length === 1 && connu(a));   // « anymore » pour « any more », mais pas « workout » pour « work out »
  let n = 0; return x.every((u, i) => { const v = y[i]; if (u === v) return true; n++; if (connu(u) || contraire(u, v) || strict && (terminaison(u, v) || u.slice(-1) !== v.slice(-1))) return false; const d = ecart(u, v); return v.length === 4 ? u[0] === v[0] && u.length > 2 && d === 1 : v.length >= 5 && d <= (v.length >= 8 ? 2 : 1); }) && n > 0;
}
