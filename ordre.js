// La même phrase avec le moment placé ailleurs : « Every day I buy bread », « Morgen kan ik niet komen ». Aussi juste que le modèle, donc accepté.
// Prudent exprès : une seule proposition, un vrai sujet en tête, une liste fermée de moments. Dans le doute, rien n'est ajouté.
const JOURS = { en: "(?:mon|tues|wednes|thurs|fri|satur|sun)days?", nl: "(?:maan|dins|woens|donder|vrij|zater|zon)dag" };
const MOMENTS = {
  en: `(?:yesterday|tomorrow)(?: (?:morning|afternoon|evening|night))?|today|tonight|sometimes|right now|these days|at night|(?:every|last|next|this) (?:day|night|morning|afternoon|evening|week|weekend|month|year|spring|summer|fall|winter|${JOURS.en})|on ${JOURS.en}|in the (?:morning|afternoon|evening|spring|summer|fall|winter)|(?:once|twice) a (?:day|week|month|year)|after (?:work|school|dinner|lunch)`,
  nl: `(?:gisteren|morgen|overmorgen)(?:ochtend|middag|avond)?|vandaag|soms|vanavond|vanmorgen|vanochtend|vanmiddag|vannacht|straks|nu|(?:elke|iedere|deze|volgende|vorige) (?:dag|nacht|ochtend|middag|avond|week|maand|zomer|winter|keer|${JOURS.nl})|(?:elk|ieder|dit|volgend|vorig) (?:weekend|jaar)|(?:op )?${JOURS.nl}|in het weekend|in de (?:zomer|winter|lente|herfst|vakantie|ochtend|middag|avond)|'s (?:ochtends|morgens|middags|avonds|nachts)`
};
const LIENS = { en: /\b(?:if|that|when|because|who|which|where|what|why|how|but|and|or|so|before|until|while|since|than|as|let's|let|please|think|know|said|hope|guess|wish|bet|told|tell|say|says)\b/, nl: /\b(?:als|dat|die|omdat|want|maar|en|of|wie|wat|waar|waarom|hoe|toen|terwijl|voordat|nadat|totdat|zodat|dan|om|laten|laat)\b/ };
const SUJET_EN = /^(?:(?:i|you|he|she|we|they|it|there)(?:'\w+)?|(?:my|your|his|her|our|their|the|a|an|this|these|those) \w+(?:'s \w+)?|(?!(?:is|are|was|were|be|do|don't|see|stay|take|have|come|go|call|give|make|get|put|keep|try|sometimes)\b)[a-z]+) /;
const SUJET_NL = /^(?:(?:ik|jij|je|hij|ze|zij|we|wij|jullie|u|er|dit|het(?= (?:is|was|gaat|kan|zal|moet|wordt|regent|waait|sneeuwt|vriest|duurt|kost|blijft|heeft|werkt) ))|(?:mijn|jouw|zijn|haar|ons|onze|hun|de|het|een|deze) \w+)(?= |$)/;
const PREP = /(?:^| )(?:for|by|until|since|from|of|to|at|in|on|voor|van|tot|sinds|vanaf|na|op|om|tegen|naar)$/;   // « tickets for tonight », « zenuwachtig voor morgen » : le moment tient au mot d'avant
const COMPLEMENT = /^(?:het|je|me|hem|ons|jullie|u|ze)$/, AUTRE_SUJET = /^(?:ik|hij|we|wij|jij)$/;
const GARDE = /^(?:moet|weet|zit|eet|laat|vergeet|praat|staat|was|had)$/;   // avec « je » après lui, le verbe perd son -t, sauf si le -t est à lui
export function ordres(phrase, lg) {
  const brut = String(phrase); if (/[?,;:]|[.!] \S/.test(brut)) return [];
  const p = brut.toLowerCase().replace(/[’`´]/g, "'").replace(/[.,!"]/g, " ").replace(/\s+/g, " ").trim(), M = MOMENTS[lg], out = new Set(); if (LIENS[lg].test(p)) return [];
  if (lg === "en") {
    let x = p.match(new RegExp(`^(.+?) (${M})$`)); if (x && SUJET_EN.test(x[1] + " ") && x[1].includes(" ") && !PREP.test(x[1]) && !/ (?:is|are|was|were|be)$/.test(x[1])) out.add(`${x[2]} ${x[1]}`);
    x = p.match(new RegExp(`^(${M}) (.+)$`)); if (x && SUJET_EN.test(x[2] + " ")) out.add(`${x[2]} ${x[1]}`);
  } else {
    const s = p.match(SUJET_NL)?.[0];
    if (s) for (const x of p.matchAll(new RegExp(`(?<= )(${M})(?= |$)`, "g"))) {
      const avant = p.slice(s.length + 1, x.index).trim(); if (!avant || PREP.test(avant)) continue;
      const [v, ...r] = (avant + p.slice(x.index + x[0].length)).split(" "); if (AUTRE_SUJET.test(r[0]) || /^(?:je|jij)$/.test(s) && /t$/.test(v) && !GARDE.test(v)) continue; out.add([x[0], v, s, ...r].join(" "));
    }
    const x = p.match(new RegExp(`^(${M}) (\\w+) (.+)$`)), s2 = x && !/^het /.test(x[3]) && x[3].match(SUJET_NL)?.[0];
    if (s2 && !/^(?:je|jij)$/.test(s2)) { const r = x[3].slice(s2.length).trim().split(" ").filter(Boolean), c = COMPLEMENT.test(r[0]) ? [r.shift()] : []; if (r[0] !== "haar") out.add([s2, x[2], ...c, x[1], ...r].join(" ")); }
  }
  out.delete(p); return [...out];
}
