// La vue à la troisième personne : décor en volume, lumières, caméra derrière le personnage.
// Le monde du jeu est à plat (x, y). Ici, x reste x, y devient z, et la hauteur est y.
import * as THREE from '../libs/three.module.min.js';
import { faireMonde, cadrer, ZONES, T, W, H, LARG, HAUT, OBJETS, VUE, rayon, hasard, voit } from './monde.js';
import { personnage, NB_PERSOS, main3D, lanterne, meuble3D, gardien3D, dame3D, mannequin3D, Moule } from './modeles.js';
import { poser, DUREE, dureeDe } from './emotes.js';
import { INFOS2 } from './modeles2.js';
import { solDe, etoile } from './dessin.js';
const PI = Math.PI, MUR = 118, PORTE = 92;
// La petite planète : le monde se courbe avec la distance. La courbure voyage dans une case inutilisée de la caméra,
// ce qui la rend valable pour toutes les matières d'un coup.
const COURBE = 'mat4 pmc = projectionMatrix; float cb = pmc[0][3]; pmc[0][3] = 0.; mvPosition.y -= cb * mvPosition.z * mvPosition.z; gl_Position = pmc * mvPosition;';
if (!THREE.ShaderChunk.project_vertex.includes('gl_Position = projectionMatrix * mvPosition;')) console.warn('courbure indisponible');
THREE.ShaderChunk.project_vertex = THREE.ShaderChunk.project_vertex.replace('gl_Position = projectionMatrix * mvPosition;', COURBE);
THREE.ShaderLib.sprite.vertexShader = THREE.ShaderLib.sprite.vertexShader.replace('gl_Position = projectionMatrix * mvPosition;', COURBE);
let courbure = 0;

let rendu, sc, cam, ambiance, soleil, lampe, moiLum, carte = null, graine = -1, zoneA = null, ombres = true, LL = 0, HH = 0;
const acteurs = new Map(), v3 = new THREE.Vector3();
// Matières partagées. Le contour noir est la même forme, un peu gonflée et vue de l'intérieur.
let toon, fantome, contour, STYLES, styleActuel = 'dessin', filtre, tampon, petit, brouille = 0;
function appliquer(s) { const k = STYLES[s] || STYLES.dessin; styleActuel = STYLES[s] ? s : 'dessin'; toon = k.plein; contour = k.trait; }
function matieres() {
  const g = new THREE.DataTexture(new Uint8Array([95, 175, 255]), 3, 1, THREE.RedFormat); g.minFilter = g.magFilter = THREE.NearestFilter; g.needsUpdate = true;
  toon = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: g }); fantome = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: g, transparent: true, opacity: .32, depthWrite: false });
  contour = new THREE.MeshBasicMaterial({ color: '#120f12', side: THREE.BackSide });
  contour.onBeforeCompile = s => { s.vertexShader = 'attribute vec3 lisse;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + lisse * .95;'); };
  // Horreur : matières mates et réalistes, sans contour. Néon : tout est noir, seuls les contours brillent.
  const rien = new THREE.MeshBasicMaterial(); rien.visible = false;
  const vif = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide }); vif.onBeforeCompile = s => { s.vertexShader = 'attribute vec3 lisse;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + lisse * 1.5;'); s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n float mx = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)); diffuseColor.rgb = pow(diffuseColor.rgb / max(mx, .02), vec3(1.5)) * 1.15;'); };
  const sombre = new THREE.MeshLambertMaterial({ vertexColors: true }); sombre.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = diffuseColor.rgb * .16 + vec3(.004, .008, .03);'); };
  STYLES = { dessin: { plein: toon, trait: contour }, horreur: { plein: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .72, metalness: .04 }), trait: rien }, neon: { plein: sombre, trait: vif } }; for (const k of ['arcade', 'surveillance', 'reve', 'noir', 'planete', 'muet']) STYLES[k] = STYLES.dessin; for (const k of ['train', 'mer', 'peinture', 'ecole']) STYLES[k] = STYLES.dessin; STYLES.thermique = { plein: new THREE.MeshLambertMaterial({ vertexColors: true }), trait: rien }; STYLES.argile = { plein: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .58 }), trait: rien };
  // Le filtre passe sur toute l'image : vieille caméra pour l'horreur, halo pour le néon.
  tampon = new THREE.WebGLRenderTarget(8, 8, { type: rendu.extensions.has('EXT_color_buffer_float') || rendu.extensions.has('EXT_color_buffer_half_float') ? THREE.HalfFloatType : THREE.UnsignedByteType, samples: 2, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  petit = new THREE.WebGLRenderTarget(8, 8, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const mf = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { im: { value: tampon.texture }, t: { value: 0 }, peur: { value: 0 }, mode: { value: 0 }, res: { value: new THREE.Vector2(1, 1) } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `
    varying vec2 u; uniform sampler2D im; uniform float t, peur, mode; uniform vec2 res;
    float ha(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){
      vec2 q = u; vec3 c;
      if (mode < .5) {
        // Bande de cassette abîmée, de plus en plus quand le danger approche.
        float l = floor(u.y * 90.), tic = floor(t * 14.), casse = step(1. - .02 - peur * .16, ha(vec2(l, tic))); q.x += casse * (ha(vec2(l, tic + 3.)) - .5) * (.012 + .07 * peur); q += (q - .5) * dot(q - .5, q - .5) * .1;
        float a = .0014 + .006 * peur; c = vec3(texture2D(im, q + vec2(a, 0.)).r, texture2D(im, q).g, texture2D(im, q - vec2(a, 0.)).b);
        float g = dot(c, vec3(.3, .59, .11)); c = mix(vec3(g) * vec3(.92, 1., .94), c, .58 - .3 * peur); c = pow(max(c, 0.), vec3(.4545)); c = (c - .5) * 1.12 + .48;
        c += (ha(u * res + fract(t) * 91.) - .5) * (.1 + .1 * peur); c *= .95 + .05 * sin(u.y * res.y * 2.1); float d = length((u - .5) * vec2(1.05, 1.15)); c *= 1. - smoothstep(.32 - .1 * peur, .82, d) * .93; c.r += peur * peur * .1 * smoothstep(.25, .75, d);
      } else if (mode > 9.5) {
        // Peinture à l'huile : chaque point prend la couleur du coin le plus uni autour de lui, ce qui fait des coups de pinceau.
        vec2 px = 1.7 / res; q += (vec2(ha(floor(u * 90.)), ha(floor(u * 90.) + 7.)) - .5) * .003; vec3 best = vec3(0.); float vmin = 9.; for (int k = 0; k < 4; k++) { vec2 s = vec2(k == 0 || k == 2 ? -1. : 1., k < 2 ? -1. : 1.); vec3 m = vec3(0.), m2 = vec3(0.); for (int i = 0; i < 3; i++) for (int j = 0; j < 3; j++) { vec3 e = texture2D(im, q + vec2(float(i), float(j)) * s * px).rgb; m += e; m2 += e * e; } m /= 9.; m2 = abs(m2 / 9. - m * m); float v = m2.r + m2.g + m2.b; if (v < vmin) { vmin = v; best = m; } }
        c = pow(max(best, 0.), vec3(.4545)); float g = dot(c, vec3(.3, .59, .11)); c = mix(vec3(g), c, 1.35); vec2 w = u * res; float toile = sin(w.x * 1.5) * sin(w.y * 1.5) * .018, poil = (ha(floor(vec2(w.x * .12 + w.y * .05, w.y * .5))) - .5) * .05; c += toile + poil; c = (c - .5) * 1.08 + .53; c *= 1. - smoothstep(.5, .86, length(u - .5)) * .5;
      } else if (mode > 8.5) {
        // Caméra thermique : du froid (bleu nuit) au brûlant (blanc).
        float g = pow(max(dot(texture2D(im, q).rgb, vec3(.34, .46, .2)), 0.), .4545); g += (ha(u * res + fract(t) * 31.) - .5) * .035; g = clamp(g, 0., 1.);
        c = mix(vec3(.01, .02, .09), vec3(.06, .13, .42), smoothstep(0., .2, g)); c = mix(c, vec3(.05, .42, .5), smoothstep(.18, .36, g)); c = mix(c, vec3(.92, .3, .1), smoothstep(.46, .62, g)); c = mix(c, vec3(1., .8, .16), smoothstep(.62, .8, g)); c = mix(c, vec3(1., .99, .9), smoothstep(.8, .97, g)); c *= .94 + .06 * sin(u.y * res.y * 1.6);
      } else if (mode > 7.5) {
        // Sous l'eau : l'image ondule, tout bleuit, la lumière danse.
        q += vec2(sin(u.y * 13. + t * 1.5) + sin(u.y * 29. - t * 2.1) * .4, cos(u.x * 11. + t * 1.2)) * .0032; c = texture2D(im, q).rgb; c = c * .86 + texture2D(im, q, 3.).rgb * .22; c = pow(max(c, 0.), vec3(.4545)); float ca = sin(u.x * 24. + t * 1.3 + sin(u.y * 17. + t)) * sin(u.y * 21. - t * .9 + sin(u.x * 13. - t * .7)); c += smoothstep(.55, 1., ca) * vec3(.05, .09, .09) * (1. - u.y * .5); c *= vec3(.74, 1., 1.08); c += vec3(.0, .035, .06); float ra = smoothstep(.0, 1., u.y) * smoothstep(.72, 1., sin(u.x * 9. - u.y * 3. + t * .25)); c += ra * vec3(.07, .12, .12); c *= 1. - smoothstep(.45, .9, length(u - .5)) * .6;
      } else if (mode > 6.5) {
        // Pâte à modeler : le haut et le bas sont flous, comme une photo de vraie maquette.
        float f = smoothstep(.13, .5, abs(u.y - .47)); c = mix(texture2D(im, q).rgb, texture2D(im, q, 2.4 * f + .01).rgb * .5 + texture2D(im, q, 3.6 * f + .01).rgb * .5, step(.02, f)); c = pow(max(c, 0.), vec3(.4545)); float g = dot(c, vec3(.3, .59, .11)); c = mix(vec3(g), c, 1.2); c = (c - .5) * 1.06 + .52; c *= 1. - smoothstep(.5, .9, length(u - .5)) * .5;
      } else if (mode > 5.5) {
        // Pellicule de 1923 : sépia, rayures, poussières et cadre qui tremble.
        float im1 = floor(t * 15.); q += vec2(ha(vec2(im1, 1.)) - .5, ha(vec2(im1, 2.)) - .5) * .0045; c = texture2D(im, q).rgb; float g = pow(max(dot(c, vec3(.3, .59, .11)), 0.), .4545); g = (g - .5) * 1.28 + .53; g += (ha(u * res + im1 * 7.) - .5) * .13; g *= .95 + .09 * ha(vec2(im1, 9.));
        for (int i = 0; i < 3; i++) { float x = ha(vec2(floor(t * 3.) + float(i) * 7., 4.)); g += smoothstep(.0016, 0., abs(u.x - x)) * (ha(vec2(im1, float(i))) - .35) * .5; vec2 p = vec2(ha(vec2(im1, float(i) + 20.)), ha(vec2(im1, float(i) + 30.))); g -= smoothstep(.009, .003, length((u - p) * vec2(1., res.y / res.x))) * .6; }
        c = g * vec3(1.03, .95, .8); vec2 e = max(abs(u - .5) - vec2(.44, .42), 0.); c *= 1. - smoothstep(.0, .055, length(e)); c *= 1. - smoothstep(.4, .85, length(u - .5)) * .7;
      } else if (mode > 4.5) {
        // Film noir : du noir, du blanc, des hachures à l'encre, et le rouge qui survit.
        c = pow(max(texture2D(im, q).rgb, 0.), vec3(.4545)); float g = dot(c, vec3(.32, .56, .12)), r = c.r - max(c.g, c.b); g += (ha(floor(u * res / 2.) + floor(t * 9.)) - .5) * .05;
        vec2 p = u * res; float tr = abs(fract((p.x + p.y) / 7.) - .5) * 2., tr2 = abs(fract((p.x - p.y) / 9.) - .5) * 2.; float v = smoothstep(.5, .54, g); v = max(v, smoothstep(.28, .32, g) * step(1.25 - g * 2., tr) * .93); v = max(v, smoothstep(.15, .18, g) * step(1.5 - g * 3.4, tr) * step(.35, tr2) * .8); vec3 e = mix(vec3(.02, .018, .028), vec3(.96, .94, .9), v);
        float ro = smoothstep(.1, .2, r); vec3 rg = vec3(.86, .05, .09) * (.28 + .95 * smoothstep(.1, .5, c.r)); c = mix(e, rg, ro); c *= 1. - smoothstep(.42 - peur * .14, .84, length(u - .5)) * .92; c.r += peur * peur * .16 * smoothstep(.3, .75, length(u - .5));
      } else if (mode > 3.5) {
        // Rêve : l'image ondule doucement et tout baigne dans une lumière laiteuse.
        q += vec2(sin(u.y * 9. + t * 1.1), cos(u.x * 8. + t * .9)) * .0035; c = texture2D(im, q).rgb; c = c * .86 + texture2D(im, q, 3.2).rgb * .2 + texture2D(im, q, 5.).rgb * .16; c = pow(max(c, 0.), vec3(.4545)); c = mix(c, vec3(1., .93, .86), .06 + .2 * smoothstep(.35, .8, length(u - .5)));
      } else if (mode > 2.5) {
        // Vidéosurveillance : verdâtre, lignes, bande qui descend, neige au changement de caméra.
        q += (q - .5) * dot(q - .5, q - .5) * .13; float l = floor(u.y * 70.); q.x += peur * (ha(vec2(l, floor(t * 30.))) - .5) * .12; c = texture2D(im, q).rgb; float g = pow(max(dot(c, vec3(.3, .59, .11)), 0.), .4545); g = (g - .5) * 1.18 + .52; g += (ha(u * res + fract(t) * 77.) - .5) * (.09 + peur * .9); g *= .93 + .07 * sin(u.y * res.y * 1.9); g += .05 * smoothstep(.06, 0., abs(fract(u.y + t * .13) - .5)); vec2 e = abs(q - .5); g *= 1. - smoothstep(.42, .52, max(e.x, e.y)) * .9; g *= 1. - smoothstep(.45, .85, length(u - .5)) * .6; c = g * vec3(.84, 1., .87) + pow(max(c, 0.), vec3(.4545)) * .1;
      } else if (mode > 1.5) {
        // Borne d'arcade : gros pixels, peu de couleurs, lignes de vieil écran.
        vec2 p = floor(u * res); c = pow(max(texture2D(im, (p + .5) / res).rgb, 0.), vec3(.4545)); float d = mod(p.x + mod(p.y, 2.) * 2., 4.) * .25 - .375; c = floor(c * 5.2 + d * .8 + .5) / 5.2; c = (c - .5) * 1.18 + .54; vec2 z = fract(u * res); c *= .84 + .2 * smoothstep(0., .22, z.y) * smoothstep(0., .12, z.x); c *= 1. - smoothstep(.5, .86, length(u - .5)) * .7;
      } else {
        c = texture2D(im, q).rgb; c += texture2D(im, q, 2.2).rgb * .34 + texture2D(im, q, 3.4).rgb * .42 + texture2D(im, q, 4.8).rgb * .55; c = pow(max(c, 0.), vec3(.4545));
      }
      gl_FragColor = vec4(c, 1.);
    }` });
  filtre = new THREE.Scene(); filtre.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mf)); filtre.mf = mf; filtre.oeil = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); filtre.children[0].frustumCulled = false;
}
function rendre(t, peur = 0) {
  if (['dessin', 'planete', 'train', 'ecole'].includes(styleActuel)) return rendu.render(sc, cam);
  const q = filtre.mf.uniforms; q.t.value = t % 100; q.peur.value = peur; q.mode.value = { horreur: 0, neon: 1, arcade: 2, surveillance: 3, reve: 4, noir: 5, muet: 6, argile: 7, mer: 8, thermique: 9, peinture: 10 }[styleActuel]; const vers = styleActuel === 'arcade' ? petit : tampon; q.im.value = vers.texture; q.res.value.set(vers.width, vers.height); if (styleActuel === 'surveillance') { q.peur.value = brouille; } rendu.setRenderTarget(vers); rendu.render(sc, cam); rendu.setRenderTarget(null); rendu.render(filtre, filtre.oeil);
}
// Les matières abîmées du muséum : taches, coulures et fissures tirées au hasard.
function salir(c, l, h, r, n) { for (let i = 0; i < n; i++) { const x = r() * l, y = r() * h, d = 8 + r() * 60, g = c.createRadialGradient(x, y, 0, x, y, d); g.addColorStop(0, `rgba(${r() < .3 ? '70,38,22' : '18,20,16'},${.06 + r() * .2})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - d, y - d, d * 2, d * 2); } const p = c.getImageData(0, 0, l, h); for (let i = 0; i < p.data.length; i += 4) { const b = (r() - .5) * 26; p.data[i] += b; p.data[i + 1] += b; p.data[i + 2] += b; } c.putImageData(p, 0, 0); c.strokeStyle = 'rgba(12,10,8,.55)'; for (let i = 0; i < n / 7; i++) { let x = r() * l, y = r() * h, a = r() * 6.3; c.lineWidth = .6 + r() * 1.2; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 12; k++) { a += (r() - .5) * 1.1; x += Math.cos(a) * 9; y += Math.sin(a) * 9; c.lineTo(x, y); } c.stroke(); } }
const murSale = r => c => { c.fillStyle = '#6f7a68'; c.fillRect(0, 0, 640, 472); c.fillStyle = '#a19c8a'; c.fillRect(0, 0, 640, 230); c.fillStyle = '#3f463c'; c.fillRect(0, 226, 640, 7); for (let y = 240; y < 440; y += 40) for (let x = 0; x < 640; x += 40) { const v = 92 + r() * 26; c.fillStyle = `rgb(${v},${v + 9},${v - 6})`; c.fillRect(x + 1.5, y + 1.5, 37, 37); } c.fillStyle = '#2c2a24'; c.fillRect(0, 440, 640, 32); for (let i = 0; i < 26; i++) { const x = r() * 640, y = r() * 200, l = 40 + r() * 230, g = c.createLinearGradient(0, y, 0, y + l); g.addColorStop(0, `rgba(${r() < .35 ? '74,30,16' : '26,28,18'},${.25 + r() * .3})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x, y, 2 + r() * 9, l); } salir(c, 640, 472, r, 90); };
// L'hôtel : papier peint rouge à losanges qui se décolle, boiserie sombre, moquette usée.
const murHotel = r => c => { c.fillStyle = '#7d2a2c'; c.fillRect(0, 0, 640, 472); c.fillStyle = '#6a2024'; for (let x = 0; x < 640; x += 80) c.fillRect(x, 0, 40, 472); c.strokeStyle = '#b58a48'; c.fillStyle = '#a0763a'; c.lineWidth = 2.5; for (let y = 24, k = 0; y < 300; y += 54, k++) for (let x = (k % 2) * 40 + 20; x < 660; x += 80) { c.beginPath(); c.moveTo(x, y - 20); c.lineTo(x + 13, y); c.lineTo(x, y + 20); c.lineTo(x - 13, y); c.closePath(); c.stroke(); c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); } for (let i = 0; i < 7; i++) { const x = r() * 640, y = r() * 220, l = 18 + r() * 40, h = 40 + r() * 110; c.fillStyle = '#8f8672'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + l, y + 6); c.lineTo(x + l * .8, y + h); c.lineTo(x + l * .3, y + h * .8); c.closePath(); c.fill(); } c.fillStyle = '#2f1a14'; c.fillRect(0, 318, 640, 154); c.fillStyle = '#4a2a20'; c.fillRect(0, 308, 640, 14); for (let x = 0; x < 640; x += 80) { c.strokeStyle = '#1a0d0a'; c.lineWidth = 5; c.strokeRect(x + 10, 338, 60, 100); } salir(c, 640, 472, r, 120); };
const solHotel = r => c => { c.fillStyle = '#4f1d20'; c.fillRect(0, 0, 512, 512); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const X = x * 64 + 32, Y = y * 64 + 32; c.fillStyle = (x + y) % 2 ? '#6f2b2a' : '#3a1518'; c.beginPath(); c.moveTo(X, Y - 26); c.lineTo(X + 26, Y); c.lineTo(X, Y + 26); c.lineTo(X - 26, Y); c.closePath(); c.fill(); c.fillStyle = '#a8803e'; c.beginPath(); c.arc(X, Y, 5, 0, 7); c.fill(); } salir(c, 512, 512, r, 130); };
const solSale = r => c => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const v = ((x + y) % 2 ? 122 : 58) + r() * 18; c.fillStyle = `rgb(${v},${v - 2},${v - 10})`; c.fillRect(x * 64, y * 64, 64, 64); c.strokeStyle = 'rgba(10,10,8,.8)'; c.lineWidth = 2; c.strokeRect(x * 64, y * 64, 64, 64); } salir(c, 512, 512, r, 110); };
function solGlace(m) { return c => { c.scale(1.5, 1.5); c.fillStyle = '#050a1c'; c.fillRect(0, 0, LARG, HAUT); c.lineWidth = 1.4; c.strokeStyle = 'rgba(40,190,210,.42)'; for (let x = 0; x <= W; x++) { c.beginPath(); c.moveTo(x * T, 0); c.lineTo(x * T, HAUT); c.stroke(); } for (let y = 0; y <= H; y++) { c.beginPath(); c.moveTo(0, y * T); c.lineTo(LARG, y * T); c.stroke(); } const e = m.zone.centre, X = (e.x + e.w / 2) * T, Y = (e.y + e.h / 2) * T; c.lineWidth = 7; c.strokeStyle = '#ff5a3c'; c.beginPath(); c.roundRect(e.x * T + 14, e.y * T + 14, e.w * T - 28, e.h * T - 28, 110); c.stroke(); c.strokeStyle = '#29e0ff'; c.beginPath(); c.arc(X, Y, 110, 0, 7); c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(X, e.y * T + 14); c.lineTo(X, (e.y + e.h) * T - 14); c.stroke(); c.strokeStyle = 'rgba(190,240,255,.2)'; c.lineWidth = 1.2; const r = hasard(m.graine); for (let i = 0; i < 130; i++) { const x = r() * LARG, y = r() * HAUT, a = r() * 6.3; c.beginPath(); c.arc(x, y, 30 + r() * 90, a, a + .5 + r()); c.stroke(); } c.font = '34px Ranchers, Impact, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#d8ff3e'; for (const s of m.zone.salles) c.fillText(s.nom, (s.x + s.w / 2) * T, (s.y + s.h / 2) * T); }; }
const doubler = (g, mat = toon) => { const m = new THREE.Mesh(g, mat), c = new THREE.Mesh(g, contour); m.castShadow = true; m.add(c); m.contour = c; return m; };

export function preparer(toile) {
  if (rendu) return true;
  try { rendu = new THREE.WebGLRenderer({ canvas: toile, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { return false; }
  rendu.shadowMap.enabled = true; rendu.shadowMap.type = THREE.PCFShadowMap; sc = new THREE.Scene(); cam = new THREE.PerspectiveCamera(62, 1, 4, 2600); matieres();
  ambiance = new THREE.HemisphereLight('#fff', '#888', 1); soleil = new THREE.DirectionalLight('#cfe0ff', .5); soleil.position.set(.5, 1, .35); sc.add(ambiance, soleil);
  lampe = new THREE.SpotLight('#ffd890', 0, VUE.cone + 60, .62, .35, 0); lampe.castShadow = true; lampe.shadow.mapSize.set(1024, 1024); lampe.shadow.camera.near = 9; lampe.shadow.bias = -.002; lampe.shadow.normalBias = 1.2; sc.add(lampe, lampe.target);
  moiLum = new THREE.PointLight('#cfe6ff', 0, 330, 0); sc.add(moiLum); sc.fog = new THREE.Fog('#0c2224', 200, 900); return true;
}
export function taille3D(l, h, dpr) { if (!rendu) return; LL = l; HH = h; ratio = dpr; rendu.setPixelRatio(dpr); rendu.setSize(l, h, false); cam.aspect = l / h; const f = 2 * Math.atan(Math.tan(.44) / cam.aspect) * 180 / PI; cam.fov = Math.max(60, Math.min(80, f)); cam.updateProjectionMatrix(); const k = Math.min(dpr, 1.5); tampon.setSize(Math.round(l * k), Math.round(h * k)); const ph = l > h ? 210 : 330; petit.setSize(Math.round(ph * l / h), ph); fovBase = cam.fov; }
export function alleger() { if (!rendu || !ombres) return false; ombres = false; lampe.castShadow = false; return true; }

// --- Décor ---------------------------------------------------------------
const toileDe = (l, h, f) => { const c = document.createElement('canvas'); c.width = l; c.height = h; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
// Le papier de chaque zone : une bande d'une case de large, du sol au plafond.
const PAPIERS = {
  'La brocante': c => { c.fillStyle = '#d3bd8f'; c.fillRect(0, 0, 160, 472); c.fillStyle = '#c4a877'; for (const x of [0, 53, 107]) c.fillRect(x, 0, 24, 472); c.fillStyle = '#b05a48'; for (const x of [38, 92, 146]) for (let y = 40; y < 300; y += 52) { c.beginPath(); c.ellipse(x, y, 5, 8, 0, 0, 7); c.fill(); c.beginPath(); c.arc(x - 7, y + 4, 3.4, 0, 7); c.arc(x + 7, y + 4, 3.4, 0, 7); c.fill(); } c.fillStyle = '#6f3a31'; c.fillRect(0, 318, 160, 154); c.fillStyle = '#8f4a3c'; c.fillRect(0, 312, 160, 14); c.fillRect(14, 344, 132, 92); c.fillStyle = '#7d4236'; c.fillRect(24, 354, 112, 72); c.fillStyle = '#4b2f33'; c.fillRect(0, 456, 160, 16); c.fillRect(0, 0, 160, 16); },
  'La fête foraine': c => { c.fillStyle = '#f2e3c2'; c.fillRect(0, 0, 160, 472); c.fillStyle = '#d8463f'; c.fillRect(0, 0, 80, 472); c.fillStyle = '#7c2f3d'; c.fillRect(0, 436, 160, 36); for (let x = 0; x < 160; x += 40) { c.fillStyle = (x / 40) % 2 ? '#e8b93c' : '#2f8f83'; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 40, 0); c.lineTo(x + 40, 34); c.arc(x + 20, 34, 20, 0, PI); c.closePath(); c.fill(); } },
  'Le muséum': c => { c.fillStyle = '#d8d4c6'; c.fillRect(0, 0, 160, 472); c.strokeStyle = '#b5b1a3'; c.lineWidth = 3; for (let y = 60, i = 0; y < 380; y += 64, i++) { c.strokeRect(-4, y, 170, 64); c.beginPath(); c.moveTo(i % 2 ? 40 : 120, y); c.lineTo(i % 2 ? 40 : 120, y + 64); c.stroke(); } c.fillStyle = '#efeadd'; c.fillRect(0, 0, 160, 56); c.fillStyle = '#c3bda9'; c.fillRect(0, 44, 160, 8); for (let x = 0; x < 160; x += 20) c.fillRect(x, 20, 10, 18); c.fillStyle = '#5f6f7c'; c.fillRect(0, 380, 160, 92); c.fillStyle = '#7b8c98'; c.fillRect(0, 374, 160, 12); },
  'Le bal des mannequins': c => { for (let x = 0; x < 160; x += 40) { c.fillStyle = (x / 40) % 2 ? '#1d1a22' : '#efeae0'; c.fillRect(x, 0, 40, 472); } c.fillStyle = '#a3161f'; c.fillRect(0, 330, 160, 142); c.fillStyle = '#7c0f17'; for (let x = 0; x < 160; x += 20) c.fillRect(x, 330, 8, 142); c.fillStyle = '#efeae0'; c.fillRect(0, 320, 160, 9); c.fillStyle = '#15131a'; c.fillRect(0, 0, 160, 22); },
  'La maison de poupée': c => { c.fillStyle = '#f6e3cb'; c.fillRect(0, 0, 160, 472); for (let y = 30; y < 330; y += 62) for (let x = 0; x < 160; x += 80) { const X = x + ((y / 62 | 0) % 2 ? 40 : 0) + 20; c.fillStyle = '#e59a86'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(X + Math.cos(i * 1.256) * 9, y + Math.sin(i * 1.256) * 9, 6.5, 0, 7); c.fill(); } c.fillStyle = '#f2c13c'; c.beginPath(); c.arc(X, y, 5, 0, 7); c.fill(); } c.fillStyle = '#fffaf0'; c.fillRect(0, 380, 160, 92); c.fillStyle = '#d98c7a'; c.fillRect(0, 372, 160, 12); },
  'La petite planète': c => { c.fillStyle = '#c4562f'; c.fillRect(0, 0, 160, 472); for (let y = 0; y < 472; y += 52) { c.fillStyle = (y / 52) % 2 ? '#d86f3c' : '#b84d2a'; c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= 160; x += 10) c.lineTo(x, y + Math.sin(x / 160 * PI * 4) * 9); c.lineTo(160, y + 52); c.lineTo(0, y + 52); c.fill(); } c.fillStyle = '#ffd08a'; for (const [x, y, r] of [[40, 120, 13], [115, 250, 18], [60, 370, 10]]) { c.beginPath(); c.ellipse(x, y, r * 1.4, r, 0, 0, 7); c.fill(); } },
  'Le film muet': c => { c.fillStyle = '#cfc8ba'; c.fillRect(0, 0, 160, 472); c.strokeStyle = '#8f887a'; c.lineWidth = 3; for (let y = 0; y < 300; y += 30) for (let x = -40; x < 160; x += 60) c.strokeRect(x + ((y / 30) % 2 ? 30 : 0), y, 60, 30); c.fillStyle = '#3a352f'; c.fillRect(30, 330, 100, 142); c.fillStyle = '#efe9dc'; c.fillRect(38, 338, 84, 80); c.fillStyle = '#6f685c'; c.fillRect(0, 300, 160, 26); },
  'Sous la mer': c => { c.fillStyle = '#2f7482'; c.fillRect(0, 0, 160, 472); for (let i = 0; i < 26; i++) { const x = (i * 61) % 160, y = (i * 97) % 440, r = 16 + (i * 13) % 26; c.fillStyle = ['#3f8f9a', '#286472', '#4a9ea2'][i % 3]; c.beginPath(); c.ellipse(x, y, r, r * .7, 0, 0, 7); c.fill(); } for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#e8836b' : '#f0b45c'; c.beginPath(); c.arc((i * 53) % 160, 400 + (i * 31) % 60, 13, 0, 7); c.fill(); } },
  'La forêt thermique': c => { c.fillStyle = '#34402c'; c.fillRect(0, 0, 160, 472); for (let x = 0; x < 160; x += 32) { c.fillStyle = x % 64 ? '#48563c' : '#3c4a34'; c.fillRect(x, 0, 26, 472); } c.fillStyle = '#5a6a4c'; for (let i = 0; i < 18; i++) { c.beginPath(); c.arc((i * 47) % 160, (i * 83) % 472, 15, 0, 7); c.fill(); } },
  'Le train de nuit': c => { c.fillStyle = '#8a5238'; c.fillRect(0, 0, 160, 472); c.fillStyle = '#6b3d2a'; c.fillRect(0, 290, 160, 182); c.fillStyle = '#a5684a'; c.fillRect(12, 312, 136, 120); c.fillStyle = '#7d4a34'; c.fillRect(22, 322, 116, 100); c.fillStyle = '#c9a04a'; c.fillRect(0, 280, 160, 9); c.fillRect(0, 40, 160, 7); c.fillStyle = '#4a2a20'; c.fillRect(0, 0, 160, 40); },
  'Dans le tableau': c => { const g = c.createLinearGradient(0, 0, 0, 472); g.addColorStop(0, '#2f5f8f'); g.addColorStop(.5, '#4f8fa8'); g.addColorStop(.62, '#e2b45c'); g.addColorStop(1, '#a8603a'); c.fillStyle = g; c.fillRect(0, 0, 160, 472); c.lineWidth = 9; c.lineCap = 'round'; for (let i = 0; i < 46; i++) { const x = (i * 59) % 170 - 5, y = (i * 101) % 472; c.strokeStyle = y < 250 ? ['#7fb8d0', '#1f4a78', '#f2e0a0'][i % 3] : ['#e8963c', '#7a4a2c', '#c9b04a'][i % 3]; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 14, y - 14, x + 32, y - 3); c.stroke(); } },
  'L’heure de colle': c => { c.fillStyle = '#f0dfb8'; c.fillRect(0, 0, 160, 472); c.fillStyle = '#e6d2a4'; for (let x = 0; x < 160; x += 40) c.fillRect(x, 0, 3, 300); c.fillStyle = '#3f8f86'; c.fillRect(0, 300, 160, 172); c.fillStyle = '#4a9d92'; for (let x = 0; x < 160; x += 40) c.fillRect(x + 4, 318, 32, 118); c.fillStyle = '#c9794a'; c.fillRect(0, 290, 160, 14); c.fillStyle = '#24544f'; c.fillRect(0, 448, 160, 24); c.fillStyle = '#c9794a'; c.fillRect(0, 0, 160, 18); },
  'Le supermarché': c => { c.fillStyle = '#e4e8e4'; c.fillRect(0, 0, 160, 472); c.fillStyle = '#d8463f'; c.fillRect(0, 150, 160, 60); c.fillStyle = '#f7ecce'; for (let x = 0; x < 160; x += 40) { c.beginPath(); c.moveTo(x, 210); c.lineTo(x + 20, 150); c.lineTo(x + 40, 150); c.lineTo(x + 20, 210); c.fill(); } c.fillStyle = '#7d8a86'; c.fillRect(0, 430, 160, 42); },
  'Le rêve': c => { const g = c.createLinearGradient(0, 0, 0, 472); g.addColorStop(0, '#fbe7d4'); g.addColorStop(.6, '#f6c9b8'); g.addColorStop(1, '#ef8f7e'); c.fillStyle = g; c.fillRect(0, 0, 160, 472); for (const [x, y, r] of [[40, 110, 22], [120, 210, 17], [50, 310, 20]]) { c.fillStyle = '#fffaf2'; c.beginPath(); c.ellipse(x, y, r, r * .62, 0, 0, 7); c.fill(); c.fillStyle = '#2f8f83'; c.beginPath(); c.arc(x, y, r * .46, 0, 7); c.fill(); c.fillStyle = '#1d1a1c'; c.beginPath(); c.arc(x, y, r * .22, 0, 7); c.fill(); } c.fillStyle = '#fffaf2'; for (const x of [20, 65, 110, 150]) { c.beginPath(); c.arc(x, 472, 34, 0, 7); c.fill(); } },
  'La borne': c => { c.fillStyle = '#7a2f1c'; c.fillRect(0, 0, 160, 472); for (let y = 0; y < 472; y += 59) for (let x = -80; x < 160; x += 80) { const d = (y / 59) % 2 ? 40 : 0; c.fillStyle = '#e8793a'; c.fillRect(x + d + 4, y + 4, 72, 51); c.fillStyle = '#ffb45c'; c.fillRect(x + d + 4, y + 4, 72, 10); } },
  'La patinoire': c => { c.fillStyle = '#070d24'; c.fillRect(0, 0, 160, 472); c.strokeStyle = '#29e0ff'; c.lineWidth = 5; c.strokeRect(12, 250, 136, 190); c.strokeStyle = '#ff5a3c'; c.lineWidth = 8; c.beginPath(); c.moveTo(0, 214); c.lineTo(160, 214); c.stroke(); c.strokeStyle = '#d8ff3e'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 150); c.lineTo(40, 90); c.lineTo(80, 150); c.lineTo(120, 90); c.lineTo(160, 150); c.stroke(); c.fillStyle = '#29e0ff'; c.fillRect(0, 456, 160, 8); c.fillRect(0, 4, 160, 6); },
  'Le labyrinthe': c => { c.fillStyle = '#3f8a42'; c.fillRect(0, 0, 160, 472); for (let i = 0; i < 150; i++) { const x = (i * 67) % 160, y = (i * 109) % 460; c.fillStyle = ['#57a850', '#367a3a', '#4a9a48', '#6fc05c'][i % 4]; c.beginPath(); c.ellipse(x, y, 13, 8, i, 0, 7); c.fill(); } for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#ffd0e0' : '#fff6d2'; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc((i * 71) % 150 + 5 + Math.cos(k * 1.26) * 5, (i * 131) % 330 + 20 + Math.sin(k * 1.26) * 5, 3.6, 0, 7); c.fill(); } } c.fillStyle = '#6b4a2c'; c.fillRect(0, 446, 160, 26); },
  'L’usine à bonbons': c => { for (let x = -472; x < 160; x += 64) { c.fillStyle = '#ff9fc4'; c.beginPath(); c.moveTo(x, 472); c.lineTo(x + 32, 472); c.lineTo(x + 504, 0); c.lineTo(x + 472, 0); c.fill(); c.fillStyle = '#fff2e6'; c.beginPath(); c.moveTo(x + 32, 472); c.lineTo(x + 64, 472); c.lineTo(x + 536, 0); c.lineTo(x + 504, 0); c.fill(); } c.fillStyle = '#7a3f2a'; c.fillRect(0, 330, 160, 142); c.fillStyle = '#8f5236'; for (let x = 8; x < 160; x += 52) c.fillRect(x, 352, 42, 96); c.fillStyle = '#fff6ea'; c.fillRect(0, 300, 160, 30); for (let x = 0; x < 160; x += 40) { c.beginPath(); c.arc(x + 20, 330, 14, 0, 7); c.fill(); } },
  'Le vieux port': c => { c.fillStyle = '#3f7f96'; c.fillRect(0, 0, 160, 472); for (let x = 0; x < 160; x += 32) { c.fillStyle = x % 64 ? '#4a8da4' : '#38748a'; c.fillRect(x, 0, 30, 472); c.fillStyle = '#255464'; c.fillRect(x + 30, 0, 2.5, 472); c.fillStyle = '#26505f'; for (const y of [70, 380]) { c.beginPath(); c.arc(x + 15, y, 2.6, 0, 7); c.fill(); } } c.fillStyle = '#e8e3d6'; c.fillRect(0, 180, 160, 34); c.fillStyle = '#7d5a43'; c.fillRect(0, 440, 160, 32); c.fillStyle = '#c9d3cf'; c.fillRect(0, 0, 160, 18); },
};
const DEHORS = { 'Le labyrinthe': true, 'L’usine à bonbons': true, 'Sous la mer': true, 'La forêt thermique': true, 'La maison de poupée': true, 'La petite planète': true, 'Le film muet': true, 'Le supermarché': true, 'Le rêve': true, 'La borne': true, 'La patinoire': true, 'La fête foraine': true, 'Le vieux port': true };
// La clarté minimale : même dans une map sombre, on doit comprendre ce qu'on voit.
const CLARTE = { horreur: 1.15, thermique: 1.25, train: 1.5, noir: 1.5, neon: 1.15 };
const LUMIERES = { 'Le labyrinthe': ['#8fd0ee', '#ffffff', '#8fa860', 1.9], 'L’usine à bonbons': ['#ffb8d2', '#fff6f0', '#e89ab0', 1.75], 'L’hôtel Sans Retour': ['#070303', '#c9a090', '#2a1412', .24], 'L’heure de colle': ['#4a2f3a', '#ffe4bf', '#8a5f48', 1.28], 'Sous la mer': ['#0f5468', '#d2fbff', '#6b8a72', 1.5], 'La forêt thermique': ['#02040a', '#ffffff', '#6a7a5a', .3], 'Le train de nuit': ['#1a1210', '#ffe3bd', '#6b4632', 1.15], 'Dans le tableau': ['#5f88a0', '#fff4dc', '#a87c50', 1.75], 'La maison de poupée': ['#5a3d33', '#fff4e2', '#c08f74', 2.3], 'La petite planète': ['#0c2236', '#fff0dc', '#a8553a', 1.35], 'Le film muet': ['#141210', '#ffffff', '#8a857c', 1.9], 'Le bal des mannequins': ['#000000', '#ffffff', '#38343c', .62], 'La brocante': ['#24383f', '#ffe6c2', '#5a4338', 1.02], 'La fête foraine': ['#1c2c50', '#c4d2ff', '#46603c', 1.02], 'Le muséum': ['#040505', '#9fb4b0', '#16181a', .2], 'Le supermarché': ['#0c1210', '#f2fff4', '#8a948c', 1.9], 'Le rêve': ['#f4bfae', '#fff2e6', '#e8a79a', 1.75], 'La borne': ['#0a0d12', '#ffffff', '#6a7080', 1.7], 'La patinoire': ['#040818', '#8fb8ff', '#101a40', .7], 'Le vieux port': ['#143650', '#c2e2ff', '#4a5560', 1.02] };

function quads() { const pos = [], nor = [], uv = []; return { pos, face(a, b, c, d, n, u0 = 0, u1 = 1, v0 = 0, v1 = 1) { for (const p of [a, b, c, a, c, d]) pos.push(...p); for (let i = 0; i < 6; i++) nor.push(...n); uv.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1); }, fin() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return g; } }; }
// Un pan de mur tourné vers (nx, nz), de la case (x, y), entre deux hauteurs.
function pan(q, x, y, nx, nz, bas, haut, nb = 1) {
  const X = x * T, Z = y * T, a = nx > 0 ? [X + T, Z + T, X + T, Z] : nx < 0 ? [X, Z, X, Z + T] : nz > 0 ? [X, Z + T, X + T, Z + T] : [X + T, Z, X, Z];
  q.face([a[0], bas, a[1]], [a[2], bas, a[3]], [a[2], haut, a[3]], [a[0], haut, a[1]], [nx, 0, nz], ((x + y) % nb) / nb, ((x + y) % nb + 1) / nb, bas / MUR, haut / MUR);
}

// L'école : fenêtres au soleil couchant, ardoises, néons du couloir, affiches et panneaux de basket.
function decorerEcole(Z, m, mur, piece, mate, jeter, ajoute, anim) {
  const cadre = quads(), vitre = quads(), rayons = quads(), neons = quads(), affiches = quads(), Tx = f => { jeter.push(f); return f; };
  // Un rectangle collé au mur : s = 1 regarde vers le bas du plan, -1 vers le haut.
  const plaque = (q, x0, x1, y0, y1, z, s, u0 = 0, u1 = 1) => s > 0 ? q.face([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [0, 0, 1], u0, u1) : q.face([x1, y0, z], [x0, y0, z], [x0, y1, z], [x1, y1, z], [0, 0, -1], u0, u1);
  for (const s of Z.salles) {
    const nord = s.y < 12, sens = nord ? 1 : -1, z = (nord ? s.y : s.y + s.h) * T, mi = (s.x + s.w / 2) * T, ard = s.ardoise ? 2.7 * T : s.panier ? -1 : 0;
    for (let x = s.x; x + 2 <= s.x + s.w; x += 3) {
      const a = x * T + 9, b = (x + 2) * T - 9; if (ard > 0 && b > mi - ard - 8 && a < mi + ard + 8) continue;
      plaque(cadre, a - 5, b + 5, 45, 105, z + sens * .8, sens); plaque(vitre, a, b, 50, 100, z + sens * 1.3, sens, (x % 12) / 12, (x % 12 + 2) / 12);
      const d = z + sens * 26, e = z + sens * 128, k = 34; if (nord) rayons.face([a + k, 1, e], [b + k, 1, e], [b, 1, d], [a, 1, d], [0, 1, 0]); else rayons.face([a, 1, d], [b, 1, d], [b + k, 1, e], [a + k, 1, e], [0, 1, 0], 0, 1, 1, 0);
    }
    if (s.ardoise) {
      const t = Tx(toileDe(768, 224, c => { c.fillStyle = '#a5683c'; c.fillRect(0, 0, 768, 224); c.fillStyle = '#2f5a48'; c.fillRect(14, 14, 740, 196); c.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(90 + i * 77, 60 + (i * 53) % 110, 90, 20, -.3, 0, 7); c.fill(); } c.fillStyle = '#f6f3e4'; c.textAlign = 'center'; c.textBaseline = 'middle'; const n = s.ardoise.length; c.font = `${n > 2 ? 52 : 62}px Ranchers, Impact, sans-serif`; s.ardoise.forEach((l, i) => c.fillText(l, 384, 112 + (i - (n - 1) / 2) * (n > 2 ? 58 : 74), 700)); c.strokeStyle = '#ffd45e'; c.lineWidth = 5; c.beginPath(); c.moveTo(250, 200); c.quadraticCurveTo(384, 190, 520, 201); c.stroke(); })), q = quads(); plaque(q, mi - 2.7 * T, mi + 2.7 * T, 42, 104, z + sens * 1.6, sens); piece(q.fin(), mate({ map: t }));
    }
    if (s.panier) for (const [x, sx] of [[s.x * T, 1], [(s.x + s.w) * T, -1]]) { const b = new Moule(); b.boite(2.4, 30, 46, '#fbf6ea', 2, 66); b.boite(1, 14, 20, '#d8463f', 3.6, 70); b.boite(1, 10, 16, '#fbf6ea', 3.9, 72); b.anneau(9, 1.1, '#e2813c', 14, 71, 0, PI / 2); for (let i = 0; i < 8; i++) b.cyl(.5, .5, 13, '#fbf6ea', 14 + Math.sin(i * PI / 4) * 7.6, 57, Math.cos(i * PI / 4) * 7.6, 0, 0, 0, 4); const geo = b.fin(); jeter.push(geo); const p = doubler(geo); p.position.set(x, 0, (s.y + s.h / 2) * T); p.rotation.y = sx > 0 ? 0 : PI; ajoute(p); }
  }
  const c0 = Z.centre, zh = c0.y * T, zb = (c0.y + c0.h) * T;
  for (let x = c0.x + 2; x < c0.x + c0.w - 3; x += 7) neons.face([x * T, MUR - 1.5, zh + 106], [(x + 3) * T, MUR - 1.5, zh + 106], [(x + 3) * T, MUR - 1.5, zh + 134], [x * T, MUR - 1.5, zh + 134], [0, -1, 0]);
  const plein = (x, y) => m.mur[y * W + x] && m.mur[y * W + x + 1] && !m.vue[(y === c0.y - 1 ? y + 1 : y - 1) * W + x] && !m.vue[(y === c0.y - 1 ? y + 1 : y - 1) * W + x + 1]; let n = 0;
  for (const [y, z, s] of [[c0.y - 1, zh, 1], [c0.y + c0.h, zb, -1]]) for (let x = c0.x + 1, vide = 0; x < c0.x + c0.w - 2; x++) if (vide-- <= 0 && plein(x, y)) { const k = n++ % 4; plaque(affiches, x * T + 10, (x + 2) * T - 10, 50, 95, z + s * 1.2, s, k / 4, (k + 1) / 4); vide = 4; }
  const ciel = Tx(toileDe(1024, 128, c => { const q = c.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, '#8a5a86'); q.addColorStop(.45, '#f08a5a'); q.addColorStop(.8, '#ffd27a'); c.fillStyle = q; c.fillRect(0, 0, 1024, 128); c.fillStyle = '#fff2c0'; c.beginPath(); c.arc(420, 78, 20, 0, 7); c.fill(); c.fillStyle = '#5a3a52'; for (let i = 0; i < 22; i++) { const x = i * 48, h = 20 + (i * 37) % 34; c.fillRect(x, 128 - h, 40, h); } c.fillStyle = '#3f2c40'; for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(i * 78 + 20, 122, 24 + i % 3 * 6, 0, 7); c.fill(); } }));
  const papier = Tx(toileDe(1024, 160, c => { const f = [['#fbf6ea', '#d8463f', 'INTERDIT', 'DE COURIR'], ['#f2c13c', '#3a2320', 'CLUB', 'CACHE-CACHE'], ['#3f8f86', '#fbf6ea', 'PERDU :', '1 LAMPE'], ['#e2813c', '#fbf6ea', 'MENU : PURÉE', 'DE PURÉE']]; f.forEach(([a, b, l1, l2], i) => { c.fillStyle = '#3a2320'; c.fillRect(i * 256, 0, 256, 160); c.fillStyle = a; c.fillRect(i * 256 + 7, 7, 242, 146); c.fillStyle = b; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '44px Ranchers, Impact, sans-serif'; c.fillText(l1, i * 256 + 128, 56, 220); c.fillText(l2, i * 256 + 128, 108, 220); }); }));
  const rayon = Tx(toileDe(64, 64, c => { const q = c.createLinearGradient(0, 64, 0, 0); q.addColorStop(0, 'rgba(255,190,100,0)'); q.addColorStop(1, 'rgba(255,190,100,.55)'); c.fillStyle = q; c.fillRect(0, 0, 64, 64); }));
  piece(cadre.fin(), mate({ color: '#fbf0d8' })); piece(vitre.fin(), new THREE.MeshBasicMaterial({ map: ciel, fog: false })); piece(affiches.fin(), mate({ map: papier })); piece(rayons.fin(), new THREE.MeshBasicMaterial({ map: rayon, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  const mn = new THREE.MeshBasicMaterial({ color: '#fff6da' }); piece(neons.fin(), mn); anim.push((t, noir, sonne) => mn.color.set(sonne ? (Math.sin(t * 14) > 0 ? '#ff6a4a' : '#ffd45e') : '#fff6da'));
}

function construire(m) {
  cadrer(m.zone);
  if (carte) { sc.remove(carte.g); carte.g.traverse(o => { if (o.isInstancedMesh) o.dispose(); else if (o.isMesh && o.jetable) o.geometry.dispose(); }); for (const t of carte.jeter) t.dispose(); }
  const g = new THREE.Group(), jeter = [], Z = m.zone, r = hasard(m.graine + 9), premier = Z.style === 'horreur' || !!Z.premiere, dehors = !!DEHORS[Z.nom], [nuit, ciel, terre, force] = LUMIERES[Z.nom], horreur = Z.style === 'horreur', neon = Z.style === 'neon', bas = { arcade: .36, surveillance: .5, argile: .46, muet: .5 }[Z.style] || 1, planete = Z.style === 'planete', reve = Z.style === 'reve', large = horreur ? 4 : 1, hotel = Z.regle === 'oreille'; appliquer(Z.style);
  sc.background = new THREE.Color(nuit); sc.fog.color.set(nuit); sc.fog.near = dehors ? 320 : 240; sc.fog.far = dehors ? 1250 : 950; if (horreur) { sc.fog.near = 90; sc.fog.far = 560; } if (Z.style === 'mer') { sc.fog.near = 60; sc.fog.far = 780; } if (Z.style === 'thermique') { soleil.intensity = .1; sc.fog.near = 300; sc.fog.far = 1100; } if (Z.style === 'ecole') { sc.fog.near = 520; sc.fog.far = 2300; } if (Z.style === 'noir') { sc.fog.near = 150; sc.fog.far = 780; } if (bas < 1) { sc.fog.near = 2000; sc.fog.far = 4000; } else if (!premier) { sc.fog.near *= 1.6; sc.fog.far *= 1.7; } if (horreur) { sc.fog.near = 170; sc.fog.far = 900; } if (Z.premiere) { sc.fog.near = 900; sc.fog.far = 2600; }
  if (reve) { const f = toileDe(8, 512, c => { const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#7fc9c0'); g.addColorStop(.4, '#fbe3c6'); g.addColorStop(.62, '#f6b9a6'); g.addColorStop(1, '#ef8f7e'); c.fillStyle = g; c.fillRect(0, 0, 8, 512); }); sc.background = f; jeter.push(f); sc.fog.near = 420; sc.fog.far = 1700; } ambiance.color.set(ciel); ambiance.groundColor.set(terre); ambiance.intensity = force; soleil.intensity = horreur ? 0 : dehors ? .6 : .28;
  const piece = (geo, mat) => { const o = new THREE.Mesh(geo, mat); o.jetable = true; g.add(o); jeter.push(mat); return o; }, mate = o => horreur ? new THREE.MeshStandardMaterial({ ...o, bumpMap: o.map || null, bumpScale: 2.2, roughness: .62 }) : neon && o.map ? new THREE.MeshLambertMaterial({ ...o, emissive: '#fff', emissiveMap: o.map, emissiveIntensity: .8 }) : new THREE.MeshLambertMaterial(o);
  courbure = planete ? .00075 : 0; if (planete) { sc.fog.near = 700; sc.fog.far = 1900; }
  // Sol : le même dessin que la carte vue de dessus, posé par terre.
  const ts = horreur ? toileDe(512, 512, (hotel ? solHotel : solSale)(r)) : neon ? toileDe(LARG * 1.5, HAUT * 1.5, solGlace(m)) : new THREE.CanvasTexture(solDe(m, W > 40 ? 1.4 : 2)); if (horreur) { ts.wrapS = ts.wrapT = THREE.RepeatWrapping; ts.repeat.set(W / 4, H / 4); } ts.colorSpace = THREE.SRGBColorSpace; ts.anisotropy = 8; jeter.push(ts);
  const sol = piece(new THREE.PlaneGeometry(LARG, HAUT, planete ? 72 : 1, planete ? 48 : 1).rotateX(-PI / 2).translate(LARG / 2, 0, HAUT / 2), mate({ map: ts })); sol.receiveShadow = true;
  // Murs et passages.
  const q = quads(), mur = (x, y) => x < 0 || y < 0 || x >= W || y >= H || m.mur[y * W + x], h = quads(), dessous = quads(), cadres = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, X = x * T, Y = y * T;
    if (m.mur[i]) { for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!mur(x + a, y + b)) { pan(q, x, y, a, b, 0, MUR, large); if (bas === 1 && r() < .1 && !(Z.style === 'ecole' && (y % (H - 1) === 0 || y === 9 || y === 16)) && !(m.vue[(y + b) * W + x + a])) cadres.push([x, y, a, b]); } h.face([X, MUR, Y + T], [X + T, MUR, Y + T], [X + T, MUR, Y], [X, MUR, Y], [0, 1, 0]); }
    else if (m.porte[i] && !dehors) { for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!mur(x + a, y + b) && !m.porte[(y + b) * W + x + a]) pan(q, x, y, a, b, PORTE, MUR, large); dessous.face([X, PORTE, Y], [X + T, PORTE, Y], [X + T, PORTE, Y + T], [X, PORTE, Y + T], [0, -1, 0]); }
  }
  const tp = horreur ? toileDe(640, 472, (hotel ? murHotel : murSale)(r)) : toileDe(160, 472, PAPIERS[Z.nom]); jeter.push(tp); const murs = piece(q.fin(), mate({ map: tp })); murs.castShadow = murs.receiveShadow = true; murs.material.shadowSide = THREE.DoubleSide; murs.scale.y = bas;
  let toit = null, dessusMurs = null; if (dehors) piece(h.fin(), mate({ color: Z.mur[2] })).scale.y = bas; else {
    piece(dessous.fin(), mate({ color: Z.mur[2] }));
    const tc = toileDe(256, 256, c => { c.fillStyle = Z.nom === 'Le muséum' ? '#8d9aa6' : '#6b4636'; c.fillRect(0, 0, 256, 256); if (Z.nom === 'Le muséum') { c.fillStyle = '#7b8995'; c.fillRect(20, 20, 216, 216); c.strokeStyle = '#a9b4bd'; c.lineWidth = 8; c.strokeRect(20, 20, 216, 216); } else { c.fillStyle = '#4d3027'; c.fillRect(0, 0, 256, 34); c.fillStyle = '#5e3c2f'; for (let x = 0; x < 256; x += 32) c.fillRect(x, 34, 3, 222); } }); tc.wrapS = tc.wrapT = THREE.RepeatWrapping; tc.repeat.set(W / 3, H / 3); jeter.push(tc);
    toit = piece(new THREE.PlaneGeometry(LARG, HAUT).rotateX(PI / 2).translate(LARG / 2, MUR, HAUT / 2), mate({ map: tc })); dessusMurs = piece(h.fin(), mate({ color: Z.mur[2] })); dessusMurs.visible = false; // Vu d'en haut (menu), le toit s'enlève.
  }
  // Tableaux et affiches : les vedettes du jeu, accrochées aux murs.
  const lots = [quads(), quads(), quads(), quads()]; for (const [x, y, a, b] of cadres) { const cx = (x + .5 + a * .52) * T, cz = (y + .5 + b * .52) * T, tx = b, tz = -a, k = Math.floor(r() * 4), w = 14, y0 = 52, y1 = 90; lots[k].face([cx - tx * w, y0, cz - tz * w], [cx + tx * w, y0, cz + tz * w], [cx + tx * w, y1, cz + tz * w], [cx - tx * w, y1, cz - tz * w], [a, 0, b]); }
  lots.forEach((l, k) => { if (!l.pos.length) return; const t = toileDe(168, 228, c => { c.fillStyle = dehors ? '#1d1a1c' : '#5a3a1f'; c.fillRect(0, 0, 168, 228); c.fillStyle = '#e4b548'; c.fillRect(6, 6, 156, 216); c.fillStyle = ['#2f8f83', '#b8574a', '#3f5f86', '#8c6a3c'][k]; c.fillRect(18, 18, 132, 192); c.save(); c.beginPath(); c.rect(18, 18, 132, 192); c.clip(); c.drawImage(portrait((k * 3 + Math.abs(m.graine)) % 8), 0, 30, 168, 190); c.restore(); }); jeter.push(t); piece(l.fin(), mate({ map: t })); });

  // Meubles : une seule commande de dessin par type.
  const par = {}; m.objets.forEach((o, i) => { if (o.t !== 'horloge') (par[o.t] ??= []).push([o, i]); }); const lieux = new Map(), mt = new THREE.Matrix4();
  for (const t in par) { const geo = meuble3D(t), a = new THREE.InstancedMesh(geo, toon, par[t].length), b = new THREE.InstancedMesh(geo, contour, par[t].length); a.castShadow = true; a.receiveShadow = false; a.frustumCulled = b.frustumCulled = false; par[t].forEach(([o], i) => { o.tourne ??= o.haut ? 0 : Math.floor(r() * 8) * PI / 4; mt.makeRotationY(o.tourne); mt.setPosition(o.x, 0, o.haut ? o.y - T / 2 : o.y); a.setMatrixAt(i, mt); b.setMatrixAt(i, mt); lieux.set(o, [a, b, i]); }); g.add(a, b); }
  // Ronds d'ombre sous les objets.
  const ro = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 16).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#0a0608', transparent: true, opacity: .3, depthWrite: false }), m.objets.length); m.objets.forEach((o, i) => { mt.makeScale(o.haut ? 46 : 17, 1, o.haut ? 24 : 17); mt.setPosition(o.x, .5, o.haut ? o.y - T / 2 : o.y); ro.setMatrixAt(i, mt); }); ro.frustumCulled = false; ro.visible = Z.regle !== 'main'; jeter.push(ro.geometry, ro.material); g.add(ro);

  // La grande horloge et ses aiguilles.
  const ho = new THREE.Group(); ho.position.set(W / 2 * T, 0, 12.5 * T); ho.scale.setScalar(bas < 1 ? .72 : dehors ? 1 : .84); ho.add(doubler(meuble3D('horloge'))); const noir = new THREE.MeshBasicMaterial({ color: '#1d1a1c' }), rouge = new THREE.MeshBasicMaterial({ color: '#d8463f' }), or = new THREE.MeshLambertMaterial({ color: '#e4b548' }); jeter.push(noir, rouge, or); const aig = [], bal = [];
  for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.BoxGeometry(2.4, 15, 1).translate(0, 6.5, 0), rouge); a.position.set(0, 86, s * 23); const b = new THREE.Mesh(new THREE.BoxGeometry(3, 10, 1).translate(0, 4, 0), noir); b.position.set(0, 86, s * 22.4); const p = new THREE.Group(); p.position.set(0, 54, s * 19); p.add(new THREE.Mesh(new THREE.BoxGeometry(1.6, 30, 1).translate(0, -15, 0), or), new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 2, 14).rotateX(PI / 2).translate(0, -32, 0), or)); ho.add(a, b, p); aig.push([a, s]); bal.push(p); } g.add(ho);

  // Lampions, lampes suspendues, ciel et silhouettes au loin.
  const boules = [], halos = []; const bulbe = (x, y, z, k, t = 4) => { boules.push([x, y, z, k, t]); halos.push([x, y, z, k, t]); };
  if (dehors) {
    const k = ['#ffd45e', '#ff8f7a', '#8fe6d2'];
    if (Z.fete) { let n = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (m.mur[y * W + x] && (!mur(x, y + 1) || !mur(x, y - 1) || !mur(x + 1, y) || !mur(x - 1, y))) bulbe((x + .5) * T, MUR + 5, (y + .5) * T, k[n++ % 3]); for (const [ax, ay, bx, by] of [[9, 8, 18, 12], [26, 8, 18, 12], [9, 15, 18, 12], [26, 15, 18, 12]]) for (let i = 1; i < 12; i++) { const u = i / 12; bulbe((ax + (bx - ax) * u + .5) * T, MUR + 26 * u - Math.sin(u * PI) * 28, (ay + (by - ay) * u + .5) * T, k[i % 3], 3.4); } }
    else for (const e of Z.eau || []) for (const x of e.ponts) if (!e.ponts.includes(x - 1) || !e.ponts.includes(x + 1)) for (const yy of [e.y - .1, e.y + e.h + .1]) { const X = (x + (e.ponts.includes(x - 1) ? 1 : 0)) * T; const po = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.4, 40, 8).translate(X, 20, yy * T), noir); po.jetable = true; g.add(po); bulbe(X, 44, yy * T, '#ffe08a', 5); }
    const et = new Float32Array(420 * 3); for (let i = 0; i < 420; i++) { const a = r() * PI * 2, b = .12 + r() * 1.3; et.set([LARG / 2 + Math.cos(a) * Math.cos(b) * 2000, Math.sin(b) * 2000, HAUT / 2 + Math.sin(a) * Math.cos(b) * 2000], i * 3); }
    if (reve || Z.style === 'mer' || Z.style === 'thermique') et.fill(-9000); const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(et, 3)); const pm = new THREE.PointsMaterial({ color: '#fff4d0', size: 2.6, sizeAttenuation: false, fog: false }); g.add(new THREE.Points(pg, pm)); jeter.push(pg, pm);
    if (Z.style !== 'mer' && Z.style !== 'thermique') { const lune = piece(new THREE.CircleGeometry(95, 32), new THREE.MeshBasicMaterial({ color: '#fff2c9', fog: false })); lune.position.set(LARG * .8, 900, -1100); lune.lookAt(LARG / 2, 0, HAUT / 2); }
  } else for (const s of [...Z.salles, Z.centre]) { const X = (s.x + s.w / 2) * T, Y = (s.y + s.h / 2) * T; if (s === Z.centre) continue; bulbe(X, 98, Y, hotel ? '#ffae5a' : horreur ? '#ff3a1c' : '#ffe08a', horreur ? 2.4 : 6); const fil = new THREE.Mesh(new THREE.CylinderGeometry(3, 11, 8, 10).translate(X, 104, Y), noir); fil.jetable = true; g.add(fil); }
  if (boules.length) { const bg = new THREE.SphereGeometry(1, 8, 6), bm = new THREE.MeshBasicMaterial({ fog: false }), b = new THREE.InstancedMesh(bg, bm, boules.length); boules.forEach(([x, y, z, k, t], i) => { mt.makeScale(t, t, t); mt.setPosition(x, y, z); b.setMatrixAt(i, mt); b.setColorAt(i, new THREE.Color(k)); }); b.frustumCulled = false; g.add(b); jeter.push(bg, bm);
    const hp = new THREE.BufferGeometry(); hp.setAttribute('position', new THREE.Float32BufferAttribute(halos.flatMap(e => e.slice(0, 3)), 3)); hp.setAttribute('color', new THREE.Float32BufferAttribute(halos.flatMap(e => new THREE.Color(e[3]).toArray()), 3)); const ht = halo(); const hm = new THREE.PointsMaterial({ size: 62, map: ht, transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true, fog: false }); g.add(new THREE.Points(hp, hm)); jeter.push(hp, hm); }
  const anim = []; let vueHaut = false; anim.push((t, n, o, menu) => { if (!!menu === vueHaut) return; vueHaut = !!menu; if (toit) { toit.visible = !vueHaut; dessusMurs.visible = vueHaut; } if (vueHaut) { sc.fog.near = 9000; sc.fog.far = 14000; } });
  if (Z.style === 'mer') { // Des bulles qui montent, et des poissons qui tournent en rond.
    const n = 260, po = new Float32Array(n * 3), ph = []; for (let i = 0; i < n; i++) ph.push([r() * LARG, r() * 240, r() * HAUT, 14 + r() * 26]); const bg = new THREE.BufferGeometry(), at = new THREE.BufferAttribute(po, 3); bg.setAttribute('position', at); const bm = new THREE.PointsMaterial({ color: '#d8fbff', size: 5, transparent: true, opacity: .6, depthWrite: false }); const pts = new THREE.Points(bg, bm); pts.frustumCulled = false; g.add(pts); jeter.push(bg, bm); anim.push(t => { ph.forEach(([x, y, z, v], i) => { po[i * 3] = x + Math.sin(t + i) * 6; po[i * 3 + 1] = (y + t * v) % 240; po[i * 3 + 2] = z; }); at.needsUpdate = true; });
    const pm = new Moule(); pm.boule(5, 7, 14, '#ffb45c', 0, 0, 0); pm.boite(1.4, 11, 9, '#e8836b', 0, -5.5, -15); pm.boite(1, 6, 9, '#e8836b', 0, 5, 0); for (const s of [-1, 1]) pm.boule(1.4, 1.6, 1.6, '#1d1a1c', s * 4, 1.6, 9); const geo = pm.fin(); jeter.push(geo); for (let i = 0; i < 16; i++) { const p = doubler(geo), a = i * 2.4, cx = LARG * (.2 + .6 * r()), cz = HAUT * (.2 + .6 * r()), ra = 90 + r() * 170, h = 74 + r() * 60, v = .25 + r() * .3; p.castShadow = false; p.scale.setScalar(.7 + r() * .6); g.add(p); anim.push(t => { const w = a + t * v; p.position.set(cx + Math.cos(w) * ra, h + Math.sin(t * 1.3 + i) * 8, cz + Math.sin(w) * ra); p.rotation.y = -w + Math.sin(t * 7 + i) * .12; }); }
  }
  if (Z.style === 'train') { // Les fenêtres : le paysage défile dehors.
    const tf = toileDe(1024, 128, c => { const q = c.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, '#0d2036'); q.addColorStop(1, '#2f5570'); c.fillStyle = q; c.fillRect(0, 0, 1024, 128); c.fillStyle = '#fff4d0'; for (let i = 0; i < 60; i++) c.fillRect(r() * 1024, r() * 60, 2, 2); c.beginPath(); c.arc(300, 30, 13, 0, 7); c.fill(); c.fillStyle = '#16334a'; c.beginPath(); c.moveTo(0, 128); for (let x = 0; x <= 1024; x += 32) c.lineTo(x, 78 + Math.sin(x / 1024 * PI * 6) * 17); c.lineTo(1024, 128); c.fill(); c.fillStyle = '#0c1f2e'; for (let x = 0; x < 1024; x += 26) { const h = 22 + r() * 30; c.beginPath(); c.moveTo(x, 128); c.lineTo(x + 11, 128 - h); c.lineTo(x + 22, 128); c.fill(); } c.fillStyle = '#ffd45e'; for (let i = 0; i < 9; i++) c.fillRect(r() * 1024, 100 + r() * 16, 5, 5); }); tf.wrapS = THREE.RepeatWrapping; jeter.push(tf); const fe = quads(), ca = quads();
    for (let x = 2; x < W - 1; x += 2) for (const [y, s] of [[7, 1], [17, -1]]) { if (mur(x, s > 0 ? y : y - 1)) continue; const X = x * T, Zz = y * T + s * .7, l = 60, a = X - 10, b = X + l - 10; if (s > 0) { ca.face([a - 5, 47, Zz], [b + 5, 47, Zz], [b + 5, 97, Zz], [a - 5, 97, Zz], [0, 0, 1]); fe.face([a, 52, Zz + .5], [b, 52, Zz + .5], [b, 92, Zz + .5], [a, 92, Zz + .5], [0, 0, 1], x / 12, x / 12 + .12); } else { ca.face([b + 5, 47, Zz], [a - 5, 47, Zz], [a - 5, 97, Zz], [b + 5, 97, Zz], [0, 0, -1]); fe.face([b, 52, Zz - .5], [a, 52, Zz - .5], [a, 92, Zz - .5], [b, 92, Zz - .5], [0, 0, -1], x / 12, x / 12 + .12); } }
    piece(ca.fin(), mate({ color: '#c9a04a' })); const mv = new THREE.MeshBasicMaterial({ map: tf, fog: false }); piece(fe.fin(), mv); anim.push((t, noir) => { tf.offset.x = t * .16; mv.color.setScalar(noir ? .03 : 1); });
  }
  if (Z.style === 'ecole') decorerEcole(Z, m, mur, piece, mate, jeter, bulbe2 => g.add(bulbe2), anim);
  if (planete) { // Deux grosses planètes et un satellite dans le ciel. La courbure ne doit pas les faire tomber : on les monte.
    for (const [x, y, z, r, k, an] of [[LARG * .15, 1150, -900, 190, '#5fcdb4', 1], [LARG * 1.5, 1350, HAUT * .4, 120, '#ffd08a', 0]]) { const g1 = new THREE.Group(), mk = q => { const u = new THREE.MeshLambertMaterial({ color: q, fog: false }); jeter.push(u); return u; }, aj = (geo, q) => { const w = new THREE.Mesh(geo, q); w.jetable = true; g1.add(w); return w; }; aj(new THREE.SphereGeometry(r, 26, 18), mk(k)); if (an) aj(new THREE.TorusGeometry(r * 1.6, r * .13, 4, 44).scale(1, 1, .12), mk('#f0a35e')).rotation.x = 1.25; g1.position.set(x, y, z); g.add(g1); anim.push(t => { g1.rotation.y = t * .05; }); }
    const sa = new THREE.Group(), gri = new THREE.MeshBasicMaterial({ color: '#dfe6e8', fog: false }), ble = new THREE.MeshBasicMaterial({ color: '#4f9ac0', fog: false }), rg = new THREE.MeshBasicMaterial({ color: '#ff4a3a', fog: false }); jeter.push(gri, ble, rg); for (const [geo, q] of [[new THREE.BoxGeometry(26, 26, 40), gri], [new THREE.BoxGeometry(74, 3, 28).translate(56, 0, 0), ble], [new THREE.BoxGeometry(74, 3, 28).translate(-56, 0, 0), ble], [new THREE.SphereGeometry(7, 8, 6).translate(0, -18, 0), rg]]) { const w = new THREE.Mesh(geo, q); w.jetable = true; sa.add(w); } g.add(sa); anim.push(t => { sa.position.set(LARG / 2 + Math.cos(t * .5) * 420, 330, HAUT / 2 + Math.sin(t * .5) * 300); sa.rotation.y = -t * .5; rg.color.set(Math.sin(t * 8) > 0 ? '#ff4a3a' : '#5a1a14'); });
  }
  if (reve) // Des objets géants flottent dans le ciel du rêve.
    ['ours', 'theiere', 'cheval', 'parapluies', 'horlogette', 'poire', 'gramophone', 'ballons'].forEach((n, i) => { const o = doubler(meuble3D(n)), a = i * PI / 4 + .3, d = 1050 + (i % 3) * 130; o.scale.setScalar(5 + i % 3 * 1.6); o.castShadow = false; g.add(o); const y = 130 + (i * 83 % 240); anim.push(t => { o.position.set(LARG / 2 + Math.cos(a + t * .012) * d, y + Math.sin(t * .4 + i) * 34, HAUT / 2 + Math.sin(a + t * .012) * d); o.rotation.set(Math.sin(t * .23 + i) * .5, t * .16 + i, Math.sin(t * .31 + i * 2) * .5); }); });
  if (Z.fete) { // La grande roue, derrière la clôture.
    const R = new THREE.Group(), f = new THREE.MeshBasicMaterial({ color: '#33406e', fog: false }); jeter.push(f); const add = (geo, mat) => { const o = new THREE.Mesh(geo, mat); o.jetable = true; R.add(o); return o; }; add(new THREE.TorusGeometry(260, 5, 6, 40), f); add(new THREE.TorusGeometry(215, 3, 6, 40), f); for (let i = 0; i < 6; i++) add(new THREE.BoxGeometry(520, 5, 5).rotateZ(i * PI / 6), f); const cab = []; for (let i = 0; i < 12; i++) { const bm = new THREE.MeshBasicMaterial({ color: ['#e2503f', '#e8b93c', '#2f8f83'][i % 3], fog: false }); jeter.push(bm); const c = add(new THREE.BoxGeometry(44, 36, 30).translate(0, -26, 0), bm); c.position.set(Math.cos(i * PI / 6) * 260, Math.sin(i * PI / 6) * 260, 0); cab.push(c); const am = add(new THREE.SphereGeometry(7, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffe08a', fog: false })); am.position.set(Math.cos(i * PI / 6 + .26) * 260, Math.sin(i * PI / 6 + .26) * 260, 6); jeter.push(am.material); }
    R.position.set(LARG * .36, 330, -420); g.add(R); for (const s of [-1, 1]) { const p = piece(new THREE.BoxGeometry(12, 420, 12), new THREE.MeshBasicMaterial({ color: '#28335c', fog: false })); p.position.set(LARG * .36 + s * 70, 130, -440); p.rotation.z = s * .32; } anim.push(t => { R.rotation.z = t * .09; for (const c of cab) c.rotation.z = -R.rotation.z; }); }
  if (Z.eau) {
    for (const e of Z.eau) { const te = toileDe(256, 128, c => { c.fillStyle = '#2b7896'; c.fillRect(0, 0, 256, 128); c.strokeStyle = 'rgba(215,243,250,.6)'; c.lineWidth = 4; c.lineCap = 'round'; for (const [x, y] of [[30, 24], [150, 40], [90, 76], [210, 92], [20, 110]]) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 18, y - 9, x + 36, y); c.stroke(); } }); te.wrapS = te.wrapT = THREE.RepeatWrapping; jeter.push(te); const w = quads(); for (let x = e.x; x < e.x + e.w; x++) if (!e.ponts.includes(x)) w.face([x * T, 1.2, (e.y + e.h) * T - 4], [(x + 1) * T, 1.2, (e.y + e.h) * T - 4], [(x + 1) * T, 1.2, e.y * T + 10], [x * T, 1.2, e.y * T + 10], [0, 1, 0], x / 4, (x + 1) / 4, 0, 1); piece(w.fin(), mate({ map: te })); anim.push(t => { te.offset.x = t * .05; te.offset.y = Math.sin(t * .6) * .04; }); }
    // Le phare et son faisceau.
    const f = new THREE.Group(), mb = (k, o = {}) => { const x = new THREE.MeshBasicMaterial({ color: k, fog: false, ...o }); jeter.push(x); return x; }, add = (geo, mat, y) => { const o = new THREE.Mesh(geo, mat); o.jetable = true; o.position.y = y; f.add(o); return o; }; ['#c9c3b4', '#a5433b', '#c9c3b4', '#a5433b'].forEach((k, i) => add(new THREE.CylinderGeometry(52 - i * 6, 58 - i * 6, 110, 14), mb(k), 55 + i * 110)); add(new THREE.CylinderGeometry(28, 28, 44, 12), mb('#fff0b8'), 462); add(new THREE.ConeGeometry(38, 40, 12), mb('#2c4657'), 502); const fg = new THREE.ConeGeometry(110, 1100, 16, 1, true).rotateZ(PI / 2).translate(550, 0, 0); fg.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: fg.attributes.position.count }, (_, i) => { const v = fg.attributes.position.getX(i) > 550 ? 0 : 1; return [v, v, v]; }).flat(), 3)); const fx = add(fg, mb('#ffe9a8', { vertexColors: true, transparent: true, opacity: .3, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }), 462); f.position.set(LARG + 420, -40, -300); g.add(f); anim.push(t => { fx.rotation.y = t * .5; });
  }
  sc.add(g); carte = { g, jeter, lieux, aig, bal, anim, m }; graine = m.graine; for (const a of acteurs.values()) sc.remove(a.g); acteurs.clear();
}
let th; const halo = () => th ??= toileDe(64, 64, c => { const q = c.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.3, 'rgba(255,255,255,.35)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, 64, 64); });

// --- Acteurs -------------------------------------------------------------
function acteur(n, tenue = 0) {
  const p = personnage(n, tenue), g = new THREE.Group(), buste = new THREE.Group(), pieces = []; const mk = geo => { const m = doubler(geo); pieces.push(m); return m; };
  buste.add(mk(p.corps)); let queue = null; if (p.queue) { queue = mk(p.queue); queue.position.set(0, p.qy, -9); buste.add(queue); }
  const bras = [-1, 1].map(s => { const b = mk(p.bras); b.position.set(s * p.large, 24, 0); buste.add(b); return b; }), jambes = [-1, 1].map(s => { const j = mk(p.jambe); j.position.set(s * 5.6, 9, 0); g.add(j); return j; });
  const lan = doubler(lanterne()); lan.position.set(0, -14, 3); bras[1].add(lan); pieces.push(lan); const lu = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo(), color: '#ffcf70', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: .8, fog: false })); lu.scale.setScalar(46); lan.add(lu);
  const ob = doubler(meuble3D('chaise')); ob.visible = false; g.add(buste, ob); const r = new THREE.Mesh(ronde, rondeM); r.position.y = .6; g.add(r); sc.add(g); return dernier = { oeil: p.oeil, pelage: p.pelage, g, buste, queue, bras, jambes, lan, ob, pieces, n, dir: null, vu: 0, taille: 1, tenue };
}
const ronde = new THREE.CircleGeometry(14, 18).rotateX(-PI / 2), rondeM = new THREE.MeshBasicMaterial({ color: '#0a0608', transparent: true, opacity: .32, depthWrite: false });

// --- Portraits : les personnages 3D photographiés pour les menus.
const photos = new Map(); let studio;
// Les skins à grandes ailes ou à grandes cornes : on recule un peu pour tout voir.
const RECUL = { 53: 1.06, 56: 1.16, 57: 1.18, 58: 1.12, 62: 1.24, 63: 1.08, 69: 1.28, 71: 1.24, 72: 1.1, 75: 1.05, 76: 1.18, 77: 1.06, 78: 1.06, 81: 1.05 };
export function portrait(n, lampeAllumee = false, tenue = 0) {
  const cle = n + (lampeAllumee ? 'l' : '') + '/' + tenue; if (photos.has(cle)) return photos.get(cle);
  const im = document.createElement('canvas'); im.width = 288; im.height = 324; if (!rendu) return im;
  const avant = styleActuel; appliquer('dessin');
  if (!studio) { studio = new THREE.Scene(); const h = new THREE.HemisphereLight('#fff6e6', '#8a7a86', 2), d = new THREE.DirectionalLight('#fff', 2); d.position.set(-.5, .8, 1); studio.add(h, d); }
  const seul = typeof n === 'string', g = n === 'gardien' || n === 'dame' ? groupeGardien(n === 'dame') : seul ? doubler(meuble3D(n)) : acteur(n, tenue).g, a = seul ? null : dernier; appliquer(avant); if (a) { sc.remove(g); a.lan.visible = lampeAllumee; a.lan.children.forEach(e => { if (e.isSprite) e.visible = false; }); if (lampeAllumee) { a.bras[1].rotation.set(-1.15, 0, .1); a.lan.rotation.x = 1.15; } g.rotation.y = -.32; }
  studio.add(g); const c = new THREE.PerspectiveCamera(24, 288 / 324, 10, 900); if (a) { const q = RECUL[n] || 1; c.position.set(0, 42, 172 * q); c.lookAt(0, 31 * q ** .6, 0); } else if (n === 'dame') { c.position.set(0, 74, 88); c.lookAt(0, 82, 0); } else if (n === 'gardien') { c.position.set(0, 82, 88); c.lookAt(0, 90, 0); } else if (n === 'horloge') { c.position.set(60, 90, 400); c.lookAt(0, 70, 0); } else { c.position.set(34, 44, 82); c.lookAt(0, 15, 0); }
  rendu.setPixelRatio(1); rendu.setSize(288, 324, false); rendu.setClearColor(0, 0); rendu.render(studio, c); im.getContext('2d').drawImage(rendu.domElement, 0, 0); studio.remove(g);
  if (LL) { rendu.setPixelRatio(ratio); rendu.setSize(LL, HH, false); } photos.set(cle, im); if (photos.size > 60) photos.delete(photos.keys().next().value); return im;
}
let dernier, ratio = 1;

// --- Les petites scènes à part : le casier, la boutique et la victoire. Un décor simple, et des personnages qui posent.
let plateau = null, decale = false; const scenes = {}, poseurs = new Map();
const decaler = (dx, dy) => { cam.setViewOffset(LL, HH, LL * dx, HH * dy, LL, HH); decale = true; };
const uni = k => new THREE.MeshLambertMaterial({ color: k });
function decorCasier(g) {
  const plan = (l, h, k) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(l, h), uni(k)); g.add(o); return o; };
  const sol = plan(1600, 700, '#d8a860'); sol.rotation.x = -PI / 2; sol.receiveShadow = true; plan(1600, 700, '#f2c46a').position.set(0, 350, -92); plan(1600, 9, '#c9794a').position.set(0, 112, -91);
  for (let i = -5; i <= 5; i++) { const o = doubler(meuble3D('casiers')); o.position.set(i * 80, 0, -74); g.add(o); } tapis(g, '#e2503f');
}
function tapis(g, k, r = 44) { const o = new THREE.Mesh(new THREE.CircleGeometry(r, 48), uni(k)); o.rotation.x = -PI / 2; o.position.y = .6; o.receiveShadow = true; const b = new THREE.Mesh(new THREE.RingGeometry(r * .82, r * .89, 48), uni('#f7ecce')); b.rotation.x = -PI / 2; b.position.y = .9; g.add(o, b); }
function decorEspace(g) { const sol = new THREE.Mesh(new THREE.PlaneGeometry(3000, 1400), uni('#c9574a')); sol.rotation.x = -PI / 2; sol.receiveShadow = true; g.add(sol); tapis(g, '#1f8f83'); }
function decorBleu(g) { const sol = new THREE.Mesh(new THREE.PlaneGeometry(3000, 1400), uni('#1f63d8')); sol.rotation.x = -PI / 2; sol.receiveShadow = true; g.add(sol); tapis(g, '#e8b93c'); }
// La scène de victoire : estrade, grande horloge, guirlande et confettis. k : la couleur des gagnants.
const decorVictoire = k => g => {
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(4000, 2000), uni('#123f41')); sol.rotation.x = -PI / 2; sol.receiveShadow = true; g.add(sol);
  const e = new THREE.Mesh(new THREE.CylinderGeometry(250, 262, 14, 60), uni(k)); e.position.y = -6.6; e.receiveShadow = true; const b = new THREE.Mesh(new THREE.RingGeometry(226, 236, 60), uni('#f7ecce')); b.rotation.x = -PI / 2; b.position.y = .7; g.add(e, b);
  const h = doubler(meuble3D('horloge')); h.scale.setScalar(2.1); h.position.set(0, 0, -190); g.add(h); const c = ['#ffd45e', '#ff8f7a', '#8fe6d2', '#f7ecce'], bo = new THREE.SphereGeometry(6, 10, 8);
  for (const s of [-1, 1]) for (let i = 0; i < 14; i++) { const u = i / 13, o = new THREE.Mesh(bo, new THREE.MeshBasicMaterial({ color: c[i % 4], fog: false })); o.position.set(s * (30 + u * 520), 236 - Math.sin(u * PI) * 62 + u * 40, -170); g.add(o); }
  const n = 170, cf = new THREE.InstancedMesh(new THREE.PlaneGeometry(6, 9), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, fog: false }), n), l = []; for (let i = 0; i < n; i++) { l.push([(Math.random() - .5) * 760, Math.random() * 420, (Math.random() - .7) * 260, 40 + Math.random() * 60, Math.random() * 6]); cf.setColorAt(i, new THREE.Color(c[i % 4])); } cf.frustumCulled = false; g.add(cf);
  const m = new THREE.Matrix4(), q = new THREE.Euler(); g.anim = t => { l.forEach(([x, y, z, v, a], i) => { q.set(t * 3 + a, t * 2 + a, a); m.makeRotationFromEuler(q); m.setPosition(x + Math.sin(t + a) * 20, 420 - (y + t * v) % 420, z); cf.setMatrixAt(i, m); }); cf.instanceMatrix.needsUpdate = true; };
};
const DECORS = { casier: [decorCasier, '#f2c46a'], boutique: [decorBleu, '#1f63d8'], espace: [decorEspace, '#c9574a'], caches: [decorVictoire('#2f9c86'), '#0c2224'], chasseur: [decorVictoire('#c23a2c'), '#1c1418'] };
function entrer(nom, t) {
  if (plateau === nom) return; if (plateau) sc.remove(scenes[plateau]);
  // La carte et ses occupants s'effacent. Elle sera reconstruite au retour.
  if (carte) carte.g.visible = false; graine = -1; for (const a of acteurs.values()) a.g.visible = false; poserChoses({ choses: [] }, t); poserMannequins({ mannequins: [] }, t, 0); if (leGardien3D) leGardien3D.visible = false; if (laMain3D) laMain3D.visible = false;
  appliquer('dessin'); courbure = 0; sc.background = new THREE.Color(DECORS[nom][1]); sc.fog.near = 3000; sc.fog.far = 5000; ambiance.color.set('#fff1d8'); ambiance.groundColor.set('#a87850'); ambiance.intensity = 1.35; soleil.visible = true; soleil.intensity = .3;
  if (!scenes[nom]) { scenes[nom] = new THREE.Group(); DECORS[nom][0](scenes[nom]); } sc.add(scenes[nom]); plateau = nom;
}
function quitterStudio() { if (!plateau) return; sc.remove(scenes[plateau]); plateau = null; for (const a of poseurs.values()) oter(a); poseurs.clear(); }
// Ce qui accompagne les emotes : larmes, flaque, bulles, masque, mots qui sautent. Chaque objet est gardé et resservi.
const oter = a => { sc.remove(a.g); if (a.fx) sc.remove(a.fx); }, affiches = new Map(), plat = (k, o = {}) => new THREE.MeshBasicMaterial({ color: k, fog: false, ...o });
const affiche = (nom, l, h, f) => { if (!affiches.has(nom)) affiches.set(nom, toileDe(l, h, f)); return affiches.get(nom); };
const mot = m => affiche(m, 40 + m.length * 66, 128, c => { c.font = '400 104px Ranchers, Impact, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; const x = c.canvas.width / 2; c.lineWidth = 20; c.strokeStyle = '#17131c'; c.strokeText(m, x, 68); c.fillStyle = { 6: '#ff8f7a', 7: '#8fe6d2', Z: '#bfe0ff', OUIN: '#8fd3ff', VA: '#ff8f7a', 'PLEURER !': '#ff5f6a' }[m] || '#ffd45e'; c.fillText(m, x, 68); });
const etiquette = (tex, ombre) => { const o = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false })); o.rapport = tex.image.width / tex.image.height; o.renderOrder = ombre; return o; };
// Les yeux fermés : une paupière de la couleur du pelage, et un trait courbé. sens 1 : il dort ou pleure ; -1 : il rit.
const PELAGE = ['#4d4a55', '#2f2b38', '#e9cf9a', '#7fae5c', '#f1e2cd', '#e8e2d6', '#e8813a', '#8fb573', '#8a5cb8', '#efe0cc', '#5f4632', '#d9b48a', '#7a5238', '#4a3f63', '#f0a860', '#c9d4f2', '#e6c79c', '#f4a9c0', '#9aa3b0', '#fbf6ec', '#f7f4ee', '#2c2a33', '#5fcdb4', '#4f8f5a', '#6f8fb0', '#d9503a', '#3f8f8a', '#17131f', '#2e3040', '#ff8fc4', '#ecc88c', '#ee7b26', ...INFOS2.map(i => i[2])];
const paupieres = (a, sens) => { const m = new Moule(), [e, y, z, r] = a.oeil, k = a.tenue === 6 ? '#e0a92e' : a.tenue === 5 ? '#eef3f4' : a.pelage || PELAGE[a.n], noir = ([0, 1, 10, 12, 13, 21, 27, 28].includes(a.n) || INFOS2[a.n - 32]?.[3]) && a.tenue !== 6 && a.tenue !== 5 ? '#f7ecce' : '#17131c'; for (const s of [-1, 1]) { m.boule(r * 1.12, r * 1.12, r * .98, k, s * e, y, z); m.mettre(new THREE.TorusGeometry(r * .72, r * .17, 6, 12, PI), noir, s * e, y + sens * r * .25, z + r * .95, 0, 0, sens > 0 ? PI : 0); } return new THREE.Mesh(m.fin(), toon); };
const formes = {
  larme: () => { const o = new THREE.Mesh(formes.boule ??= new THREE.SphereGeometry(1, 12, 9), formes.eau ??= plat('#58bdf5')), b = new THREE.Mesh(formes.boule, formes.bord ??= plat('#123a5e', { side: THREE.BackSide })), r = new THREE.Mesh(formes.boule, formes.blanc ??= plat('#f2fbff')); b.scale.setScalar(1.3); r.scale.setScalar(.34); r.position.set(-.35, .4, .85); o.add(b, r); return o; },
  bulle: () => { const o = new THREE.Mesh(formes.boule ??= new THREE.SphereGeometry(1, 12, 9), plat('#bfe9ff', { transparent: true, opacity: .55, depthWrite: false })), b = new THREE.Mesh(formes.boule, formes.bord ??= plat('#123a5e', { side: THREE.BackSide })), r = new THREE.Mesh(formes.boule, formes.blanc ??= plat('#f2fbff')); b.scale.setScalar(1.12); r.scale.setScalar(.24); r.position.set(-.4, .45, .75); o.add(b, r); return o; },
  flaque: () => { const o = new THREE.Group(), d = (q, k, y) => { const m = new THREE.Mesh(new THREE.CircleGeometry(q, 36).rotateX(-PI / 2), plat(k)); m.position.y = y; o.add(m); }; d(1, '#123a5e', 0); d(.94, '#58bdf5', .012); d(.62, '#8fd8fb', .024); return o; },
  dort: a => paupieres(a, 1), rit: a => paupieres(a, -1),
  masque: a => { const m = new Moule(); m.boite(27, 13, 3, '#ff7a3c', 0, 32.6, 13.4); m.boite(11, 9, 1.6, '#aee6f7', -6.6, 34.6, 16); m.boite(11, 9, 1.6, '#aee6f7', 6.6, 34.6, 16); for (const s of [-1, 1]) { m.boite(2, 5, 16, '#2c2a33', s * 13.6, 36, 5); m.boite(3, 1.6, .6, '#ffffff', s * 6.6 - 2, 40.6, 17); } m.cyl(1.9, 1.9, 34, '#ff7a3c', 16.4, 28, 9, 0, 0, 0, 10); m.cyl(2.2, 2.2, 6, '#f7ecce', 16.4, 60, 9, 0, 0, 0, 10); const o = new THREE.Group(), q = doubler(m.fin()); q.position.set(0, a.oeil[1] - 40, Math.max(-1, a.oeil[2] - 11)); o.add(q); return o; },
  // La petite fille en colère : un gros nœud, deux couettes, des sourcils froncés et une veine qui bat.
  couettes: a => { const m = new Moule(), y = a.oeil[1] + 8.6, R = '#ff5fa0', C = '#8a4a2a'; for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) m.boule(4.8 - i * .8, 5.4 - i * .8, 4.6 - i * .7, C, s * (15 + i * 2.6), y - 1 - i * i * 1.5, -3); m.boule(2.6, 2.6, 2.6, '#ffd95e', s * 12.4, y - .4, -2.4); m.boule(6.4, 4.4, 2.6, R, s * 5.8, y + 5, 2, 0, 0, s * .3); } m.boule(2.6, 2.8, 3, '#ff8fc0', 0, y + 5, 3); return doubler(m.fin()); },
  fronce: a => { const m = new Moule(), [e, y, z, r] = a.oeil; for (const s of [-1, 1]) { m.boite(r * 2.6, r * .75, r * .8, '#1d1a1c', s * e, y + r * .55, z + r * .55, 0, 0, s * .42); m.boule(2.6, 1.6, 1, '#ff6f7a', s * (e + r * 1.1), y - r * 1.5, z - .6, 0, s * .6); } return new THREE.Mesh(m.fin(), toon); },
  colere: () => etiquette(affiche('colere', 128, 128, c => { c.translate(64, 64); c.lineCap = 'round'; for (const [l, k] of [[24, '#17131c'], [13, '#ff3f4f']]) { c.lineWidth = l; c.strokeStyle = k; for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * PI / 2); c.beginPath(); c.arc(46, 46, 31, PI * 1.08, PI * 1.42); c.stroke(); c.restore(); } } }), 8),
  // Choqué : les yeux ronds, le rayon venu du ciel, le rond de lumière et les paillettes.
  choc: a => { const m = new Moule(), [e, y, z, r] = a.oeil; for (const s of [-1, 1]) { m.boule(r * 1.5, r * 1.6, r * .9, '#17131c', s * e * 1.05, y, z - .2); m.boule(r * 1.3, r * 1.4, r * .95, '#ffffff', s * e * 1.05, y, z + .3); m.boule(r * .34, r * .34, r * .3, '#17131c', s * e * 1.05, y, z + r * 1.05); } return new THREE.Mesh(m.fin(), toon); },
  rayon: () => { const o = new THREE.Group(); for (const [a, b, op, cote] of [[13, 46, .3, THREE.BackSide], [9, 34, .26, THREE.BackSide], [13, 46, .07, THREE.FrontSide]]) { const g = new THREE.CylinderGeometry(a, b, 360, 28, 1, true); g.translate(0, -180, 0); o.add(new THREE.Mesh(g, plat('#ffd84a', { transparent: true, opacity: op, depthWrite: false, side: cote, blending: THREE.AdditiveBlending }))); } o.children.forEach(q => { q.renderOrder = 4; }); return o; },
  halo: () => { const o = new THREE.Group(); for (const [q, k, y, op] of [[46, '#ffcf3a', 0, .55], [34, '#ffe88a', .1, .6], [20, '#fffbe0', .2, .7]]) { const m = new THREE.Mesh(new THREE.CircleGeometry(q, 40).rotateX(-PI / 2), plat(k, { transparent: true, opacity: op, depthWrite: false })); m.position.y = y; o.add(m); } return o; },
  paillette: () => etiquette(affiche('paillette', 64, 64, c => { c.translate(32, 32); for (const [q, k] of [[30, '#c98a1a'], [24, '#fff3b0']]) { c.fillStyle = k; c.beginPath(); for (let i = 0; i < 8; i++) { const u = i * PI / 4, d = i % 2 ? q * .3 : q; c.lineTo(Math.cos(u) * d, Math.sin(u) * d); } c.fill(); } }), 6),
  eclat: () => etiquette(affiche('*', 128, 128, c => { c.translate(64, 64); c.lineCap = 'round'; for (const [l, k] of [[15, '#17131c'], [8, '#ffe07a']]) { c.lineWidth = l; c.strokeStyle = k; for (let i = 0; i < 8; i++) { const q = i * PI / 4; c.beginPath(); c.moveTo(Math.cos(q) * 26, Math.sin(q) * 26); c.lineTo(Math.cos(q) * (i % 2 ? 42 : 53), Math.sin(q) * (i % 2 ? 42 : 53)); c.stroke(); } } }), 6),
  pouf: () => etiquette(affiche('pouf', 64, 64, c => { for (const [p, k] of [[3.5, '#17131c'], [0, '#e9dfcb']]) { c.fillStyle = k; for (const [x, y, q] of [[24, 34, 14], [38, 28, 14], [42, 40, 11]]) { c.beginPath(); c.arc(x, y, q + p, 0, 7); c.fill(); } } }), 5) };
function sortir(a, racine, liste) {
  const pris = new Map(); racine.stock ??= new Map(); for (const [quoi, x, y, z, taille, tour = 0, opacite = 1] of liste) {
    const n = pris.get(quoi) || 0, l = racine.stock.get(quoi) || racine.stock.set(quoi, []).get(quoi); pris.set(quoi, n + 1); if (!l[n]) racine.add(l[n] = quoi[0] === ':' ? etiquette(mot(quoi.slice(1)), 7) : formes[quoi](a));
    const o = l[n]; o.visible = taille > .02 && opacite > .02; o.position.set(x, y, z); if (o.isSprite) { o.scale.set(Math.max(.01, taille) * o.rapport, Math.max(.01, taille), 1); o.material.rotation = tour; o.material.opacity = Math.max(0, opacite); } else o.scale.setScalar(Math.max(.01, taille));
  }
  for (const [q, l] of racine.stock) for (let i = pris.get(q) || 0; i < l.length; i++) l[i].visible = false;
}
// Tout le personnage passe en or massif, puis retrouve ses couleurs.
let orPur = null; function dorer(a) { if (!!a.dore === a.or) return; a.dore = a.or; orPur ??= new THREE.MeshToonMaterial({ color: '#ffb31a', emissive: '#6a3600', gradientMap: toon.gradientMap }); a.g.traverse(o => { let p = o; while (p && p !== a.fxB) p = p.parent; if (p && a.fxB) return; if (a.or && o.material === toon) { o.avant = o.material; o.material = orPur; } else if (!a.or && o.avant) { o.material = o.avant; o.avant = null; } }); }
function jouer3D(a, x, z, t, emote, ry) { const r = poser(a, x, z, t, emote, ry); dorer(a); if (a.effets.length || a.fx) { if (!a.fx) sc.add(a.fx = new THREE.Group()); a.fx.position.set(x, 0, z); sortir(a, a.fx, a.effets); } if (a.effetsB.length || a.fxB) { if (!a.fxB) a.buste.add(a.fxB = new THREE.Group()); sortir(a, a.fxB, a.effetsB); } return r; }
const vedette = (id, perso, tenue, t) => { let a = poseurs.get(id); if (!a || a.n !== perso || a.tenue !== tenue) { if (a) oter(a); a = acteur(perso, tenue); a.tour = t; poseurs.set(id, a); } a.vu = t; return a; };
const menage = t => { for (const [id, a] of poseurs) if (a.vu !== t) { oter(a); poseurs.delete(id); } };
// Mon personnage tout seul : casier, ou fond bleu de la boutique.
export function casier3D(t, perso, tenue = 0, emote = null, bleu = false, lieu = '') {
  if (!rendu || !LL) return; entrer(lieu || (bleu ? 'boutique' : 'casier'), t);
  const a = vedette('moi', perso, tenue, t), n = t - a.tour, saut = Math.max(0, 1 - n * 1.8), joue = jouer3D(a, 0, 0, t, emote && t - emote.t < dureeDe(emote.e) ? emote : bleu ? null : { e: 0, t: t - t % 9, muet: true }, Math.sin(t * .8) * (emote && t - emote.t < dureeDe(emote.e) ? 0 : .35) + saut * saut * PI * 2); menage(t); if (!joue) a.g.position.y = Math.sin(Math.min(1, n * 1.8) * PI) * 16;
  const large = LL > HH * 1.05; if (cam.fov !== fovBase) cam.fov = fovBase; decaler(large ? -.23 : 0, large ? 0 : .26); cam.position.set(0, 52, large ? 128 : HH < 800 ? 178 : 150); cam.lookAt(0, 38, 0); cam.updateMatrixWorld();
  ambiance.intensity = a.or ? .7 : 1.35; lampe.color.set(a.or ? '#ffd24a' : '#fff0d0'); lampe.intensity = a.or ? 6 : 4.4; lampe.position.set(a.or ? 0 : -70, a.or ? 220 : 130, a.or ? 60 : 130); lampe.target.position.set(0, 26, 0); moiLum.position.set(70, 90, 90); moiLum.intensity = 1.3; rendre(t);
}
// Les gagnants de la manche sur l'estrade : ceux qui ont tenu devant, les autres derrière.
// p.seul : celui qui passe devant cette fois. C'est sa musique qu'on entend.
let glisse = 0;
export function victoire3D(t, gens, chasseur, cote = false) {
  if (!rendu || !LL) return; entrer(chasseur ? 'chasseur' : 'caches', t); scenes[plateau].anim(t);
  const un = gens.filter(p => p.seul), dev = gens.filter(p => p.devant && !p.seul), der = gens.filter(p => !p.devant && !p.seul), large = LL > HH * 1.05, pas = 62; let l = 1, or = false;
  // Le premier est au milieu, devant tout le monde. Les autres s'écartent pour qu'on les voie.
  for (const [r, z] of [[un, dev.length ? 48 : 34], [dev, un.length ? -18 : 30], [der, dev.length ? -66 : un.length ? -30 : 30]]) { l = Math.max(l, r.length + (r === der && dev.length % 2 === der.length % 2 ? .6 : 0)); r.forEach((p, i) => { const x = (i - (r.length - 1) / 2) * pas * (r === dev && un.length ? 1.12 : 1) + (r === dev && un.length && r.length % 2 ? pas * .56 : 0) + (r === der && dev.length && dev.length % 2 === der.length % 2 ? pas / 2 : 0), a = vedette(p.id, p.perso, p.tenue, t); jouer3D(a, x, z, t, p.emote, -x * .0022); if (a.or) or = true; }); } menage(t);
  if (cam.fov !== fovBase) cam.fov = fovBase; glisse += ((cote && large ? -.21 : 0) - glisse) * .09; if (!cote && glisse > -.004) glisse = 0; decaler(glisse, large ? -.03 : -.04); const d = (large ? 165 + Math.max(0, l - 3) * 30 : 122 + l * 50) + (un.length && dev.length ? 8 : 0) + (or ? 14 : 0); cam.position.set(Math.sin(t * .3) * 14, 78, d); cam.lookAt(0, or ? 48 : 40, 0); cam.updateMatrixWorld();
  ambiance.intensity = or ? .62 : 1.35; lampe.color.set(or ? '#ffd24a' : '#fff0d0'); lampe.intensity = or ? 6.5 : 4.6; if (or) lampe.position.set(0, 300, 95); else lampe.position.set(-110, 210, 250); lampe.target.position.set(0, 20, or ? 40 : 0); moiLum.position.set(90, 110, 150); moiLum.intensity = or ? .9 : 1.5; rendre(t);
}

let fovBase = 60, renverse = 0; const vigie = { x: -1, z: -1, a: -1.2 };
export const angleVigie = () => vigie.a;
let image = 0; const camera = { d: 125, h: 0, x: 0, y: 0, z: 0 };
export function dessiner3D(c, dpr, s, dt) {
  const { m, t, gens, oeil, vise, effets, traces } = s; quitterStudio(); const loinVu = s.menu ? 9000 : 2600; if (cam.far !== loinVu) { cam.far = loinVu; cam.near = s.menu ? 30 : 4; cam.updateProjectionMatrix(); } if (s.menu) decaler(...s.menu); else if (decale) { cam.clearViewOffset(); decale = false; } if (graine !== m.graine || carte?.m !== m) construire(m); image++;
  for (const a of carte.anim) a(t, s.tunnel, s.recre, s.menu); for (const [a, k] of carte.aig) a.rotation.z = k * (s.total ? s.reste / s.total : 0) * PI * 2; for (const b of carte.bal) b.rotation.z = Math.sin(t * PI) * .3;
  const mt = new THREE.Matrix4(); for (const o of m.objets) if (o.secoue !== undefined && !o.efface && carte.lieux.has(o)) { const [a, b, i] = carte.lieux.get(o); mt.makeRotationFromEuler(new THREE.Euler(0, o.tourne, Math.sin(t * 50) * .16 * o.secoue)); mt.setPosition(o.x, 0, o.y); a.setMatrixAt(i, mt); b.setMatrixAt(i, mt); a.instanceMatrix.needsUpdate = b.instanceMatrix.needsUpdate = true; if (!o.secoue) delete o.secoue; }

  // Caméra : derrière la cible, et jamais dans un mur.
  const X = s.cible.x, Z = s.cible.y, cp = Math.cos(vise.haut), sp = Math.sin(vise.haut), zoom = s.zoom || 1.35, veut = 128 * cp * zoom; let d = veut, mur = veut; for (const e of [-.16, 0, .16]) { const q = Math.max(14, rayon(m, X, Z, vise.a + PI + e, veut + 14) - 12); d = Math.min(d, e ? Math.max(q, veut * .6) : q); if (!e) mur = Math.min(mur, q); }
  if (s.saute) camera.d = d; camera.d = Math.min(mur, camera.d + (d - camera.d) * (1 - Math.exp(-dt * (d < camera.d ? 15 : 6)))); // Elle s'approche en glissant, mais ne traverse jamais le mur.
  const serre = Math.max(0, 1 - camera.d / (128 * cp * Math.min(1, zoom)));
  const hc = Math.min(DEHORS[m.zone.nom] ? 170 : MUR - 9, 44 + 128 * sp * zoom * (1 - serre) + serre * 20 + Math.max(0, zoom - 1) * 22 * (1 - serre)); cam.position.set(X - Math.cos(vise.a) * camera.d, Math.max(16, hc), Z - Math.sin(vise.a) * camera.d); // Coincée contre un mur, la caméra passe au-dessus de l'épaule et continue de regarder devant.
  const premier = styleActuel === 'horreur' || !!m.zone.premiere;
  const loin = 46 + serre * 150; cam.lookAt(X + Math.cos(vise.a) * loin, 40 - sp * 8 * (1 + serre * 3), Z + Math.sin(vise.a) * loin); cam.updateMatrixWorld();

  // Un petit objet entre la caméra et le personnage s'efface.
  const ca = Math.cos(vise.a), sa = Math.sin(vise.a); for (const [o, [a, b, i]] of carte.lieux) { if (o.haut) continue; const dx = X - o.x, dz = Z - o.y, long = dx * ca + dz * sa, cote = Math.abs(dz * ca - dx * sa), gene = long > 16 && long < camera.d + 34 && cote < 24 && !s.menu && !['arcade', 'surveillance', 'muet', 'argile'].includes(styleActuel); if (gene !== !!o.efface) { o.efface = gene; mt.makeRotationY(o.tourne); if (gene) mt.scale(new THREE.Vector3(.001, .001, .001)); mt.setPosition(o.x, 0, o.y); a.setMatrixAt(i, mt); b.setMatrixAt(i, mt); a.instanceMatrix.needsUpdate = b.instanceMatrix.needsUpdate = true; } }

  // Au muséum, on voit par les yeux du personnage, sauf quand il est déguisé.
  const yeux = premier && !s.tout && s.eff !== 'deguise', moiA = gens.find(p => p.moi);
  if (yeux) { const hh = s.eff === 'rikiki' ? 15 : 44, b = moiA ? Math.sin(moiA.pas * 1) * 1.7 * moiA.mv : 0, bas = Math.tan(vise.haut - .3) * 100; camera.d = 14; cam.position.set(X + ca * 5, hh + Math.abs(b), Z + sa * 5); cam.lookAt(X + ca * 105 - sa * b * .6, hh - 6 - bas, Z + sa * 105 + ca * b * .6); if (s.fige) cam.rotateZ(Math.sin(t * 9) * .07); cam.updateMatrixWorld(); }
  // Les zones à caméra fixe : la borne vue en biais de très haut, le supermarché par ses caméras.
  const fixe = ['arcade', 'surveillance', 'muet', 'argile'].includes(styleActuel), fo = fovBase * ({ arcade: .42, surveillance: .74, muet: .56, argile: .46 }[s.menu ? '' : styleActuel] || 1); if (cam.fov !== fo) { cam.fov = fo; cam.updateProjectionMatrix(); }
  const zk = s.menu ? 1 : zoom / 1.35; if (styleActuel === 'arcade') { cam.position.set(X - ca * 500 * zk, 600 * zk, Z - sa * 500 * zk); cam.lookAt(X, 12, Z); }
  if (styleActuel === 'argile') { cam.position.set(X, 620 * zk, Z + 470 * zk); cam.lookAt(X, 10, Z - 10); }
  if (styleActuel === 'muet') { cam.position.set(X + Math.sin(t * .3) * 6, 285 * zk, Z + 450 * zk); cam.lookAt(X, 32, Z - 20); }
  if (styleActuel === 'surveillance') {
    const C = 12 * T, dedans = (v, i) => v > i * C - 70 && v < (i + 1) * C + 70; brouille = Math.max(0, brouille - dt * 1.6);
    if (s.saute || !dedans(X, vigie.x) || !dedans(Z, vigie.z)) { vigie.x = Math.floor(X / C); vigie.z = Math.floor(Z / C); brouille = .22; }
    const cx = (vigie.x + .5) * C, cz = (vigie.z + .5) * C, balance = Math.sin(t * .35) * 14, vx = cx + (X - cx) * .7 + balance, vz = cz + (Z - cz) * .7, px = cx - 150, pz = cz + 350;
    // Toutes les caméras regardent du même côté, et l'image glisse de l'une à l'autre en une petite seconde.
    const q = s.saute || vigie.px === undefined ? 1 : 1 - Math.exp(-dt * 3.4), vers = (n, v) => { vigie[n] = (vigie[n] ?? v) + (v - (vigie[n] ?? v)) * q; }; vers('px', px); vers('pz', pz); vers('vx', vx); vers('vz', vz);
    cam.position.set(vigie.px, 330, vigie.pz); cam.lookAt(vigie.vx, 0, vigie.vz); vigie.a = Math.atan2(vigie.vz - vigie.pz, vigie.vx - vigie.px);
  }
  // Derrière le menu : la map entière vue d'en haut, la caméra tourne doucement autour de l'action.
  if (s.menu) {
    const a = s.angle, large = LL > HH * 1.05; let d = s.recul, h = .95; // entier : on recule jusqu'à voir toute la map.
    if (s.entier) { const v = Math.tan(cam.fov * PI / 360), D = Math.max(LARG * 1.24 / (2 * v * cam.aspect * (large ? .5 : 1)), HAUT * 1.05 / (2 * v * (large ? .8 : .42))); h = 1.7; d = D / Math.hypot(1, h); }
    cam.position.set(X - Math.cos(a) * d, d * h, Z - Math.sin(a) * d); cam.lookAt(X, 0, Z);
  }
  // Dans le rêve, le monde tangue, et parfois se retourne pour de bon.
  renverse += ((s.regle === 'envers' && !s.tout ? 1 : 0) - renverse) * (1 - Math.exp(-dt * 2.4)); if (styleActuel === 'reve') cam.rotateZ(renverse * PI + Math.sin(t * .6) * .035);
  if (styleActuel === 'train' && !s.tout) { cam.position.y += Math.sin(t * 13) * .5 + Math.max(0, Math.sin(t * 2.1) - .93) * 22; cam.rotateZ(Math.sin(t * 1.1) * .012); }
  if (s.choc > 0) { cam.position.x += Math.sin(t * 71) * s.choc * 7; cam.position.y += Math.sin(t * 87) * s.choc * 6; cam.rotateZ(Math.sin(t * 63) * s.choc * .03); }
  cam.updateMatrixWorld(); cam.projectionMatrix.elements[3] = s.menu ? 0 : courbure;
  mainQuiRange(s, t, mt);
  poserGardien(s, t, dt); poserMannequins(s, t, dt);

  // Personnages.
  let chef = null; for (const p of gens) {
    let a = acteurs.get(p.id); if (!a || a.n !== p.perso || a.tenue !== (p.tenue || 0)) { if (a) sc.remove(a.g); a = acteur(p.perso, p.tenue || 0); acteurs.set(p.id, a); } a.vu = image; const g = a.g, mini = (p.eff === 'rikiki' ? .4 : 1) * (p.echelle || 1); a.taille += (mini - a.taille) * (1 - Math.exp(-dt * 12)); g.scale.setScalar(a.taille); g.visible = !(yeux && p.moi); g.position.set(p.x, 0, p.y);
    const but = PI / 2 - p.dir; a.dir = a.dir === null ? but : a.dir + Math.atan2(Math.sin(but - a.dir), Math.cos(but - a.dir)) * (1 - Math.exp(-dt * 20)); g.rotation.y = a.dir;
    if (p.envol !== undefined) { const k = p.envol; g.position.y = 20 + Math.sin(k * 1.7) * 150; g.rotation.y = t * 17; g.rotation.z = k * 2; g.scale.setScalar(Math.max(.01, 1.15 - k * 1.1)); } else g.rotation.z = 0;
    if (p.bulle) { a.bulle ??= (() => { const q = new THREE.Mesh(ballon, bulleM ??= new THREE.MeshLambertMaterial({ color: '#8fe3f5', transparent: true, opacity: .34, depthWrite: false })); q.scale.setScalar(36); q.position.y = 28; g.add(q); return q; })(); a.bulle.visible = true; a.bulle.scale.set(35 + Math.sin(t * 4) * 1.6, 35 - Math.sin(t * 4) * 1.6, 35); } else if (a.bulle) a.bulle.visible = false;
    // En vision thermique, un corps brille selon ce qu'il a couru.
    if (styleActuel === 'thermique') { a.feu ??= new THREE.MeshBasicMaterial({ fog: false }); const k = .055 + Math.pow(p.chaud, 1.6) * .95; a.feu.color.setRGB(k, k, k); }
    const deg = p.objet >= 0; a.buste.visible = !deg; a.jambes.forEach(j => { j.visible = !deg; }); a.ob.visible = deg; if (deg) { const geo = meuble3D(OBJETS[p.objet]); if (a.ob.geometry !== geo) { a.ob.geometry = geo; a.ob.contour.geometry = geo; } a.ob.rotation.z = p.mv ? Math.sin(t * 20) * .05 : 0; continue; }
    const w = Math.sin(p.pas), k = p.mv, trans = p.alpha < 1 || (p.moi && !fixe && camera.d < 40); for (const q of a.pieces) { q.material = styleActuel === 'thermique' ? a.feu : trans ? fantome : toon; q.contour.visible = !trans; q.castShadow = !trans && !p.lampe; }
    a.jambes[0].rotation.x = w * .9 * k; a.jambes[1].rotation.x = -w * .9 * k; a.buste.position.y = Math.abs(w) * 3 * k + Math.sin(t * 2.4 + p.perso) * .5; a.buste.rotation.x = p.eff === 'glissade' ? 1.4 : p.eff === 'glisse' ? -1.1 : .1 * k; const rentre = p.eff === 'carapace'; a.buste.scale.y += ((rentre ? .55 : 1) - a.buste.scale.y) * .3; if (rentre) a.buste.rotation.y = t * 5; else a.buste.rotation.y = 0; a.jambes.forEach(j => { j.visible = !rentre; }); a.bras.forEach(b => { b.visible = !rentre; }); a.buste.rotation.z = p.fige ? Math.sin(t * 14) * .13 : w * .05 * k;
    const coup = effets.find(e => e.type === 'coup' && Math.hypot(e.x - p.x, e.y - p.y) < 26); a.bras[0].rotation.set(coup ? -1.9 + coup.age * 6 : -w * .8 * k, 0, p.peur ? -2.6 : -.22); a.bras[1].rotation.set(p.lampe ? -1.15 + w * .06 : w * .8 * k, 0, p.peur ? 2.6 : p.lampe ? .1 : .22); a.lan.visible = !!p.lampe; a.lan.rotation.x = p.lampe ? 1.15 : 0; if (a.queue) a.queue.rotation.y = Math.sin(t * 3 + p.perso) * .25 + w * .2 * k;
    if ((styleActuel === 'horreur' || styleActuel === 'noir') && p.moi) chef = p; if (p.lampe && !(chef && chef.moi) && (p.moi || !chef || (!chef.moi && oeil && Math.hypot(p.x - oeil.x, p.y - oeil.y) < Math.hypot(chef.x - oeil.x, chef.y - oeil.y)))) chef = p;
  }
  for (const [id, a] of acteurs) if (a.vu !== image) { a.g.visible = false; if (image - a.vu > 900) { sc.remove(a.g); acteurs.delete(id); } }
  poserChoses(s, t);
  // Une seule lampe projette de vraies ombres : la mienne si je chasse, sinon celle du chasseur le plus proche.
  lampe.color.set(styleActuel === 'horreur' ? '#fff0d8' : '#ffd890');
  if (chef && !s.tout) { const x = Math.cos(chef.dir), z = Math.sin(chef.dir); lampe.intensity = 5.4; lampe.position.set(chef.x + x * 9, 36, chef.y + z * 9); lampe.target.position.set(chef.x + x * 160, 16, chef.y + z * 160); } else lampe.intensity = 0;
  if (yeux && lampe.intensity && styleActuel === 'horreur') { // La torche faiblit et grésille quand le gardien approche.
    const gresille = Math.sin(t * 31) * Math.sin(t * 7.3) > .86 - s.peur * .75 ? .25 : 1; lampe.intensity = (s.chasse ? 9 : 5.5) * gresille; lampe.position.set(X - sa * 7, 36, Z + ca * 7); lampe.target.position.set(X + ca * 150, 30 - Math.tan(vise.haut - .3) * 130, Z + sa * 150); }
  if (styleActuel === 'noir' && lampe.intensity && chef?.moi) { lampe.color.set('#ffffff'); lampe.intensity = s.chasse ? 6.5 : 4.6; lampe.position.set(X - sa * 10 + ca * 8, 40, Z + ca * 10 + sa * 8); lampe.target.position.set(X + ca * 160, 24, Z + sa * 160); }
  moiLum.position.set(X - Math.cos(vise.a) * 22, 74, Z - Math.sin(vise.a) * 22); moiLum.intensity = s.tout ? 1.1 : styleActuel === 'horreur' ? .5 : s.chasse ? 1.5 : 1.9; ambiance.intensity = Math.max(CLARTE[styleActuel] ?? 1.7, LUMIERES[m.zone.nom][3] * (s.tout ? 1.7 : 1.3)) * (s.tunnel ? .42 : 1); soleil.visible = !s.tunnel; if (s.tunnel) { moiLum.intensity = .8; if (!s.chasse) lampe.intensity *= .5; } carte.g.children.forEach(o => { if (o.isPoints && o.material.map) o.visible = !s.tunnel; });
  if (s.menu) ambiance.intensity = Math.max(ambiance.intensity, { horreur: 7, thermique: 1.5, train: 3 }[styleActuel] || 1.1);
  if (LL) rendre(t, s.peur);
  calque(c, dpr, s);
  if (styleActuel === 'surveillance' && !s.menu) { c.setTransform(dpr, 0, 0, dpr, 0, 0); c.font = '700 15px ui-monospace, Menlo, Consolas, monospace'; c.textAlign = 'left'; c.fillStyle = '#e9fff0'; c.shadowColor = '#000'; c.shadowBlur = 4; const n = String(vigie.x + vigie.z * 3 + 1).padStart(2, '0'), q = Math.floor(t * 1); c.fillText('CAM ' + n + '  00:' + String(Math.floor(q / 60) % 60).padStart(2, '0') + ':' + String(q % 60).padStart(2, '0'), 14, 132); if (q % 2) { c.fillStyle = '#ff5a4a'; c.beginPath(); c.arc(20, 149, 5, 0, 7); c.fill(); } c.fillStyle = '#e9fff0'; c.fillText('REC', 32, 154); c.shadowBlur = 0; }
}

// --- Le gardien du muséum.
let leGardien3D = null;
function groupeGardien(dame) { const p = dame ? dame3D() : gardien3D(), g = new THREE.Group(), co = doubler(p.corps), te = doubler(p.tete), ye = new THREE.Mesh(p.yeux, new THREE.MeshBasicMaterial({ color: '#f4ffe8', fog: false })); te.position.y = 84; if (dame) { te.position.set(0, 74, 9); te.rotation.x = .16; } te.add(ye); g.add(co, te); g.bras = [-1, 1].map(s => { const b = doubler(p.bras); b.position.set(s * 14, 74, 0); g.add(b); return b; }); g.tete = te; return g; }
function poserGardien(s, t, dt) {
  const q = s.gardien; if (!q || !q.etat) { if (leGardien3D) leGardien3D.visible = false; return; }
  const dame = s.m.zone.regle === 'oreille', genre = styleActuel + dame; if (!leGardien3D || leGardien3D.style !== genre) { if (leGardien3D) sc.remove(leGardien3D); leGardien3D = groupeGardien(dame); leGardien3D.style = genre; leGardien3D.scale.setScalar(dame ? .76 : .86); sc.add(leGardien3D); leGardien3D.x = q.x; leGardien3D.z = q.y; }
  const g = leGardien3D, k = 1 - Math.exp(-dt * 12), fou = q.etat === 2; if (!g.visible || Math.hypot(g.x - q.x, g.z - q.y) > 120) { g.x = q.x; g.z = q.y; } g.visible = true; g.x += (q.x - g.x) * k; g.z += (q.y - g.z) * k; g.position.set(g.x, fou ? Math.abs(Math.sin(t * 9)) * 3 : 0, g.z); g.rotation.y = PI / 2 - q.dir;
  g.rotation.z = Math.sin(t * (fou ? 9 : 2.2)) * .05; g.tete.rotation.z = fou ? Math.sin(t * 23) * .3 : .38 + Math.sin(t * .7) * .12; g.bras.forEach((b, i) => { const z = i ? 1 : -1; b.rotation.set(fou ? -1.45 + Math.sin(t * 11 + i) * .2 : Math.sin(t * 2.2 + i * 3) * .2, 0, z * .12); });
}

// --- Les mannequins du bal.
const bal = []; let balStyle = '';
function poserMannequins(s, t, dt) {
  if (balStyle !== styleActuel) { for (const g of bal) sc.remove(g); bal.length = 0; balStyle = styleActuel; }
  s.mannequins.forEach((q, i) => {
    let g = bal[i]; if (!g) { const p = mannequin3D(); g = new THREE.Group(); const te = doubler(p.tete); te.position.y = 71; g.add(doubler(p.corps), te); g.tete = te; g.bras = [-1, 1].map(z => { const b = doubler(p.bras); b.position.set(z * 11.5, 62, 0); g.add(b); return b; }); g.scale.setScalar(.92); sc.add(g); bal[i] = g; g.position.set(q.x, 0, q.y); g.pose = i * 2; g.bras.forEach((b, z) => b.rotation.set(-.4 * z, 0, z ? .3 : -.3)); }
    g.visible = true; if (Math.hypot(g.position.x - q.x, g.position.z - q.y) > 130) g.position.set(q.x, 0, q.y); const k = 1 - Math.exp(-dt * 16); g.position.x += (q.x - g.position.x) * k; g.position.z += (q.y - g.position.z) * k; g.rotation.y = PI / 2 - q.dir;
    // Il change de pose seulement quand il bouge : on le retrouve toujours autrement.
    if (q.bouge) { g.pose += dt * 3; const pr = Math.hypot(q.x - s.cible.x, q.y - s.cible.y) < 170; g.bras.forEach((b, z) => { const e = z ? 1 : -1; b.rotation.set(pr ? -1.5 + Math.sin(g.pose + z) * .16 : -.5 + Math.sin(g.pose * 1.3 + z * 2.1) * .9, 0, e * (pr ? .06 : .3 + Math.sin(g.pose * .8 + z) * .3)); }); g.tete.rotation.set(0, Math.sin(g.pose * .7) * .3, Math.sin(g.pose) * .36); }
  });
  for (let i = s.mannequins.length; i < bal.length; i++) bal[i].visible = false;
}

// --- Boîtes, pièges, bananes, réveils et nuages.
let bulleM, laMain3D = null;
// La main descend, prend le meuble, le porte et le repose.
function mainQuiRange(s, t, mt) {
  const v = s.main; if (!v) { if (laMain3D) laMain3D.visible = false; return; }
  if (!laMain3D || laMain3D.style !== styleActuel) { if (laMain3D) sc.remove(laMain3D); laMain3D = new THREE.Group(); laMain3D.add(doubler(main3D())); laMain3D.style = styleActuel; sc.add(laMain3D); }
  const k = v.k, porte = Math.max(0, Math.min(1, (k - .28) / .44)), e = porte * porte * (3 - 2 * porte), x = v.x0 + (v.x1 - v.x0) * e, z = v.y0 + (v.y1 - v.y0) * e, leve = Math.sin(porte * PI) * 90, haut = k < .28 ? (1 - k / .28) * 420 : k > .72 ? (k - .72) / .28 * 420 : 0;
  laMain3D.visible = true; laMain3D.position.set(x, leve + haut + 14, z); laMain3D.rotation.z = Math.sin(t * 5) * .05;
  const l = v.o && carte.lieux.get(v.o); if (l) { mt.makeRotationFromEuler(new THREE.Euler(0, v.o.tourne, leve ? Math.sin(t * 9) * .12 : 0)); mt.setPosition(x, leve, z); l[0].setMatrixAt(l[2], mt); l[1].setMatrixAt(l[2], mt); l[0].instanceMatrix.needsUpdate = l[1].instanceMatrix.needsUpdate = true; }
}
const objets = new Map(), colonne = new THREE.CylinderGeometry(13, 13, 92, 14, 1, true).translate(0, 46, 0); let fumeeM, colonneM;
function poserChoses(s, t) {
  const vus = new Set();
  for (const c of s.choses) {
    const cle = (s.m?.graine ?? 0) + c.t + c.id; vus.add(cle); let o = objets.get(cle); // Le type et la map comptent : deux maps numérotent pareil.
    if (!o) {
      if (c.t === 'fumee') { fumeeM ??= new THREE.MeshLambertMaterial({ color: '#e9e4dc', transparent: true, opacity: .93 }); o = new THREE.Group(); for (let i = 0; i < 15; i++) { const a = i * 2.4, r = i ? 24 + (i * 37 % 62) : 0, b = new THREE.Mesh(ballon, fumeeM); b.position.set(Math.cos(a) * r, 22 + (i * 23 % 42), Math.sin(a) * r); b.position.multiplyScalar(1.3); b.r = 36 + (i * 13 % 18); o.add(b); } }
      else if (c.t === 'portail') { o = doubler(meuble3D('portail')); const k = ['#5fcdb4', '#ff8f5a', '#ffd45e'][c.eq % 3], v = new THREE.Mesh(new THREE.PlaneGeometry(37, 66).translate(0, 40, 0), new THREE.MeshBasicMaterial({ color: k, transparent: true, opacity: .8, side: THREE.DoubleSide, fog: false })); o.add(v); o.voile = v; }
      else { o = doubler(meuble3D(c.t)); if (c.t === 'boite') { const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo(), color: '#ffd45e', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: .55 })); h.scale.setScalar(74); h.position.y = 16; o.add(h); colonneM ??= new THREE.MeshBasicMaterial({ color: '#ffd45e', transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false }); o.add(new THREE.Mesh(colonne, colonneM)); } }
      objets.set(cle, o); sc.add(o);
    }
    o.position.set(c.x, 0, c.y);
    if (c.t === 'boite') { o.position.y = 5 + Math.sin(t * 2.6 + c.id) * 3; o.rotation.y = t * .9 + c.id; }
    else if (c.t === 'portail') { o.rotation.y = c.id * 1.3 + Math.sin(t * .6 + c.id) * .25; o.voile.material.opacity = .62 + Math.sin(t * 3 + c.id) * .22; o.voile.scale.x = 1 + Math.sin(t * 5 + c.id) * .03; }
    else if (c.t === 'reveil') { o.rotation.z = c.r < 5 ? Math.sin(t * 60) * .16 : 0; o.position.y = c.r < 5 ? Math.abs(Math.sin(t * 24)) * 4 : 0; }
    else if (c.t === 'fumee') { const k = Math.min(1, (7 - c.r) * 3, c.r * 1.4); o.children.forEach((b, i) => { b.scale.setScalar(Math.max(.01, b.r * k * (1 + Math.sin(t * 1.6 + i) * .07))); }); o.rotation.y = t * .15; }
  }
  for (const [id, o] of objets) if (!vus.has(id)) { sc.remove(o); objets.delete(id); }
}
const ballon = new THREE.SphereGeometry(1, 14, 10);

// --- Calque 2D par-dessus : noms, bruits de pas, étoiles, traces.
function calque(c, dpr, s) {
  const { t, m } = s, f = HH / 2 / Math.tan(cam.fov * PI / 360); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, LL, HH);
  const pose = (x, h, y, fait) => { v3.set(x, h, y).applyMatrix4(cam.matrixWorldInverse); if (v3.z > -12) return; v3.y -= courbure * v3.z * v3.z; const k = f / -v3.z, X = LL / 2 + v3.x * k, Y = HH / 2 - v3.y * k; if (X < -300 || X > LL + 300) return; c.save(); c.translate(X, Y); c.scale(k, k); fait(k); c.restore(); };
  const point = (x, h, y) => { v3.set(x, h, y).applyMatrix4(cam.matrixWorldInverse); v3.y -= courbure * v3.z * v3.z; return v3.z > -8 ? null : [LL / 2 + v3.x * f / -v3.z, HH / 2 - v3.y * f / -v3.z]; };
  dessus(c, s, pose, point, (x, y) => voit(m, cam.position.x, cam.position.z, x, y));
}
// Partagé avec le cahier : seule la façon de placer les choses à l'écran change.
export function dessus(c, s, pose, point, visible) {
  const { t } = s;
  for (const p of s.traces) pose(p.x, 1, p.y, () => { c.globalAlpha = p.a; c.fillStyle = '#ffd45e'; c.beginPath(); c.ellipse(p.c ? 4 : -4, 0, 5, 2.4, 0, 0, 7); c.fill(); });
  for (const g of s.silhouettes) pose(g.x, 26, g.y, () => { c.globalAlpha = .65 + Math.sin(t * 9) * .25; c.strokeStyle = '#ffd45e'; c.fillStyle = 'rgba(255,212,94,.4)'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(0, 12, 12, 15, 0, 0, 7); c.fill(); c.beginPath(); c.arc(0, -11, 13, 0, 7); c.fill(); c.stroke(); });
  for (const e of s.effets) { const k = e.age / e.duree, a = 1 - k;
    if (e.type === 'pas') pose(e.x, 2, e.y, () => { c.globalAlpha = a; c.strokeStyle = '#f7ecce'; c.lineWidth = 2.4; for (const d of [0, .35]) { c.beginPath(); c.ellipse(0, 0, 6 + (k + d) * 20, (6 + (k + d) * 20) * .38, 0, 0, 7); c.stroke(); } });
    else if (e.type === 'pouf') pose(e.x, 22, e.y, () => { c.globalAlpha = a; c.fillStyle = '#f7ecce'; for (let i = 0; i < 9; i++) { const n = i * .7 + e.x; c.beginPath(); c.arc(Math.cos(n) * (8 + 30 * k), Math.sin(n) * (6 + 24 * k), 9 * a + 1, 0, 7); c.fill(); } });
    else if (e.type === 'attrape') pose(e.x, 30, e.y, () => { c.globalAlpha = a; c.fillStyle = '#ffd45e'; c.strokeStyle = '#1d1a1c'; for (let i = 0; i < 8; i++) { const n = i * PI / 4 + k; etoile(c, Math.cos(n) * 50 * k, Math.sin(n) * 42 * k, 8 * a + 2); } });
    else if (e.type === 'coup') pose(e.x + Math.cos(e.a) * 26, 26, e.y + Math.sin(e.a) * 26, () => { c.globalAlpha = a; c.strokeStyle = '#fff6da'; c.lineWidth = 6 * a + 1; c.beginPath(); c.arc(0, 8, 22, PI + .3 + k * 1.2, PI + 1.5 + k * 1.4); c.stroke(); });
    else if (e.type === 'echo') pose(e.x, 20, e.y, () => { c.globalAlpha = a; c.strokeStyle = '#9fe07a'; c.lineWidth = 4; for (const d of [0, .3, .6]) { c.beginPath(); c.arc(0, 0, ((k * 2 + d) % 1) * 40 + 4, 0, 7); c.stroke(); } });
    else if (e.type === 'sonar') pose(e.x, 2, e.y, () => { c.globalAlpha = a; c.strokeStyle = '#9fe07a'; c.lineWidth = 4; c.beginPath(); c.ellipse(0, 0, k * 300, k * 110, 0, 0, 7); c.stroke(); });
    else if (e.type === 'froid' || e.type === 'seisme') pose(e.x, 2, e.y, () => { c.globalAlpha = a; c.strokeStyle = e.type === 'froid' ? '#bfeaff' : '#e8b93c'; c.lineWidth = 6; for (const d of [1, .7]) { c.beginPath(); c.ellipse(0, 0, k * 230 * d, k * 90 * d, 0, 0, 7); c.stroke(); } });
    else if (e.type === 'corde') { const A = point(e.x, 24, e.y), B = point(e.x + Math.cos(e.a) * e.b, 22, e.y + Math.sin(e.a) * e.b); if (A && B) { c.save(); c.globalAlpha = a; c.lineCap = 'round'; for (const [w, q] of [[9, '#1d1a1c'], [5, '#d9a05b']]) { c.lineWidth = w; c.strokeStyle = q; c.beginPath(); c.moveTo(...A); c.lineTo(...B); c.stroke(); c.beginPath(); c.ellipse(B[0], B[1], 26, 12, 0, 0, 7); c.stroke(); } c.restore(); } }
    else if (e.type === 'mot') pose(e.x, 66 + k * 14, e.y, z => { c.globalAlpha = a; c.scale(1 / z, 1 / z); c.font = '30px Ranchers, Impact, sans-serif'; c.textAlign = 'center'; c.lineWidth = 7; c.strokeStyle = '#1d1a1c'; c.fillStyle = '#ffe08a'; c.lineJoin = 'round'; c.strokeText(e.a, 0, 0); c.fillText(e.a, 0, 0); }); }
  for (const g of s.gens) { if (g.lent) pose(g.x, 60, g.y, () => { c.fillStyle = '#d8f3ff'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(Math.sin(i * 2.1 + t) * 15, (t * 26 + i * 13) % 56, 2.2, 0, 7); c.fill(); } });
    if (g.fige) pose(g.x, 62, g.y, () => { c.fillStyle = '#ffe08a'; c.strokeStyle = '#1d1a1c'; for (let i = 0; i < 3; i++) { const a = t * 4 + i * 2.1; etoile(c, Math.cos(a) * 15, Math.sin(a) * 4, 3.6); } });
    if (g.moi && (g.objet >= 0 || s.fleche)) pose(g.x, 74, g.y, () => { c.fillStyle = '#f7ecce'; c.strokeStyle = '#1d1a1c'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-6, 0); c.lineTo(6, 0); c.lineTo(0, 8); c.closePath(); c.fill(); c.stroke(); });
    if (g.nom && visible(g.x, g.y)) pose(g.x, 70, g.y, z => { c.scale(1 / z, 1 / z); c.font = '700 14px Cabin, sans-serif'; c.textAlign = 'center'; c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = 'rgba(20,14,16,.85)'; c.fillStyle = g.couleur; c.strokeText(g.nom, 0, 0); c.fillText(g.nom, 0, 0); }); }
}
// Une rose des vents pour le courant, dessinée au sol autour de moi.
export function flecheCourant(c, dpr, a, t, large, haut) { c.setTransform(dpr, 0, 0, dpr, 0, 0); c.save(); c.translate(large / 2, haut - 46); c.rotate(a); c.globalAlpha = .85; c.strokeStyle = '#1d1a1c'; c.fillStyle = '#8fe6f5'; c.lineWidth = 3; c.lineJoin = 'round'; for (let i = -1; i <= 1; i++) { const x = ((t * 1.6 + i / 3 + 2) % 1 - .5) * 56; c.beginPath(); c.moveTo(x + 9, 0); c.lineTo(x - 6, -10); c.lineTo(x - 1, 0); c.lineTo(x - 6, 10); c.closePath(); c.stroke(); c.fill(); } c.restore(); }
export const mesure = () => rendu && { ...rendu.info.render, fov: cam.fov, d: camera.d };
