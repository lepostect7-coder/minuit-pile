// La saison en cours. À la saison suivante, tout ce que le Pass d'avant contenait arrive tout seul en boutique, sauf les tenues de l'après-pass.
export const SAISON = 1;
// Le prix de quelque chose qui vient d'un Pass : null (introuvable en boutique) tant que sa saison dure.
export const apresSaison = (s, prix) => SAISON > s ? prix : null;
// Quand la saison commence et quand elle finit (à minuit, le soir du dernier jour). Deux mois. [année, mois, jour]
export const DATES = { 1: [[2026, 12, 26], [2027, 2, 26]] };
export const debutSaison = (s = SAISON) => { const [a, m, j] = DATES[s][0]; return new Date(a, m - 1, j); }, finSaison = (s = SAISON) => { const [a, m, j] = DATES[s][1]; return new Date(a, m - 1, j + 1); };
export const enDate = d => `${d.getDate() === 1 ? '1er' : d.getDate()} ${['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'][d.getMonth()]} ${d.getFullYear()}`;
// Le temps qu'il reste : en jours, puis en heures le dernier jour. '' : la saison est finie.
export const resteSaison = (t = new Date(), s = SAISON) => { const h = (finSaison(s) - t) / 36e5; if (h <= 0) return ''; if (h < 24) { const n = Math.max(1, Math.floor(h)); return `${n} heure${n > 1 ? 's' : ''}`; } const n = Math.round((finSaison(s) - new Date(t.getFullYear(), t.getMonth(), t.getDate())) / 864e5) - 1; return `${n} jour${n > 1 ? 's' : ''}`; };
