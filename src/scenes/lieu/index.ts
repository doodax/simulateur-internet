// Scène « lieu » (niveau 4, vue rapprochée) : la pièce où se trouve le téléphone (café, hôtel).
// La fiche choisit la variante (parametres.lieu), le sens des paquets (parametres.paquets),
// les objets dessinés (objets) et leurs étiquettes (etiquettes). Aucun texte n'est écrit ici.
import type { Scene } from '../types';
import { ANCRES, dessiner, HAUTEUR, LARGEUR, type Lieu, type Paquets } from './dessin';
import css from './lieu.css?inline';
import { lieuStyle as s } from './style';

export function createLieuScene(): Scene {
  let root: HTMLElement | null = null;
  let observer: ResizeObserver | null = null;
  let style: HTMLStyleElement | null = null;

  return {
    enter(step, ctx) {
      ctx.globe.setRendering(false); // inutile de dessiner le globe sous un décor opaque
      if (!style) {
        style = document.createElement('style');
        style.textContent = css;
        document.head.append(style);
      }
      if (!root) {
        root = document.createElement('div');
        root.className = 'scene-lieu';
        root.style.background = s.mur;
        ctx.layer.append(root);
      }
      const lieu = step.parametres.lieu as Lieu;
      root.dataset.lieu = lieu;
      root.innerHTML = dessiner(lieu, step.objets, step.parametres.paquets as Paquets);
      const svg = root.querySelector('svg')!;

      const labels = Object.entries(step.etiquettes).map(([objet, texte]) => {
        const label = document.createElement('div');
        label.className = 'lieu-label';
        label.dataset.objet = objet;
        label.textContent = texte;
        Object.assign(label.style, {
          background: s.etiquette.fond,
          color: s.etiquette.texte,
          borderColor: s.etiquette.bordure[objet] ?? s.etiquette.texte,
          transform: ANCRES[objet].decalage,
        });
        root!.append(label);
        return { label, ancre: ANCRES[objet] };
      });

      // Le SVG couvre tout l'écran (mur et sol continus, même derrière le panneau) ; le cadrage place
      // le dessin dans la place libre : à droite du panneau, ou au-dessus s'il est en bas (petits écrans).
      // Les étiquettes suivent l'échelle du dessin.
      const layout = () => {
        if (!root) return;
        const w = root.clientWidth;
        const h = root.clientHeight;
        const left = ctx.panel.coverLeft();
        const libreW = w - left;
        const libreH = left > 0 ? h : h * s.hauteurPetitEcran;
        const k = Math.min(libreW / LARGEUR, libreH / HAUTEUR);
        const ox = left + (libreW - LARGEUR * k) / 2; // coin du dessin à l'écran, centré horizontalement
        const oy = libreH - HAUTEUR * k; // posé en bas de la place libre
        svg.setAttribute('viewBox', `${-ox / k} ${-oy / k} ${w / k} ${h / k}`);
        const taille = Math.min(s.etiquette.max, Math.max(s.etiquette.min, s.etiquette.taille * k));
        for (const { label, ancre } of labels) {
          label.style.left = `${ox + k * ancre.x}px`;
          label.style.top = `${oy + k * ancre.y}px`;
          label.style.fontSize = `${taille}px`;
        }
      };
      observer?.disconnect();
      observer = new ResizeObserver(layout);
      observer.observe(root);
      layout();
    },
    leave() {
      observer?.disconnect();
      observer = null;
      root?.remove();
      root = null;
    },
  };
}
