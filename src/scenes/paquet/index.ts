// Scène « paquet » (niveau 5, vue rapprochée) : la photo chiffrée, découpée en paquets, et un paquet ouvert
// en 4 couches (TCP/IP). La fiche choisit l'évènement (evenement), le point de vue (parametres.pointdevue :
// alice | curieux) et fournit tous les textes (libelles). Aucun texte pédagogique ici.
// Le schéma est dessiné à largeur fixe puis mis à l'échelle pour tenir à droite du panneau (ou au-dessus s'il est en bas).
import ui from '../../../content/ui.json';
import type { Step } from '../../story/fiche';
import { moinsDAnimations, surChangementDeMouvement } from '../../ui/mouvement';
import type { Scene, SceneContext } from '../types';
import { dessiner } from './dessin';
import css from './paquet.css?inline';
import { paquetStyle as s } from './style';

export function createPaquetScene(): Scene {
  let root: HTMLElement | null = null;
  let observer: ResizeObserver | null = null;
  let style: HTMLStyleElement | null = null;

  // Dessine la scène ; renvoie la durée de l'animation d'entrée (en secondes)
  function afficher(step: Step, ctx: SceneContext): number {
    if (!style) {
      style = document.createElement('style');
      style.textContent = css;
      document.head.append(style);
    }
    if (!root) {
      root = document.createElement('div');
      root.className = 'scene-paquet';
      root.style.background = s.fond;
      ctx.layer.append(root);
    }
    const fixe = moinsDAnimations();
    const { html, duree } = dessiner({
      evenement: step.evenement ?? '',
      pointDeVue: step.parametres.pointdevue,
      libelles: step.libelles,
      exemples: step.exemples,
      motExemple: ui.exemple,
    });
    root.dataset.evenement = step.evenement ?? '';
    root.dataset.pointdevue = step.parametres.pointdevue ?? '';
    root.innerHTML = `<div class="pq-cadre${fixe ? ' pq-fixe' : ''}" style="width:${s.largeur}px">${html}</div>`;
    const cadre = root.firstElementChild as HTMLElement;

    // Mise à l'échelle dans la place libre, sans dépasser s.echelleMax ; le schéma y est centré
    const layout = () => {
      if (!root) return;
      const left = ctx.panel.coverLeft();
      const libreW = Math.max(root.clientWidth * 0.35, root.clientWidth - left - 2 * s.marge);
      const libreH = Math.max(root.clientHeight * 0.35, root.clientHeight - ctx.panel.coverBottom() - 2 * s.marge);
      const k = Math.min(s.echelleMax, libreW / cadre.offsetWidth, libreH / cadre.offsetHeight);
      const x = left + s.marge + (libreW - cadre.offsetWidth * k) / 2;
      const y = s.marge + (libreH - cadre.offsetHeight * k) / 2;
      cadre.style.transform = `translate(${x}px, ${y}px) scale(${k})`;
    };
    observer?.disconnect();
    observer = new ResizeObserver(layout);
    observer.observe(root);
    layout();
    return fixe ? 0 : duree;
  }

  return {
    async enter(step, ctx) {
      ctx.globe.setRendering(false); // inutile de dessiner le globe sous un fond opaque
      const duree = afficher(step, ctx);
      // Le réglage « réduire les animations » peut changer en cours de présentation : on redessine
      // (dans l'état final si le réglage est actif ; l'écouteur disparaît quand on quitte l'étape)
      surChangementDeMouvement(() => root && afficher(step, ctx), ctx.signal);
      if (duree > 0) await ctx.wait(duree * 1000);
    },
    leave() {
      observer?.disconnect();
      observer = null;
      root?.remove();
      root = null;
    },
  };
}
