// Les amis, sans compte ni serveur. Chaque joueur a un code fixe : son adresse dans l'annuaire de PeerJS.
// Deux amis se voient quand ils ont tous les deux le jeu ouvert. Rien n'est écrit ailleurs que sur leurs appareils.
// Pour devenir amis, il faut le code ET l'accord de l'autre. Une clé secrète est alors partagée : elle empêche quelqu'un d'autre de se faire passer pour un ami.
import { chargerPeer, direct, surClaude } from './reseau.js';
const C = 'BCDFGLMNPRSTV', V = 'AEIOU', MAX_AMIS = 100, MAX_DEMANDES = 200, MAX_LIENS = 60, SILENCE = 24000, PREFIXE = 'minuitpile-ami-';
const au = s => { const b = new Uint32Array(1); crypto.getRandomValues(b); return s[b[0] % s.length]; }, secret = () => [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');
export const nouveauCodeAmi = () => Array.from({ length: 4 }, () => au(C) + au(V)).join(''), bonCode = c => typeof c === 'string' && /^([BCDFGLMNPRSTV][AEIOU]){4}$/.test(c), joli = c => c.slice(0, 4) + '-' + c.slice(4);
export const propre = s => String(s || '').toUpperCase().replace(/[^A-Z]/g, '');
const texte = (s, n) => typeof s === 'string' ? s.slice(0, n) : '', nb = (v, m) => Number.isInteger(v) && v >= 0 && v <= m ? v : 0, fiche = q => ({ nom: texte(q?.nom, 10) || 'Ami', perso: nb(q?.perso, 999), tenue: nb(q?.tenue, 127), sur: nb(q?.sur, 255) });
export function lireAmis(g) { const l = Array.isArray(g?.l) ? g.l.filter(a => bonCode(a?.code) && /^[0-9a-f]{32}$/.test(a.cle)).slice(0, MAX_AMIS).map(a => ({ code: a.code, cle: a.cle, neuf: a.neuf ? 1 : 0, ...fiche(a) })) : []; return { code: bonCode(g?.code) ? g.code : nouveauCodeAmi(), l, attente: (Array.isArray(g?.attente) ? g.attente : []).filter(bonCode).slice(0, 10), demandes: (Array.isArray(g?.demandes) ? g.demandes : []).filter(d => bonCode(d?.code)).slice(0, MAX_DEMANDES).map(d => ({ code: d.code, ...fiche(d) })), refus: (Array.isArray(g?.refus) ? g.refus : []).filter(bonCode).slice(-300), vu: g?.vu ? 1 : 0 }; }
const preuve = async (cle, n, de) => { const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${cle}|${n}|${de}`)); return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join(''); };
export const amisPossibles = () => !surClaude() && !!globalThis.crypto?.subtle;

// moi.amis : { code, l, attente, demandes (reçues, gardées d'une fois sur l'autre), refus (on ne redemande pas), vu (le code a été montré) }. etat() : ce que les amis voient de moi. change() : redessiner. recu(quoi, qui) : 'demande', 'ami', 'invite', 'occupe'.
export function creerAmis({ moi, garder, etat, change, recu }) {
  const liens = new Map(); let peer = null, statut = 'ferme', relance = 0, essais = 0; const A = () => moi.amis, ami = c => A().l.find(a => a.code === c), dire = (g, m) => { try { if (g.c.open) g.c.send(m); } catch { } };
  const frais = g => Date.now() - g.t < SILENCE; // Un téléphone éteint ne prévient pas : au bout d'un moment sans nouvelles, il n'est plus là.
  setInterval(() => { for (const [c, g] of liens) { g.recus = Math.max(0, g.recus - 60); dire(g, { k: 'la' }); if (g.sur && !frais(g)) { liens.delete(c); try { g.c.close(); } catch { } change(); } } }, 7000);
  const statuer = s => { if (statut !== s) { statut = s; change(); } };
  function brancher(c, code) {
    const g = { c, code, n: secret(), sur: false, etat: null, recus: 0, t: Date.now() };
    c.on('open', () => dire(g, { k: 'salut', de: A().code, n: g.n }));
    c.on('data', async m => {
      if (!m || typeof m !== 'object' || ++g.recus > 600) return c.close(); g.t = Date.now(); if (m.k === 'la') return;
      if (m.k === 'salut') { if (!bonCode(m.de) || m.de === A().code || (g.code && g.code !== m.de)) return c.close(); g.code = m.de; g.autre = texte(m.n, 40); const v = liens.get(g.code); if (v && v !== g) { if (v.c.open && v.sur && frais(v)) return c.close(); v.c.close(); } liens.set(g.code, g); const a = ami(g.code); if (a) { if (a.neuf) dire(g, { k: 'oui', cle: a.cle, q: etat() }); dire(g, { k: 'preuve', p: await preuve(a.cle, g.autre, A().code) }); } if (A().attente.includes(g.code)) dire(g, { k: 'demande', q: etat() }); return; }
      if (!g.code) return; const a = ami(g.code);
      if (m.k === 'preuve' && a) { if (m.p !== await preuve(a.cle, g.n, g.code)) return; g.sur = true; if (a.neuf) { a.neuf = 0; garder(); } dire(g, { k: 'etat', q: etat(), ou: etat().ou }); change(); recu('pret', a); return; }
      if (m.k === 'demande' && !a) { if (A().attente.includes(g.code)) { accepter(g.code, fiche(m.q)); return; } const D = A().demandes; if (g.demande || A().refus.includes(g.code)) return; g.demande = true; const d = { code: g.code, ...fiche(m.q) }, i = D.findIndex(x => x.code === g.code); if (i >= 0) D[i] = d; else if (D.length < MAX_DEMANDES) { D.push(d); recu('demande', d); } garder(); change(); return; }
      if (m.k === 'oui' && A().attente.includes(g.code) && /^[0-9a-f]{32}$/.test(m.cle)) { const f = fiche(m.q); A().attente = A().attente.filter(x => x !== g.code); if (a) a.cle = m.cle; else if (A().l.length < MAX_AMIS) A().l.push({ code: g.code, cle: m.cle, neuf: 0, ...f }); garder(); recu('ami', f); dire(g, { k: 'preuve', p: await preuve(m.cle, g.autre, A().code) }); g.n = secret(); dire(g, { k: 'salut', de: A().code, n: g.n }); change(); return; }
      if (!a || !g.sur) return;
      if (m.k === 'etat') { const f = fiche(m.q); g.etat = { ...f, ou: ['partie', 'salon'].includes(m.ou) ? m.ou : 'libre' }; if (['nom', 'perso', 'tenue', 'sur'].some(k => a[k] !== f[k])) { Object.assign(a, f); garder(); } change(); }
      else if (m.k === 'invite' && /^[A-Z]{4}$/.test(m.code)) { if (etat().ou === 'partie') return dire(g, { k: 'occupe' }); if (Date.now() - (g.inv || 0) < 4000) return; g.inv = Date.now(); recu('invite', a, m.code); }
      else if (m.k === 'occupe') recu('occupe', a);
      // Un cadeau : on répond toujours, même s'il est déjà arrivé. L'autre le garde en réserve tant qu'il n'a pas la réponse.
      else if (m.k === 'cadeau' && /^[0-9a-f]{16}$/.test(m.id) && /^[stbvnepxr]\d{1,6}$/.test(m.c)) dire(g, { k: 'merci', id: m.id, r: recu('cadeau', a, m) });
      else if (m.k === 'merci' && /^[0-9a-f]{16}$/.test(m.id)) recu('merci', a, { id: m.id, r: texte(m.r, 8) });
    });
    const fin = () => { if (liens.get(g.code) === g) { liens.delete(g.code); change(); } }; c.on('close', fin); c.on('error', fin); if (code) liens.set(code, g); return g;
  }
  const appeler = code => { const g = liens.get(code); if (g && (g.c.open || Date.now() - g.t < 9000)) return; if (!peer || peer.disconnected || peer.destroyed) return; brancher(peer.connect(PREFIXE + code, { reliable: true, serialization: 'json' }), code); };
  const chercher = () => { for (const a of A().l) appeler(a.code); for (const c of A().attente) appeler(c); };
  async function ouvrir() {
    if (peer || !amisPossibles()) return; statuer('cherche'); let Peer; try { Peer = await chargerPeer(); } catch { statuer('coupe'); return retenter(20); } if (peer) return;
    const p = peer = new Peer(PREFIXE + A().code, window.MP_RELAIS || {}); p.on('open', () => { essais = 0; statuer('ouvert'); chercher(); }); p.on('connection', c => { if (liens.size > MAX_LIENS) return c.on('open', () => c.close()); brancher(c, ''); });
    p.on('error', e => { if (e.type === 'peer-unavailable') { const c = String(e.message).split(PREFIXE)[1]?.slice(0, 8), g = liens.get(c); if (g && !g.c.open) { liens.delete(c); change(); } return; } if (['unavailable-id', 'network', 'server-error', 'socket-error', 'socket-closed', 'browser-incompatible', 'invalid-id'].includes(e.type)) { fermer(); statuer(e.type === 'unavailable-id' ? 'ailleurs' : 'coupe'); retenter(Math.min(120, 12 * 2 ** essais++)); } });
    p.on('disconnected', () => { if (peer === p && !p.destroyed) setTimeout(() => { try { if (peer === p && p.disconnected && !p.destroyed) p.reconnect(); } catch { } }, 3000); });
  }
  const fermer = () => { for (const g of liens.values()) try { g.c.close(); } catch { } liens.clear(); const p = peer; peer = null; try { p?.destroy(); } catch { } }, retenter = s => { clearTimeout(relance); relance = setTimeout(ouvrir, s * 1000); };
  function accepter(code, f) { if (ami(code) || A().l.length >= MAX_AMIS) return; const g = liens.get(code), d = f || A().demandes.find(x => x.code === code); if (!d) return; const mienne = A().attente.includes(code) && A().code > code; A().attente = A().attente.filter(x => x !== code || mienne); if (mienne) return; const a = { code, cle: secret(), neuf: 1, ...fiche(d) }; A().l.push(a); garder(); oublier(code); if (g) dire(g, { k: 'oui', cle: a.cle, q: etat() }); recu('ami', a); change(); }
  const oublier = code => { A().demandes = A().demandes.filter(x => x.code !== code); garder(); change(); }, refuser = code => { A().refus = [...A().refus.filter(c => c !== code), code].slice(-300); oublier(code); };
  addEventListener('pagehide', fermer); addEventListener('pageshow', e => { if (e.persisted) ouvrir(); });
  return {
    ouvrir, chercher, accepter, refuser, statut: () => statut, enLigne: c => { const g = liens.get(c); return g?.sur && g.c.open && frais(g) ? g.etat || { ou: 'libre' } : null; },
    demander(code) { if (code === A().code) return 'C’est ton code à toi.'; if (!bonCode(code)) return 'Un code a 8 lettres, comme BATO-LUNE.'; if (ami(code)) return 'Vous êtes déjà amis.'; A().refus = A().refus.filter(c => c !== code); if (A().demandes.some(d => d.code === code)) { accepter(code); return ''; } if (A().attente.length >= 10) return 'Tu as déjà 10 demandes en attente.'; if (!A().attente.includes(code)) { A().attente.push(code); garder(); } const g = liens.get(code); if (g?.c.open) dire(g, { k: 'demande', q: etat() }); else appeler(code); change(); return ''; },
    annuler(code) { A().attente = A().attente.filter(c => c !== code); garder(); change(); }, retirer(code) { A().l = A().l.filter(a => a.code !== code); const g = liens.get(code); if (g) { liens.delete(code); g.c.close(); } garder(); change(); },
    donner(code, id, c) { const g = liens.get(code); if (!g?.sur || !g.c.open) return false; dire(g, { k: 'cadeau', id, c }); return true; },
    inviter(code, partie) { const g = liens.get(code); if (!g?.sur || !g.c.open) return false; dire(g, { k: 'invite', code: partie }); return true; }, publier() { const q = etat(); for (const g of liens.values()) if (g.sur) dire(g, { k: 'etat', q, ou: q.ou }); }
  };
}
