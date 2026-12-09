// Lecture et vérification des fiches d'étape (content/steps/*.md).
// Module sans dépendance au navigateur : utilisé par l'application ET par le build
// (vite.config.ts), pour que `npm run build` échoue si une fiche est invalide.
//
// Format d'une fiche : un en-tête YAML entre deux lignes « --- », puis le texte explicatif.
// Le texte est découpé en blocs (voir blocs()) ; les commentaires <!-- … --> sont retirés
// à l'affichage mais restent dans la fiche pour la relecture.
import { load } from 'js-yaml';

export type Vue = 'globe' | 'rapprochee';

// Blocs du texte explicatif (petit sous-ensemble de Markdown)
export type Bloc =
  | { type: 'paragraphe'; texte: string } // paragraphe ordinaire
  | { type: 'encadre'; titre: string; elements: string[] } // « ### Titre » suivi d'une liste « - … »
  | { type: 'avertissement'; texte: string }; // ligne(s) commençant par « > »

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
  parametres: Record<string, string>; // propres à la scène (ex. lieu, paquets)
  objets: string[]; // objets dessinés par la scène (ex. telephone, borne)
  etiquettes: Record<string, string>; // objet → texte de son étiquette (objets de la liste ci-dessus)
  libelles: Record<string, string>; // textes affichés par la scène (clé → texte) ; les clés dépendent de la scène (voir SCENES)
  exemples: string[]; // clés de « libelles » qui sont des exemples illustratifs, pas des faits : la scène y ajoute « (exemple) »
  evenement?: string; // animation jouée à l'entrée de l'étape (ex. photo-apparait), propre à la scène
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
  texte: Bloc[]; // texte explicatif
}

// Scènes connues : vue, paramètres (obligatoires ou non, valeurs permises) et objets qu'elles savent dessiner.
// Une scène connue mais pas encore écrite s'affiche avec l'écran provisoire « Vue à venir ».
export interface SceneDef {
  vue: Vue;
  parametres: Record<string, { obligatoire: boolean; valeurs?: string[] }>;
  objets: string[];
  evenements: string[];
  libelles?: string[]; // clés du champ « libelles » que la scène sait afficher
  // Vérifications propres à la scène (libellés ou paramètres obligatoires selon l'évènement) : liste d'erreurs
  controle?: (fiche: { evenement?: string; parametres: Record<string, string>; libelles: Record<string, string> }) => string[];
}
export const SCENES: Record<string, SceneDef> = {
  globe: { vue: 'globe', parametres: {}, objets: [], evenements: [] },
  lieu: {
    vue: 'rapprochee',
    parametres: {
      lieu: { obligatoire: true, valeurs: ['cafe', 'hotel'] },
      paquets: { obligatoire: false, valeurs: ['envoi', 'reception'] }, // absent : pas de paquets
    },
    objets: ['telephone', 'borne', 'routeur', 'fibre', 'curieux'],
    // photo-apparait : vignette de la photo sur le téléphone et pastille « Photo × N » (N : champ copies)
    evenements: ['photo-apparait'],
  },
  // Scène « paquet » (niveau 5) : la photo chiffrée, découpée en paquets, et un paquet ouvert en 4 couches.
  paquet: {
    vue: 'rapprochee',
    parametres: {
      pointdevue: { obligatoire: false, valeurs: ['alice', 'curieux'] }, // qui regarde les couches (obligatoire pour decoupage et couches)
    },
    objets: [],
    // compression-chiffrement : la vignette rétrécit, se brouille, un cadenas apparaît (étape 2)
    // decoupage : la photo chiffrée se découpe en paquets, l'un d'eux s'ouvre en 4 couches (étape 3)
    // couches : les 4 couches d'un paquet, lues par Alice ou par le curieux (étape 4, deuxième partie)
    evenements: ['compression-chiffrement', 'decoupage', 'couches'],
    libelles: [
      'photo-taille-avant', 'photo-taille-apres', 'photo-chiffree', 'decoupage-total',
      'couche1-titre', 'couche1-detail', 'couche2-titre', 'couche2-detail',
      'couche3-titre', 'couche3-detail', 'couche4-titre',
      'couche4-contenu-alice', 'couche4-contenu-curieux', 'couche4-octets', 'lisible', 'illisible',
    ],
    controle: ({ evenement, parametres, libelles }) => {
      const out: string[] = [];
      const couches = [
        'couche1-titre', 'couche1-detail', 'couche2-titre', 'couche2-detail',
        'couche3-titre', 'couche3-detail', 'couche4-titre',
      ];
      let requis: string[] = [];
      if (!evenement) out.push('la scène « paquet » demande « evenement » (compression-chiffrement, decoupage ou couches).');
      else if (evenement === 'compression-chiffrement') requis = ['photo-taille-avant', 'photo-taille-apres', 'photo-chiffree'];
      else {
        if (!parametres.pointdevue) out.push(`« evenement: ${evenement} » demande « parametres.pointdevue » (alice ou curieux).`);
        const curieux = parametres.pointdevue === 'curieux';
        if (evenement === 'decoupage' && curieux) out.push("« evenement: decoupage » se regarde du point de vue d'Alice (« pointdevue: alice »).");
        requis = [
          ...couches,
          ...(evenement === 'decoupage' ? ['decoupage-total'] : []),
          ...(curieux ? ['couche4-contenu-curieux', 'couche4-octets', 'lisible', 'illisible'] : ['couche4-contenu-alice']),
        ];
      }
      for (const k of requis) if (!libelles[k]) out.push(`« libelles.${k} » manque (nécessaire à « evenement: ${evenement} »).`);
      return out;
    },
  },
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
  'etape', 'titre', 'niveau', 'vue', 'scene', 'parametres', 'objets', 'etiquettes', 'libelles', 'exemples', 'camera', 'trajet', 'lieux',
  'vocabulaire', 'copies', 'evenement', 'fait', 'source', 'simplification', 'duree',
];

const FRONT_MATTER = /^﻿?---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n([\s\S]*))?$/;

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);

// Texte explicatif, commentaires retirés :
//   - paragraphes séparés par une ligne vide ;
//   - « ### Titre » suivi d'éléments « - … » : un encadré (le titre est facultatif : une liste seule en fait un aussi) ;
//   - lignes commençant par « > » : un avertissement.
// Un élément de liste ou un paragraphe peut continuer sur la ligne suivante.
type BlocTexte = Extract<Bloc, { texte: string }>;
type Encadre = Extract<Bloc, { type: 'encadre' }>;

export function blocs(body: string): Bloc[] {
  const out: Bloc[] = [];
  let text: { bloc: BlocTexte; lines: string[] } | null = null; // paragraphe ou avertissement en cours
  let box: Encadre | null = null; // encadré ouvert
  let item: string[] | null = null; // élément de liste en cours

  const endItem = () => {
    if (item && box) box.elements.push(frenchSpaces(item.join(' ')));
    item = null;
  };
  const endText = () => {
    if (text) text.bloc.texte = frenchSpaces(text.lines.join(' '));
    text = null;
  };
  const addLine = (type: BlocTexte['type'], line: string) => {
    box = null;
    if (text?.bloc.type !== type) {
      endText();
      const bloc: BlocTexte = { type, texte: '' };
      out.push(bloc);
      text = { bloc, lines: [] };
    }
    text!.lines.push(line);
  };

  for (const raw of body.replace(/<!--[\s\S]*?-->/g, '').split(/\r?\n/)) {
    const line = raw.trim();
    const heading = /^###\s+(.*)$/.exec(line);
    const bullet = /^[-*]\s+(.*)$/.exec(line);
    const quote = /^>\s?(.*)$/.exec(line);
    if (!line) {
      endItem(); // l'encadré reste ouvert : une ligne vide entre le titre et la liste est permise
      endText();
    } else if (heading) {
      endItem();
      endText();
      out.push((box = { type: 'encadre', titre: frenchSpaces(heading[1].trim()), elements: [] }));
    } else if (bullet) {
      endItem();
      endText();
      if (!box) out.push((box = { type: 'encadre', titre: '', elements: [] }));
      item = [bullet[1].trim()];
    } else if (quote) {
      endItem();
      addLine('avertissement', quote[1].trim());
    } else if (item) {
      item.push(line); // suite de l'élément de liste
    } else {
      addLine('paragraphe', line);
    }
  }
  endItem();
  endText();
  return out;
}

// Espace insécable devant « : ; ! ? » et à l'intérieur des guillemets « », pour qu'aucune
// ponctuation ne se retrouve seule en début de ligne ; de même entre les groupes de chiffres (« 1 000 »)
export function frenchSpaces(text: string): string {
  return text
    .replace(/(\d) (?=\d{3}(?!\d))/g, '$1 ').replace(/ ([:;!?»])/g, ' $1').replace(/« /g, '« ');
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
    const defs = Object.entries(sceneDef.parametres);
    for (const k of Object.keys(parametres)) {
      if (!sceneDef.parametres[k]) {
        err(`« parametres.${k} » est inconnu pour la scène « ${scene} »${defs.length ? ` (paramètres possibles : ${defs.map(([p]) => p).join(', ')})` : ''}.`);
      }
    }
    for (const [p, def] of defs) {
      const v = parametres[p];
      if (v === undefined) {
        if (def.obligatoire) err(`la scène « ${scene} » demande « parametres.${p} »${def.valeurs ? ` (${def.valeurs.join(' ou ')})` : ''}.`);
      } else if (def.valeurs && !def.valeurs.includes(v)) {
        err(`« parametres.${p} » : « ${v} » est inconnu (valeurs possibles : ${def.valeurs.join(', ')}).`);
      }
    }
  }

  // Objets dessinés par la scène, et leurs étiquettes
  const objets = list(head.objets, 'objets', sceneDef ? sceneDef.objets : null);
  if (sceneDef && !sceneDef.objets.length && objets.length) err(`la scène « ${scene} » ne dessine pas d'objets : retirer « objets ».`);
  const etiquettes: Record<string, string> = {};
  if (head.etiquettes !== undefined && head.etiquettes !== null) {
    if (!isObj(head.etiquettes)) err('« etiquettes » doit être une liste de champs « objet: texte ».');
    else {
      for (const [k, v] of Object.entries(head.etiquettes)) {
        if (!objets.includes(k)) err(`« etiquettes.${k} » : l'objet « ${k} » doit aussi figurer dans « objets ».`);
        else if (typeof v !== 'string' || !v.trim()) err(`« etiquettes.${k} » doit être un texte non vide.`);
        else etiquettes[k] = frenchSpaces(v.trim());
      }
    }
  }

  // Textes affichés par la scène, et ceux qui ne sont que des exemples illustratifs
  const libelles: Record<string, string> = {};
  if (head.libelles !== undefined && head.libelles !== null) {
    if (!isObj(head.libelles)) err('« libelles » doit être une liste de champs « clé: texte ».');
    else {
      const connus = sceneDef?.libelles ?? [];
      for (const [k, v] of Object.entries(head.libelles)) {
        if (sceneDef && !connus.includes(k)) {
          err(`« libelles.${k} » est inconnu pour la scène « ${scene} »${connus.length ? ` (possibles : ${connus.join(', ')})` : " : cette scène n'a pas de libellés"}.`);
        } else if (typeof v !== 'string' || !v.trim()) err(`« libelles.${k} » doit être un texte non vide.`);
        else libelles[k] = frenchSpaces(v.trim());
      }
    }
  }
  const exemples = list(head.exemples, 'exemples', null);
  for (const k of exemples) if (!libelles[k]) err(`« exemples » : « ${k} » doit être une clé de « libelles ».`);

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

  const evenement = str('evenement', false);
  if (evenement && sceneDef && !sceneDef.evenements.includes(evenement)) {
    err(`« evenement » : « ${evenement} » est inconnu pour la scène « ${scene} »${sceneDef.evenements.length ? ` (possibles : ${sceneDef.evenements.join(', ')})` : ''}.`);
  } else if (evenement === 'photo-apparait') {
    if (!objets.includes('telephone')) err('« evenement: photo-apparait » demande l\'objet « telephone » dans « objets ».');
    if (!copies.length) err('« evenement: photo-apparait » demande « copies » (le numéro affiché dans « Photo × N »).');
  }

  if (sceneDef?.controle) for (const m of sceneDef.controle({ evenement, parametres, libelles })) err(m);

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

  const texte = blocs(match[2] ?? '');
  for (const b of texte) {
    if (b.type === 'encadre' && !b.elements.length) err(`le titre « ### ${b.titre} » doit être suivi d'une liste « - … ».`);
  }

  if (errors.length || etape === undefined || !titre || niveau === undefined || !vue || !scene) return { errors };
  return {
    errors,
    step: {
      fichier, etape, titre: frenchSpaces(titre), niveau, vue: vue as Vue, scene, parametres, objets, etiquettes, libelles, exemples, evenement, camera,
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
