// Écran provisoire des vues rapprochées pas encore écrites (aujourd'hui : la scène « paquet ») :
// fond sobre, titre de l'étape et mention « Vue à venir ». Le globe est mis en pause dessous.
import ui from '../../content/ui.json';
import type { Scene } from './types';

export function createPlaceholderScene(): Scene {
  let root: HTMLElement | null = null;

  return {
    enter(step, ctx) {
      ctx.globe.setRendering(false); // inutile de dessiner le globe sous un écran opaque
      if (!root) {
        root = document.createElement('div');
        root.className = 'scene-placeholder';
        ctx.layer.append(root);
      }
      const title = document.createElement('h1');
      title.textContent = step.titre;
      const note = document.createElement('p');
      note.textContent = ui.comingSoon;
      root.replaceChildren(title, note);
    },
    leave() {
      root?.remove();
      root = null;
    },
  };
}
