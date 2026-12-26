// Les robots d'entraînement. Ils ne trichent pas : ils voient et entendent comme un joueur.
import { enfume } from './regles.js';
import { T, W, H, champ, dansLaVue, voit } from './monde.js';

export class Robot {
  constructor(id) { this.id = id; this.f = 0; this.p = 0; this.g = 0; this.but = null; this.pense = 0; this.vu = null; this.vuT = 9; this.ev = 0; this.graine = -1; this.mx = this.my = 0; this.role = null; this.bloque = 0; }
  caseLibre(m) { for (;;) { const i = Math.floor(Math.random() * W * H); if (!m.occ[i]) return i; } }
  aller(m, i) { this.but = i; this.carte = champ(m, i % W, Math.floor(i / W)); }
  jouer(P, dt) {
    const j = P.joueurs.find(q => q.id === this.id), m = P.monde;
    if (!j || !j.vivant) return { mx: 0, my: 0, f: this.f, p: this.p, g: this.g };
    const chasse = P.chasse(j);
    if (this.graine !== m.graine || this.role !== chasse) { this.graine = m.graine; this.role = chasse; this.but = null; this.vu = null; this.vuT = 9; }
    if (j.aveugle > P.temps) { this.vuT = 9; this.pense = .3; }
    this.vuT += dt; this.pense -= dt; this.bloque += j.mv ? -this.bloque : dt;
    const ennemis = P.joueurs.filter(q => q.eq !== j.eq && q.vivant);
    if (this.pense <= 0) {
      this.pense = .22;
      const visibles = [...ennemis.filter(q => q.eff !== 'invisible' && (q.eff !== 'deguise' || (chasse && Math.hypot(q.x - j.x, q.y - j.y) < 110 && Math.random() < .05))), ...(chasse ? P.leurres : [])].filter(q => dansLaVue(m, j, chasse, q.x, q.y) && !enfume(P.choses, j, q) && (q.eff !== 'rikiki' || Math.hypot(q.x - j.x, q.y - j.y) < 130));
      if (j.gad.length && Math.random() < (this.vuT < 1 ? .3 : .02)) this.g++;
      if (visibles.length) { this.vu = visibles.sort((a, b) => Math.hypot(a.x - j.x, a.y - j.y) - Math.hypot(b.x - j.x, b.y - j.y))[0]; this.vuT = 0; }
      if (chasse) {
        if (this.vuT < 1) this.aller(m, this.sous(m, this.vu.x, this.vu.y));
        else {
          for (const e of P.ev) if (e[0] > this.ev) { this.ev = e[0]; if (e[1] === 'couloir' && Math.hypot(e[2] - j.x, e[3] - j.y) < 1100 && Math.random() < .5) this.aller(m, this.sous(m, e[2], e[3])); if ((e[1] === 'pas' || e[1] === 'sonnerie') && e[4] !== this.id && Math.hypot(e[2] - j.x, e[3] - j.y) < 260 && Math.random() < .3) this.aller(m, this.sous(m, e[2], e[3])); }
          if (j.cd <= 0 && Math.random() < .03) this.p++;
        }
      } else if (this.vuT < .6 || (this.but === null)) {
        // Fuir : choisir parmi quelques cases celle qui éloigne le plus du danger.
        const d = ennemis[0] || j; let mieux = -1e9, choix = null;
        for (let k = 0; k < 14; k++) {
          const i = this.caseLibre(m), x = (i % W + .5) * T, y = (Math.floor(i / W) + .5) * T;
          const s = Math.hypot(x - d.x, y - d.y) - .5 * Math.hypot(x - j.x, y - j.y) + (voit(m, x, y, d.x, d.y) ? -200 : 0) + Math.random() * 120;
          if (s > mieux) { mieux = s; choix = i; }
        }
        if (this.but === null || Math.random() < .25 || this.arrive(j)) this.aller(m, choix);
        if (this.vuT < .6 && j.cd <= 0 && j.eff === '' && Math.random() < .35) this.p++;
      }
      if (this.bloque > 1.4 && P.phase === 'chasse' && chasse && j.fige <= 0) { this.but = null; this.bloque = 0; }
    }
    if (chasse && this.vuT < .5 && this.vu) {
      const d = Math.hypot(this.vu.x - j.x, this.vu.y - j.y);
      if (d < 48 && Math.random() < dt * 5) this.f++;
      if (d > 90 && d < 190 && j.cd <= 0 && Math.random() < dt * 1.5) this.p++;
      if (d < 70) return this.vers(this.vu.x - j.x, this.vu.y - j.y, d < 20 ? .2 : 1);
    }
    if (this.but === null && chasse) this.aller(m, this.caseLibre(m));
    if (this.but === null || this.arrive(j)) { if (chasse) this.but = null; return this.vers(0, 0, 0); }
    if (j.eff === 'deguise' || j.eff === 'carapace') return this.vers(0, 0, 0);
    // Suivre la pente des distances, en visant le centre de la case suivante.
    const cx = Math.floor(j.x / T), cy = Math.floor(j.y / T); let mi = null, md = 1e9;
    for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const i = (cy + dy) * W + cx + dx, d = this.carte[i]; if (d >= 0 && d < md) { md = d; mi = [cx + dx, cy + dy]; } }
    if (!mi) { this.but = null; return this.vers(0, 0, 0); }
    return this.vers((mi[0] + .5) * T - j.x, (mi[1] + .5) * T - j.y, chasse ? (this.vuT < 1.5 ? 1 : .8) : (this.vuT < 2.5 || P.phase === 'cache' ? 1 : .55));
  }
  sous(m, x, y) {
    const cx = Math.floor(x / T), cy = Math.floor(y / T);
    for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const i = (cy + dy) * W + cx + dx; if (i >= 0 && i < W * H && !m.occ[i]) return i; }
    return this.caseLibre(m);
  }
  arrive(j) { return this.but !== null && Math.hypot((this.but % W + .5) * T - j.x, (Math.floor(this.but / W) + .5) * T - j.y) < 12; }
  vers(x, y, f) { const d = Math.hypot(x, y) || 1; return { mx: x / d * f, my: y / d * f, f: this.f, p: this.p, g: this.g }; }
}
