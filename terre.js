// La Terre de Mille : ~110 000 points, une lumière fixe avec un vrai côté nuit, une caméra de cinéma. WebGL2 sans bibliothèque.
// Les parcelles (une par mot) sont rangées dans l'ordre du voyage, voir ../contenu/terre.py

const RAD = Math.PI / 180, borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;
export const doux = x => { x = borne(x); return x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2; };          // départ et arrivée en douceur
export const pose = x => 1 - (1 - borne(x)) ** 4;                                                            // arrive vite, se pose lentement

const V_POINT = `#version 300 es
precision highp float;
layout(location=0) in vec3 p; layout(location=1) in vec2 pente; layout(location=2) in vec4 a; layout(location=3) in float parc;   // a : relief, nuit, trait, taille
uniform mat3 rot; uniform vec3 oeil, haut, avant, soleil, cEteint, cConnu, cNuit, cAppris; uniform vec4 vue; uniform float grain, foc, dpr, flou, net, sombre, appris, lus, temps, voile, part, plat;
uniform highp sampler2D mots;
out vec4 coul; out float doux;
void main(){
  float relief = a.x * .030 * (1. - plat);
  vec3 n = rot * p; relief *= smoothstep(.04, .42, dot(n, normalize(oeil - n))); vec3 q = n * (1. + relief), d = q - oeil;
  float z = dot(d, avant);
  vec2 e = vec2(d.x, dot(d, haut)) * foc / z;
  gl_Position = vec4((e.x + vue.z) / vue.x * 2., (e.y - vue.w) / vue.y * 2., 0., 1.);
  float face = dot(n, normalize(-d));                                  // 1 au centre, 0 à l'horizon
  if (z < .02 || face < .015) { gl_Position = vec4(9., 9., 9., 1.); gl_PointSize = 0.; return; }
  // lumière : le jour, la pente du relief et la nuit
  vec3 est = normalize(cross(vec3(0., 1., 0.), p)), nord = cross(p, est);
  vec3 nr = rot * normalize(p - (est * pente.x + nord * pente.y) * 1.5);
  float h = dot(n, soleil), jour = smoothstep(-.10, .34, h), ombre = clamp(.16 + 1.08 * dot(nr, soleil), 0., 1.25);
  vec4 m = parc < 0. ? vec4(0.) : texelFetch(mots, ivec2(int(parc), 0), 0);   // r mémoire, g ordre d'allumage
  bool ap = parc >= 0. && parc < appris, co = parc >= 0. && parc < lus;
  float t = m.g > 0. ? temps - (m.g * 255. - 1.) * voile : 9.;          // depuis combien de temps ce morceau s'allume
  float feu = ap ? smoothstep(0., .28, t) : 0., eclat = ap ? exp(-max(t, 0.) * 3.2) * step(0., t) * step(t, 8.) : 0.;
  float trait = a.z > .5 ? 1. : 0.;
  vec3 terre = co ? cConnu : cEteint;
  float force = (co ? .50 : .44) + trait * (co ? .34 : .40) + a.x * .55;
  vec3 c = terre * force * ombre * jour * 1.2 + terre * (co ? .10 : .075) * (1. + trait);
  c += cNuit * a.y * a.y * (1. - jour) * (co ? 1.35 : .75);              // les villes, côté nuit
  vec3 vert = cAppris * (mix(.55, 1., m.r) * mix(.72, 1.12 * min(ombre, 1.08), jour)) ;
  c = mix(c * (1. - sombre), vert, feu) + cAppris * eclat * .9;
  float bord = smoothstep(.0, .42, face);
  float taille = a.w * grain * dpr * mix(.72, 1., bord) * foc / z * .00190 * (1. + trait * .10 + feu * .16 + eclat * .7) + .26 * dpr;
  float cercle = abs(z - net) / net * flou * foc * .020 * dpr;           // mise au point : un point hors de la zone nette s'étale
  float R = taille + cercle; gl_PointSize = min(R * 2., 120.);
  coul = vec4(c, 1.) * mix(.25, 1., bord) * smoothstep(.05, .22, face) * min(1., (taille * taille) / (R * R) * 1.6 + .04 * step(.5, cercle)) * part; doux = clamp(cercle / taille, 0., 1.);
}`;
const F_POINT = `#version 300 es
precision mediump float; in vec4 coul; in float doux; out vec4 o;
void main(){ float r = length(gl_PointCoord - .5) * 2.; float a = smoothstep(1., mix(.45, .80, doux), r); if (a <= 0.) discard; o = coul * a; o.a = min(1., a * coul.a); }`;
const V_VILLE = `#version 300 es
precision highp float; layout(location=0) in vec3 p; uniform mat3 rot; uniform vec3 oeil, haut, avant; uniform vec4 vue; uniform float foc, dpr, total, eveil, sombre, heure, grain; out float force;
void main(){ vec3 n = rot * p, d = n - oeil; float z = dot(d, avant), face = dot(n, normalize(-d)); vec2 e = vec2(d.x, dot(d, haut)) * foc / z;
  gl_Position = vec4((e.x + vue.z) / vue.x * 2., (e.y - vue.w) / vue.y * 2., 0., 1.); float i = float(gl_VertexID), s = i > total - 1.5 ? eveil : 9.;
  float ne = smoothstep(0., .35, s), eclat = exp(-max(s, 0.) * 1.7) * step(0., s), vit = 1. + .10 * sin(heure * 1.7 + i * 2.4);
  if (z < .02 || face < .02 || ne <= 0.) { gl_Position = vec4(9., 9., 9., 1.); gl_PointSize = 0.; return; }
  gl_PointSize = dpr * grain * (1. + 2. * eclat) * clamp(pow(foc / z / 900., .30), .72, 1.7); force = ne * vit * (1. + eclat * 1.2) * smoothstep(.02, .30, face); }`;
const F_VILLE = `#version 300 es
precision mediump float; in float force; uniform vec3 cAppris; out vec4 o;
void main(){ float r = length(gl_PointCoord - .5) * 2., bord = smoothstep(1., .55, r), c = smoothstep(.20, .09, r), h = exp(-r * r * 7.) * .55; o = vec4(vec3(1., .97, .90) * c + mix(cAppris, vec3(1.), .30) * h, c + h * .35) * bord * min(force, 1.6); }`;
const V_CIEL = `#version 300 es
precision highp float; const vec2 c[3] = vec2[3](vec2(-1.,-1.), vec2(3.,-1.), vec2(-1.,3.)); void main(){ gl_Position = vec4(c[gl_VertexID], 0., 1.); }`;
const F_CIEL = `#version 300 es
precision highp float; uniform vec4 vue; uniform vec3 oeil, haut, avant, soleil, cMer, cAir; uniform float foc, dpr, sombre, air, neon, reflet, serre; out vec4 o;
float bruit(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  vec2 e = gl_FragCoord.xy / dpr - vue.xy * .5 - vec2(vue.z, -vue.w);
  vec3 d = normalize(avant * foc + vec3(1., 0., 0.) * e.x + haut * e.y);
  float b = dot(oeil, d), c2 = dot(oeil, oeil) - b * b, D = 1. - c2; vec4 r = vec4(0.);
  float px = 1.5 * sqrt(max(dot(oeil, oeil) - 1., .02)) / foc;          // un pixel, à la distance du bord : bord net et sans escalier
  float dedans = smoothstep(-px, px, 1. - sqrt(max(c2, 0.)));
  if (dedans > 0.) {
    vec3 n = normalize(oeil + d * (-b - sqrt(max(D, 0.))));
    float h = dot(n, soleil), jour = smoothstep(-.16, .5, h), bord = pow(1. - clamp(dot(n, -d), 0., 1.), 3.2);
    vec3 m = cMer * (.42 + jour * 1.0);
    float rf = pow(max(dot(reflect(d, n), soleil), 0.), 22.); m += cAir * rf * .17 * jour * (1. - neon * .75);             // reflet du soleil sur la mer
    m += cAir * bord * (.10 + 1.05 * smoothstep(-.25, .65, h));          // l'air s'épaissit vers l'horizon
    r = vec4(m * (1. - sombre * .55), 1.) * dedans;
  }
  float hors = sqrt(max(c2, 0.)) - 1.;
  if (hors > -px * 7.) { vec3 n = normalize(oeil - d * b); float h = smoothstep(-.35, .85, dot(n, soleil)), k = max(hors, 0.) * serre, kk = hors / px;
    float g = (exp(-k * 34.) * .85 + exp(-k * 8.) * .20) * h * air * (1. - sombre * .5) * (1. - dedans); g *= smoothstep(-1.6, .2, kk); r += vec4(cAir * g * 1.0, g * .5);
    float vif = h * (1. - sombre * .5), an = atan(dot(n, vec3(1., 0., 0.)), dot(n, haut)), pas = an - reflet, gl = exp(-pas * pas * 42.);   // le reflet : une clarté qui voyage le long du bord
    float net = smoothstep(-1.6, .2, kk), fil = exp(-kk * kk * 2.3), corps = exp(-k * 62.) * net + exp(-kk * kk * .17) * .46, halo = exp(-k * 9.) * net, large = exp(-k * 3.2) * net;
    vec3 l = mix(cAir, vec3(1.), .80) * fil * (1.5 + gl * 1.5) + cAir * (corps * (.46 + gl * .9) + halo * (.34 + gl * .26) + large * .12); float q = neon * vif; l = (1. - exp(-l * 1.35)) * .95;
    r += vec4(l * q, min(1., (fil + corps * .7 + halo * .32) * q)); }
  r.rgb += (bruit(gl_FragCoord.xy) - .5) / 170. * r.a; o = r;             // un grain invisible évite les bandes dans les dégradés
}`;

const PALETTES = {
  violet: { cMer: [.012, .008, .024], cAir: [.56, .25, 1.0], cEteint: [.40, .34, .60], cConnu: [.94, .90, 1.0], cNuit: [1, .86, .80], cAppris: [1, .70, .26] },
  bleu: { cMer: [.006, .012, .028], cAir: [.16, .42, 1.0], cEteint: [.32, .40, .62], cConnu: [.90, .95, 1.0], cNuit: [1, .88, .78], cAppris: [1, .70, .26] },
  or: { cMer: [.016, .012, .010], cAir: [1.0, .60, .22], cEteint: [.46, .42, .40], cConnu: [.74, .70, .64], cNuit: [1, .88, .70], cAppris: [1, .68, .22] },
  delft: { cMer: [.005, .010, .026], cAir: [.17, .43, 1.0], cEteint: [.42, .50, .70], cConnu: [.92, .96, 1.0], cNuit: [1, .88, .74], cAppris: [1, .47, .10] },
  argent: { cMer: [.012, .013, .016], cAir: [.42, .46, .55], cEteint: [.50, .52, .57], cConnu: [1, 1, 1], cNuit: [1, .90, .75], cAppris: [1, .70, .26] },
};

export async function creerTerre(base = "./") {
  const cv = document.createElement("canvas"); cv.className = "terre"; cv.setAttribute("aria-hidden", "true");
  const gl = cv.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const [voy, img] = await Promise.all([fetch(base + "voyage.json").then(r => r.json()), new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = base + "terre.png"; })]);
  // ---------- lecture des points ----------
  const k = document.createElement("canvas"); k.width = img.width; k.height = img.height; const c2 = k.getContext("2d", { willReadFrequently: true, colorSpace: "srgb" }); c2.drawImage(img, 0, 0);
  const px = c2.getImageData(0, 0, img.width, img.height).data, N = voy.points, P = voy.parcelles, pos = new Float32Array(N * 3), pente = new Int8Array(N * 2), att = new Uint8Array(N * 4), parc = new Float32Array(N), centres = new Float32Array(P * 3), o = new Uint8Array(12);
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < 12; j++) o[j] = px[(i * 4 + (j / 3 | 0)) * 4 + j % 3];
    const lon = ((o[0] << 8 | o[1]) / 65535 * 360 - 180) * RAD, lat = ((o[2] << 8 | o[3]) / 65535 * 180 - 90) * RAD, q = o[6] << 8 | o[7], x = Math.cos(lat) * Math.sin(lon), y = Math.sin(lat), z = Math.cos(lat) * Math.cos(lon);
    pos.set([x, y, z], i * 3); pente[i * 2] = o[8] - 128; pente[i * 2 + 1] = o[9] - 128; att.set([o[4], o[5], o[10] ? 255 : 0, o[11]], i * 4); parc[i] = q === 65535 ? -1 : q;
    if (lat > 59.5 * RAD && lon > -74 * RAD && lon < -11 * RAD && !(lat < 67 * RAD && lon > -25 * RAD)) att[i * 4] *= .22;
    if (q < P) { centres[q * 3] += x; centres[q * 3 + 1] += y; centres[q * 3 + 2] += z; }
  }
  for (let q = 0; q < P; q++) { const n = Math.hypot(centres[q * 3], centres[q * 3 + 1], centres[q * 3 + 2]) || 1; for (let j = 0; j < 3; j++) centres[q * 3 + j] /= n; }
  k.width = 0;
  // ---------- programmes ----------
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
  const A = prog(V_CIEL, F_CIEL), B = prog(V_POINT, F_POINT), Vi = prog(V_VILLE, F_VILLE), vide = gl.createVertexArray(), vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  [[pos, 3, gl.FLOAT, false], [pente, 2, gl.BYTE, true], [att, 4, gl.UNSIGNED_BYTE, true], [parc, 1, gl.FLOAT, false]].forEach(([d, n, t, norm], i) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, t, norm, 0, 0); });
  const tex = gl.createTexture(), mots = new Uint8Array(P * 4); gl.bindTexture(gl.TEXTURE_2D, tex); for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, f, gl.NEAREST);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  // ---------- un jeu de morceaux par langue : le monde, ou un pays en détail ----------
  const phares = (P, pos, att, parc, N) => { const m = new Float32Array(P).fill(-1), f = new Float32Array(P * 3); for (let i = 0; i < N; i++) { const q = parc[i], l = att[i * 4 + 1]; if (q >= 0 && q < P && l > m[q]) { m[q] = l; for (let j = 0; j < 3; j++) f[q * 3 + j] = pos[i * 3 + j]; } } return { lumiere: m, phare: f }; };
  const monde = { P, centres, voy, N, vao, tex, mots, appris: 0, lus: 0, ...phares(P, pos, att, parc, N) }; let ici = monde, dernier = null, part = 0, but = 0, bordure = null, dehors = 0, nv = 0;
  const vaoV = gl.createVertexArray(), tamponV = gl.createBuffer(); gl.bindVertexArray(vaoV); gl.bindBuffer(gl.ARRAY_BUFFER, tamponV); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
  async function detail(nomV, nomI) {
    const [v, im] = await Promise.all([fetch(base + nomV).then(r => r.json()), new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = base + nomI; })]);
    const k = document.createElement("canvas"); k.width = im.width; k.height = im.height; const c = k.getContext("2d", { willReadFrequently: true, colorSpace: "srgb" }); c.drawImage(im, 0, 0);
    const d = c.getImageData(0, 0, im.width, im.height).data, n = v.points, Q = v.parcelles, [o1, s1, e1, n1] = v.fenetre, p = new Float32Array(n * 3), pe = new Int8Array(n * 2), a = new Uint8Array(n * 4), pa = new Float32Array(n), ce = new Float32Array(Q * 3), o = new Uint8Array(9);
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < 9; j++) o[j] = d[(i * 3 + (j / 3 | 0)) * 4 + j % 3];
      const lon = ((o[0] << 8 | o[1]) / 65535 * (e1 - o1) + o1) * RAD, lat = ((o[2] << 8 | o[3]) / 65535 * (n1 - s1) + s1) * RAD, q = o[4] << 8 | o[5], x = Math.cos(lat) * Math.sin(lon), y = Math.sin(lat), z = Math.cos(lat) * Math.cos(lon), loin = o[7] & 127;
      p.set([x, y, z], i * 3); a.set([loin ? 0 : 105, loin ? o[6] * .55 : o[6], o[7] & 128 ? 255 : 0, [27, 30, 47, 72][loin]], i * 4); pa[i] = q === 65535 ? -1 : q; if (q < Q) { ce[q * 3] += x; ce[q * 3 + 1] += y; ce[q * 3 + 2] += z; }
    }
    for (let q = 0; q < Q; q++) { const m = Math.hypot(ce[q * 3], ce[q * 3 + 1], ce[q * 3 + 2]) || 1; for (let j = 0; j < 3; j++) ce[q * 3 + j] /= m; }
    k.width = 0; const va = gl.createVertexArray(); gl.bindVertexArray(va);
    [[p, 3, gl.FLOAT, false], [pe, 2, gl.BYTE, true], [a, 4, gl.UNSIGNED_BYTE, true], [pa, 1, gl.FLOAT, false]].forEach(([x, m, ty, norm], i) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, x, gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, m, ty, norm, 0, 0); });
    // les points du globe : d'abord ceux du dehors, puis ceux de la fenêtre, qui s'effacent quand le détail arrive
    const la = i => { const la1 = Math.asin(pos[i * 3 + 1]) / RAD, lo = Math.atan2(pos[i * 3], pos[i * 3 + 2]) / RAD; return lo > o1 && lo < e1 && la1 > s1 && la1 < n1; }, hors = [], dans = []; for (let i = 0; i < N; i++) (la(i) ? dans : hors).push(i);
    gl.bindVertexArray(vao); bordure = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bordure); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array([...hors, ...dans]), gl.STATIC_DRAW); dehors = hors.length; gl.bindVertexArray(null);
    const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, f, gl.NEAREST);
    const mo = new Uint8Array(Q * 4).fill(0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, Q, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, mo);
    return { P: Q, centres: ce, voy: v, N: n, vao: va, tex: tx, mots: mo, appris: 0, lus: 0, ...phares(Q, p, a, pa, n) };
  }

  // ---------- état ----------
  // lon, lat : point du globe face à nous ; d : distance de l'œil à ce point ; inc : inclinaison vers l'horizon ; x, y : décalage à l'écran ; r : focale / largeur
  const T = { cv, voy, cam: { lon: 0, lat: 30, d: 2.2, inc: 0, x: 0, y: 0, r: 1 }, soleil: [-.52, .44, .74], sombre: 0, flou: 0, temps: 99, pas: .2, appris: 0, lus: 0, palette: "argent", derive: 0, neon: 0, reflet: -9, image: null, centres, parcelles: P };
  let pasT = 0, w = 0, h = 0, dpr = 1, plafond = 2, prec = 0, lent = 0, n = 0;
  // nom : « monde » ou un pays en détail, chargé une seule fois ; direct : sans fondu
  const jeux = { monde }; T.preparer = (nom, v, i) => Promise.resolve(jeux[nom] ||= detail(v, i).then(j => jeux[nom] = j).catch(e => { delete jeux[nom]; throw e; }));
  T.montrer = (nom, direct) => { const j = jeux[nom]; if (!j || j.then) return false; ici = j; if (j !== monde) dernier = j; but = j === monde ? 0 : 1; if (direct) part = but; T.voy = j.voy; T.parcelles = j.P; T.centres = j.centres; T.lumiere = j.lumiere; T.phare = j.phare; T.appris = j.appris; T.lus = j.lus; T.villes([]); return true; };
  // les villes allumées, dans l'ordre : la dernière peut s'éveiller (T.eveil, en secondes)
  T.eveil = 9; T.villes = l => { nv = l.length; const f = new Float32Array(nv * 3); l.forEach((q, i) => { for (let j = 0; j < 3; j++) f[i * 3 + j] = ici.phare[q * 3 + j]; }); gl.bindBuffer(gl.ARRAY_BUFFER, tamponV); gl.bufferData(gl.ARRAY_BUFFER, f, gl.DYNAMIC_DRAW); };
  T.lumiere = monde.lumiere; T.phare = monde.phare;
  T.etat = ({ appris, lus, memoire = [], ordre = [] }) => {
    const { mots, P, tex } = ici; T.appris = ici.appris = appris; T.lus = ici.lus = lus; mots.fill(0); for (let i = 0; i < P; i++) { mots[i * 4] = Math.round((memoire[i] ?? 1) * 255); mots[i * 4 + 1] = ordre[i] || 0; }
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, P, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, mots);
  };
  T.etat({ appris: 0, lus: 0 });
  T.taille = () => { const b = cv.parentNode?.getBoundingClientRect(); if (!b?.width) return; w = b.width; h = b.height; dpr = Math.min(plafond, devicePixelRatio || 1); const W = Math.round(w * dpr), H = Math.round(h * dpr); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } };
  // position d'une direction du globe : longitude et latitude
  T.lieu = v => ({ lon: Math.atan2(v[0], v[2]) / RAD, lat: Math.asin(borne(v[1], -1, 1)) / RAD });
  T.centre = l => { const s = [0, 0, 0]; for (const q of l) for (let j = 0; j < 3; j++) s[j] += T.centres[q * 3 + j]; const m = Math.hypot(...s) || 1; return T.lieu(s.map(x => x / m)); };
  const cadre = () => { const c = T.cam, i = c.inc * RAD, s = Math.sin(i), k = Math.cos(i); return { avant: [0, s, -k], haut: [0, k, s], oeil: [0, -s * c.d, 1 + k * c.d], foc: c.r * w }; };
  const rotation = () => { const a = -T.cam.lon * RAD, b = T.cam.lat * RAD, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b); return [ca, sb * sa, -cb * sa, 0, cb, sb, sa, -sb * ca, cb * ca]; };   // colonnes
  // q : un morceau de pays, ou [longitude, latitude]
  T.projeter = q => { const R = rotation(), f = cadre(), v = Array.isArray(q) ? [Math.cos(q[1] * RAD) * Math.sin(q[0] * RAD), Math.sin(q[1] * RAD), Math.cos(q[1] * RAD) * Math.cos(q[0] * RAD)] : [0, 1, 2].map(j => T.centres[q * 3 + j]), g = [0, 1, 2].map(l => R[l] * v[0] + R[3 + l] * v[1] + R[6 + l] * v[2]), d = g.map((x, j) => x - f.oeil[j]), z = d[0] * f.avant[0] + d[1] * f.avant[1] + d[2] * f.avant[2], y = d[0] * f.haut[0] + d[1] * f.haut[1] + d[2] * f.haut[2]; return { x: w / 2 + d[0] * f.foc / z + T.cam.x * w, y: h / 2 - y * f.foc / z + T.cam.y * h, z }; };
  T.lever = (v, fixe) => { const R = rotation(), f = cadre(), g = fixe ? v : [0, 1, 2].map(l => R[l] * v[0] + R[3 + l] * v[1] + R[6 + l] * v[2]), d = g.map((x, j) => x - f.oeil[j]), z = d[0] * f.avant[0] + d[1] * f.avant[1] + d[2] * f.avant[2], y = d[0] * f.haut[0] + d[1] * f.haut[1] + d[2] * f.haut[2];
    const l = Math.hypot(...d), u = d.map(x => x / l), b = -(u[0] * f.oeil[0] + u[1] * f.oeil[1] + u[2] * f.oeil[2]), c2 = Math.hypot(...f.oeil) ** 2 - b * b, cache = c2 < 1 && b - Math.sqrt(1 - c2) < l - .004; return { x: w / 2 + d[0] * f.foc / z + T.cam.x * w, y: h / 2 - y * f.foc / z + T.cam.y * h, la: !cache, z }; };
  T.dessiner = () => {
    if (!w) return; const f = cadre(), c = PALETTES[T.palette], m = Math.hypot(...T.soleil), so = T.soleil.map(x => x / m);
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const commun = ({ p, u }) => { gl.useProgram(p); gl.uniform4f(u.vue, w, h, T.cam.x * w, T.cam.y * h); gl.uniform1f(u.foc, f.foc); gl.uniform1f(u.dpr, dpr); gl.uniform1f(u.sombre, T.sombre); for (const x of ["oeil", "haut", "avant"]) gl.uniform3fv(u[x], f[x]); gl.uniform3fv(u.soleil, so); for (const x in c) if (u[x]) gl.uniform3fv(u[x], c[x]); };
    commun(A); gl.uniform1f(A.u.air, T.neon ? .55 : 1); gl.uniform1f(A.u.neon, T.neon); gl.uniform1f(A.u.reflet, T.reflet); gl.uniform1f(A.u.serre, 1 + part * (borne((.62 / T.cam.d) ** .85, 1, 5) - 1)); gl.bindVertexArray(vide); gl.drawArrays(gl.TRIANGLES, 0, 3);
    commun(B); gl.uniformMatrix3fv(B.u.rot, false, rotation()); gl.uniform1f(B.u.flou, T.flou); gl.uniform1f(B.u.net, T.cam.d); gl.uniform1f(B.u.temps, T.temps); gl.uniform1f(B.u.voile, T.pas); gl.uniform1i(B.u.mots, 0); part += (but - part) * Math.min(1, pasT * 3.2); if (Math.abs(but - part) < .01) part = but;
    const lot = (j, p, trace) => { gl.uniform1f(B.u.appris, j.appris); gl.uniform1f(B.u.lus, j.lus); gl.uniform1f(B.u.part, p); gl.uniform1f(B.u.plat, j === monde ? 0 : 1); gl.uniform1f(B.u.grain, j === monde ? 1 - part * .56 : 1); gl.bindTexture(gl.TEXTURE_2D, j.tex); gl.bindVertexArray(j.vao); trace(); };
    if (!part) lot(monde, 1, () => gl.drawArrays(gl.POINTS, 0, N));
    else { lot(monde, 1, () => gl.drawElements(gl.POINTS, dehors, gl.UNSIGNED_INT, 0)); if (part < 1) lot(monde, 1 - part, () => gl.drawElements(gl.POINTS, N - dehors, gl.UNSIGNED_INT, dehors * 4)); lot(dernier, part, () => gl.drawArrays(gl.POINTS, 0, dernier.N)); }
    if (nv) { commun(Vi); gl.uniformMatrix3fv(Vi.u.rot, false, rotation()); gl.uniform1f(Vi.u.total, nv); gl.uniform1f(Vi.u.grain, ici === monde ? 23 : 15); gl.uniform1f(Vi.u.eveil, T.eveil); gl.uniform1f(Vi.u.heure, performance.now() / 1000 % 1000); gl.bindVertexArray(vaoV); gl.drawArrays(gl.POINTS, 0, nv); }
  };
  let vu = true, demi = false; new IntersectionObserver(e => vu = e.at(-1).isIntersecting).observe(cv);
  (function boucle(t) {
    if (T.mort) return; requestAnimationFrame(boucle); if (!cv.isConnected || !vu || T.pause) { prec = 0; return; }
    if (T.repos && (demi = !demi)) return;                                  // globe au repos : une image sur deux, la batterie dit merci
    const dt = prec ? Math.min(.05, (t - prec) / 1000) : 0;
    if (!T.repos && prec && t - prec > 26 && t - prec < 90) lent++; if (++n === 90) { if (lent > 45 && plafond > 1.25) { plafond = 1.25; T.taille(); } n = lent = 0; }    // téléphone qui peine : moins de pixels, même dessin
    prec = t; pasT = dt; T.image?.(t / 1000, dt); T.dessiner();
  })(0);
  return T;
}
