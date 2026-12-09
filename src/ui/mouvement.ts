// Réglage « réduire les animations » du système (Windows : Paramètres > Accessibilité > Effets visuels).
// Partagé par le globe et la scène « lieu » : avec ce réglage, plus de mouvement continu.
const requete = window.matchMedia('(prefers-reduced-motion: reduce)');

// Vrai si l'utilisateur demande moins d'animations (valeur à jour, le réglage peut changer en cours de route)
export const moinsDAnimations = () => requete.matches;

// Appelle rappel quand le réglage change ; l'écouteur disparaît quand le signal est annulé
export function surChangementDeMouvement(rappel: () => void, signal?: AbortSignal) {
  requete.addEventListener('change', rappel, { signal });
}
