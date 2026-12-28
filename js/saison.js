// La saison en cours. À la saison suivante, tout ce que le Pass d'avant contenait arrive tout seul en boutique, sauf les tenues de l'après-pass.
export const SAISON = 1;
// Le prix de quelque chose qui vient d'un Pass : null (introuvable en boutique) tant que sa saison dure.
export const apresSaison = (s, prix) => SAISON > s ? prix : null;
