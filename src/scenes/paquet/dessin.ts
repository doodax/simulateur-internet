// Dessin de la scène « paquet » en HTML/CSS (schéma surtout textuel) avec des icônes SVG.
// Aucun texte pédagogique ici : tout vient des libellés de la fiche (champ « libelles »).
// Les animations sont des animations CSS (paquet.css) dont chaque délai est fixé ici d'après style.ts ;
// avec « réduire les animations », la scène est dessinée directement dans son état final (classe pq-fixe).
import { VIGNETTE, vignetteFormes } from '../vignette';
import { paquetStyle as s } from './style';

export interface Entree {
  evenement: string;
  pointDeVue?: string; // alice | curieux
  libelles: Record<string, string>;
  exemples: string[]; // clés de libelles qui sont des exemples illustratifs
  motExemple: string; // « exemple » (content/ui.json)
}

const echapper = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const cadenas = (couleur: string) =>
  `<svg class="pq-cadenas-icone" viewBox="0 0 24 24" fill="none" stroke="${couleur}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`;

// Animation : délai et durée en variables CSS lues par paquet.css
const quand = (debut: number, duree = 0.5) => `--delai:${debut.toFixed(2)}s;--duree:${duree.toFixed(2)}s`;
const fond = (c: typeof s.chiffre) => `background:repeating-linear-gradient(45deg,${c.fond} 0 8px,${c.hachure} 8px 16px)`;

export function dessiner(e: Entree): { html: string; duree: number } {
  const exemples = new Set(e.exemples);
  // Texte d'un libellé ; un exemple illustratif est signalé comme tel : « … (exemple) »
  const t = (cle: string) =>
    `${echapper(e.libelles[cle] ?? '')}${exemples.has(cle) ? ` <span class="pq-exemple">(${echapper(e.motExemple)})</span>` : ''}`;
  const tp = s.temps;

  // Étape 2 : la vignette rétrécit (sa taille affichée diminue), se brouille, un cadenas apparaît
  if (e.evenement === 'compression-chiffrement') {
    const c = tp.compression;
    const h = (s.vignette.largeur * VIGNETTE.hauteur) / VIGNETTE.largeur;
    return {
      duree: c.fin + tp.marge,
      html: `
      <div class="pq-photo">
        <div class="pq-vignette-zone" style="width:${s.vignette.largeur}px;height:${h}px">
          <div class="pq-vignette" style="--fin:${s.vignette.reduction};${quand(...c.reduction)}">
            <div class="pq-flou" style="${quand(...c.flou)}">
              <svg viewBox="0 0 ${VIGNETTE.largeur} ${VIGNETTE.hauteur}" width="${s.vignette.largeur}" height="${h}" aria-hidden="true">${vignetteFormes}</svg>
            </div>
          </div>
          <div class="pq-cadenas" style="${quand(...c.cadenas)}">${cadenas(s.chiffre.cadenas)}</div>
        </div>
        <div class="pq-taille">
          <span class="pq-taille-avant" style="${quand(...c.reduction)}">${t('photo-taille-avant')}</span>
          <span class="pq-taille-apres" style="${quand(...c.reduction)}">${t('photo-taille-apres')}</span>
        </div>
        <div class="pq-legende" style="${quand(...c.legende)}">${t('photo-chiffree')}</div>
      </div>`,
    };
  }

  const decoupe = e.evenement === 'decoupage';
  const curieux = e.pointDeVue === 'curieux';

  // Étape 3 : la photo chiffrée se découpe en paquets ; l'un d'eux est mis en avant
  let bandeau = '';
  if (decoupe) {
    const d = tp.decoupage;
    const pas = s.tuile.largeur + s.tuile.ecart;
    const tuiles = Array.from({ length: s.tuiles }, (_, i) => {
      const dx = -(i - (s.tuiles - 1) / 2) * pas; // au départ, les paquets sont superposés au centre
      const vedette = i === s.vedette;
      const style = `${quand(d.ecart[0] + i * d.pasTuile, d.ecart[1])};--dx:${dx}px;width:${s.tuile.largeur}px;height:${s.tuile.hauteur}px;${fond(s.chiffre)}`;
      const mise = vedette ? ` style="${quand(...d.vedette)}"` : '';
      return `<div class="pq-tuile${vedette ? ' pq-vedette' : ''}" style="${style}"><span class="pq-tuile-contour"${mise}></span>${cadenas(s.chiffre.cadenas)}</div>`;
    }).join('');
    const hBloc = 60;
    bandeau = `
      <div class="pq-bandeau">
        <div class="pq-rangee" style="height:${hBloc}px">
          <div class="pq-bloc-chiffre" style="${quand(...d.bloc)}">
            <div class="pq-flou pq-flou-fixe"><svg viewBox="0 0 ${VIGNETTE.largeur} ${VIGNETTE.hauteur}" width="${(hBloc * VIGNETTE.largeur) / VIGNETTE.hauteur}" height="${hBloc}" aria-hidden="true">${vignetteFormes}</svg></div>
            <div class="pq-cadenas pq-cadenas-fixe">${cadenas(s.chiffre.cadenas)}</div>
          </div>
          ${tuiles}
        </div>
        <div class="pq-total" style="${quand(...d.total)}">${t('decoupage-total')}</div>
      </div>`;
  }

  // Les 4 couches emboîtées, de la plus extérieure (1) à la plus intérieure (4) ; elles apparaissent de l'intérieur vers l'extérieur
  const debut = decoupe ? tp.decoupage.couches : tp.couches.depart;
  const delaiCouche = (n: number) => debut + (4 - n) * tp.pasCouche; // n : 1 à 4
  const finCouches = delaiCouche(1) + tp.dureeCouche;
  const badge = (n: number) => {
    if (!curieux) return '';
    const lisible = n < 4;
    return `<span class="pq-badge" style="${quand(finCouches + tp.couches.badges, 0.4)};color:${lisible ? s.lisible : s.illisible};border-color:${lisible ? s.lisible : s.illisible}">${t(lisible ? 'lisible' : 'illisible')}</span>`;
  };
  const entete = (n: number, detail: boolean) =>
    `<header><span class="pq-titre">${t(`couche${n}-titre`)}</span>${badge(n)}${detail ? `<span class="pq-detail">${t(`couche${n}-detail`)}</span>` : ''}</header>`;
  const couche = (n: number, interieur: string) => {
    const c = s.couches[n - 1];
    return `<section class="pq-couche pq-couche${n}" style="${quand(delaiCouche(n), tp.dureeCouche)};--fond:${c.fond};--bordure:${c.bordure}">${entete(n, n < 4)}${interieur}</section>`;
  };
  const contenu = curieux
    ? `<div class="pq-contenu" style="${quand(delaiCouche(4), tp.dureeCouche)}"><div class="pq-morceau${decoupe ? ' pq-vedette' : ''}" style="${fond(s.chiffre)}">${cadenas(s.chiffre.cadenas)}</div>
        <div class="pq-texte-chiffre"><div class="pq-octets">${t('couche4-octets')}</div><div>${t('couche4-contenu-curieux')}</div></div></div>`
    : `<div class="pq-contenu" style="${quand(delaiCouche(4), tp.dureeCouche)}"><div class="pq-morceau pq-vedette" style="${fond(s.chiffre)}">${cadenas(s.chiffre.cadenas)}</div>
        <div class="pq-texte-chiffre"><div>${t('couche4-contenu-alice')}</div></div></div>`;
  const couches = couche(1, couche(2, couche(3, couche(4, contenu))));

  const duree = (curieux ? finCouches + tp.couches.badges + 0.4 : finCouches) + tp.marge;
  return { duree, html: `${bandeau}<div class="pq-couches">${couches}</div>` };
}
