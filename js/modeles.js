// Les personnages et les meubles en 3D, assemblés à partir de formes simples.
// Unités du jeu : une case = 40, un personnage = environ 52 de haut. L'avant regarde vers +Z.
import * as THREE from '../libs/three.module.min.js';
import { OBJETS } from './monde.js';
const PI = Math.PI, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1), N = new THREE.Vector3(), N3 = new THREE.Matrix3();

// Assemble des morceaux colorés en une seule géométrie : une seule chose à dessiner pour le téléphone.
export class Moule {
  constructor() { this.pos = []; this.nor = []; this.coul = []; this.lisse = []; }
  mettre(g, k, x, y, z, rx = 0, ry = 0, rz = 0) {
    g = g.index ? g.toNonIndexed() : g; g.computeBoundingBox(); const c = g.boundingBox.getCenter(new THREE.Vector3()), t = g.boundingBox.getSize(new THREE.Vector3());
    M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S.set(1, 1, 1)); N3.getNormalMatrix(M);
    const p = g.attributes.position, n = g.attributes.normal, q = new THREE.Color(k);
    for (let i = 0; i < p.count; i++) {
      const a = new THREE.Vector3().fromBufferAttribute(p, i);
      // « lisse » pousse le contour noir vers l'extérieur sans trou dans les coins.
      N.set((a.x - c.x) / (t.x || 1), (a.y - c.y) / (t.y || 1), (a.z - c.z) / (t.z || 1)).normalize().applyMatrix3(N3).normalize(); this.lisse.push(N.x, N.y, N.z);
      a.applyMatrix4(M); this.pos.push(a.x, a.y, a.z); N.fromBufferAttribute(n, i).applyMatrix3(N3).normalize(); this.nor.push(N.x, N.y, N.z); this.coul.push(q.r, q.g, q.b);
    }
    return this;
  }
  // y est le bas pour les boîtes et les cylindres, le centre pour les boules et les anneaux.
  boite(l, h, p, k, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { return this.mettre(new THREE.BoxGeometry(l, h, p), k, x, y + h / 2, z, rx, ry, rz); }
  boule(a, b, c, k, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { const g = Math.max(a, b, c), n = g > 10 ? 20 : g > 5 ? 12 : 8; return this.mettre(new THREE.SphereGeometry(1, n, Math.round(n * .7)).scale(a, b, c), k, x, y, z, rx, ry, rz); }
  cyl(haut, bas, h, k, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, n = 10) { return this.mettre(new THREE.CylinderGeometry(haut, bas, h, n), k, x, y + h / 2, z, rx, ry, rz); }
  anneau(r, e, k, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { return this.mettre(new THREE.TorusGeometry(r, e, 6, 14), k, x, y, z, rx, ry, rz); }
  tour(pts, k, x = 0, y = 0, z = 0) { return this.mettre(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), 12), k, x, y, z); }
  fin() { const g = new THREE.BufferGeometry(), f = (n, a) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, 3)); f('position', this.pos); f('normal', this.nor); f('color', this.coul); f('lisse', this.lisse); g.computeBoundingSphere(); return g; }
}

// --- Personnages : tête et corps, puis bras, jambes et queue à part pour l'animation.
const NOIR = '#1d1a1c', BLANC = '#fffdf4';
function yeux(m, e, y, z, r, k, fente) {
  for (const s of [-1, 1]) { m.boule(r, r, r * .5, k, s * e, y, z); m.boule(r * (fente ? .34 : .55), r * (fente ? .85 : .55), r * .3, NOIR, s * e * .96, y, z + r * .42); m.boule(r * .2, r * .2, r * .15, BLANC, s * e * .96 + r * .2, y + r * .3, z + r * .7); }
}
const FAIRE = [
  () => { // Filou, raton laveur en ciré jaune
    const c = new Moule(), F = '#8b8f95', Y = '#e8b93c', D = '#3c3a40';
    c.tour([[0, 6], [13.5, 6], [14, 9], [12.5, 18], [8, 28], [0, 29]], Y); c.boule(9.5, 3, 8.5, '#f3cc5c', 0, 27, 0); for (const y of [13, 20]) c.boule(1.6, 1.6, 1, NOIR, 0, y, 13.4 - y * .12);
    c.boule(14.5, 11.5, 12, F, 0, 38, 0); for (const s of [-1, 1]) { c.boule(5, 5.6, 2.8, F, s * 10, 48, -1); c.boule(3, 3.6, 1.6, '#c9b3ae', s * 10, 48, 1); c.boule(6.6, 4.6, 4, D, s * 6, 39.5, 8.4, 0, s * .3, -s * .25); }
    c.boule(6.8, 5, 6, '#f0eee6', 0, 34, 9); c.boule(2.4, 1.9, 1.8, NOIR, 0, 36, 14.8); yeux(c, 5.8, 40, 11.2, 3.2, '#fff');
    const q = new Moule(); [0, 1, 2, 3, 4].forEach(i => q.boule(5.4 - Math.abs(i - 2) * .5, 5.4 - Math.abs(i - 2) * .5, 4.2, i % 2 ? D : F, 0, 3 + i * 2.6, -3 - i * 5));
    return { corps: c, queue: q, qy: 10, bras: Y, main: D, pied: D };
  },
  () => { // Réglisse, chatte noire à écharpe rouge
    const c = new Moule(), F = '#3a3542', R = '#d8463f';
    c.tour([[0, 5], [11.5, 5], [12, 9], [10, 20], [7, 28], [0, 28]], F); c.boule(7, 9, 4, '#544d5e', 0, 15, 8);
    c.anneau(8, 3.2, R, 0, 28, 0, PI / 2); c.boite(5, 15, 2.6, R, -6, 13, 10, -.12, 0, .1);
    c.boule(14, 11.5, 12, F, 0, 39, 0); for (const s of [-1, 1]) { c.cyl(0, 5.6, 13, F, s * 8.6, 45, 0, 0, 0, -s * .22, 6); c.cyl(0, 3, 8, '#c98a96', s * 8.4, 46, 2.6, 0, 0, -s * .22, 6); for (const y of [34, 37]) c.boite(9, .7, .7, '#a59db0', s * 12, y, 9, 0, s * .3, s * (y - 35.5) * .1); }
    c.boule(1.8, 1.3, 1.3, '#e59aa5', 0, 36.4, 12); yeux(c, 5.6, 40, 10, 4.1, '#c8e36a', true);
    const q = new Moule(); for (let i = 0; i < 20; i++) { const u = i * .37; q.boule(2.6, 2.6, 2.6, F, Math.sin(u * .7) * 3, u * u * .55, -u * 2.9); }
    return { corps: c, queue: q, qy: 9, bras: F, main: '#544d5e', pied: F };
  },
  () => { // Hulotte, chouette en veste verte
    const c = new Moule(), F = '#a9744a', V = '#ecd3a6', T = '#2f8f83';
    c.tour([[0, 5], [13, 5], [14.5, 11], [13, 22], [9, 29], [0, 29]], T); c.boule(8.5, 11, 5, V, 0, 17, 9.4); for (const y of [13, 18, 23]) for (const x of [-3, 3]) c.boule(1.6, 1, .8, F, x, y, 14.2 - Math.abs(y - 17) * .22);
    c.boule(15, 12.5, 12.5, F, 0, 39, 0); for (const s of [-1, 1]) { c.cyl(0, 4.4, 12, F, s * 10, 46, 0, 0, 0, -s * .5, 6); c.boule(7.4, 7.4, 3.4, V, s * 6, 40, 9.8, 0, s * .22); } c.cyl(0, 2.6, 7, '#e0a33a', 0, 32.5, 13.4, PI - .5, 0, 0, 6);
    yeux(c, 6.2, 40, 12.2, 4.4, '#ffd45e');
    const q = new Moule(); for (const x of [-4, 0, 4]) q.boule(2.8, 1.6, 7, '#8a5a36', x, 0, -6, .35, x * .06);
    return { corps: c, queue: q, qy: 9, bras: T, main: F, pied: '#e0a33a' };
  },
  () => { // Gaston, crapaud au chapeau melon
    const c = new Moule(), F = '#7da24b', V = '#d8df9f', H = '#3a2c35', G = '#7b4a63';
    c.tour([[0, 4], [15, 4], [16.5, 10], [14, 21], [9, 27], [0, 27]], G); c.boule(10, 10.5, 5, V, 0, 15, 11.4);
    c.boule(17, 10.5, 13, F, 0, 34, 0); c.boule(13, 4, 9, V, 0, 28.4, 4.5); c.boite(20, .9, 1, '#4d6a2b', 0, 31, 12.4); for (const s of [-1, 1]) { c.boule(6.4, 6.4, 6, F, s * 8.4, 43, 3.4); c.boule(1.8, 1.4, 1, '#66893c', s * 13, 37, 8); }
    yeux(c, 8.4, 43.6, 7.6, 4.3, '#fff3c4'); c.cyl(12, 12, 1.8, H, 0, 46.5, -3, -.12, 0, 0, 14); c.cyl(6.6, 7.6, 9, H, 0, 48, -3.6, -.12, 0, 0, 12); c.boule(6.6, 3, 6.6, H, 0, 57, -4.6); c.cyl(7.8, 7.8, 2.4, '#d8463f', 0, 48.4, -3.6, -.12, 0, 0, 12);
    return { corps: c, queue: null, qy: 0, bras: G, main: F, pied: '#66893c' };
  },
  () => { // Ficelle, souris à casquette et salopette
    const c = new Moule(), F = '#c9b8a8', B = '#4f7fa8', R = '#e8b93c', O = '#e59aa5';
    c.tour([[0, 6], [11, 6], [11.5, 9], [9.5, 19], [6.5, 26], [0, 27]], B); c.boite(11, 9, 2, '#6795bd', 0, 14, 8.4, -.22); for (const s of [-1, 1]) { c.boite(2.6, 12, 1.6, '#6795bd', s * 5, 18, 6.6, -.4); c.boule(1.4, 1.4, 1, R, s * 4.4, 22, 9); }
    c.boule(12, 10.5, 11.5, F, 0, 36, 0); for (const s of [-1, 1]) { c.boule(9, 9.4, 2.6, F, s * 13, 46, -2, 0, s * .2); c.boule(6.2, 6.6, 1.4, O, s * 13, 46, .6, 0, s * .2); for (const y of [32.5, 35]) c.boite(8, .6, .6, '#7d6e62', s * 9, y, 11, 0, s * .4, s * (y - 34) * .1); }
    c.boule(5.4, 4.4, 6, '#e6dace', 0, 33, 10); c.boule(2, 1.8, 1.8, O, 0, 34.4, 16); yeux(c, 4.8, 38.4, 9.6, 3.2, '#fff'); c.boule(10.6, 5.6, 10, R, 0, 44, -1.4); c.boite(13, 1.6, 8, '#c99a24', 0, 42.6, 10, .12);
    const q = new Moule(); for (let i = 0; i < 22; i++) { const u = i * .4; q.boule(1.4, 1.4, 1.4, O, Math.sin(u * 1.1) * 4, u * u * .3, -u * 2.7); }
    return { corps: c, queue: q, qy: 8, bras: B, main: F, pied: O, large: 10.5 };
  },
  () => { // Igor, manchot au nœud papillon
    const c = new Moule(), F = '#2f3d52', V = '#fbf8ee', J = '#f0a93a';
    c.tour([[0, 4], [13, 4], [15, 11], [13.5, 23], [10.5, 34], [0, 36]], F); c.boule(10.6, 14, 6.4, V, 0, 18, 9);
    c.boule(13.6, 12, 12.4, F, 0, 40, 0); for (const s of [-1, 1]) { c.boule(6.4, 6.6, 3.4, V, s * 5, 39.4, 9.6, 0, s * .3); c.boule(2.6, 1.8, 1, '#f3a8a0', s * 9, 35, 9.4, 0, s * .6); c.boule(5.4, 3.8, 2.2, '#d8463f', s * 5, 27.6, 12.6, 0, s * .2, s * .3); }
    c.boule(2, 2, 2, '#a5322c', 0, 27.6, 13.8); c.cyl(0, 3.4, 9, J, 0, 31, 14.6, PI / 2, 0, 0, 8); yeux(c, 5, 41, 11.6, 3, '#fff'); for (const x of [-2, 0, 2]) c.cyl(0, 1.2, 7, F, x, 50, -2, -.5, 0, x * .16, 5);
    const q = new Moule(); q.boule(5, 2, 5, F, 0, 0, -4, .4);
    return { corps: c, queue: q, qy: 7, bras: F, main: F, pied: J, large: 14.5 };
  },
  () => { // Rosalie, renarde en marinière
    const c = new Moule(), F = '#dd7434', V = '#fff1de', N1 = '#4a2f2a';
    c.tour([[0, 6], [11.5, 6], [12.5, 9], [10.5, 19], [7, 28], [0, 28]], V); for (const [y, r] of [[9, 12.7], [14, 11.8], [19, 10.7], [24, 9]]) c.cyl(r - .5, r, 2.4, '#33507a', 0, y, 0, 0, 0, 0, 14);
    c.boule(13.6, 11, 11.6, F, 0, 39, 0); for (const s of [-1, 1]) { c.cyl(0, 5.4, 15, F, s * 8.8, 45, -1, 0, 0, -s * .25, 6); c.cyl(0, 2.4, 6, N1, s * 10.4, 54.4, -1, 0, 0, -s * .25, 6); c.boule(6, 4.8, 4.4, V, s * 7, 35.4, 7.4, 0, s * .4); }
    c.cyl(1.4, 5.4, 11, V, 0, 29.4, 14, PI / 2 - .1, 0, 0, 8); c.boule(2.2, 1.9, 1.8, NOIR, 0, 35.4, 20); yeux(c, 5.6, 41, 9.8, 3.4, '#bfe0a0', true); c.boule(3, 3, 1.6, '#e2503f', 9, 47, 8);
    const q = new Moule(); for (let i = 0; i < 9; i++) { const r = [3, 4.2, 5.6, 6.8, 7.4, 7.2, 6.2, 4.6, 2.6][i]; q.boule(r, r, r, i > 6 ? V : F, 0, i * i * .32, -i * 3.6); }
    return { corps: c, queue: q, qy: 9, bras: V, main: N1, pied: N1, large: 11.5 };
  },
  () => { // Huguette, tortue à lunettes et chignon
    const c = new Moule(), F = '#8fb573', C = '#8a5f3c', L = '#c9914f';
    c.tour([[0, 5], [11, 5], [12, 10], [10, 20], [7, 26], [0, 26]], '#e6dca8'); for (const y of [10, 15, 20]) c.boite(16 - (y - 10) * .5, 1, 1, '#c4b678', 0, y, 11.6 - (y - 10) * .15);
    c.boule(16, 16, 10, C, 0, 18, -6); for (const [x, y] of [[0, 19], [-8.6, 24], [8.6, 24], [-8.6, 12], [8.6, 12]]) c.boule(5.4, 5.4, 3, L, x, y, x ? -12 : -14.6, y > 20 ? .4 : y < 15 ? -.4 : 0, PI + (x ? -x * .06 : 0)); c.anneau(15.4, 1.9, L, 0, 18, -2.6);
    c.boule(12, 11, 11.6, F, 0, 37, 2); c.boule(8, 4, 6, '#a7c98c', 0, 32, 8); c.boite(8, .8, 1, '#4e6b3a', 0, 33, 13.6); yeux(c, 5.4, 39.4, 11.2, 3, '#fff'); for (const s of [-1, 1]) c.anneau(4.8, .8, '#7b4a63', s * 5.6, 39.4, 13.6, 0, s * .1); c.boite(2.4, .9, .9, '#7b4a63', 0, 39.4, 14.4);
    c.boule(11, 6, 9.6, '#e9e4dc', 0, 45, -1); c.boule(5.6, 5.4, 5.6, '#e9e4dc', 0, 53, -3); c.boule(1.6, 1.6, 1.6, '#d8463f', 4, 55, 1);
    return { corps: c, queue: null, qy: 0, bras: F, main: F, pied: '#7a9e60', large: 12.5 };
  },
];
// --- Tenues : des accessoires posés sur la tête et le corps, ou une nouvelle couleur pour tout le personnage.
const HAUT_TETE = [49, 49, 50, 48, 47, 51, 49, 50];
const TENUES = [
  null,
  (m, h) => { m.cyl(9, 8.4, 6, '#f2c13c', 0, h - 1, 0, 0, 0, 0, 12); for (let i = 0; i < 6; i++) { const a = i * PI / 3; m.cyl(0, 2.6, 6, '#f2c13c', Math.sin(a) * 8, h + 4, Math.cos(a) * 8, 0, 0, 0, 5); m.boule(1.3, 1.3, 1.3, i % 2 ? '#d8463f' : '#2f8f83', Math.sin(a) * 9, h + 2, Math.cos(a) * 9); } m.boite(27, 25, 2.4, '#b3131f', 0, 3, -13.5, .12); m.boule(13, 3, 9, '#fbf6ea', 0, 27.5, -2); for (const x of [-8, 0, 8]) m.boule(1.1, 1.4, 1, NOIR, x, 27.4, 6.4 - Math.abs(x) * .3); },
  (m, h) => { m.boule(9.6, 7, 9.6, NOIR, 0, h + 1, -1); for (const a of [0, 2.1, 4.2]) m.boule(12, 5.4, 2.4, NOIR, Math.sin(a) * 9, h + 1.4, Math.cos(a) * 9 - 1, 0, a); m.boule(3, 2.8, 1.2, '#fbf6ea', 0, h + 4, 11); m.boite(4.6, 1.2, 1, '#fbf6ea', 0, h - .4, 11); m.boule(4.8, 4.6, 2.6, NOIR, 5.6, 40.4, 12.4); m.boite(25, 1.4, 1.4, NOIR, 0, 43.4, 10.6, 0, 0, -.14); m.boite(29, 4, 3, '#8f4a3c', 0, 13, 12.6, 0, 0, .3); },
  (m, h) => { const B = '#27506b'; m.cyl(17, 17, 1.8, B, 0, h - 2, 0, 0, 0, 0, 18); m.cyl(5, 10.4, 13, B, 0, h - 1, -1, -.12); m.cyl(0, 5, 14, B, 0, h + 10, -4.4, -.5); m.cyl(10.8, 11, 3, '#f2c13c', 0, h - .6, 0, 0, 0, 0, 14); for (const [x, y, z] of [[-5, 7, 7], [5, 5, 8], [1, 11, 4.6]]) m.mettre(new THREE.OctahedronGeometry(2), '#f2c13c', x, h + y, z); m.boule(7.6, 9, 4, '#f2efe6', 0, 25, 11.6); m.cyl(0, 6, 9, '#f2efe6', 0, 10, 12, PI); },
  (m, h) => { m.anneau(18, 2.8, '#eef3f4', 0, 39.6, 1); m.anneau(16.6, 1, '#e2813c', 0, 39.6, 3.4); m.boite(20, 21, 9, '#dfe6e8', 0, 7, -17); for (const x of [-5, 5]) m.cyl(2.6, 2.6, 5, '#e2813c', x, 2, -18); m.cyl(.6, .6, 13, '#8b959c', 12, h + 2, -4, 0, 0, -.2, 5); m.boule(2.4, 2.4, 2.4, '#e2503f', 14.6, h + 16, -4); m.boite(11, 7, 2, '#8b959c', 0, 16, 13.4, -.16); for (const [x, k] of [[-3, '#e2503f'], [0, '#f2c13c'], [3, '#5fcdb4']]) m.boule(1.2, 1.2, 1, k, x, 20, 14.4); },
  m => { m.tour([[0, 1], [18, 1], [16.6, 9], [14.4, 18], [0, 19]], '#eefcff'); for (let i = 0; i < 9; i++) { const a = i * PI * 2 / 9; m.boule(5.4, 4, 5.4, '#eefcff', Math.sin(a) * 14.6, 2.6, Math.cos(a) * 14.6); } },
  () => {},
  (m, h) => { m.cyl(6, 11.4, 10, '#c9252b', 0, h - 2, -1, -.1); m.cyl(2, 6, 12, '#c9252b', 3, h + 5, -4.6, -.6, 0, -.7); m.anneau(10.8, 3, '#fbf8f0', 0, h - 1, -.6, PI / 2); m.boule(3.6, 3.6, 3.6, '#fbf8f0', 10, h + 10.6, -9.6); m.anneau(9.4, 3.2, '#2f7a4a', 0, 27.6, 0, PI / 2); m.boite(5, 13, 2.6, '#2f7a4a', 6, 13, 11, -.12, 0, -.1); m.boite(5.2, 2.6, 2.8, '#fbf8f0', 6, 14.6, 11.2, -.12, 0, -.1); },
];
const TEINTES = { 5: (r, g, b) => { const l = .3 * r + .59 * g + .11 * b; return l < .02 ? [.012, .02, .035] : [.42 + l * .5, .66 + l * .36, .74 + l * .34]; }, 6: (r, g, b) => { const l = Math.pow(.3 * r + .59 * g + .11 * b, .55); return l < .14 ? [.05, .025, .004] : [Math.min(1, .34 + l * .85), .13 + l * .62, .01 + l * .16]; } };
const teindre = (m, t) => { const k = TEINTES[t]; if (k) for (let i = 0; i < m.coul.length; i += 3) [m.coul[i], m.coul[i + 1], m.coul[i + 2]] = k(m.coul[i], m.coul[i + 1], m.coul[i + 2]); return m; };
const faits = new Map();
export const NB_PERSOS = FAIRE.length;
export function personnage(i, tenue = 0) {
  const cle = i + '/' + tenue; if (faits.has(cle)) return faits.get(cle);
  const r = FAIRE[i](), b = new Moule(), j = new Moule(), gros = i === 3 ? 1.25 : 1; TENUES[tenue]?.(r.corps, HAUT_TETE[i]);
  b.boule(3.7, 7, 3.9, tenue === 4 ? '#eef3f4' : r.bras, 0, -5.5, 0); b.boule(3.2, 3.2, 3.2, r.main, 0, -12, 1); j.cyl(3.4, 3.4, 6, r.pied, 0, -6, 0, 0, 0, 0, 8); j.boule(4.4 * gros, 2.8, 6.4 * gros, tenue === 7 ? NOIR : r.pied, 0, -6.4, 2.4);
  const p = { corps: teindre(r.corps, tenue).fin(), queue: r.queue && teindre(r.queue, tenue).fin(), qy: r.qy, bras: teindre(b, tenue).fin(), jambe: teindre(j, tenue).fin(), large: r.large || [13, 11.5, 13.5, 15.5][i] }; faits.set(cle, p); return p;
}
export function lanterne() { const m = new Moule(); m.cyl(3.6, 4.2, 2, '#6b4a3a', 0, -5, 0, 0, 0, 0, 8); m.cyl(3, 3, 7, '#ffe9a0', 0, -3, 0, 0, 0, 0, 8); m.cyl(1.4, 4.2, 3, '#6b4a3a', 0, 4, 0, 0, 0, 0, 8); m.anneau(2.4, .7, '#6b4a3a', 0, 8.4, 0); return m.fin(); }

// --- Meubles. Même liste que dans monde.js.
const o = f => () => { const m = new Moule(); f(m); return m; };
const LISTE = {
  chaise: o(m => { for (const x of [-10, 10]) for (const z of [-9, 9]) m.boite(3.4, 18, 3.4, '#8f432b', x, 0, z); m.boite(25, 5, 23, '#e3a14f', 0, 17, 0); for (const x of [-10, 0, 10]) m.boite(3.6, 24, 3, '#8f432b', x, 20, -10); m.boite(26, 9, 4, '#c2673f', 0, 40, -10); }),
  lampe: o(m => { m.cyl(9, 11, 3, '#7a5a35'); m.cyl(1.7, 1.7, 40, '#b98b45', 0, 2); m.cyl(8, 15, 21, '#e2707a', 0, 39, 0, 0, 0, 0, 14); m.cyl(8.4, 8.4, 2, '#b34a59', 0, 59); m.cyl(15.4, 15.4, 2, '#b34a59', 0, 38, 0, 0, 0, 0, 14); }),
  plante: o(m => { m.cyl(12, 8.5, 17, '#cf6a45', 0, 0, 0, 0, 0, 0, 12); m.cyl(14, 14, 5, '#e07f55', 0, 16, 0, 0, 0, 0, 12); m.cyl(11.6, 11.6, 1, '#4a3227', 0, 20.6); for (let i = 0; i < 7; i++) { const a = i * PI * 2 / 7; m.boule(4.6, 15, 1.6, i % 2 ? '#4f9a5b' : '#3b8050', Math.sin(a) * 10, 33, Math.cos(a) * 10, .6, a, 0); } m.boule(4.6, 17, 2, '#5aa866', 0, 39, 0); }),
  vase: o(m => { m.tour([[0, 0], [7, 0], [12, 7], [14.5, 17], [11, 27], [5, 33], [5, 38], [8.5, 42], [0, 42]], '#e9e2cf'); m.cyl(14.8, 14.2, 3, '#2f7f8d', 0, 16, 0, 0, 0, 0, 14); m.cyl(9, 9, 3, '#2f7f8d', 0, 39.5, 0, 0, 0, 0, 12); m.cyl(9.4, 8, 2.4, '#2f7f8d', 0, 2, 0, 0, 0, 0, 12); }),
  caisse: o(m => { m.boite(29, 29, 29, '#c0935a'); for (const y of [0, 24.5]) m.boite(31.5, 5, 31.5, '#d9ae70', 0, y); for (const x of [-14, 14]) for (const z of [-14, 14]) m.boite(4.5, 29, 4.5, '#d9ae70', x, 0, z); for (const a of [0, PI / 2]) m.boite(4, 30, 30.6, '#a87c45', 0, 0, 0, a ? 0 : .7, a, 0); }),
  gramophone: o(m => { m.boite(27, 15, 25, '#7d4535'); m.boite(30, 4, 28, '#a35e45', 0, 14); m.cyl(10, 10, 1.4, NOIR, 0, 18, 2, 0, 0, 0, 14); m.cyl(3, 3, 1.6, '#d8463f', 0, 18.4, 2); m.cyl(1.6, 1.6, 17, '#b98b45', 0, 18, -9); m.cyl(17, 2.4, 22, '#e4b548', 0, 30, -1, 1.05, 0, 0, 14); m.boule(12.6, 12.6, 1, '#8a5f22', 0, 46.6, 8.4, -.52); }),
  ours: o(m => { const b = '#b9793f', c = '#e3b77c'; m.boule(12, 12, 10.5, b, 0, 12, 0); m.boule(8, 8, 3.4, c, 0, 12, 8.4); for (const s of [-1, 1]) { m.boule(5.4, 5, 8, b, s * 9, 4.6, 8, 0, s * .3); m.boule(3.4, 3.4, 1, c, s * 11, 5, 15.4, 0, s * .3); m.boule(4, 8, 4, b, s * 13, 15, 2, 0, 0, s * .7); m.boule(5, 5, 2.8, b, s * 9, 40, 0); m.boule(1.6, 1.8, 1, NOIR, s * 4.6, 34, 9.8); } m.boule(12.6, 11, 11, b, 0, 31, 0); m.boule(5.6, 4.4, 4, c, 0, 28, 9.6); m.boule(2.2, 1.7, 1.4, NOIR, 0, 30, 13.2); for (const s of [-1, 1]) m.boule(4.6, 3.2, 1.8, '#d8463f', s * 4.6, 21, 10, 0, 0, s * .3); }),
  parapluies: o(m => { m.cyl(12, 9.5, 23, '#5e7f86', 0, 0, 0, 0, 0, 0, 12); m.anneau(12, 1.2, '#3c575d', 0, 22, 0, PI / 2); for (const [x, z, k, a] of [[-5, 2, '#d8463f', .22], [5, 3, '#2f8f83', -.24], [0, -5, '#e8b93c', .03]]) { m.cyl(1.4, 4.4, 30, k, x, 12, z, 0, 0, a, 8); m.cyl(1.1, 1.1, 10, '#8a6335', x - Math.sin(a) * 18, 40, z, 0, 0, a, 6); m.boule(2.4, 1.6, 1.6, '#8a6335', x - Math.sin(a) * 20 + 1.6, 50, z); } }),
  cheval: o(m => { const c = '#f7ecce'; m.cyl(12, 13, 3, '#8f4a3c', 0, 0, 0, 0, 0, 0, 14); m.cyl(1.6, 1.6, 62, '#e8b93c', 0, 2); m.boule(3, 3, 3, '#e8b93c', 0, 65, 0); m.boule(8.4, 8.6, 15, c, 0, 26, 0); for (const s of [-1, 1]) { m.cyl(2.6, 2, 15, c, s * 5, 8, 9, -.5); m.cyl(2.6, 2, 15, c, s * 5, 8, -9, .5); m.boule(1.4, 1.4, 1, NOIR, s * 4, 46, 19); m.cyl(0, 1.8, 5, c, s * 3, 50, 12, 0, 0, 0, 5); } m.cyl(4.4, 6.4, 20, c, 0, 28, 12, .35); m.boule(4.6, 5, 9.4, c, 0, 45, 18, .35); m.boule(1.8, 10, 4.4, '#d8463f', 0, 41, 9.4, .35); m.boite(18, 4, 13, '#2f8f83', 0, 31, 0); m.boule(2.4, 10, 3, '#d8463f', 0, 21, -17, -.3); }),
  ballons: o(m => { m.boite(16, 13, 16, '#7b4a63'); m.boite(17.4, 3, 17.4, '#e8b93c', 0, 5); for (const [x, y, z, k] of [[-11, 52, 2, '#e8b93c'], [11, 50, 4, '#2f8f83'], [0, 63, -3, '#d8463f']]) { m.boule(10, 12, 10, k, x, y, z); m.cyl(0, 1.8, 3, k, x, y - 14, z, 0, 0, 0, 5); m.mettre(new THREE.CylinderGeometry(.35, .35, Math.hypot(x, y - 26), 4), NOIR, x / 2, (y + 0) / 2, z / 2, 0, 0, -Math.atan2(x, y - 26)); } }),
  popcorn: o(m => { m.cyl(13, 9.5, 30, '#f7ecce', 0, 0, 0, 0, 0, 0, 12); for (let i = 0; i < 6; i++) { const a = i * PI / 3; m.boite(5, 30, 1.6, '#d8463f', Math.sin(a) * 10.6, 0, Math.cos(a) * 10.6, .1 * Math.cos(a) * 1.1, a, 0); } for (let i = 0; i < 9; i++) { const a = i * 2.4, r = i ? 8 - i * .35 : 0; m.boule(5.4, 5, 5.4, i % 2 ? '#ffe9a8' : '#fff4cf', Math.sin(a) * r, 32 + (i < 3 ? 8 - i * 2 : 1.5), Math.cos(a) * r); } }),
  tonneau: o(m => { m.tour([[0, 0], [11, 0], [14, 9], [15, 18], [14, 27], [11, 36], [0, 36]], '#a9693c'); for (const y of [8, 26]) m.cyl(14.9, 14.9, 3, '#8b959c', 0, y, 0, 0, 0, 0, 14); m.cyl(9.8, 9.8, 1, '#c58750', 0, 35.6, 0, 0, 0, 0, 12); }),
  buste: o(m => { const c = '#f2efe6'; m.boite(24, 18, 21, '#8f9aa3'); m.boite(27, 4, 24, '#aab4bb', 0, 17); m.boule(13, 8, 7.5, c, 0, 25, 0); m.cyl(4, 5, 8, c, 0, 28); m.boule(8.6, 10.6, 9, c, 0, 42, 1); m.boule(9.4, 8, 9.4, '#d5d0c2', 0, 46, -1.6); m.boule(1.6, 2.6, 2, c, 0, 40, 10); m.boite(5, 1, 1, '#a9a393', 0, 35.6, 9); for (const s of [-1, 1]) { m.boule(2, 1.2, .8, '#a9a393', s * 3.4, 43, 9.4); for (const z of [-3, 1, 5]) m.boule(1.2, 1.7, 3.4, '#8fae62', s * 9, 47, z, -.4); } }),
  crane: o(m => { const c = '#f0e6c8'; m.boite(31, 13, 27, '#6b4a3a'); m.boite(34, 4, 30, '#8a6350', 0, 12); m.boule(11.4, 11, 11, c, 0, 32, -4); m.boule(7.6, 6, 13, c, 0, 30, 8); m.boule(7, 2.8, 12, c, 0, 20, 6); for (const s of [-1, 1]) { m.boule(3.4, 3.8, 2, NOIR, s * 7.6, 34, 3, 0, s * .8); m.boule(1.2, 1.4, 1, NOIR, s * 3, 33.4, 18.8); for (const z of [4, 9, 14]) m.cyl(1.3, 0, 5, '#fff', s * 5, 21.6, z, 0, 0, 0, 5); } }),
  vitrine: o(m => { m.boite(27, 20, 27, '#6d5a68'); m.boite(30, 3, 30, '#8a7384', 0, 19); m.boite(1.6, 25, 1.6, '#c3cbd0', -13, 21, -13); m.boite(1.6, 25, 1.6, '#c3cbd0', 13, 21, -13); m.boite(1.6, 25, 1.6, '#c3cbd0', -13, 21, 13); m.boite(1.6, 25, 1.6, '#c3cbd0', 13, 21, 13); m.boite(28, 2, 28, '#c3cbd0', 0, 45); m.mettre(new THREE.OctahedronGeometry(8), '#e2503f', 0, 33, 0); m.boite(12, 6, 1, '#e4b548', 0, 8, 13.6); }),
  corde: o(m => { for (const s of [-1, 1]) { m.cyl(5, 6, 2.6, '#b98b45', s * 13); m.cyl(1.7, 1.7, 32, '#e4b548', s * 13, 2); m.boule(3.4, 3.4, 3.4, '#e4b548', s * 13, 35, 0); } for (let i = -4; i <= 4; i++) m.boule(2.2, 2.2, 2.2, '#b3344a', i * 3, 17 + i * i * .8, 0); }),
  bouee: o(m => { for (let i = 0; i < 8; i++) m.mettre(new THREE.TorusGeometry(13, 5.2, 7, 5, PI / 4), i % 2 ? '#f7ecce' : '#e2503f', 0, 19, 0, -.12, 0, i * PI / 4); m.boite(14, 4, 12, '#7d5a43'); }),
  ancre: o(m => { const c = '#6f8794'; m.cyl(2.6, 2.6, 40, c, 0, 4); m.cyl(2, 2, 22, c, 0, 24, 0, 0, 0, PI / 2); m.anneau(5, 1.8, c, 0, 49, 0); m.mettre(new THREE.TorusGeometry(15, 2.8, 6, 12, PI), c, 0, 18, 0, 0, 0, PI); for (const s of [-1, 1]) m.cyl(0, 5, 10, c, s * 15, 17, 0, 0, 0, s * .4, 5); m.boite(20, 4, 14, '#7d5a43'); }),
  casier: o(m => { m.boite(32, 4, 24, '#a87c45'); m.boite(29, 12, 21, '#4f4336', 0, 3); m.boule(14.5, 10, 10.5, '#4f4336', 0, 15, 0); for (const x of [-15, -5, 5, 15]) { m.boite(2.4, 14, 25, '#c99d5e', x, 2); m.mettre(new THREE.TorusGeometry(11.4, 1.3, 5, 8, PI), '#c99d5e', x, 15, 0, 0, PI / 2, 0); } for (const y of [8, 15]) for (const z of [-12, 12]) m.boite(32, 2, 1.6, '#e8d3a3', 0, y, z); m.boite(32, 2.4, 2.4, '#c99d5e', 0, 25, 0); }),
  mouette: o(m => { m.cyl(6.6, 7.4, 23, '#7d5a43'); m.cyl(7.6, 7.6, 4, '#d9c7a0', 0, 15); for (const s of [-1, 1]) { m.cyl(.8, .8, 6, '#e0a33a', s * 2.4, 23, 0); m.boule(1.6, 5, 12, '#9aa8b0', s * 6, 35, -3, .25); m.boule(1.1, 1.1, .8, NOIR, s * 4, 46, 11.4); } m.boule(6.6, 6.6, 12, '#fbf8ee', 0, 34, 0, -.25); m.boule(5.6, 5.6, 5.6, '#fbf8ee', 0, 44, 8); m.cyl(0, 2, 8, '#e0a33a', 0, 39.6, 16, PI / 2, 0, 0, 6); }),
  armoire: o(m => { m.boite(76, 78, 34, '#7f4735', 0, 4); m.boite(82, 7, 39, '#a05d42', 0, 80); for (const x of [-34, 34]) for (const z of [-13, 13]) m.boite(6, 5, 6, '#5a3226', x, 0, z); for (const z of [-1, 1]) for (const s of [-1, 1]) { m.boite(33, 66, 2.4, '#93543d', s * 18, 10, z * 17.4); m.boite(23, 24, 1.4, '#6d3b2c', s * 18, 46, z * 18.8); m.boite(23, 20, 1.4, '#6d3b2c', s * 18, 18, z * 18.8); m.boule(2.2, 2.2, 2.2, '#e4b548', s * 5, 41, z * 20); } }),
  biblio: o(m => { m.boite(78, 84, 6, '#5f4a3a'); for (const x of [-37, 37]) m.boite(5, 84, 34, '#5f4a3a', x); for (const y of [0, 27, 54, 80]) m.boite(76, 5, 34, '#6f5746', 0, y); const k = ['#d8463f', '#e8b93c', '#2f8f83', '#ecd3a6', '#c2673f', '#5e7f86']; for (const f of [-1, 1]) for (let e = 0; e < 3; e++) { let x = -33, n = e * 3 + (f > 0 ? 1 : 4); while (x < 30) { const l = 5 + (n * 7 % 4), h = 14 + (n * 5 % 7); m.boite(l - .6, h, 11, k[n % 6], x + l / 2, 5 + e * 27, f * 9.5); x += l; n++; if (n % 6 === 5) x += 7; } } }),
  stand: o(m => { m.boite(68, 28, 28, '#8f4a3c'); m.boite(74, 4, 34, '#c2673f', 0, 27); for (const x of [-33, 33]) for (const z of [-13, 13]) m.boite(4, 44, 4, '#e8b93c', x, 28, z); for (let i = 0; i < 6; i++) { m.boite(13.4, 4, 44, i % 2 ? '#f7ecce' : '#d8463f', -33.5 + i * 13.4, 72, 0); for (const s of [-1, 1]) m.cyl(6.6, 6.6, 3, i % 2 ? '#f7ecce' : '#d8463f', -33.5 + i * 13.4, 70, s * 21.6, PI / 2, 0, 0, 8); } for (const [x, k] of [[-20, '#5fcdb4'], [0, '#e8b93c'], [20, '#e2707a']]) m.boule(7, 7, 7, k, x, 38, 0); for (const s of [-1, 1]) for (const x of [-20, 0, 20]) m.boite(12, 14, 1, '#e8b93c', x, 8, s * 14.4, 0, 0, PI / 4); }),
  roulotte: o(m => { m.boite(78, 54, 34, '#2f8f83', 0, 14); m.mettre(new THREE.CylinderGeometry(21, 21, 88, 12, 1, false, 0, PI).scale(1, 1, .8), '#d8463f', 0, 67, 0, 0, 0, PI / 2); for (const x of [-24, 24]) for (const s of [-1, 1]) { m.cyl(10, 10, 4, '#e8b93c', x, 8, s * 18, PI / 2, 0, 0, 12); m.cyl(3.4, 3.4, 5, '#8f4a3c', x, 7.5, s * 18.6, PI / 2, 0, 0, 8); } for (const s of [-1, 1]) { m.boite(24, 22, 2, '#1f6f66', -18, 34, s * 17); m.boite(19, 17, 2.6, '#ffe08a', -18, 36.5, s * 17.4); m.boite(1.6, 17, 3.4, '#1f6f66', -18, 36.5, s * 17.5); m.boite(20, 42, 2.4, '#1f6f66', 18, 16, s * 17); m.boule(1.8, 1.8, 1.8, '#e8b93c', 25, 36, s * 19); } }),
  colonnes: o(m => { for (const x of [-22, 22]) { m.boite(30, 8, 30, '#d5d0c2', x); m.cyl(10, 11.5, 66, '#efeadd', x, 8, 0, 0, 0, 0, 10); m.boite(30, 7, 30, '#d5d0c2', x, 73); } m.boite(82, 8, 34, '#efeadd', 0, 80); m.boite(18, 38, 22, '#7b4a63', 0, 0); m.tour([[0, 0], [5, 0], [10, 9], [8, 19], [4, 24], [6.5, 28], [0, 28]], '#e4b548', 0, 38, 0); }),
  armures: o(m => { m.boite(78, 8, 32, '#6b4a3a'); for (const x of [-20, 20]) { for (const s of [-1, 1]) { m.cyl(4, 4.6, 24, '#8f9aa3', x + s * 5, 8); m.boule(5.4, 5.4, 5.4, '#c3cbd0', x + s * 13, 52, 0); m.cyl(3, 3.4, 20, '#8f9aa3', x + s * 13.6, 30); } m.cyl(12, 8.6, 28, '#aab4bb', x, 30, 0, 0, 0, 0, 10); m.boule(8, 10, 8.4, '#c3cbd0', x, 66, 0); for (const s of [-1, 1]) m.boite(10, 2, 1.6, NOIR, x, 66, s * 8); m.boule(2, 5, 8, x < 0 ? '#d8463f' : '#2f8f83', x, 79, -4, .4); } m.cyl(1.4, 1.4, 78, '#8a6335', 0, 8); m.cyl(0, 4, 10, '#c3cbd0', 0, 84, 0, 0, 0, 0, 5); }),
  conteneur: o(m => { m.boite(78, 78, 36, '#d06a3c'); for (const s of [-1, 1]) for (let x = -34; x < 36; x += 8.5) m.boite(4, 66, 2, '#a84f2b', x, 6, s * 18.6); for (const y of [0, 74]) m.boite(82, 6, 40, '#e08250', 0, y); for (const x of [-39, 39]) for (const z of [-18, 18]) m.boite(5, 80, 5, '#e08250', x, 0, z); }),
  barque: o(m => { for (const x of [-24, 24]) { m.boite(6, 26, 30, '#7d5a43', x); } const c = new THREE.SphereGeometry(1, 16, 8, 0, PI * 2, PI / 2, PI / 2); m.mettre(c.scale(42, 28, 19), '#f2efe6', 0, 44, 0); m.mettre(new THREE.TorusGeometry(1, .06, 5, 18).scale(42, 19, 30), '#2f7f9d', 0, 45, 0, PI / 2); m.cyl(39, 39, 1, '#8a6335', 0, 42, 0, 0, 0, 0, 14); m.cyl(1.6, 1.6, 50, '#8a6335', -4, 40); m.mettre(new THREE.ConeGeometry(20, 38, 3).scale(1, 1, .08), '#e8b93c', 10, 66, 0); }),
  horloge: o(m => { const b = '#8f4a3c'; m.boite(68, 66, 34, '#6f3a31'); m.boite(76, 6, 38, b); m.boite(78, 48, 38, b, 0, 62); m.mettre(new THREE.CylinderGeometry(1, 48, 24, 4, 1).rotateY(PI / 4).scale(1.2, 1, .66), b, 0, 120, 0); for (const s of [-1, 1]) { m.boite(36, 46, 2, '#2b1c1c', 0, 10, s * 17.2); m.cyl(22, 22, 3, '#e4b548', 0, 84.5, s * 19, PI / 2, 0, 0, 20); m.cyl(19.4, 19.4, 4, '#f7ecce', 0, 84, s * 19.4, PI / 2, 0, 0, 20); for (let i = 0; i < 12; i++) { const a = i * PI / 6; m.boite(1.8, i % 3 ? 2.4 : 4.4, 1, NOIR, Math.sin(a) * 16, 86 + Math.cos(a) * 16 - 1.6, s * 21.4, 0, 0, -a); } } }),
};
Object.assign(LISTE, {
  // --- Ce qui se ramasse ou se pose
  boite: o(m => { m.boite(22, 17, 22, '#d8463f'); m.boite(25, 6, 25, '#e2705f', 0, 15); m.boite(5, 21.4, 25.6, '#ffd45e'); m.boite(25.6, 21.4, 5, '#ffd45e'); for (const s of [-1, 1]) m.boule(6, 3.4, 3, '#ffd45e', s * 5.4, 24, 0, 0, 0, s * .5); }),
  tapette: o(m => { m.boite(22, 3, 30, '#c0935a'); m.anneau(8, 1.1, '#aab4bb', 0, 4, -5, PI / 2); m.boite(20, 1.6, 1.6, '#8b959c', 0, 3, 2); m.boule(4.4, 3.4, 4.4, '#ffd45e', 0, 5, 8); }),
  banane: o(m => { for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .4; m.boule(3.4, 1.6, 9, '#f3cf46', Math.sin(a) * 8, 2, Math.cos(a) * 8, .15, a); } m.cyl(2, 3.6, 7, '#f3cf46', 0, 1); m.boule(1.8, 1.4, 1.8, '#6b4a2a', 0, 8.6, 0); }),
  reveil: o(m => { m.cyl(10, 10, 8, '#e2503f', 0, 9, 0, PI / 2, 0, 0, 16); m.cyl(8, 8, 9, '#f7ecce', 0, 8.5, 0, PI / 2, 0, 0, 16); m.boite(1.6, 6, 1, NOIR, 0, 13, 4.8); m.boite(5, 1.6, 1, NOIR, 2, 12, 4.8); for (const s of [-1, 1]) { m.boule(4.4, 3.6, 4.4, '#e4b548', s * 6.4, 24, 0); m.cyl(1.2, 1.2, 6, NOIR, s * 6, 0, 0, 0, 0, s * .4, 6); } }),
});
Object.assign(LISTE, {
  conserves: o(m => { const k = ['#d8463f', '#e8b93c', '#2f8f83', '#4f7fa8']; let n = 0; for (const [y, r] of [[0, 1], [11, .5], [22, 0]]) for (let i = -r; i <= r; i++) { m.cyl(5.4, 5.4, 10.4, k[n++ % 4], i * 11.4, y, 0, 0, 0, 0, 12); m.cyl(5.6, 5.6, 1, '#dfe4e2', i * 11.4, y + 10, 0, 0, 0, 0, 12); m.cyl(5.5, 5.5, 3.4, '#f7ecce', i * 11.4, y + 3.6, 0, 0, 0, 0, 12); } }),
  caddie: o(m => { const c = '#aab6ba'; for (const x of [-9, 9]) for (const z of [-11, 11]) m.boule(2.6, 2.6, 1.6, NOIR, x, 2.6, z); m.boite(20, 1.6, 26, c, 0, 5); m.boite(24, 1.6, 30, c, 0, 14, 1); for (const s of [-1, 1]) { for (let i = -2; i <= 2; i++) m.boite(1.2, 18, 1.2, c, s * 12, 14, i * 7 + 1); m.boite(1.6, 1.6, 31, c, s * 12, 31, 1); for (let i = -1; i <= 1; i++) m.boite(1.2, 18, 1.2, c, i * 8, 14, s * 15 + 1); } m.boite(26, 1.6, 1.6, c, 0, 31, 16.4); m.boite(26, 3, 3, '#d8463f', 0, 34, -17); for (const s of [-1, 1]) m.boite(1.8, 30, 1.8, c, s * 11, 6, -15); m.boule(6, 5, 6, '#e8b93c', -4, 21, 3); m.boite(9, 12, 6, '#2f8f83', 5, 16, 5); }),
  cageot: o(m => { for (const z of [-11, 11]) for (const y of [0, 8]) m.boite(31, 6, 2, '#d9ae70', 0, y, z); for (const x of [-15, 15]) m.boite(2, 14, 24, '#c0935a', x); m.boite(30, 2, 22, '#c0935a'); for (let i = 0; i < 11; i++) m.boule(4.8, 4.6, 4.8, ['#d8463f', '#e2813c', '#9fc24d'][i % 3], (i % 4 - 1.5) * 7.6 + (i > 7 ? 3 : 0), i > 7 ? 20 : 14.4, (Math.floor(i / 4) % 2 - .5) * 9); }),
  theiere: o(m => { const c = '#ef8f7e'; m.boule(14, 12, 13, c, 0, 14, 0); m.cyl(9, 9, 2, '#fbe7d4', 0, 24, 0, 0, 0, 0, 14); m.boule(8, 4, 8, c, 0, 27, 0); m.boule(2.6, 2.6, 2.6, '#f7dd9a', 0, 32, 0); m.cyl(2.2, 4, 15, c, 0, 14, 15, .8); m.anneau(7, 2, '#fbe7d4', 0, 15, -14, 0, PI / 2); for (const x of [-9, 0, 9]) m.boule(2.4, 2.4, 1, '#fbe7d4', x, 14, 12.4 - Math.abs(x) * .35); m.cyl(17, 13, 3, '#8fd0c4', 0, 0, 0, 0, 0, 0, 16); }),
  poire: o(m => { const c = '#b9cf62'; m.boule(14, 13, 14, c, 0, 13, 0); m.boule(9.6, 13, 9.6, c, 0, 28, 0); m.cyl(1, 1.4, 9, '#7d5a43', 1, 39, 0, 0, 0, -.2); m.boule(7, 1.2, 3.6, '#5aa866', 7, 44, 0, 0, 0, .3); for (const s of [-1, 1]) m.boule(1.6, 2, 1, NOIR, s * 4, 25, 9.4); m.boule(3, 1, .8, NOIR, 0, 19, 13); }),
  rayon: o(m => { m.boite(80, 6, 34, '#7d8a86'); m.boite(80, 82, 4, '#c3cdc8'); for (const x of [-39, 39]) m.boite(3, 82, 34, '#c3cdc8', x); for (const y of [27, 53, 78]) m.boite(78, 3, 33, '#dfe6e2', 0, y); const k = ['#d8463f', '#e8b93c', '#2f8f83', '#4f7fa8', '#e2813c', '#7b4a63', '#f7ecce']; for (const f of [-1, 1]) for (let e = 0; e < 3; e++) for (let i = 0; i < 7; i++) { const q = k[(i * 3 + e * 2 + (f > 0 ? 1 : 4)) % 7], h = 13 + (i * 5 + e * 3) % 7; (i + e) % 3 ? m.boite(8.6, h, 9, q, -31.5 + i * 10.5, 6 + e * 25, f * 10) : m.cyl(4, 4, h, q, -31.5 + i * 10.5, 6 + e * 25, f * 10, 0, 0, 0, 9); } for (const f of [-1, 1]) m.boite(78, 4, 1, '#d8463f', 0, 27, f * 17); }),
  frigo: o(m => { m.boite(80, 84, 34, '#dfe8ea'); m.boite(80, 11, 36, '#2f7f9d', 0, 74); for (const f of [-1, 1]) for (const s of [-1, 0, 1]) { m.boite(23.6, 58, 1.6, '#9ed4e4', s * 25.4, 10, f * 17.4); m.boite(1.8, 26, 2.4, '#5d6d72', s * 25.4 + 9.6, 26, f * 18.6); for (const y of [22, 40]) m.boite(20, 7, 1, ['#e2705f', '#f7ecce', '#8fbf7a'][(s + 1 + (y > 30 ? 1 : 0)) % 3], s * 25.4 - 1, y, f * 18.2); } }),
  gateau: o(m => { m.cyl(40, 40, 3, '#fbe7d4', 0, 0, 0, 0, 0, 0, 22); m.mettre(new THREE.CylinderGeometry(37, 37, 30, 22).scale(1, 1, .5), '#ef8f7e', 0, 17, 0); m.mettre(new THREE.CylinderGeometry(26, 26, 24, 20).scale(1, 1, .55), '#fbe7d4', 0, 44, 0); m.mettre(new THREE.CylinderGeometry(15, 15, 18, 16).scale(1, 1, .7), '#8fd0c4', 0, 65, 0); for (let i = 0; i < 16; i++) { const a = i * PI / 8; m.boule(5.4, 6.4, 5, '#fff6ea', Math.cos(a) * 35, 30, Math.sin(a) * 17.6); if (i % 2) m.boule(4.4, 5, 4, '#ef8f7e', Math.cos(a) * 24, 55, Math.sin(a) * 13); } for (const x of [-8, 0, 8]) { m.cyl(1.2, 1.2, 10, '#f7dd9a', x, 73); m.boule(1.7, 3, 1.7, '#ffb45c', x, 86, 0); } }),
  horlogette: o(m => { for (const s of [-1, 1]) { m.cyl(3, 4, 14, '#7b4a63', s * 22, 0, 0, 0, 0, -s * .4); m.boule(11, 9, 9, '#f7dd9a', s * 20, 84, 0, 0, 0, -s * .5); } m.mettre(new THREE.CylinderGeometry(38, 38, 24, 24), '#8fd0c4', 0, 48, 0, PI / 2); m.mettre(new THREE.CylinderGeometry(32, 32, 26, 24), '#fff6ea', 0, 48, 0, PI / 2); for (const f of [-1, 1]) { for (let i = 0; i < 12; i++) { const a = i * PI / 6; m.boite(2.4, i % 3 ? 3 : 6, 1, '#7b4a63', Math.sin(a) * 26, 46.5 + Math.cos(a) * 26, f * 13.4, 0, 0, -a); } m.boite(3, 20, 1.4, '#ef8f7e', 5, 44, f * 14, 0, 0, -.6); m.boite(3, 14, 1.4, '#7b4a63', -5, 43, f * 14, 0, 0, .9); } }),
  borne: o(m => { for (const s of [-1, 1]) { const x = s * 20.5; m.boite(37, 34, 32, s > 0 ? '#d8463f' : '#2f6fa8', x); m.boite(37, 6, 38, '#1d1a1c', x, 34, 0); m.boite(37, 40, 22, s > 0 ? '#d8463f' : '#2f6fa8', x, 40, 0); m.boite(39, 11, 34, '#ffd45e', x, 79, 0); for (const f of [-1, 1]) { m.boite(29, 25, 2, '#0d1a14', x, 46, f * 11); m.boite(9, 5, 1, '#8fe07a', x - 6, 62, f * 12.2); m.boite(5, 5, 1, '#ff8f7a', x + 7, 51, f * 12.2); m.boite(14, 2.4, 1, '#ffd45e', x, 48, f * 12.2); m.cyl(1, 1, 6, '#aab4bb', x - 8, 40, f * 16); m.boule(2.6, 2.6, 2.6, '#d8463f', x - 8, 48, f * 16); m.boule(2.2, 1.6, 2.2, '#ffd45e', x + 4, 40.6, f * 16); m.boule(2.2, 1.6, 2.2, '#8fe07a', x + 10, 40.6, f * 16); m.boite(8, 9, 1, '#1d1a1c', x, 12, f * 16.2); } } }),
});
Object.assign(LISTE, {
  // --- Les gadgets, tels qu'on les voit sur les boutons
  patins: o(m => { for (const s of [-1, 1]) { m.boite(9, 7, 20, '#d8463f', s * 7, 6, s * 2); m.boite(9, 9, 10, '#d8463f', s * 7, 11, s * 2 - 5); m.boite(9.6, 3, 21, '#f7ecce', s * 7, 5, s * 2); for (const z of [-7, 7]) m.boule(3.6, 3.6, 3, '#ffd45e', s * 7, 3, s * 2 + z); } }),
  fumee: o(m => { m.cyl(7, 7, 19, '#4f7a5c', 0, 0, 0, 0, 0, 0, 14); m.cyl(7.3, 7.3, 4, '#ffd45e', 0, 7, 0, 0, 0, 0, 14); m.cyl(3, 4, 4, '#8b959c', 0, 19); m.anneau(3.4, 1, '#d9dfe0', 5, 21, 0); for (const [x, y, z] of [[-5, 26, 0], [4, 29, 2], [-1, 33, -2]]) m.boule(5.4, 5, 5, '#f2eee4', x, y, z); }),
  gant: o(m => { m.boule(11, 10.5, 12, '#d8463f', 0, 14, 4); m.boule(5, 5, 7, '#c23a34', -9, 15, 1, 0, .3); m.cyl(8, 8.6, 7, '#f7ecce', 0, 10, -10, PI / 2, 0, 0, 14); for (let i = 0; i < 4; i++) m.anneau(5.4, 1.3, '#aab4bb', 0, 13, -18 - i * 4); }),
  ressort: o(m => { m.cyl(12, 12, 3, '#d8463f', 0, 0, 0, 0, 0, 0, 16); for (let i = 0; i < 6; i++) m.anneau(8 - (i % 2), 1.4, '#c3cbd0', 0, 5 + i * 4, 0, PI / 2 + .16); m.cyl(12, 12, 4, '#ffd45e', 0, 28, 0, 0, 0, 0, 16); }),
  paravent: o(m => { for (let i = 0; i < 4; i++) { const x = -29 + i * 19.4, a = i % 2 ? .32 : -.32; m.boite(19.6, 80, 3, '#1d1a22', x, 2, 0, 0, a); m.boite(15.6, 72, 3.8, '#a3161f', x, 6, 0, 0, a); for (const y of [24, 48]) m.boule(4.4, 4.4, 2.4, '#efeae0', x, y, 0, 0, a); } }),
});
Object.assign(LISTE, {
  drapeau: o(m => { m.boule(11, 4, 11, '#c96f45', 0, 1, 0); m.cyl(1.2, 1.2, 50, '#d9dfe0', 0, 2); m.boite(22, 14, 1.4, '#5fcdb4', 11, 36, 0, 0, .1); m.boule(3.6, 3.6, 1, '#ffd45e', 11, 43, 1); m.boule(2, 2, 2, '#ffd45e', 0, 53, 0); }),
  soucoupe: o(m => { for (let i = 0; i < 3; i++) { const a = i * 2.1; m.cyl(1, 1.6, 12, '#8b959c', Math.sin(a) * 9, 0, Math.cos(a) * 9, 0, 0, 0, 6); } m.boule(16, 5, 16, '#aab4bb', 0, 15, 0); m.boule(8, 8, 8, '#8fe6d2', 0, 19, 0); for (let i = 0; i < 8; i++) { const a = i * PI / 4; m.boule(1.8, 1.8, 1.8, i % 2 ? '#ffd45e' : '#ff8f7a', Math.sin(a) * 14, 14, Math.cos(a) * 14); } }),
  cactus: o(m => { const c = '#4fa08a'; m.boule(7, 20, 7, c, 0, 20, 0); m.boule(4, 4, 4, c, 9, 20, 0); m.boule(3.6, 9, 3.6, c, 11.5, 27, 0); m.boule(3.6, 3.6, 3.6, c, -9, 25, 0); m.boule(3.2, 7, 3.2, c, -11, 31, 0); m.boule(3.4, 2.4, 3.4, '#ff8f7a', 0, 40, 0); m.boule(2.4, 1.8, 2.4, '#ffd45e', 11.5, 36, 0); }),
  bobine: o(m => { m.cyl(14, 14, 4, '#d9ae70', 0, 0, 0, 0, 0, 0, 18); m.cyl(9, 9, 24, '#c2673f', 0, 4, 0, 0, 0, 0, 14); for (let i = 0; i < 6; i++) m.anneau(10, 1.9, i % 2 ? '#d8463f' : '#e2503f', 0, 6 + i * 4, 0, PI / 2); m.cyl(14, 14, 4, '#d9ae70', 0, 28, 0, 0, 0, 0, 18); m.cyl(.7, .7, 26, '#d9dfe0', 12, 22, 0, 0, 0, -.5, 6); }),
  cube: o(m => { m.boite(23, 23, 23, '#2f8f83'); for (const [x, y, z, a] of [[0, 4, 11.8, 0], [0, 4, -11.8, 0], [11.8, 4, 0, 1], [-11.8, 4, 0, 1]]) { m.boite(a ? 1 : 15, 15, a ? 15 : 1, '#f7ecce', x, y, z); m.boite(a ? 1.6 : 4, 10, a ? 4 : 1.6, '#d8463f', x, y + 2.5, z); } m.boite(16, 16, 16, '#e8b93c', 1, 23, 0, 0, .5); m.boite(9, 9, 9, '#d8463f', 0, 39, 0, 0, -.3); }),
  reverbere: o(m => { m.cyl(6, 8, 6, NOIR, 0, 0, 0, 0, 0, 0, 10); m.cyl(1.8, 2.4, 52, NOIR, 0, 5, 0, 0, 0, 0, 8); m.boite(16, 1.8, 1.8, NOIR, 0, 47); m.cyl(6.4, 4, 13, '#fff3c4', 0, 57, 0, 0, 0, 0, 6); m.cyl(1, 8, 5, NOIR, 0, 70, 0, 0, 0, 0, 6); }),
  poubelle: o(m => { m.cyl(12.6, 10.6, 28, '#8b959c', 0, 0, 0, 0, 0, 0, 14); for (const y of [7, 17]) m.anneau(12, 1, '#6d777e', 0, y, 0, PI / 2); m.cyl(8, 14, 5, '#aab4bb', 0, 28, 0, 0, 0, 0, 14); m.anneau(3, 1, '#6d777e', 0, 34, 0); m.boule(4, 2, 2, '#e8b93c', 9, 32, 7, 0, .5, .6); }),
  valise: o(m => { m.boite(31, 24, 13, '#a9693c'); for (const x of [-9, 9]) m.boite(3, 25, 14, '#6b4a3a', x); for (const x of [-15, 15]) for (const y of [0, 20]) m.boite(4, 5, 14, '#e4b548', x, y); m.mettre(new THREE.TorusGeometry(5, 1.4, 6, 10, PI), '#6b4a3a', 0, 24, 0); m.boite(9, 6, 1, '#d8463f', 0, 13, 6.8, 0, 0, .2); m.boite(24, 11, 12, '#6f8794', 2, 24.4, 0, 0, .1); m.mettre(new THREE.TorusGeometry(4, 1.2, 6, 10, PI), NOIR, 2, 35, 0); }),
  rocher: o(m => { const k = ['#b8602f', '#c97842', '#a4502a']; for (const [x, y, z, a, b, c, i] of [[-20, 30, 0, 22, 34, 17, 0], [16, 38, 0, 25, 44, 18, 1], [-2, 22, 6, 20, 24, 14, 2], [32, 18, 2, 11, 19, 14, 0], [-34, 16, 2, 9, 17, 13, 1]]) m.mettre(new THREE.IcosahedronGeometry(1, 1).scale(a, b, c), k[i], x, y, z); }),
  fusee: o(m => { m.boite(80, 5, 34, '#6d777e'); m.tour([[0, 9], [9, 9], [15, 20], [16, 44], [12, 66], [5, 82], [0, 88]], '#f2efe6', -14); m.cyl(3, 14, 22, '#d8463f', -14, 66, 0, 0, 0, 0, 12); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; m.boite(3, 24, 12, '#d8463f', -14 + Math.sin(a) * 15, 5, Math.cos(a) * 13, 0, a); } for (const s of [-1, 1]) { m.boule(5.4, 5.4, 2, '#8fe6d2', -14, 47, s * 15); m.anneau(6, 1.4, '#e4b548', -14, 47, s * 15.4); } for (const [x, z] of [[14, -12], [14, 12], [32, -12], [32, 12]]) m.boite(3, 78, 3, '#c4562f', x, 5, z); for (const y of [22, 44, 66]) m.boite(21, 3, 27, '#e8793a', 23, y); m.boite(24, 4, 30, '#e8793a', 23, 82); }),
  voiture: o(m => { const c = '#2f2b2a'; m.boite(76, 16, 26, c, 0, 11); m.boite(36, 30, 25, '#5a534c', -14, 27); m.boite(40, 4, 28, c, -14, 57); m.boite(30, 9, 23, '#5a534c', 23, 27); for (const s of [-1, 1]) { m.boite(13, 16, 1, '#dfe8ea', -23, 36, s * 12.8); m.boite(13, 16, 1, '#dfe8ea', -6, 36, s * 12.8); for (const x of [-26, 26]) { m.cyl(12, 12, 5, NOIR, x, 9.5, s * 15, PI / 2, 0, 0, 16); m.cyl(5, 5, 6, '#e4b548', x, 9, s * 15.4, PI / 2, 0, 0, 10); } m.boule(4.6, 4.6, 3, '#fff3c4', 39, 29, s * 8); m.boite(70, 3, 7, '#8f887a', 0, 20, s * 15); } }),
  piano: o(m => { const c = '#1d1a1c'; m.boite(76, 60, 22, c, 0, 0, -5); m.boite(80, 5, 26, '#3a2f2c', 0, 60, -5); m.boite(74, 6, 16, c, 0, 26, 11); m.boite(68, 1.6, 10, '#fbf8ee', 0, 32, 11); for (let i = 0; i < 16; i++) if (i % 7 !== 2 && i % 7 !== 6) m.boite(2.2, 1.6, 6, NOIR, -31 + i * 4.2, 33.4, 8.6); for (const x of [-34, 34]) m.boite(5, 27, 5, c, x, 0, 15); m.boite(24, 14, 1.4, '#fbf8ee', 0, 42, 6.6, -.2); for (const x of [-27, 27]) { m.cyl(1.4, 1.8, 9, '#e4b548', x, 65, -3); m.cyl(1.4, 1.4, 7, '#fbf8ee', x, 74, -3); } }),
  bulle: o(m => { m.boule(13, 13, 13, '#8fd8ee', 0, 15, 0); m.boule(3, 4.4, 1.4, '#ffffff', -6, 21, 10, 0, -.5, .4); m.boule(4, 4, 4, '#c8f0fa', 13, 28, 0); }),
  echange: o(m => { for (const [y, k, s] of [[20, '#d8463f', 1], [8, '#2f8f83', -1]]) { m.boite(18, 5, 5, k, -3 * s, y); m.cyl(0, 6.4, 10, k, 10.5 * s, y - 2.5, 0, 0, 0, -s * PI / 2, 4); } }),
  flash: o(m => { m.boite(27, 18, 11, NOIR, 0, 4); m.cyl(7, 7, 7, '#8b959c', 0, 9, 8, PI / 2, 0, 0, 16); m.cyl(5, 5, 8, '#8fd8ee', 0, 8.6, 8.4, PI / 2, 0, 0, 16); m.boite(13, 7, 8, '#ffe9a0', 0, 22); for (let i = 0; i < 5; i++) { const a = (i - 2) * .6; m.boite(1.8, 6, 1.8, '#ffd45e', Math.sin(a) * 13, 27 + Math.cos(a) * 6, 0, 0, 0, -a); } }),
});
Object.assign(LISTE, {
  corail: o(m => { const k = ['#ff8f7a', '#e2503f', '#ffb45c']; m.boule(10, 4, 10, '#a89c80', 0, 2, 0); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 3 + (i % 3) * 2.6, h = 18 + (i * 7) % 17; m.cyl(2.2, 3.4, h, k[i % 3], Math.sin(a) * r, 2, Math.cos(a) * r, Math.cos(a) * .3, 0, -Math.sin(a) * .3, 7); m.boule(3.4, 3.4, 3.4, k[(i + 1) % 3], Math.sin(a) * (r + h * .26), h + 1, Math.cos(a) * (r + h * .26)); } }),
  coquillage: o(m => { for (let i = -3; i <= 3; i++) m.boule(3.6, 15 - Math.abs(i) * 1.4, 4.4, i % 2 ? '#f6c9b8' : '#fff1e2', i * 4, 15 - Math.abs(i) * 1.6, -3, -.25, 0, -i * .17); m.boule(12, 3.4, 10, '#ef8f7e', 0, 3, 3); m.boule(4, 4, 4, '#ffffff', 0, 8, 5); }),
  anemone: o(m => { m.cyl(10, 12, 12, '#3f8f7a', 0, 0, 0, 0, 0, 0, 12); for (let i = 0; i < 14; i++) { const a = i * 2.4, r = Math.sqrt(i) * 2.7; m.cyl(1, 2, 20, i % 2 ? '#8fe6b8' : '#5fcda0', Math.sin(a) * r, 10, Math.cos(a) * r, Math.cos(a) * .28, 0, -Math.sin(a) * .28, 6); m.boule(1.8, 1.8, 1.8, '#ffd45e', Math.sin(a) * (r + 3), 30, Math.cos(a) * (r + 3)); } }),
  champignon: o(m => { m.cyl(5, 7, 20, '#f2e6cf', 0, 0, 0, 0, 0, 0, 12); m.boule(16, 11, 16, '#d8463f', 0, 24, 0); m.cyl(15, 13, 2, '#f2e6cf', 0, 18.5, 0, 0, 0, 0, 16); for (let i = 0; i < 7; i++) { const a = i * 2.4, r = 3 + i * 1.6; m.boule(2.8, 1.6, 2.8, '#fff8e8', Math.sin(a) * r, 34.6 - r * r * .055, Math.cos(a) * r); } m.cyl(2, 3, 9, '#f2e6cf', 12, 0, 8); m.boule(6, 4.4, 6, '#d8463f', 12, 10, 8); }),
  souche: o(m => { m.cyl(12, 15, 20, '#7d5a43', 0, 0, 0, 0, 0, 0, 12); m.cyl(11.4, 11.4, 1.4, '#d9ae70', 0, 19.6, 0, 0, 0, 0, 16); for (const r of [3, 6.4]) m.anneau(r, .5, '#a87c45', 0, 21, 0, PI / 2); for (let i = 0; i < 4; i++) { const a = i * 1.7; m.boule(5, 4, 8, '#6b4a35', Math.sin(a) * 13, 3, Math.cos(a) * 13, 0, a); } m.boule(5, 3, 3, '#5aa866', -9, 20, 6); m.boite(2.4, 20, 2.4, '#a87c45', 5, 21, -3, .3, 0, -.5); m.boite(9, 7, 2, '#8b959c', 14, 34, -6, 0, 0, -.5); }),
  buisson: o(m => { const k = ['#4f8a4c', '#3f7440', '#5f9a55']; for (const [x, y, z, r, i] of [[0, 14, 0, 14, 0], [-9, 10, 4, 10, 1], [9, 11, 3, 10.4, 2], [2, 9, -9, 10, 1], [-4, 22, -2, 9, 2]]) m.mettre(new THREE.IcosahedronGeometry(r, 1), k[i], x, y, z); for (let i = 0; i < 7; i++) { const a = i * 2.4; m.boule(1.7, 1.7, 1.7, '#e2503f', Math.sin(a) * 12, 11 + i * 1.8, Math.cos(a) * 12); } }),
  chevalet: o(m => { for (const s of [-1, 1]) m.boite(2.6, 52, 2.6, '#a87c45', s * 10, 0, 5, -.1, 0, s * .12); m.boite(2.6, 50, 2.6, '#8a6335', 0, 0, -9, .22); m.boite(28, 2.6, 5, '#a87c45', 0, 17, 6); m.boite(28, 24, 2, '#fbf6ea', 0, 20, 4, -.1); m.boule(6, 5, 1, '#5aa7b5', -4, 34, 5); m.boule(8, 4, 1, '#5f9a55', 3, 26, 6); m.boule(2.6, 2.6, 1, '#f2c13c', 7, 38, 4.6); }),
  portail: o(m => { const c = '#e4b548'; for (const s of [-1, 1]) m.boite(7, 78, 7, c, s * 22, 0); m.boite(51, 7, 7, c, 0, 0); m.boite(51, 8, 8, c, 0, 74); for (const x of [-22, 22]) for (const y of [4, 78]) m.boule(5.4, 5.4, 5.4, '#f7dd9a', x, y, 0); m.boule(8, 6, 5, '#f7dd9a', 0, 84, 0); }),
  epave: o(m => { const c = ['#6b4a35', '#7d5a43', '#5a3d2c']; m.boule(41, 20, 15, c[2], 0, 13, 0, 0, 0, .1); for (let i = 0; i < 7; i++) { const x = -34 + i * 11.4, h = 34 + Math.sin(i * 1.7) * 13; for (const s of [-1, 1]) m.boite(4, h, 4, c[i % 2], x, 8, s * (15 - Math.abs(i - 3) * 1.6), s * -.16, 0, .06); } for (const y of [18, 30]) for (const s of [-1, 1]) m.boite(74, 5, 2.4, c[1], 0, y, s * 14, 0, 0, .06); m.cyl(2.4, 3.6, 78, c[0], 8, 10, 0, 0, 0, -.18); m.boite(34, 3, 3, c[1], 14, 66, 0, 0, 0, -.18); m.boite(24, 18, 1, '#d8d2c0', 10, 46, 1, 0, 0, -.1); }),
  arbre: o(m => { for (const [x, h, r] of [[-20, 60, 20], [19, 68, 22]]) { m.cyl(6, 10, h, '#6b4a35', x, 0, 0, 0, 0, 0, 9); m.boule(7, 5, 12, '#5a3d2c', x + 6, 3, 6); m.mettre(new THREE.IcosahedronGeometry(r, 1), '#3f7440', x, h + 9, 0); m.mettre(new THREE.IcosahedronGeometry(r * .7, 1), '#4f8a4c', x + 9, h - 5, 6); } m.boite(36, 26, 14, '#3c5a34', 0, 0, 0); m.boule(24, 15, 13, '#4f8a4c', 0, 26, 0); }),
  banquette: o(m => { m.boite(78, 12, 34, '#4a2a22', 0, 0); m.boite(76, 9, 32, '#a3343a', 0, 11); m.boite(78, 62, 7, '#8c2a30', 0, 12, 0); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { m.boite(17, 42, 3, '#b8444a', -29 + i * 19.4, 22, s * 4.4); m.boule(1.4, 1.4, 1, '#e4b548', -29 + i * 19.4, 45, s * 6.2); m.boite(17, 11, 4.6, '#f2e6cf', -29 + i * 19.4, 62, s * 3.4); } for (const x of [-38, 38]) m.boite(4, 32, 34, '#4a2a22', x, 0); m.boite(80, 4, 9, '#c9a04a', 0, 74); }),
});
// Le cône de la barque et l'anneau ont besoin de leurs normales après mise à l'échelle.
const garde = new Map();
export function meuble3D(t) {
  if (garde.has(t)) return garde.get(t); const g = LISTE[t]().fin();
  // Un petit meuble ne dépasse jamais la place qu'il occupe vraiment : on ne marche plus dedans.
  if (OBJETS.includes(t)) { const p = g.attributes.position; let r = 0; for (let i = 0; i < p.count; i++) if (p.getY(i) < 34) r = Math.max(r, Math.hypot(p.getX(i), p.getZ(i))); if (r > 16.5) { const k = Math.max(.76, 16.5 / r); g.scale(k, Math.max(k, .88), k); } }
  garde.set(t, g); return g;
}

// Le gardien du muséum : trop grand, trop maigre, et il sourit.
let leGardien;
export function gardien3D() {
  if (leGardien) return leGardien; const c = new Moule(), t = new Moule(), b = new Moule(), y = new Moule(), N1 = '#23262e';
  c.tour([[0, 0], [13, 0], [11, 26], [9.5, 52], [12, 70], [7, 79], [0, 80]], N1); for (const s of [-1, 1]) c.boule(7, 5, 6, N1, s * 10, 73, 0); for (const h of [38, 48, 58]) c.boule(1.4, 1.4, 1, '#b99a45', 0, h, 10.4); c.cyl(3, 3.4, 9, '#b9b2a4', 0, 78); c.anneau(4.4, .8, '#b99a45', 10, 34, 7); for (let i = 0; i < 4; i++) c.boite(1.2, 9, 1, '#c9b060', 7 + i * 2, 24, 8, 0, 0, (i - 1.5) * .15);
  t.boule(8, 11.5, 8.4, '#cfc8b8', 0, 9, 0); t.boule(6.6, 3.6, 3, '#140c0c', 0, 3.4, 5.6); for (let i = -3; i <= 3; i++) for (const s of [-1, 1]) t.boite(1.3, 2, .9, '#e9e2c8', i * 1.6, 3.4 + (s > 0 ? .5 : -2.4), 8.2 - Math.abs(i) * .55); for (const s of [-1, 1]) t.boule(3, 3.6, 2, '#140c0c', s * 3.5, 11.4, 6.4); t.cyl(8.6, 9.2, 5, N1, 0, 16, 0, 0, 0, 0, 14); t.cyl(10.4, 9, 3, N1, 0, 20.4, 0, 0, 0, 0, 14); t.boite(13, 1, 6, '#0d0e12', 0, 16, 8.4, .2); t.boule(1.8, 2, 1, '#b99a45', 0, 20, 9.6);
  b.cyl(3.2, 2.4, 34, N1, 0, -34); b.cyl(2.2, 1.6, 26, N1, 0, -58); b.boule(2.6, 3.4, 2.6, '#cfc8b8', 0, -60, 0); for (let i = -1; i <= 1; i++) b.cyl(.9, .3, 10, '#cfc8b8', i * 1.8, -72, 0, 0, 0, i * .12, 5);
  for (const s of [-1, 1]) y.boule(1.1, 1.1, .8, '#fff', s * 3.5, 11.4, 8.2);
  return leGardien = { corps: c.fin(), tete: t.fin(), bras: b.fin(), yeux: y.fin() };
}

// Les mannequins du bal : de vieux mannequins de couture, sans visage.
let lesMannequins;
export function mannequin3D() {
  if (lesMannequins) return lesMannequins; const c = new Moule(), t = new Moule(), b = new Moule(), P1 = '#e9e2d4', R = '#b3131f', N1 = '#17141b';
  c.cyl(12, 13, 3, N1, 0, 0, 0, 0, 0, 0, 16); c.cyl(1.8, 1.8, 26, N1, 0, 2); c.tour([[0, 22], [17, 22], [13, 38], [7.5, 47], [10.5, 57], [8.4, 64], [0, 66]], R); c.boule(9.4, 5, 6.6, P1, 0, 63, 0); c.cyl(2.6, 3.2, 8, P1, 0, 65); for (const s of [-1, 1]) c.boule(4, 4, 4, P1, s * 10.4, 62, 0);
  t.boule(7, 9.4, 7.8, P1, 0, 8, 0); t.boite(.7, 13, .8, '#a99f8d', 0, 3, 7.4); t.boite(9, .7, .8, '#a99f8d', 0, 9, 7.4); t.boule(7.6, 5, 8, N1, 0, 14.4, -1.6); t.boule(4.4, 4.2, 4.4, N1, 0, 19, -4);
  b.cyl(2.3, 1.9, 17, P1, 0, -17); b.boule(2.6, 2.6, 2.6, P1, 0, -18, 0); b.cyl(1.8, 1.4, 15, P1, 0, -33); for (let i = -1; i <= 1; i++) b.cyl(.8, .4, 8, P1, i * 1.4, -40, 0, 0, 0, i * .14, 5);
  return lesMannequins = { corps: c.fin(), tete: t.fin(), bras: b.fin() };
}

// La grande main qui range la maison de poupée.
let laMain; export function main3D() { if (laMain) return laMain; const m = new Moule(), P1 = '#f0b996'; m.boule(30, 34, 15, P1, 0, 78, 0); m.cyl(19, 22, 150, '#d8463f', 0, 118, 0, 0, 0, 0, 16); m.cyl(24, 24, 16, '#fbf8ee', 0, 108, 0, 0, 0, 0, 16); for (let i = 0; i < 4; i++) { const x = -21 + i * 14, z = i === 0 || i === 3 ? -3 : 0; m.boule(7, 19, 7.4, P1, x, 46, 6 + z, -.35); m.boule(6.4, 15, 6.6, P1, x * .8, 22, 4 + z, .5); } m.boule(7.6, 20, 7.6, P1, 16, 44, -14, .5, 0, -.3); m.boule(6.8, 13, 6.8, P1, 9, 24, -12, -.4); return laMain = m.fin(); }
