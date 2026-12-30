// Le jeu à plusieurs. Chacun publie son état ; l'hôte publie la photo de la partie.
// Trois chemins, même interface :
//  - sur le site public : liaison directe entre téléphones (WebRTC, avec PeerJS pour se trouver) ;
//  - dans Claude : le salon temps réel de Claude ;
//  - sur un ordinateur de développement : deux onglets du même navigateur.
import { dansAppli } from './appli.js'; // Dans l'appli, l'adresse est « localhost » : ce n'est pas pour autant un ordinateur de développement.
let salon;
export const surClaude = () => typeof window.claude?.use === 'function';
const local = () => !dansAppli() && ['localhost', '127.0.0.1'].includes(location.hostname) && !window.MP_RELAIS;
export const direct = () => !surClaude() && !local();
const limite = (p, ms) => Promise.race([p, new Promise(r => setTimeout(() => r(null), ms))]);
const faute = n => Object.assign(new Error(n), { nom: n });

export async function ouvrir(code, hote) {
  const nom = 'mp-' + code.toLowerCase();
  if (!surClaude()) return local() ? ouvrirLocal(nom) : ouvrirDirect(nom, hote);
  salon ??= await limite(window.claude.use('room'), 15000);
  if (!salon) { salon = undefined; throw faute('acces'); }
  const r = await salon.join(nom);
  let perdu = () => {};
  r.onPeers(() => {}, () => perdu());
  return {
    get id() { return r.peers().find(p => p.sameTab)?.peer || null; },
    publier: o => r.presence(o).catch(() => {}),
    autres: () => r.peers().filter(p => !p.sameTab && p.kind === 'viewer').map(p => ({ id: p.peer, etat: p.presence })),
    siPerdu: f => { perdu = f; },
    quitter: () => r.leave().catch(() => {}),
  };
}

let chargement;
export const chargerPeer = () => chargement ??= new Promise((ok, ko) => { const s = document.createElement('script'); s.src = 'libs/peerjs.min.js'; s.onload = () => ok(window.Peer); s.onerror = () => { chargement = null; ko(faute('reseau')); }; document.head.append(s); });

// Les invités se relient à l'hôte, qui est le centre de l'étoile. Les messages peuvent se perdre :
// chacun envoie toujours son état complet, numéroté, et répété chaque seconde.
async function ouvrirDirect(nom, hote) {
  const Peer = await chargerPeer(), idHote = 'minuitpile-' + nom, options = window.MP_RELAIS || {};
  const peer = hote ? new Peer(idHote, options) : new Peer(options), gens = new Map();
  let etat = {}, num = 0, fini = false, perdu = () => {}, essai = 0;
  await new Promise((ok, ko) => {
    const t = setTimeout(() => ko(faute('reseau')), 12000);
    peer.once('open', () => { clearTimeout(t); ok(); });
    peer.on('error', e => { clearTimeout(t); ko(faute(e.type === 'unavailable-id' ? 'pris' : 'reseau')); });
  }).catch(e => { peer.destroy(); throw e; });

  const envoyer = c => { if (c.open && (c.dataChannel?.bufferedAmount || 0) < 60000) try { c.send({ k: num, e: etat }); } catch { } };
  const dire = () => { num++; for (const g of gens.values()) envoyer(g.c); };
  const brancher = c => {
    const g = { id: c.peer, c, etat: {}, k: -1, t: 0 };
    c.on('open', () => { const v = gens.get(c.peer); if (v && v.c !== c) v.c.close(); gens.set(c.peer, g); num++; envoyer(c); });
    c.on('data', d => { if (!d || typeof d !== 'object') return; g.t = Date.now(); if (d.fin) { if (gens.get(c.peer) === g) gens.delete(c.peer); if (!hote) g.fin = true; return; } if (d.k > g.k && d.e && typeof d.e === 'object') { g.k = d.k; g.etat = d.e; } });
    const coupe = () => { if (gens.get(c.peer) === g) gens.delete(c.peer); };
    c.on('close', coupe); c.on('error', coupe);
    return g;
  };
  const appeler = () => brancher(peer.connect(idHote, { reliable: false, serialization: 'json' }));
  if (hote) peer.on('connection', c => { if (gens.size < 12) brancher(c); else c.close(); });
  else {
    await new Promise((ok, ko) => {
      const g = appeler(), t = setTimeout(() => ko(faute('barriere')), 14000);
      g.c.once('open', () => { clearTimeout(t); ok(); });
      peer.on('error', e => { clearTimeout(t); ko(faute(e.type === 'peer-unavailable' ? 'introuvable' : 'reseau')); });
    }).catch(e => { peer.destroy(); throw e; });
  }
  // L'annuaire peut nous lâcher sans couper la partie : on s'y réinscrit pour les retardataires.
  const bat = setInterval(() => {
    dire(); if (fini) return;
    if (peer.disconnected && !peer.destroyed) try { peer.reconnect(); } catch { }
    if (!hote && !peer.destroyed && Date.now() > essai) { const g = gens.get(idHote); if (!g || Date.now() - g.t > 6000) { essai = Date.now() + 6000; if (!peer.disconnected) appeler(); } }
    if (peer.destroyed) perdu();
  }, 1000);
  const adieu = () => { for (const g of gens.values()) try { g.c.send({ fin: 1 }); } catch { } };
  addEventListener('pagehide', adieu);
  return {
    id: hote ? idHote : peer.id,
    publier: o => { etat = { ...etat, ...o }; dire(); },
    autres: () => [...gens.values()].filter(g => g.t && Date.now() - g.t < 5000).map(g => ({ id: g.id, etat: g.etat })),
    siPerdu: f => { perdu = f; },
    quitter() { fini = true; clearInterval(bat); removeEventListener('pagehide', adieu); adieu(); setTimeout(() => peer.destroy(), 300); },
  };
}

function ouvrirLocal(nom) {
  const c = new BroadcastChannel(nom), id = Math.random().toString(36).slice(2, 12), gens = new Map(); let etat = {};
  const dire = () => c.postMessage({ id, etat });
  c.onmessage = ({ data: d }) => { if (d.fin) gens.delete(d.id); else { const neuf = !gens.has(d.id); gens.set(d.id, { id: d.id, etat: d.etat, t: Date.now() }); if (neuf) dire(); } };
  const bat = setInterval(dire, 1000); dire();
  return {
    id, publier: o => { etat = { ...etat, ...o }; dire(); },
    autres: () => [...gens.values()].filter(g => Date.now() - g.t < 5000),
    siPerdu() {}, quitter() { clearInterval(bat); c.postMessage({ id, fin: 1 }); c.close(); },
  };
}
export function nouveauCode() {
  const c = 'BCDFGLMNPRSTV', v = 'AEIOU', t = s => s[Math.floor(Math.random() * s.length)];
  return t(c) + t(v) + t(c) + t(v);
}
