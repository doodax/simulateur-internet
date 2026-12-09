// Scène « lieu » (niveau 4, vue rapprochée) : la pièce où se trouve le téléphone (café, hôtel).
// La fiche choisit la variante (parametres.lieu), le sens des paquets (parametres.paquets),
// les objets dessinés (objets), leurs étiquettes (etiquettes) et un évènement d'entrée (evenement).
// Aucun texte pédagogique ici : les étiquettes viennent de la fiche, les libellés de content/ui.json.
import ui from '../../../content/ui.json';
import type { Step } from '../../story/fiche';
import { moinsDAnimations, surChangementDeMouvement } from '../../ui/mouvement';
import type { Scene, SceneContext } from '../types';
import {
  ANCRE_PHOTO,
  ANCRES,
  decalage,
  dessiner,
  SOL_Y,
  zonesDe,
  type Ancre,
  type Lieu,
  type Paquets,
  type Zone,
} from './dessin';
import css from './lieu.css?inline';
import { lieuStyle as s } from './style';

export function createLieuScene(): Scene {
  let root: HTMLElement | null = null;
  let observer: ResizeObserver | null = null;
  let style: HTMLStyleElement | null = null;

  function afficher(step: Step, ctx: SceneContext) {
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
      el.style.setProperty('--decalage', decalage(ancre));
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

    const zones = zonesDe(step.objets, lieu);
    const taillePolice = (k: number) => Math.min(s.etiquette.max, Math.max(s.etiquette.min, s.etiquette.taille * k));

    // Boîte englobante (repère du dessin) de ce qui doit rester visible : objets, décor qui identifie le lieu,
    // ligne de sol, et étiquettes mesurées à l'échelle k (leur taille en px est bornée, pas proportionnelle)
    const boite = (k: number): Zone => {
      const b: Zone = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: SOL_Y };
      const ajouter = (z: Zone) => {
        b.x0 = Math.min(b.x0, z.x0);
        b.y0 = Math.min(b.y0, z.y0);
        b.x1 = Math.max(b.x1, z.x1);
        b.y1 = Math.max(b.y1, z.y1);
      };
      zones.forEach(ajouter);
      for (const { el, ancre } of labels) {
        el.style.fontSize = `${taillePolice(k)}px`;
        const largeur = el.offsetWidth / k;
        const hauteur = el.offsetHeight / k;
        const x0 = ancre.x + ancre.ax * largeur;
        const y0 = ancre.y + ancre.ay * hauteur;
        ajouter({ x0, y0, x1: x0 + largeur, y1: y0 + hauteur });
      }
      return b;
    };

    // Le SVG couvre tout l'écran (mur et sol continus, même derrière le panneau). Le cadrage agrandit
    // ce qui doit rester visible (boite) pour remplir la place libre — à droite du panneau, ou au-dessus
    // s'il est en bas (petits écrans) —, sans dépasser s.echelleMax, et l'y centre. Le reste du décor
    // (fenêtre, comptoir, tables) peut être coupé ou passer derrière le panneau.
    const layout = () => {
      if (!root) return;
      const w = root.clientWidth;
      const h = root.clientHeight;
      const left = ctx.panel.coverLeft();
      // Sur petit écran, un long panneau peut couvrir presque toute la hauteur : le dessin garde
      // au moins une part de l'écran (le panneau le recouvre alors en partie)
      const libreW = Math.max(w * s.partMinimale, w - left - 2 * s.marge);
      const libreH = Math.max(h * s.partMinimale, h - ctx.panel.coverBottom() - 2 * s.marge);
      const echelle = (b: Zone) => Math.min(s.echelleMax, libreW / (b.x1 - b.x0), libreH / (b.y1 - b.y0));

      // Les étiquettes dépendent de l'échelle et l'échelle des étiquettes : quelques passes suffisent
      let k = 1;
      for (let i = 0; i < 6; i++) {
        const suivant = echelle(boite(k));
        const stable = Math.abs(suivant - k) < 0.002;
        k = suivant;
        if (stable) break;
      }
      const b = boite(k);
      k = Math.min(k, echelle(b)); // garantie finale : tout tient dans la place libre

      // Position à l'écran du point (0, 0) du repère du dessin
      const ox = left + s.marge + (libreW - (b.x1 - b.x0) * k) / 2 - b.x0 * k;
      const oy = s.marge + (libreH - (b.y1 - b.y0) * k) / 2 - b.y0 * k;
      svg.setAttribute('viewBox', `${-ox / k} ${-oy / k} ${w / k} ${h / k}`);
      for (const { el, ancre } of labels) {
        el.style.left = `${ox + k * ancre.x}px`;
        el.style.top = `${oy + k * ancre.y}px`;
        el.style.fontSize = `${taillePolice(k)}px`;
      }
    };
    observer?.disconnect();
    observer = new ResizeObserver(layout);
    observer.observe(root);
    layout();
  }

  return {
    enter(step, ctx) {
      ctx.globe.setRendering(false); // inutile de dessiner le globe sous un décor opaque
      afficher(step, ctx);
      // Le réglage « réduire les animations » peut changer pendant la présentation : on redessine la scène
      // (l'écouteur disparaît quand on quitte l'étape)
      surChangementDeMouvement(() => root && afficher(step, ctx), ctx.signal);
    },
    leave() {
      observer?.disconnect();
      observer = null;
      root?.remove();
      root = null;
    },
  };
}
