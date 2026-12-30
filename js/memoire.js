// La sauvegarde. Trois endroits (quatre dans l'appli, avec la mémoire du téléphone), pour qu'un navigateur qui oublie ou qui plante ne fasse rien perdre :
//  - la mémoire simple du navigateur, lue tout de suite ;
//  - une base dans le navigateur (IndexedDB), écrite pour de bon même si la page plante juste après ;
//  - sur la page de test, le rangement privé de Claude, un par personne.
// Au démarrage, la plus récente gagne.
import { surClaude } from './reseau.js';
import { lireTelephone, ecrireTelephone } from './appli.js';
const CLE = 'minuitpile', limite = (p, ms, sinon = undefined) => Promise.race([Promise.resolve(p).catch(() => sinon), new Promise(r => setTimeout(() => r(sinon), ms))]);
const lireLocal = () => { try { return localStorage.getItem(CLE) || ''; } catch { return ''; } }, age = s => { try { return JSON.parse(s).quand || 1; } catch { return 0; } };

let base; const ouvrirBase = () => base ??= new Promise((ok, non) => { const r = indexedDB.open(CLE, 1); r.onupgradeneeded = () => r.result.createObjectStore('s'); r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => non(r.error); });
const lireBase = async () => { const b = await ouvrirBase(); return new Promise((ok, non) => { const r = b.transaction('s').objectStore('s').get('moi'); r.onsuccess = () => ok(typeof r.result === 'string' ? r.result : ''); r.onerror = () => non(r.error); }); };
const ecrireBase = async s => { try { (await ouvrirBase()).transaction('s', 'readwrite').objectStore('s').put(s, 'moi'); } catch { } };

let fiche = null, sur = false, aEcrire = '', occupe = false; // sur : on sait ce que Claude garde, on peut donc écrire par-dessus.
async function lireClaude() {
  const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]), id = await user?.id(); if (!db || !id) return '';
  fiche = db.doc(`data/users/${id}/sauvegarde`); const s = await fiche.get(); if (s.metadata?.fromCache && !s.exists) return null; return s.exists ? String(s.data().s || '') : '';
}
async function versClaude() { if (!sur || !fiche || occupe || !aEcrire) return; occupe = true; const s = aEcrire; aEcrire = ''; try { await fiche.set({ s }); } catch { } setTimeout(() => { occupe = false; versClaude(); }, 3000); }

// Renvoie la meilleure sauvegarde. tard : appelé si celle de Claude arrive après le départ, alors qu'on n'avait rien.
export async function retrouver(tard) {
  try { navigator.storage?.persist?.().catch(() => { }); } catch { }
  const a = lireLocal(), b = await limite(lireBase(), 900, '') || ''; let s = age(b) > age(a) ? b : a; const t = await limite(lireTelephone(), 1500, '') || ''; if (age(t) > age(s)) s = t;
  if (surClaude()) { const p = lireClaude().catch(() => null); if (s) p.then(r => { sur = r !== null && !!fiche; versClaude(); }); else { let parti = false; const r = await limite(p.then(r => { if (parti && r) tard(r, () => { sur = true; }); else if (r !== null) sur = !!fiche; return r; }), 7000); parti = true; if (r) s = r; } }
  return s;
}
let figee = false; export function ranger(o) { if (figee) return; const s = JSON.stringify({ ...o, quand: Date.now() }); try { localStorage.setItem(CLE, s); } catch { } ecrireBase(s); ecrireTelephone(s); aEcrire = s; versClaude(); }

// La partie en un texte à copier, pour changer d'appareil sans compte. Compressée quand l'appareil sait le faire.
const passer = async (o, T) => new Uint8Array(await new Response(new Blob([o]).stream().pipeThrough(T)).arrayBuffer());
export async function enTexte() {
  let o = new TextEncoder().encode(lireLocal() || await lireBase()), n = 0; if (globalThis.CompressionStream) { o = await passer(o, new CompressionStream('gzip')); n = 1; }
  let b = ''; for (let i = 0; i < o.length; i += 8192) b += String.fromCharCode(...o.subarray(i, i + 8192)); return `12H${n}.${btoa(b)}.`;
}
// Renvoie la partie contenue dans le texte, ou null s'il est abîmé ou incomplet. Le point final prouve que la fin a bien été copiée.
export async function depuisTexte(t) {
  try { const m = /12H([01])\.([A-Za-z0-9+/=]+)\./.exec(String(t).slice(0, 400000).replace(/\s+/g, '')); if (!m) return null; let o = Uint8Array.from(atob(m[2]), c => c.charCodeAt(0)); if (m[1] === '1') o = await passer(o, new DecompressionStream('gzip')); const g = JSON.parse(new TextDecoder().decode(o)); return g && typeof g === 'object' && !Array.isArray(g) && g.quand > 0 ? g : null; } catch { return null; }
}
// Remplace la partie de cet appareil. Plus rien d'autre ne s'écrit ensuite : la page doit être relancée.
export async function remplacer(g) { ranger(g); figee = true; await new Promise(r => setTimeout(r, 1600)); }
