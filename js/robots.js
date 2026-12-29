// Les robots d'entraînement. Ils ne trichent pas : même vitesse que toi, et ils voient et entendent comme un joueur.
// Ce qui change d'un niveau à l'autre : les réflexes, l'oreille, et surtout la façon de réfléchir.
import { enfume, RONDE, traitDe } from './regles.js';
import { BOUT, PORTES, T, W, H, champ, dansLaVue, voit } from './monde.js';

// pense : temps entre deux décisions. remarque : chance de voir quelqu'un à chaque décision. tape : vitesse à frapper.
// oreille : portée et attention. louche : flaire un déguisement (portée, chance). plan : cases étudiées avant de bouger. malin : calcule les vrais chemins.
export const NIVEAUX = [
  { nom: 'Facile', texte: 'Ils sont distraits et mettent du temps à réagir.', pense: .45, remarque: .65, tape: 2.6, oreille: [190, .16], louche: [70, .015], plan: 4, pouvoir: .14, gadget: .1, cherche: .68, poursuit: .95, fuit: .88, memoire: 1.1, malin: false },
  { nom: 'Normal', texte: 'Ils se débrouillent, mais on peut les semer.', pense: .3, remarque: .82, tape: 4.2, oreille: [240, .24], louche: [90, .03], plan: 10, pouvoir: .28, gadget: .2, cherche: .78, poursuit: .985, fuit: .95, memoire: 1.3, malin: false },
  { nom: 'Expert', texte: 'Ils écoutent tes pas et utilisent leurs pouvoirs.', pense: .2, remarque: .95, tape: 7, oreille: [320, .4], louche: [110, .06], plan: 18, pouvoir: .45, gadget: .35, cherche: .9, poursuit: 1, fuit: 1, memoire: 1.6, malin: false },
  { nom: 'Impossible', texte: 'Ils devinent où tu vas et ne ratent presque rien. Bonne chance.', pense: .08, remarque: 1, tape: 40, oreille: [560, .95], louche: [170, .09], plan: 70, pouvoir: .8, gadget: .6, cherche: 1, poursuit: 1, fuit: 1, memoire: 3.2, malin: true }];

// Le caractère change la façon de jouer, pas le niveau. Chaque nombre multiplie un réglage du niveau.
const CARACTERES = { peureux: { tape: .85, memoire: .9 }, farceur: { pouvoir: 1.4, gadget: 1.5 }, tetu: { memoire: 1.6 }, flemmard: { cherche: .94, fuit: .95 }, curieux: { ecoute: 1.45, portee: 1.25 }, cassecou: { tape: 1.3, gadget: 1.6 } };
const regler = (N, c) => ({ ...N, tape: N.tape * (c.tape || 1), memoire: N.memoire * (c.memoire || 1), pouvoir: Math.min(1, N.pouvoir * (c.pouvoir || 1)), gadget: Math.min(1, N.gadget * (c.gadget || 1)), cherche: N.cherche * (c.cherche || 1), fuit: N.fuit * (c.fuit || 1), oreille: [N.oreille[0] * (c.portee || 1), Math.min(1, N.oreille[1] * (c.ecoute || 1))] });

export class Robot {
  constructor(id, niveau = 2) { this.trait = traitDe(id); this.n = regler(NIVEAUX[niveau] || NIVEAUX[2], CARACTERES[this.trait]); this.bougera = 0; this.criVu = 0; this.vues = new Map(); this.id = id; this.f = 0; this.p = 0; this.g = 0; this.but = null; this.pense = 0; this.vu = null; this.vuT = 9; this.ev = 0; this.graine = -1; this.mx = this.my = 0; this.role = null; this.bloque = 0; }
  caseLibre(m) { for (;;) { const i = Math.floor(Math.random() * W * H); if (!m.occ[i]) return i; } }
  aller(m, i) { this.but = i; this.carte = champ(m, i % W, Math.floor(i / W)); }
  jouer(P, dt) {
    const j = P.joueurs.find(q => q.id === this.id), m = P.monde;
    if (!j || !j.vivant) return { mx: 0, my: 0, f: this.f, p: this.p, g: this.g };
    const chasse = P.chasse(j);
    if (this.graine !== m.graine || this.role !== chasse) { this.graine = m.graine; this.role = chasse; this.vues.clear(); this.but = null; this.vu = null; this.vuT = 9; }
    if (j.aveugle > P.temps) { this.vuT = 9; this.pense = .3; }
    this.vuT += dt; this.pense -= dt; this.bloque += j.mv ? -this.bloque : dt;
    const ennemis = P.joueurs.filter(q => q.eq !== j.eq && q.vivant);
    if (this.pense <= 0) {
      const N = this.n; this.pense = N.pense * (.8 + Math.random() * .4);
      const visibles = [...ennemis.filter(q => q.eff !== 'invisible' && (q.eff !== 'deguise' || (chasse && Math.hypot(q.x - j.x, q.y - j.y) < N.louche[0] && Math.random() < N.louche[1]))), ...(chasse ? P.leurres : [])].filter(q => dansLaVue(m, j, chasse, q.x, q.y) && !enfume(P.choses, j, q) && (q.eff !== 'rikiki' || Math.hypot(q.x - j.x, q.y - j.y) < 130) && Math.random() < N.remarque);
      if (j.gad.length && Math.random() < (this.vuT < 1 ? N.gadget : .02)) this.g++;
      if (visibles.length) { const av = this.suite; this.vu = visibles.sort((a, b) => Math.hypot(a.x - j.x, a.y - j.y) - Math.hypot(b.x - j.x, b.y - j.y))[0]; this.vuT = 0; const c = this.vu; this.elan = av && av.id === c.id && P.temps - av.t < .5 && P.temps > av.t ? [(c.x - av.x) / (P.temps - av.t), (c.y - av.y) / (P.temps - av.t)] : [0, 0]; this.suite = { id: c.id, x: c.x, y: c.y, t: P.temps }; }
      if (!chasse && !m.zone.bout && P.phase === 'chasse') this.caractere(P, j, m, ennemis[0]);
      if (chasse) {
        // On retient les coins déjà fouillés, pour aller voir ailleurs.
        this.vues.set(this.coin(j.x, j.y), P.temps);
        if (this.vuT < N.memoire) { // Le plus fort vise l'endroit où tu seras, pas celui où tu étais.
          const k = N.malin ? Math.min(.9, this.vuT + .25) : 0, s = this.suite; let x = s.x + this.elan[0] * k, y = s.y + this.elan[1] * k; if (k && !voit(m, s.x, s.y, x, y)) { x = s.x; y = s.y; }
          this.aller(m, this.sous(m, x, y)); if (this.vuT > .5 && this.arrive(j)) { this.vuT = 9; this.but = null; } }
        else {
          for (const e of P.ev) if (e[0] > this.ev) { this.ev = e[0]; if (e[1] === 'guet') { const q = ennemis.slice().sort((a, b) => Math.hypot(a.x - j.x, a.y - j.y) - Math.hypot(b.x - j.x, b.y - j.y))[0]; if (q) this.aller(m, this.sous(m, q.x, q.y)); } if (e[1] === 'cri' && e[4] !== this.id && Math.hypot(e[2] - j.x, e[3] - j.y) < 900 && Math.random() < N.oreille[1] + .25) this.aller(m, this.sous(m, e[2], e[3])); if (e[1] === 'couloir' && Math.hypot(e[2] - j.x, e[3] - j.y) < 1100 && Math.random() < N.oreille[1] + .1) this.aller(m, this.sous(m, e[2], e[3])); if ((e[1] === 'pas' || e[1] === 'sonnerie') && e[4] !== this.id && Math.hypot(e[2] - j.x, e[3] - j.y) < N.oreille[0] && Math.random() < N.oreille[1] && !P.joueurs.some(q => q.id === e[4] && q.eq === j.eq)) this.aller(m, this.sous(m, e[2], e[3])); }
          if (j.cd <= 0 && Math.random() < .06 * N.pouvoir) this.p++;
        }
      } else if (m.zone.bout && !(this.vuT < .7 && ennemis[0] && Math.hypot(ennemis[0].x - j.x, ennemis[0].y - j.y) < 150)) this.rentrer(m, j, ennemis[0], P);
      else if (this.vuT < .6 || (this.but === null)) {
        // Fuir : choisir parmi quelques cases celle qui éloigne le plus du danger.
        const d = ennemis[0] || j; let mieux = -1e9, choix = null;
        // Le plus fort compare les vrais chemins : il choisit un endroit où il arrive bien avant le chasseur.
        const dc = N.malin && ennemis[0] ? champ(m, ...this.case(m, d)) : null, dm = dc && champ(m, ...this.case(m, j));
        for (let k = 0; k < N.plan; k++) {
          const i = this.caseLibre(m), x = (i % W + .5) * T, y = (Math.floor(i / W) + .5) * T;
          const s = Math.hypot(x - d.x, y - d.y) - .5 * Math.hypot(x - j.x, y - j.y) + (voit(m, x, y, d.x, d.y) ? -200 : 0) + Math.random() * 120 + (dc ? (dc[i] > dm[i] + 2 ? 260 : -500) + (dc[i] - dm[i]) * 14 : 0);
          if (s > mieux) { mieux = s; choix = i; }
        }
        if (this.but === null || Math.random() < N.pense * 1.2 || this.arrive(j)) this.aller(m, choix);
        if (this.vuT < .6 && j.cd <= 0 && j.eff === '' && Math.random() < N.pouvoir) this.p++;
      }
      if (this.bloque > 1.4 && P.phase === 'chasse' && chasse && j.fige <= 0) { this.but = null; this.bloque = 0; }
    }
    if (chasse && this.vuT < .5 && this.vu) {
      const d = Math.hypot(this.vu.x - j.x, this.vu.y - j.y);
      if (d < (this.n.malin ? 54 : 48) && Math.random() < dt * this.n.tape) this.f++;
      if (d > 90 && d < 190 && j.cd <= 0 && Math.random() < dt * 3.4 * this.n.pouvoir) this.p++;
      if (d < 70) return this.vers(this.vu.x - j.x, this.vu.y - j.y, d < 20 ? .2 : this.n.poursuit);
    }
    // Le garde tourne autour de l'horloge, sans entrer dans le cercle s'il n'a personne à attraper.
    if (chasse && m.zone.bout && this.vuT > 1.2 && (j.garde > 1.6 || Math.hypot(j.x - BOUT[0], j.y - BOUT[1]) > 780)) this.but = null;
    if (this.but === null && chasse) this.aller(m, m.zone.bout ? this.ronde(m) : this.fouiller(m, j, P.temps));
    if (this.but === null || this.arrive(j)) { if (chasse) this.but = null; return this.vers(0, 0, 0); }
    if (j.eff === 'deguise' || j.eff === 'carapace') return this.vers(0, 0, 0);
    // Suivre la pente des distances, en visant le centre de la case suivante.
    const cx = Math.floor(j.x / T), cy = Math.floor(j.y / T); let mi = null, md = 1e9;
    for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const i = (cy + dy) * W + cx + dx, d = this.carte[i]; if (d >= 0 && d < md) { md = d; mi = [cx + dx, cy + dy]; } }
    if (!mi) { this.but = null; return this.vers(0, 0, 0); }
    // On regarde quelques cases plus loin et on coupe tout droit quand c'est dégagé : fini les zigzags d'une case à l'autre.
    let c = mi; for (let n = 0; n < 7 && md > 0; n++) { let s = null; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (this.carte[(c[1] + dy) * W + c[0] + dx] === md - 1) { s = [c[0] + dx, c[1] + dy]; break; } if (!s) break; md--; c = s; if (this.degage(m, j.x, j.y, (c[0] + .5) * T, (c[1] + .5) * T)) mi = c; }
    return this.vers((mi[0] + .5) * T - j.x, (mi[1] + .5) * T - j.y, chasse ? (this.vuT < Math.max(1.5, this.n.memoire) ? this.n.poursuit : this.n.cherche) : (this.vuT < 2.5 || P.phase === 'cache' ? this.n.fuit : .55));
  }
  // Caché, chacun a ses manies. Personne ne sait où est le chasseur sans l'entendre ou le voir.
  caractere(P, j, m, c) {
    const d = c ? Math.hypot(c.x - j.x, c.y - j.y) : 1e9, pres = (x, y, r) => { for (let k = 0; k < 40; k++) { const i = this.caseLibre(m), q = Math.hypot((i % W + .5) * T - x, (Math.floor(i / W) + .5) * T - y); if (q < r && q > 50) return i; } return null; };
    if (this.trait === 'tetu') { if (this.vuT < .1 && d > 230) this.vuT = 9; return; } // Il est sûr de sa cachette.
    if (this.trait === 'peureux') { if (d < this.n.oreille[0] && c.mv > .5 && this.vuT > 1 && Math.random() < .12) this.but = null; return; }
    if (this.trait === 'farceur') { for (const e of P.ev) if (e[1] === 'cri' && e[4] === this.id && e[0] > this.criVu) { this.criVu = e[0]; this.but = null; } return; } // Il crie, puis il file.
    if ((this.trait === 'curieux' || this.trait === 'cassecou') && this.vuT > 3 && P.temps > this.bougera) {
      this.bougera = P.temps + 8 + Math.random() * 7; const b = this.trait === 'cassecou' && j.gad.length < 2 && P.choses.filter(q => q.t === 'boite' && Math.hypot(q.x - j.x, q.y - j.y) < 420).sort((a, z) => Math.hypot(a.x - j.x, a.y - j.y) - Math.hypot(z.x - j.x, z.y - j.y))[0], i = b ? this.sous(m, b.x, b.y) : pres(j.x, j.y, 230); if (i !== null) this.aller(m, i);
    }
  }
  // Un couloir large comme un personnage, sans mur ni meuble, entre deux points.
  degage(m, x, y, a, b) { const d = Math.hypot(a - x, b - y) || 1, px = -(b - y) / d * 16, py = (a - x) / d * 16, n = Math.ceil(d / 10); for (let i = 1; i <= n; i++) for (const s of [-1, 1]) if (m.occ[Math.floor((y + (b - y) * i / n + py * s) / T) * W + Math.floor((x + (a - x) * i / n + px * s) / T)]) return false; return true; }
  coin(x, y) { return Math.floor(x / T / 6) * 100 + Math.floor(y / T / 6); }
  case(m, q) { const i = this.sous(m, q.x, q.y); return [i % W, Math.floor(i / W)]; }
  // Où chercher ensuite : au hasard pour les distraits, vers le coin oublié le plus proche pour les autres.
  fouiller(m, j, temps) {
    if (this.n.plan < 10) return this.caseLibre(m); let mieux = -1e9, choix = null;
    for (let k = 0; k < this.n.plan; k++) { const i = this.caseLibre(m), x = (i % W + .5) * T, y = (Math.floor(i / W) + .5) * T, s = Math.min(60, temps - (this.vues.get(this.coin(x, y)) ?? -60)) * 14 - Math.hypot(x - j.x, y - j.y) * .7 + Math.random() * 160; if (s > mieux) { mieux = s; choix = i; } }
    return choix;
  }
  ronde(m) { for (let k = 0; k < 300; k++) { const i = this.caseLibre(m), d = Math.hypot((i % W + .5) * T - BOUT[0], (Math.floor(i / W) + .5) * T - BOUT[1]); if (d > RONDE + 25 && d < 520) return i; } return this.caseLibre(m); }
  // Aller vers la porte la moins gardée. Près du but, on attend derrière un mur que le garde s'éloigne.
  rentrer(m, j, c, P) {
    this.patience ??= Math.random() * 20; if (P.reste > 90 - this.patience && P.phase === 'chasse') { if (this.but === null || this.arrive(j)) { let i; do i = this.caseLibre(m); while (i % W < 8 || i % W > 34); this.aller(m, i); } return; }
     const d0 = Math.hypot(j.x - BOUT[0], j.y - BOUT[1]), portes = PORTES.map(([x, y]) => [x, y, Math.hypot(x - j.x, y - j.y) + (c ? Math.max(0, 420 - Math.hypot(c.x - x, c.y - y)) * 1.6 : 0)]).sort((a, b) => a[2] - b[2]), [x, y] = portes[0];
    if (c && d0 < 640 && d0 > 300 && Math.hypot(c.x - x, c.y - y) < Math.hypot(j.x - x, j.y - y) * .8 && P.reste > 14 + this.patience && Math.random() < .86) { if (this.but === null || this.arrive(j)) this.aller(m, this.sous(m, j.x - 60 + Math.random() * 60, j.y + (Math.random() - .5) * 260)); return; }
    this.aller(m, this.sous(m, x, y)); if (c && Math.hypot(c.x - j.x, c.y - j.y) < 260 && j.cd <= 0 && Math.random() < this.n.pouvoir) this.p++;
  }
  sous(m, x, y) {
    const cx = Math.floor(x / T), cy = Math.floor(y / T);
    for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const i = (cy + dy) * W + cx + dx; if (i >= 0 && i < W * H && !m.occ[i]) return i; }
    return this.caseLibre(m);
  }
  arrive(j) { return this.but !== null && Math.hypot((this.but % W + .5) * T - j.x, (Math.floor(this.but / W) + .5) * T - j.y) < 12; }
  vers(x, y, f) { const d = Math.hypot(x, y) || 1; return { mx: x / d * f, my: y / d * f, f: this.f, p: this.p, g: this.g }; }
}
