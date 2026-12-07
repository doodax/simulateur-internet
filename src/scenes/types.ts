// Contrat entre le moteur du récit et une scène.
// Pour brancher une nouvelle scène (ex. la vraie vue « paquet ») : écrire un module qui
// renvoie un objet Scene, puis l'ajouter au registre (src/scenes/index.ts). Le moteur ne change pas.
import type { GlobeScene } from '../globe/globe';
import type { Step } from '../story/fiche';
import type { Panel } from '../ui/panel';

export interface SceneContext {
  globe: GlobeScene;
  layer: HTMLElement; // calque plein écran, au-dessus du globe et sous le panneau, pour les vues rapprochées
  panel: Panel;
  signal: AbortSignal; // annulé dès qu'on quitte l'étape : la scène arrête alors ses animations
  // Attend ms millisecondes ; échoue (AbortError) si on quitte l'étape entre-temps
  wait(ms: number): Promise<void>;
}

export interface Scene {
  // Affiche l'étape. Appelé à chaque étape montrée par cette scène, même deux fois de suite.
  // La promesse se résout quand l'animation d'entrée est finie (le mode lecture attend ce moment).
  enter(step: Step, ctx: SceneContext): Promise<void> | void;
  // Appelé seulement quand l'étape suivante utilise une autre scène : retirer ce qu'on a affiché.
  leave(): void;
}
