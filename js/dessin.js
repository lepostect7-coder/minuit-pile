// Ce qui reste dessiné à plat : le sol des zones et les étoiles.
import { T, W, H, LARG, HAUT, hasard } from './monde.js';
const PI = Math.PI;
let sol, solGraine = -1, ech = 1;
export const refaireSol = () => { solGraine = -1; };

export function etoile(c, x, y, r) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * PI / 5 - PI / 2, q = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); c.lineWidth = 1.2; c.stroke(); }

// Le sol de la carte, dessiné à plat. ech : finesse du dessin.
export function solDe(m, finesse = 1) {
  if (solGraine === m.graine && ech === finesse) return sol; ech = finesse;
  sol ??= document.createElement('canvas'); sol.width = LARG * ech; sol.height = HAUT * ech; solGraine = m.graine;
  const c = sol.getContext('2d'); c.setTransform(ech, 0, 0, ech, 0, 0); const r = hasard(m.graine + 5);
const Z = m.zone;
  const zone = (s, fond, style) => {
    const X = s.x * T, Y = s.y * T, l = s.w * T, h = s.h * T; c.save(); c.beginPath(); c.rect(X, Y, l, h); c.clip(); c.fillStyle = fond; c.fillRect(X, Y, l, h);
    if (style === 'gravier') for (let i = 0; i < 700; i++) { c.fillStyle = r() < .5 ? 'rgba(255,255,230,.13)' : 'rgba(20,30,10,.16)'; c.beginPath(); c.arc(X + r() * l, Y + r() * h, 1.5 + r() * 2.5, 0, 7); c.fill(); }
    else if (style === 'herbe') { c.lineWidth = 2; for (let i = 0; i < s.w * s.h * 2.2; i++) { const x = X + r() * l, y = Y + r() * h; c.strokeStyle = r() < .5 ? 'rgba(235,255,190,.22)' : 'rgba(20,50,20,.25)'; c.beginPath(); c.moveTo(x - 3, y - 5); c.lineTo(x, y); c.lineTo(x + 3, y - 6); c.stroke(); if (r() < .07) { c.fillStyle = ['#f7ecce', '#ffd45e', '#e2707a'][Math.floor(r() * 3)]; c.beginPath(); c.arc(x + 6, y, 2.6, 0, 7); c.fill(); } } }
    else if (style === 'rayures') { c.fillStyle = 'rgba(247,236,206,.75)'; for (let x = 0; x < l; x += T * 2) c.fillRect(X + x, Y, T, h); }
    else if (style === 'marbre') for (let y = 0; y < s.h; y += 2) for (let x = 0; x < s.w; x += 2) { if ((x + y) % 4) { c.fillStyle = 'rgba(255,255,255,.13)'; c.fillRect(X + x * T, Y + y * T, T * 2, T * 2); } c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X + (x + r()) * T, Y + y * T); c.quadraticCurveTo(X + (x + r() * 2) * T, Y + (y + 1) * T, X + (x + 1 + r()) * T, Y + (y + 2) * T); c.stroke(); }
    else if (style === 'dalles') for (let y = 0; y < s.h; y++) for (let x = -1; x < s.w; x += 2) { c.fillStyle = `rgba(${r() < .5 ? '255,250,235' : '20,20,30'},${.03 + r() * .1})`; c.beginPath(); c.roundRect(X + (x + (y % 2)) * T + 2, Y + y * T + 2, T * 2 - 4, T - 4, 6); c.fill(); }
    else if (style === 'damier') { c.fillStyle = Z.sol[1]; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if ((x + y) % 2) c.fillRect(X + x * T, Y + y * T, T, T); }
    else for (let y = 0; y < s.h * 2; y++) { const pas = style === 'planches' ? T : T / 2; if (y * pas > h) break; c.fillStyle = `rgba(${r() < .5 ? '255,230,200' : '30,10,10'},${r() * .1})`; c.fillRect(X, Y + y * pas, l, pas); c.fillStyle = 'rgba(30,12,12,.3)'; c.fillRect(X, Y + y * pas, l, style === 'planches' ? 2.5 : 1.5); for (let x = r() * 90; x < l; x += 90 + r() * 60) { c.fillRect(X + x, Y + y * pas, 1.5, pas); if (style === 'planches') { c.beginPath(); c.arc(X + x + 7, Y + (y + .5) * pas, 2, 0, 7); c.fill(); } } }
    if (style === 'gymnase') { c.strokeStyle = 'rgba(247,236,206,.8)'; c.lineWidth = 4; c.strokeRect(X + 22, Y + 22, l - 44, h - 44); c.beginPath(); c.moveTo(X + l / 2, Y + 22); c.lineTo(X + l / 2, Y + h - 22); c.stroke(); c.strokeStyle = 'rgba(63,143,134,.85)'; for (const x of [X + 22, X + l - 22]) { c.beginPath(); c.arc(x, Y + h / 2, 92, 0, 7); c.stroke(); } }
    if (s.nom) { const cx = X + l / 2, cy = Y + h / 2; if (style !== 'herbe' && style !== 'rayures') { c.fillStyle = 'rgba(247,236,206,.13)'; c.beginPath(); c.ellipse(cx, cy, 130, 78, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(247,236,206,.22)'; c.lineWidth = 4; c.beginPath(); c.ellipse(cx, cy, 116, 66, 0, 0, 7); c.stroke(); }
      c.fillStyle = 'rgba(247,236,206,.55)'; if (style === 'rayures') c.fillStyle = 'rgba(90,30,30,.6)'; c.font = '26px Ranchers, Impact, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s.nom, cx, cy); }
    c.restore();
  };
  zone({ x: 0, y: 0, w: W, h: H }, Z.sol[0], Z.centre.style || 'damier');
  for (const s of Z.salles) zone(s, s.sol, s.style);
  if (Z.centre.style === 'dalles') zone(Z.centre, Z.sol[0], 'dalles');
  if (Z.fete) { c.fillStyle = 'rgba(222,196,150,.8)'; c.beginPath(); c.ellipse(18 * T, 12.6 * T, 210, 120, 0, 0, 7); c.fill(); }
  for (const e of Z.eau || []) for (let x = e.x; x < e.x + e.w; x++) {
    const X = x * T, Y = e.y * T, h = e.h * T;
    if (Z.vide) { if (e.ponts.includes(x)) { c.fillStyle = '#7a74a8'; c.fillRect(X, Y - 6, T, h + 12); c.fillStyle = '#e9e4f2'; for (let y = 0; y < h + 12; y += 16) c.fillRect(X + 2, Y - 4 + y, T - 4, 12); } else { c.fillStyle = '#080a1c'; c.fillRect(X, Y, T + 1, h); c.fillStyle = '#8f86a8'; c.fillRect(X, Y - 5, T + 1, 7); c.fillRect(X, Y + h - 3, T + 1, 5); for (let i = 0; i < 4; i++) { c.fillStyle = ['#ffffff', '#ffe08a', '#8fd8ff'][i % 3]; c.fillRect(X + r() * T, Y + 6 + r() * (h - 14), 1.6, 1.6); } } continue; }
    if (e.ponts.includes(x)) { c.fillStyle = '#8a5f42'; c.fillRect(X, Y - 6, T, h + 12); c.fillStyle = 'rgba(30,14,10,.4)'; for (let y = 0; y < h + 12; y += 12) c.fillRect(X, Y - 6 + y, T, 2); c.fillStyle = '#5c3c2b'; if (!e.ponts.includes(x - 1)) c.fillRect(X, Y - 6, 5, h + 12); if (!e.ponts.includes(x + 1)) c.fillRect(X + T - 5, Y - 6, 5, h + 12); }
    else { c.fillStyle = '#2f7f9d'; c.fillRect(X, Y, T + 1, h); c.fillStyle = '#1c566f'; c.fillRect(X, Y, T + 1, 12); c.fillStyle = '#d9d2c2'; c.fillRect(X, Y - 5, T + 1, 6); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(X, Y + h - 3, T + 1, 3); }
  }
  return sol;
}
