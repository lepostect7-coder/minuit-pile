// Les codes cadeaux : on écrit un mot dans la boutique, onglet Code, et on reçoit quelque chose.
// Ce fichier est public : on n'y met jamais le mot lui-même, seulement son empreinte (outils/code.mjs la calcule).
// h : l'empreinte. du, au : premier et dernier jour, compris, à l'heure du joueur ('2027-01-15'). Sans date : toujours. l : les cadeaux.
// Les cadeaux : P500 pièces, G200 Gongs, L5 tickets, s14 skin, t tenue (skin * 128 + tenue), b bannière, v cinématique, n surnom, e emote, normal ou premium pour le Pass.
// boite : le cadeau arrive dans un paquet à ouvrir, un paquet par cadeau (pièces, Gongs, skin, tenue, bannière, cinématique, surnom ou emote).
export const CODES = [
  { h: '180cc557c0a6c82a0981703112e36bc32d07f2bfe656f6b44c83a9753b692076', l: ['G2000'], boite: true },
];
export const propreCode = s => String(s || '').normalize('NFD').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 24);
export const empreinte = async mot => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('minuit-pile/' + mot)))].map(b => b.toString(16).padStart(2, '0')).join('');
const jourLocal = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
// Le code trouvé, avec son état : 'ok', 'tot' ou 'fini'. Rien si le mot n'existe pas.
export async function chercherCode(mot, liste = CODES, quand = new Date()) { if (!liste.length) return null; const h = await empreinte(mot), q = liste.find(c => c.h === h), j = jourLocal(quand); return q ? { ...q, etat: q.au && j > q.au ? 'fini' : q.du && j < q.du ? 'tot' : 'ok' } : null; }
