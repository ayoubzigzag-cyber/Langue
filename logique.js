// Logique pure de Mille : mémoire (FSRS-6), choix des mots, correction, test de niveau, fusion entre appareils.
// Testée par ../tests.mjs

export const MAX_NOUVEAUX = 10;      // plafond strict de nouveaux mots par jour
export const TROP_DE_RETARD = 50;    // au-delà, on révise surtout…
export const REPRISE = 3;            // …mais on garde un peu de nouveauté
const RETENTION = 0.9;               // on revoit un mot quand il reste 90 % de chances de s'en souvenir

// la journée commence à 4 h du matin : réviser à minuit et demi compte encore pour la veille
export const jour = (d = new Date()) => { d = new Date(+d - 4 * 36e5); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
export const jourSemaine = j => (j + 4) % 7;                                                // 0 dimanche
export const revisions = due => Math.min(due, due > 40 ? 25 : 20);                          // révisions par séance
export const lot = reste => reste <= 6 ? reste : 5;                                          // nouveaux mots par séance, sans laisser un mot tout seul

/* ---------- FSRS-6, paramètres publiés par open-spaced-repetition ---------- */
const W = [0.212, 1.2931, 2.3065, 8.2956, 6.4133, 0.8334, 3.0194, 0.001, 1.8722, 0.1666, 0.796, 1.4835, 0.0614, 0.2629, 1.6483, 0.6014, 1.8729, 0.5425, 0.0912, 0.0658, 0.1542];
const F = 0.9 ** (-1 / W[20]) - 1;
const borne = (x, a, b) => Math.min(b, Math.max(a, x));
const d0 = g => W[4] - Math.exp(W[5] * (g - 1)) + 1;

export const rappel = (c, j = jour()) => c.s ? (1 + F * Math.max(0, j - c.l) / c.s) ** -W[20] : 0;
const intervalle = s => borne(Math.round(s / F * (RETENTION ** (-1 / W[20]) - 1)), 1, 365);

// note : 1 raté, 2 difficile, 3 bon, 4 facile. Renvoie une nouvelle carte.
export function noter(c, note, j = jour()) {
  const n = { ...c, n: (c.n || 0) + 1, l: j, t: Date.now() };
  delete n.q;
  if (!c.s) {
    n.s = W[note - 1];
    n.d = borne(d0(note), 1, 10);
  } else {
    const r = rappel(c, j), { s, d } = c;
    if (j === c.l) n.s = s * Math.max(note >= 3 ? 1 : 0, Math.exp(W[17] * (note - 3 + W[18])) * s ** -W[19]);
    else if (note === 1) n.s = Math.min(s, W[11] * d ** -W[12] * ((s + 1) ** W[13] - 1) * Math.exp(W[14] * (1 - r)));
    else n.s = s * (1 + Math.exp(W[8]) * (11 - d) * s ** -W[9] * (Math.exp(W[10] * (1 - r)) - 1) * (note === 2 ? W[15] : 1) * (note === 4 ? W[16] : 1));
    n.d = borne(W[7] * d0(4) + (1 - W[7]) * (d - W[6] * (note - 3) * (10 - d) / 9), 1, 10);
  }
  if (note === 1) n.e = (c.e || 0) + 1;
  n.s = Math.max(0.01, +n.s.toFixed(3)); n.d = +n.d.toFixed(2);
  // un mot tout neuf est toujours revu dès le lendemain, après une nuit de sommeil
  n.u = j + (c.s || note === 4 ? intervalle(n.s) : 1);
  return n;
}

/* ---------- état ---------- */
export const vide = () => ({ cards: {}, days: {}, test: null, oral: null, g: {}, rec: 0, set: { acc: "US", son: 1, t: 0 }, x: [], b: {}, reset: 0 });
export const apprise = c => !!c && !c.q;               // rencontrée dans l'appli
export const dues = (S, j = jour()) => Object.keys(S.cards).filter(w => !S.cards[w].q && S.cards[w].u <= j);
export const nouveauxDuJour = (S, j = jour()) => Object.values(S.cards).filter(c => c.a === j && !c.k && !c.q).length;
export const resteNouveaux = (S, j = jour()) => Math.max(0, (dues(S, j).length > TROP_DE_RETARD ? REPRISE : MAX_NOUVEAUX) - nouveauxDuJour(S, j));
export const suppose = (S, m) => !S.cards[m.w] && m.r <= (S.test?.f || 0);

export function serie(S, j = jour()) {
  let n = 0, k = S.days[j]?.n ? j : j - 1, joker = Infinity;   // un jour manqué par semaine ne casse pas la série
  for (; ; k--) {
    if (S.days[k]?.n) n++;
    else if (n && joker - k >= 7 && S.days[k - 1]?.n) joker = k;
    else return n;
  }
}

/* ---------- i+1 : le mot nouveau doit être le seul inconnu de sa phrase ---------- */
export function inconnus(S, m) {
  const f = Math.max(S.test?.f || 0, 300);
  return (m.d || []).filter(([a, r]) => r > f && !apprise(S.cards[a])).length;
}
export function choisirNouveaux(S, mots, n) {
  const file = mots.filter(m => S.cards[m.w]?.q);
  const suite = mots.filter(m => !S.cards[m.w] && !suppose(S, m)).sort((a, b) => a.r - b.r).slice(0, 120)
    .map((m, i) => [i + inconnus(S, m) * 45, m]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  return [...file, ...suite].slice(0, n);
}

/* ---------- quel exercice pour cette révision ? de plus en plus dur à mesure que le mot tient ---------- */
// fragile : retrouver le mot avec le sens sous les yeux ; moyen : l'entendre, l'écrire ; solide : le ressortir dans une phrase entière
export function exercice(c, longue, h = Math.random()) {
  const s = c.s || 0;
  if (s < 4) return longue && h > .72 ? "build" : "type";
  if (s < 21) return h < .4 ? "type" : h < .7 || !longue ? "ecoute" : "build";
  return h < .3 ? "ecoute" : longue ? h < .65 ? "oral" : "build" : "type";
}
export const tetu = c => (c.e || 0) >= 3 && (c.s || 0) < 3;                                 // raté trop souvent : on le réapprend au lieu de le retester

/* ---------- suivi ---------- */
// mots appris ici, multipliés par la probabilité de s'en souvenir aujourd'hui
export const retenus = (S, j = jour()) => Math.round(Object.values(S.cards).reduce((n, c) => n + (c.s && !c.k && !c.q ? rappel(c, j) : 0), 0));
export function courbe(S, j = jour()) {
  const a = Object.values(S.cards).filter(c => c.a && !c.k && !c.q).map(c => c.a), d = Math.min(j, ...a, ...Object.keys(S.days).map(Number));
  return Array.from({ length: j - d + 1 }, (_, i) => a.filter(x => x <= d + i).length);
}
export const actifs = S => Object.values(S.days).filter(d => d.n).length;
export const ETAPES = [
  { n: "Les bases", but: "Tu retiens tes premiers mots et tu montes des phrases simples.", chat: 3, hist: "8 to 10", oral: .5 },
  { n: "Construire", but: "Tes phrases s'allongent, le passé et le futur arrivent.", chat: 5, hist: "10 to 12", oral: .6 },
  { n: "Parler", but: "Tu réponds surtout à voix haute.", chat: 7, hist: "12 to 15", oral: .7 },
  { n: "En liberté", but: "Des histoires plus longues, de vraies discussions.", chat: 10, hist: "14 to 18", oral: .8 }
];
export const etapeDe = S => Math.min(ETAPES.length - 1, Math.floor(actifs(S) / 30));       // 30 jours d'entraînement, pas 30 jours de calendrier
// mots supposés connus : quelques-uns sont vérifiés à chaque séance (choix parmi 4, hasard déduit)
export function fiabilite(S) {
  let ok = 0, n = 0; for (const d of Object.values(S.days)) if (d.v) { ok += d.v[0]; n += d.v[1]; }
  return n < 12 ? 1 : borne((ok / n - .25) / .75, 0, 1);
}

/* ---------- une phrase différente à chaque révision ---------- */
export const varier = (m, n) => { const i = (n || 0) % (1 + (m.v?.length || 0)); return i ? `~${m.w}~${i}` : m.w; };

/* ---------- formes des verbes ---------- */
const IRR = Object.fromEntries(`be was been;bear bore borne;beat beat beaten;become became become;begin began begun;bend bent bent;bet bet bet;bite bit bitten;blow blew blown;break broke broken;bring brought brought;build built built;burn burned burned;buy bought bought;catch caught caught;choose chose chosen;come came come;cost cost cost;cut cut cut;deal dealt dealt;do did done;draw drew drawn;drink drank drunk;drive drove driven;eat ate eaten;fall fell fallen;feed fed fed;feel felt felt;fight fought fought;find found found;fit fit fit;fly flew flown;forget forgot forgotten;forgive forgave forgiven;freeze froze frozen;get got gotten;give gave given;go went gone;grow grew grown;hang hung hung;hear heard heard;hide hid hidden;hit hit hit;hold held held;hurt hurt hurt;keep kept kept;kneel knelt knelt;know knew known;lead led led;leave left left;lend lent lent;let let let;lose lost lost;make made made;mean meant meant;meet met met;overcome overcame overcome;pay paid paid;put put put;quit quit quit;read read read;ride rode ridden;rise rose risen;run ran run;say said said;see saw seen;seek sought sought;sell sold sold;send sent sent;set set set;shake shook shaken;shoot shot shot;show showed shown;shut shut shut;sing sang sung;sit sat sat;sleep slept slept;slide slid slid;speak spoke spoken;spend spent spent;split split split;spread spread spread;stand stood stood;steal stole stolen;stick stuck stuck;swear swore sworn;sweep swept swept;swim swam swum;take took taken;teach taught taught;tear tore torn;tell told told;think thought thought;throw threw thrown;undergo underwent undergone;understand understood understood;wake woke woken;wear wore worn;win won won;write wrote written`.split(";").map(l => { const [b, p, pp] = l.split(" "); return [b, [p, pp]]; }));
const DOUBLE = new Set("get put stop run sit cut win plan hit let begin forget swim quit rob split shut set bet beg hug ban chat wrap drop grab nod slip fit stir admit prefer".split(" "));
const MODAUX = new Set("should must might could would may".split(" "));
export const conjugable = m => m.p === "v" && !/ /.test(m.w) && !MODAUX.has(m.w);
export function formes(v) {
  const r = DOUBLE.has(v) ? v + v.at(-1) : v, muet = /[^e]e$/.test(v), y = /[^aeiou]y$/.test(v);
  const ed = y ? v.slice(0, -1) + "ied" : /e$/.test(v) ? v + "d" : r + "ed", [passe, pp] = IRR[v] || [ed, ed];
  return { base: v, s: v === "be" ? "is" : v === "have" ? "has" : y ? v.slice(0, -1) + "ies" : /(s|x|ch|sh|o)$/.test(v) ? v + "es" : v + "s", passe, pp, ing: /ie$/.test(v) ? v.slice(0, -2) + "ying" : muet ? v.slice(0, -1) + "ing" : r + "ing", ed };
}
// question sur une forme : trois réponses plausibles, dont la faute classique
export function questionForme(v, type) {
  const f = formes(v), bon = f[type], leurres = { passe: [f.ed, f.pp, v, f.ing], s: [v, f.ing, f.passe], ing: [v, f.s, f.passe], pp: [f.ed, f.passe, v, f.ing] }[type];
  return { bon, o: [bon, ...[...new Set(leurres)].filter(x => x !== bon).slice(0, 2)], f };
}

/* ---------- correction ---------- */
export const norme = s => String(s).toLowerCase().replace(/[’`´]/g, "'").replace(/[.,!?;:"«»“”()]/g, " ").replace(/\s+/g, " ").trim();
export function distance(a, b) {
  let p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const q = [i];
    for (let k = 1; k <= b.length; k++) q[k] = Math.min(p[k] + 1, q[k - 1] + 1, p[k - 1] + (a[i - 1] === b[k - 1] ? 0 : 1));
    p = q;
  }
  return p[b.length];
}
export const morceaux = e => e.split("*");                                    // les indices impairs sont le mot visé
export const cible = m => morceaux(m.e).filter((_, i) => i % 2).join(" ");
export const phrase = m => m.e.replaceAll("*", "");
export function corriger(saisie, m) {
  const b = norme(cible(m)), a = b.startsWith("to ") ? norme(saisie) : norme(saisie).replace(/^to /, "");
  if (a === b || a && oralise(a) === oralise(b)) return { note: 3 };   // « do not » vaut « don't »
  if (a === norme(m.w)) return { note: 2, quoi: "forme" };
  if (b.length === 4 && a[0] === b[0] && a.length > 2 && distance(a, b) === 1) return { note: 2, quoi: "faute" };
  if (b.length >= 5 && distance(a, b) <= (b.length >= 8 ? 2 : 1)) return { note: 2, quoi: "faute" };
  return { note: 1 };
}

/* ---------- oral : on juge les mots prononcés, jamais l'orthographe ---------- */
const NB = "zero one two three four five six seven eight nine ten eleven twelve".split(" ");
export const oralise = s => norme(s).replace(/-/g, " ").replace(/\bcan't\b|\bcannot\b/g, "can not").replace(/\bwon't\b/g, "will not").replace(/n't\b/g, " not")
  .replace(/'m\b/g, " am").replace(/'re\b/g, " are").replace(/'ve\b/g, " have").replace(/'ll\b/g, " will").replace(/'d\b/g, " would").replace(/'s\b/g, " is")
  .replace(/\bgonna\b/g, "going to").replace(/\bwanna\b/g, "want to").replace(/\b\d+\b/g, n => NB[n] || n).replace(/\s+/g, " ").trim();
// dits : les transcriptions possibles. Juste si le mot visé est prononcé et si la moitié du reste y est.
export function entendre(dits, m) {
  const visee = [oralise(cible(m)), oralise(m.w)], mots = phrase(m).split(" ");
  let mieux = { ok: false, mots: mots.map(w => [w, false]), n: -1 };
  for (const d of dits) {
    const t = ` ${oralise(d)} `, dit = t.trim().split(" ");
    const la = w => oralise(w).split(" ").every(x => dit.some(y => y === x || x.length > 4 && distance(x, y) === 1));
    const r = mots.map(w => [w, la(w)]), n = r.filter(x => x[1]).length;
    const ok = visee.some(la) && n >= mots.length / 2;
    if (ok > mieux.ok || ok === mieux.ok && n > mieux.n) mieux = { ok, mots: r, n };
  }
  return mieux;
}
// test oral : chaque groupe d'idées doit être présent, avec plusieurs formulations admises
export const compris = (dits, groupes) => dits.some(d => groupes.every(g => g.split("|").some(o => ` ${oralise(d)}`.includes(" " + o))));
export const niveauOral = ok => NIVEAUX[borne(Math.ceil(ok / 2) - 1, 0, 4)];

/* ---------- test de niveau ---------- */
// bandes : [{oui, sur}] par tranche de 1000 mots ; faux : {oui, sur} ; sens et phrases : {ok, sur}
const SEUILS = [1500, 2500, 3250, 3750, 4500];          // Milton & Alexiou (2009), sur 5000 mots
export const NIVEAUX = ["A1", "A2", "B1", "B2", "C1", "C2"];
export function evaluer({ bandes, faux, sens, phrases }) {
  const fa = faux.sur ? faux.oui / faux.sur : 0;
  const parts = bandes.map(b => b.sur && fa < 1 ? borne((b.oui / b.sur - fa) / (1 - fa), 0, 1) : 0);
  const honnete = sens.sur ? 0.6 + 0.4 * borne((sens.ok / sens.sur - 0.25) / 0.75, 0, 1) : 1;
  const v = Math.round(parts.reduce((a, b) => a + b, 0) * 1000 * honnete / 50) * 50;
  const iv = SEUILS.filter(s => v >= s).length, ip = borne(Math.ceil(phrases.ok / 2) - 1, 0, 4);
  return { v, parts: parts.map(p => +p.toFixed(2)), niv: NIVEAUX[Math.floor((iv + ip) / 2)], f: Math.round(v * 0.8) };
}

/* ---------- fusion de deux appareils : on garde toujours le plus récent, mot par mot ---------- */
export function fusionner(a, b) {
  const reset = Math.max(a.reset || 0, b.reset || 0), o = { ...vide(), reset };
  for (const s of [a, b]) {
    for (const [w, c] of Object.entries(s.cards || {})) if (c.t > reset && (!o.cards[w] || c.t > o.cards[w].t)) o.cards[w] = c;
    for (const [d, v] of Object.entries(s.days || {})) if (v.t > reset) {
      const p = o.days[d]; if (!p) { o.days[d] = v; continue; }
      const m = { ...p.m }; for (const [k, n] of Object.entries(v.m || {})) m[k] = Math.max(m[k] || 0, n);
      const c = { ...p.c }; for (const [k, n] of Object.entries(v.c || {})) c[k] = Math.max(c[k] || 0, n);
      o.days[d] = { n: Math.max(p.n, v.n), t: Math.max(p.t, v.t), ...(p.m || v.m ? { m } : {}), ...(p.c || v.c ? { c } : {}), ...(p.s || v.s ? { s: Math.max(p.s || 0, v.s || 0) } : {}), ...(p.v || v.v ? { v: (p.v?.[1] || 0) >= (v.v?.[1] || 0) ? p.v : v.v } : {}) };
    }
    for (const [w, c] of Object.entries(s.g || {})) if (c.t > reset && (!o.g[w] || c.t > o.g[w].t)) o.g[w] = c;
    for (const [d, x] of Object.entries(s.b || {})) if (x.t > reset && (!o.b[d] || x.t > o.b[d].t)) o.b[d] = x;
    if ((s.reset || 0) >= reset) o.rec = Math.max(o.rec, s.rec || 0);
    for (const m of s.x || []) if (!o.x.some(y => y.w === m.w)) o.x.push(m);
    if (s.test && s.test.at > reset && (!o.test || s.test.at > o.test.at)) o.test = s.test;
    if (s.oral && s.oral.at > reset && (!o.oral || s.oral.at > o.oral.at)) o.oral = s.oral;
    if (s.set && s.set.t >= o.set.t) o.set = s.set;
  }
  return o;
}
// l'état a contient-il quelque chose que b n'a pas encore ?
export const enAvance = (a, b) => (a.reset || 0) > (b.reset || 0) || (a.set?.t || 0) > (b.set?.t || 0) || (a.test?.at || 0) > (b.test?.at || 0) || (a.oral?.at || 0) > (b.oral?.at || 0)
  || (a.x || []).length > (b.x || []).length
  || Object.entries(a.b || {}).some(([d, x]) => x.t > (b.b?.[d]?.t || 0))
  || (a.rec || 0) > (b.rec || 0) || Object.entries(a.g || {}).some(([w, c]) => c.t > (b.g?.[w]?.t || 0))
  || Object.entries(a.cards).some(([w, c]) => c.t > (b.cards?.[w]?.t || 0)) || Object.entries(a.days).some(([d, v]) => v.n > (b.days?.[d]?.n || 0) || Object.entries(v.m || {}).some(([k, n]) => n > (b.days?.[d]?.m?.[k] || 0)));
