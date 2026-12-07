// Scène « lieu » (niveau 4, vue rapprochée) : la pièce où se trouve le téléphone (café, hôtel).
// La fiche choisit la variante (parametres.lieu), le sens des paquets (parametres.paquets),
// les objets dessinés (objets), leurs étiquettes (etiquettes) et un évènement d'entrée (evenement).
// Aucun texte pédagogique ici : les étiquettes viennent de la fiche, les libellés de content/ui.json.
import ui from '../../../content/ui.json';
import type { Scene } from '../types';
import { ANCRE_PHOTO, ANCRES, CADRE, dessiner, type Ancre, type Lieu, type Paquets } from './dessin';
import css from './lieu.css?inline';
import { lieuStyle as s } from './style';

// Réglage « réduire les animations » du système (Windows : Paramètres > Accessibilité > Effets visuels)
const moinsDAnimations = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
      const photo = step.evenement === 'photo-apparait';
      root.dataset.lieu = lieu;
      root.innerHTML = dessiner({
        lieu,
        objets: step.objets,
        paquets: step.parametres.paquets as Paquets,
        photo,
        immobile: moinsDAnimations(),
      });
      const svg = root.querySelector('svg')!;

      const poser = (className: string, texte: string, ancre: Ancre) => {
        const el = document.createElement('div');
        el.className = className;
        el.textContent = texte;
        el.style.setProperty('--decalage', ancre.decalage);
        root!.append(el);
        return { el, ancre };
      };
      const labels = Object.entries(step.etiquettes).map(([objet, texte]) => {
        const label = poser('lieu-label', texte, ANCRES[objet]);
        label.el.dataset.objet = objet;
        Object.assign(label.el.style, {
          background: s.etiquette.fond,
          color: s.etiquette.texte,
          borderColor: s.etiquette.bordure[objet] ?? s.etiquette.texte,
        });
        return label;
      });
      if (photo) {
        const n = Math.max(...step.copies);
        const badge = poser('lieu-badge', ui.photoCopies.replace('{n}', String(n)), ANCRE_PHOTO);
        Object.assign(badge.el.style, { background: s.pastillePhoto.fond, color: s.pastillePhoto.texte });
        labels.push(badge);
      }

      // Le SVG couvre tout l'écran (mur et sol continus, même derrière le panneau). Le cadrage agrandit
      // la partie utile du dessin (CADRE) pour remplir la place libre — à droite du panneau, ou au-dessus
      // s'il est en bas (petits écrans) — et l'y centre. Les étiquettes suivent l'échelle du dessin.
      const layout = () => {
        if (!root) return;
        const w = root.clientWidth;
        const h = root.clientHeight;
        const left = ctx.panel.coverLeft();
        // Sur petit écran, un long panneau peut couvrir presque toute la hauteur : le dessin garde
        // au moins une part de l'écran (le panneau le recouvre alors en partie)
        const libreW = Math.max(w * s.partMinimale, w - left - 2 * s.marge);
        const libreH = Math.max(h * s.partMinimale, h - ctx.panel.coverBottom() - 2 * s.marge);
        const k = Math.min(libreW / CADRE.largeur, libreH / CADRE.hauteur);
        // Position à l'écran du point (0, 0) du repère du dessin
        const ox = left + s.marge + (libreW - CADRE.largeur * k) / 2 - CADRE.x * k;
        const oy = s.marge + (libreH - CADRE.hauteur * k) / 2 - CADRE.y * k;
        svg.setAttribute('viewBox', `${-ox / k} ${-oy / k} ${w / k} ${h / k}`);
        const taille = Math.min(s.etiquette.max, Math.max(s.etiquette.min, s.etiquette.taille * k));
        for (const { el, ancre } of labels) {
          el.style.left = `${ox + k * ancre.x}px`;
          el.style.top = `${oy + k * ancre.y}px`;
          el.style.fontSize = `${taille}px`;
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
