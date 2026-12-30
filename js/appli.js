// Le pont avec le téléphone, quand le jeu tourne dans l'appli iPhone ou Android. Sur le site, tout ça ne fait rien.
export const dansAppli = () => !!globalThis.Capacitor?.isNativePlatform?.();
export const SITE = 'https://lepostect7-coder.github.io/minuit-pile/'; // L'adresse des invitations : dans l'appli, l'adresse de la page ne mène nulle part.
const outils = {}, outil = nom => outils[nom] ??= globalThis.Capacitor.registerPlugin(nom);

// La sauvegarde de l'appli, dans la mémoire du téléphone lui-même : iOS peut vider celle du navigateur, pas celle-ci.
export const lireTelephone = async () => dansAppli() ? (await outil('Preferences').get({ key: 'minuitpile' })).value || '' : '';
let aEcrire = '', minuteur = 0; const ecrire = () => { clearTimeout(minuteur); minuteur = 0; const s = aEcrire; aEcrire = ''; if (s) outil('Preferences').set({ key: 'minuitpile', value: s }).catch(() => { }); };
export function ecrireTelephone(s) { if (!dansAppli()) return; aEcrire = s; minuteur ||= setTimeout(ecrire, 700); }

// Partager un texte, un lien ou une vidéo. Renvoie true si une fenêtre de partage s'est ouverte, même refermée sans rien envoyer.
export async function partager({ titre, texte, url, fichier }) {
  if (dansAppli()) {
    let files; if (fichier) { const b64 = await new Promise((ok, non) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = non; r.readAsDataURL(fichier); }); files = [(await outil('Filesystem').writeFile({ path: fichier.name, data: b64, directory: 'CACHE' })).uri]; }
    try { await outil('Share').share({ title: titre, dialogTitle: titre, ...(texte && { text: texte }), ...(url && { url }), ...(files && { files }) }); } catch (e) { if (!/cancel/i.test(e?.message || '')) throw e; } return true;
  }
  const q = { title: titre, ...(texte && { text: texte }), ...(url && { url }), ...(fichier && { files: [fichier] }) };
  if (!navigator.share || (fichier && !navigator.canShare?.({ files: [fichier] }))) return false;
  try { await navigator.share(q); } catch (e) { if (e.name !== 'AbortError') return false; } return true;
}

// Une petite secousse : LIGHT, MEDIUM ou HEAVY.
export function vibrer(force = 'MEDIUM') { if (dansAppli()) outil('Haptics').impact({ style: force }).catch(() => { }); }

// retour : le bouton retour d'Android ; il renvoie false quand il n'y a plus rien à fermer. pause : l'appli passe derrière.
export function brancherAppli({ retour, pause }) {
  if (!dansAppli()) return; document.documentElement.classList.add('appli'); const A = outil('App');
  A.addListener('backButton', () => { if (!retour()) A.minimizeApp().catch(() => { }); });
  A.addListener('appStateChange', e => { pause(!e.isActive); if (!e.isActive) ecrire(); });
}
