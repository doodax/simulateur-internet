// Lecture et vérification des fiches d'étape (content/steps/*.md).
// Module sans dépendance au navigateur : utilisé par l'application ET par le build
// (vite.config.ts), pour que `npm run build` échoue si une fiche est invalide.
//
// Format d'une fiche : un en-tête YAML entre deux lignes « --- », puis le texte explicatif.
// Le texte est découpé en paragraphes (lignes vides) ; les commentaires <!-- … --> sont retirés
// à l'affichage mais restent dans la fiche pour la relecture.
import { load } from 'js-yaml';

export type Vue = 'globe' | 'rapprochee';

export interface CameraTarget {
  lat: number;
  lng: number;
  altitude: number; // en rayons de globe
}

export interface Step {
  fichier: string; // nom du fichier, pour les messages d'erreur
  etape: number; // numéro dans le scénario (0 à 10) ; plusieurs fiches peuvent avoir le même
  titre: string;
  niveau: number; // niveau de zoom, 1 à 5
  vue: Vue;
  scene: string; // nom de la scène qui affiche l'étape (voir SCENES)
  parametres: Record<string, string>; // propres à la scène (ex. lieu, personne)
  camera?: CameraTarget; // obligatoire pour une vue globe
  trajet: {
    visibles: string[]; // segments affichés (ids de content/route.json, ou « satellite »)
    evidence: string[]; // parmi les visibles : ceux mis en évidence (les autres sont estompés)
    revelation?: 'suivre'; // apparition segment par segment, la caméra suit chaque segment
  };
  lieux: string[]; // ids de content/places.json
  vocabulaire: string[]; // ids de content/glossary.json
  copies: number[]; // numéros des copies de la photo créées à cette étape (fil rouge)
  fait?: string;
  source?: { label: string; url: string };
  simplification?: string;
  duree?: number; // secondes passées sur l'étape en mode lecture
  texte: string[]; // paragraphes du texte explicatif
}

// Scènes connues et leurs paramètres obligatoires.
// Une scène connue mais pas encore écrite s'affiche avec l'écran provisoire « Vue à venir ».
export const SCENES: Record<string, { vue: Vue; parametres: string[] }> = {
  globe: { vue: 'globe', parametres: [] },
  lieu: { vue: 'rapprochee', parametres: ['lieu', 'personne'] },
  paquet: { vue: 'rapprochee', parametres: [] },
};

// Id de l'arc « idée reçue » de l'étape 0, utilisable dans « trajet.visibles »
export const SATELLITE_ID = 'satellite';

// Ce que les fiches ont le droit de citer
export interface Known {
  segments: string[];
  places: string[];
  glossary: string[];
}

const KEYS = [
  'etape', 'titre', 'niveau', 'vue', 'scene', 'parametres', 'camera', 'trajet', 'lieux',
  'vocabulaire', 'copies', 'fait', 'source', 'simplification', 'duree',
];

const FRONT_MATTER = /^﻿?---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n([\s\S]*))?$/;

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);

// Texte explicatif : commentaires retirés, paragraphes séparés par une ligne vide
export function paragraphs(body: string): string[] {
  return body
    .replace(/<!--[\s\S]*?-->/g, '')
    .split(/\r?\n[ \t]*\r?\n/)
    .map((p) => p.split(/\r?\n/).map((l) => l.trim()).join(' ').trim())
    .filter(Boolean)
    .map(frenchSpaces);
}

// Espace insécable devant « : ; ! ? » et à l'intérieur des guillemets « », pour qu'aucune
// ponctuation ne se retrouve seule en début de ligne
export function frenchSpaces(text: string): string {
  return text.replace(/ ([:;!?»])/g, ' $1').replace(/« /g, '« ');
}

export function parseStep(fichier: string, raw: string, known: Known): { step?: Step; errors: string[] } {
  const errors: string[] = [];
  const err = (msg: string) => errors.push(`${fichier} : ${msg}`);

  const match = FRONT_MATTER.exec(raw);
  if (!match) {
    err('l\'en-tête doit commencer à la première ligne par « --- » et finir par une ligne « --- ».');
    return { errors };
  }
  let head: unknown;
  try {
    head = load(match[1], { filename: fichier });
  } catch (e) {
    err(`en-tête YAML illisible : ${(e as Error).message}`);
    return { errors };
  }
  if (!isObj(head)) {
    err('l\'en-tête doit être une liste de champs « nom: valeur ».');
    return { errors };
  }

  for (const key of Object.keys(head)) {
    if (!KEYS.includes(key)) err(`champ inconnu « ${key} » (champs possibles : ${KEYS.join(', ')}).`);
  }

  const str = (key: string, required: boolean): string | undefined => {
    const v = head[key];
    if (v === undefined || v === null) {
      if (required) err(`champ « ${key} » manquant.`);
      return undefined;
    }
    if (typeof v !== 'string' || !v.trim()) {
      err(`« ${key} » doit être un texte non vide.`);
      return undefined;
    }
    return v.trim();
  };
  const num = (v: unknown, label: string): number | undefined => {
    if (typeof v !== 'number' || !Number.isFinite(v)) {
      err(`« ${label} » doit être un nombre.`);
      return undefined;
    }
    return v;
  };
  const list = (v: unknown, label: string, allowed: string[] | null): string[] => {
    if (v === undefined || v === null) return [];
    if (!Array.isArray(v) || v.some((x) => typeof x !== 'string')) {
      err(`« ${label} » doit être une liste, par exemple [a, b].`);
      return [];
    }
    if (allowed) {
      for (const x of v as string[]) {
        if (!allowed.includes(x)) err(`« ${label} » : « ${x} » est inconnu.`);
      }
    }
    return v as string[];
  };

  const etape = head.etape === undefined ? (err('champ « etape » manquant.'), undefined) : num(head.etape, 'etape');
  if (etape !== undefined && (!Number.isInteger(etape) || etape < 0)) err('« etape » doit être un entier positif.');
  const titre = str('titre', true);
  const niveau = head.niveau === undefined ? (err('champ « niveau » manquant.'), undefined) : num(head.niveau, 'niveau');
  if (niveau !== undefined && ![1, 2, 3, 4, 5].includes(niveau)) err('« niveau » doit valoir 1, 2, 3, 4 ou 5.');

  const vue = str('vue', true);
  if (vue && vue !== 'globe' && vue !== 'rapprochee') err('« vue » doit valoir « globe » ou « rapprochee ».');
  if (vue && niveau !== undefined && (niveau <= 3) !== (vue === 'globe')) {
    err('les niveaux 1 à 3 se montrent sur le globe (vue: globe), les niveaux 4 et 5 en vue rapprochée (vue: rapprochee).');
  }

  const scene = str('scene', true);
  const sceneDef = scene ? SCENES[scene] : undefined;
  if (scene && !sceneDef) err(`scène « ${scene} » inconnue (scènes possibles : ${Object.keys(SCENES).join(', ')}).`);
  if (sceneDef && vue && sceneDef.vue !== vue) err(`la scène « ${scene} » va avec « vue: ${sceneDef.vue} ».`);

  const parametres: Record<string, string> = {};
  if (head.parametres !== undefined) {
    if (!isObj(head.parametres)) err('« parametres » doit être une liste de champs « nom: valeur ».');
    else {
      for (const [k, v] of Object.entries(head.parametres)) {
        if (typeof v !== 'string' && typeof v !== 'number') err(`« parametres.${k} » doit être un texte.`);
        else parametres[k] = String(v);
      }
    }
  }
  if (sceneDef) {
    for (const p of sceneDef.parametres) {
      if (!(p in parametres)) err(`la scène « ${scene} » demande « parametres: { ${sceneDef.parametres.map((x) => `${x}: …`).join(', ')} } » (« ${p} » manque).`);
    }
  }

  let camera: CameraTarget | undefined;
  if (head.camera !== undefined) {
    const c = head.camera;
    if (!isObj(c)) err('« camera » doit s\'écrire { lat: …, lng: …, altitude: … }.');
    else {
      const lat = num(c.lat, 'camera.lat');
      const lng = num(c.lng, 'camera.lng');
      const altitude = num(c.altitude, 'camera.altitude');
      if (lat !== undefined && Math.abs(lat) > 90) err('« camera.lat » doit être entre -90 et 90.');
      if (lng !== undefined && Math.abs(lng) > 180) err('« camera.lng » doit être entre -180 et 180.');
      if (altitude !== undefined && altitude <= 0) err('« camera.altitude » doit être positive.');
      for (const k of Object.keys(c)) if (!['lat', 'lng', 'altitude'].includes(k)) err(`« camera.${k} » est inconnu.`);
      if (lat !== undefined && lng !== undefined && altitude !== undefined) camera = { lat, lng, altitude };
    }
  }
  if (vue === 'globe' && !head.camera) err('une étape sur le globe a besoin de « camera: { lat: …, lng: …, altitude: … } ».');

  const trajet: Step['trajet'] = { visibles: [], evidence: [] };
  if (head.trajet !== undefined) {
    const t = head.trajet;
    if (!isObj(t)) err('« trajet » doit contenir « visibles » (et éventuellement « evidence », « revelation »).');
    else {
      for (const k of Object.keys(t)) if (!['visibles', 'evidence', 'revelation'].includes(k)) err(`« trajet.${k} » est inconnu.`);
      trajet.visibles = list(t.visibles, 'trajet.visibles', known.segments);
      trajet.evidence = list(t.evidence, 'trajet.evidence', known.segments);
      for (const e of trajet.evidence) {
        if (!trajet.visibles.includes(e)) err(`« trajet.evidence » : « ${e} » doit aussi figurer dans « trajet.visibles ».`);
      }
      if (t.revelation !== undefined) {
        if (t.revelation !== 'suivre') err('« trajet.revelation » ne peut valoir que « suivre ».');
        else trajet.revelation = 'suivre';
      }
    }
  }
  if (vue === 'rapprochee' && trajet.visibles.length) err('« trajet » ne s\'utilise que sur le globe.');

  const lieux = list(head.lieux, 'lieux', known.places);
  const vocabulaire = list(head.vocabulaire, 'vocabulaire', known.glossary);

  let copies: number[] = [];
  if (head.copies !== undefined && head.copies !== null) {
    if (!Array.isArray(head.copies) || head.copies.some((x) => !Number.isInteger(x) || x < 1)) {
      err('« copies » doit être une liste de numéros, par exemple [2] ou [4, 5, 6].');
    } else copies = head.copies as number[];
  }

  const fait = str('fait', false);
  const simplification = str('simplification', false);
  let source: Step['source'];
  if (head.source !== undefined) {
    const s = head.source;
    if (!isObj(s) || typeof s.label !== 'string' || typeof s.url !== 'string') {
      err('« source » doit s\'écrire { label: …, url: … }.');
    } else if (!/^https?:\/\//.test(s.url)) err('« source.url » doit commencer par http:// ou https://.');
    else source = { label: s.label, url: s.url };
  }

  let duree: number | undefined;
  if (head.duree !== undefined) {
    duree = num(head.duree, 'duree');
    if (duree !== undefined && duree <= 0) err('« duree » doit être un nombre de secondes positif.');
  }

  const texte = paragraphs(match[2] ?? '');

  if (errors.length || etape === undefined || !titre || niveau === undefined || !vue || !scene) return { errors };
  return {
    errors,
    step: {
      fichier, etape, titre: frenchSpaces(titre), niveau, vue: vue as Vue, scene, parametres, camera,
      trajet, lieux, vocabulaire, copies, duree, texte, source,
      fait: fait && frenchSpaces(fait),
      simplification: simplification && frenchSpaces(simplification),
    },
  };
}

// Toutes les fiches, triées par nom de fichier (c'est l'ordre du récit)
export function parseSteps(files: Record<string, string>, known: Known): { steps: Step[]; errors: string[] } {
  const steps: Step[] = [];
  const errors: string[] = [];
  const names = Object.keys(files).sort();
  if (!names.length) errors.push('content/steps/ : aucune fiche (fichiers .md) trouvée.');
  for (const name of names) {
    const r = parseStep(name, files[name], known);
    errors.push(...r.errors);
    if (r.step) steps.push(r.step);
  }
  // Les numéros d'étape ne reculent jamais dans l'ordre des fichiers
  for (let i = 1; i < steps.length; i++) {
    if (steps[i].etape < steps[i - 1].etape) {
      errors.push(`${steps[i].fichier} : étape ${steps[i].etape} placée après l'étape ${steps[i - 1].etape} (l'ordre suit le nom des fichiers).`);
    }
  }
  return { steps, errors };
}

// Ids connus, à partir des fichiers de content/
export function knownIds(
  places: { places: { id: string }[] },
  route: { segments: { id: string }[] },
  glossary: Record<string, unknown>,
): Known {
  return {
    segments: [SATELLITE_ID, ...route.segments.map((s) => s.id)],
    places: places.places.map((p) => p.id),
    glossary: Object.keys(glossary),
  };
}
