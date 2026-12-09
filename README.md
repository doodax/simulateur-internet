# Simulateur Internet

Application web pédagogique pour comprendre comment circule l'information sur Internet,
et pourquoi cela pose des enjeux géopolitiques et sociétaux.

Scénario : Alice, dans un café à Lausanne, envoie une photo par WhatsApp à Bob, à Montréal.
On suit la photo sur un globe zoomable, du Wi-Fi du café jusqu'au câble transatlantique,
et on découvre combien de copies elle laisse derrière elle.

Projet du cours de réseau du Gymnase de Crissier.

- Scénario : [`docs/scenario.md`](docs/scenario.md)
- Règles du projet (pour Claude Code) : [`CLAUDE.md`](CLAUDE.md)

## Statut

En préparation (v1, mode enseignant).

## Développement

Prérequis : Node.js LTS, Git.

Commandes (à lancer à la racine du projet, dans PowerShell) :

```powershell
npm install        # installer les dépendances (au premier lancement, puis après chaque modification de package.json)
npm run dev        # lancer en local : http://localhost:5173, rechargement automatique
npm run build      # vérifier les types et construire la version statique dans dist/
npm run preview    # prévisualiser dist/ : http://localhost:4173
npm run verifier   # construire dist/, puis dérouler le récit 0 → 10 → 0 dans Edge et relever les erreurs
```

`npm run build` échoue si une fiche de `content/steps/` est invalide (champ manquant, identifiant inconnu…),
avec la liste des corrections à faire. `npm run verifier` pilote Microsoft Edge (installé sur Windows)
sans l'afficher : il ouvre `dist/index.html` comme un simple fichier, parcourt toutes les fiches au clavier,
vérifie que chacune affiche la scène demandée (pour un lieu : variante, étiquettes, paquets, ondes, photo ; pour un paquet : évènement, point de vue, tous les libellés de la fiche),
contrôle le cadrage des scènes « lieu » et « paquet » (1600 × 900, 1024 × 768, 1920 × 1080), refait le parcours avec « réduire les animations »
(globe compris, y compris quand le réglage change en cours de route) et à d'autres tailles d'écran (1024 × 768 et 860 × 700, panneau en bas),
teste Espace / Entrée, lecture et pause, et vérifie qu'aucune erreur n'apparaît dans la console.
On peut lui passer un dossier pour enregistrer des captures : `node scripts/verifier-recit.mjs captures`.

La version construite (`dist/`) est un site statique : elle se publie telle quelle sur GitHub Pages.
Elle s'ouvre aussi directement : double-clic sur `dist/index.html`, sans Node ni serveur.
Pour cela, le build produit un script classique et non un module ES (Chrome bloque les modules en `file://`) :
voir `vite.config.ts`. En développement (`npm run dev`), les modules ES restent utilisés.

La vue de départ du globe (centrée sur la Suisse) se règle dans `src/globe/style.ts` (`initialView`).
Le globe ne tourne pas tout seul : on le fait pivoter à la souris ou au doigt (un doigt pour pivoter, deux pour zoomer).

### Piloter le récit

| Action | Bouton | Clavier |
|---|---|---|
| Étape suivante | « Suivant ▶ » | `→`, `Page suivante`, `Espace` |
| Étape précédente | « ◀ Précédent » | `←`, `Page précédente` |
| Lecture / pause | « ▶ Lecture » | `P` |

`Page précédente` / `Page suivante` sont les touches qu'envoient la plupart des télécommandes de présentation.
En lecture, chaque étape reste affichée 15 secondes après son animation (réglable par fiche, champ `duree`).
Les boutons ne prennent pas le focus au clic : `Espace` n'avance jamais de deux étapes.

Données du globe : voir [`docs/sources-donnees.md`](docs/sources-donnees.md).
Points qui attendent une relecture : [`docs/a-relire.md`](docs/a-relire.md).

### Contenu modifiable sans toucher au code (`content/`)

| Fichier | Contenu |
|---|---|
| `content/steps/*.md` | Une fiche par étape du récit (ou par partie d'étape : l'étape 0 en a trois, l'étape 4 en a deux) |
| `content/places.json` | Lieux : nom, coordonnées, type, côté de l'étiquette |
| `content/route.json` | Arc « satellite » et segments du vrai trajet, dans l'ordre (champ facultatif `via` : points de passage `[lat, lng]`, pour un tracé qui évite les terres) |
| `content/glossary.json` | Vocabulaire : terme et définition, cités par les fiches |
| `content/ui.json` | Libellés de l'interface (boutons, rubriques, « Vue à venir ») |

Ces fichiers sont intégrés au build : après une modification, `npm run dev` se met à jour tout seul,
et `npm run build` régénère `dist/`.

#### Format d'une fiche

Les fiches sont lues dans l'ordre de leur nom de fichier (`00-1-…`, `00-2-…`, `01-…`).
Un en-tête entre deux lignes `---`, puis le texte affiché, en paragraphes séparés par une ligne vide.
Les commentaires `<!-- … -->` ne sont pas affichés (on y met `À VÉRIFIER`, voir CLAUDE.md).

```markdown
---
etape: 8
titre: Le câble transatlantique
niveau: 1                 # niveau de zoom, 1 à 5
vue: globe                # globe (niveaux 1 à 3) ou rapprochee (niveaux 4 et 5)
scene: globe              # globe, lieu ou paquet
camera: { lat: 46, lng: -52, altitude: 1.6 }   # obligatoire pour la vue globe
trajet:
  visibles: [lausanne-meta, meta-atterrissement-europe, cable-transatlantique, atterrissement-amerique-montreal]
  evidence: [cable-transatlantique]   # les autres segments visibles sont estompés
lieux: [lausanne, meta, atterrissement-europe, atterrissement-amerique, montreal]
vocabulaire: [cable-sous-marin, latence, debit]   # identifiants de content/glossary.json
---
Premier paragraphe.

Deuxième paragraphe.
```

Champs facultatifs : `trajet.revelation: suivre`
(la caméra suit les segments un par un, comme à l'étape 0), `copies` (numéros des copies de la photo
créées à cette étape, pour le compteur à venir), `fait`, `source` (`label` et `url`),
`simplification`, `duree` (secondes, en mode lecture).
Les identifiants de lieux, de segments et de vocabulaire doivent exister dans `content/` : sinon le build échoue.

Une fiche de la scène `lieu` (vue rapprochée du café ou de l'hôtel) décrit ce que montre le dessin :

```yaml
scene: lieu
parametres: { lieu: cafe, paquets: envoi }   # lieu : cafe ou hotel ; paquets : envoi, reception, ou absent
objets: [telephone, borne, routeur, fibre, curieux]   # objets dessinés
etiquettes:                                   # facultatif : texte affiché à côté d'un objet de la liste
  telephone: "Téléphone d'Alice"
  routeur: "Routeur du café"
evenement: photo-apparait                     # facultatif : animation jouée à l'entrée de l'étape
```

Le mur, le sol et une table sont toujours dessinés ; le café ajoute un comptoir et une fenêtre sur la rue,
l'hôtel un lit et une fenêtre sur une ville la nuit. Les ondes de la borne pulsent doucement en continu.
Les paquets circulent entre le téléphone et la borne (il faut ces deux objets).
`evenement: photo-apparait` fait apparaître une vignette de photo sur le téléphone, avec une pastille
« Photo × N » (N : plus grand numéro du champ `copies` ; libellé dans `content/ui.json`).
Le build refuse un lieu, un objet, une valeur de `paquets` ou un évènement inconnus,
et une étiquette pour un objet qui n'est pas dans `objets`.

Une fiche de la scène `paquet` (vue rapprochée du paquet, niveau 5) choisit l'animation et le point de vue,
et fournit **tous** les textes du schéma dans `libelles` :

```yaml
scene: paquet
evenement: decoupage          # compression-chiffrement (étape 2) | decoupage (étape 3) | couches (étape 4, 2e partie)
parametres: { pointdevue: alice }   # alice ou curieux ; obligatoire pour decoupage et couches
libelles:                     # clé: texte ; les clés dépendent de l'évènement (le build signale celles qui manquent)
  decoupage-total: "environ 150 paquets"
  couche1-titre: "1 · Accès réseau — Wi-Fi"
  couche1-detail: "Du téléphone d'Alice à la borne du café"
  # … couche2-…, couche3-…, couche4-titre, couche4-contenu-alice (ou -curieux, couche4-octets, lisible, illisible)
  couche3-detail: "Paquet n° 37 sur environ 150"
exemples: [couche3-detail]    # facultatif : clés de libelles qui sont des exemples illustratifs, pas des faits
```

Le schéma montre les 4 couches TCP/IP emboîtées (accès réseau, Internet, transport, application).
En `pointdevue: curieux`, les couches 1 à 3 sont marquées lisibles et la couche 4 illisible (contenu chiffré).
**Exemples** : une valeur d'exemple (« paquet n° 37 ») n'est pas un fait à vérifier ; la liste `exemples` la fait
afficher suivie de « (exemple) » (mot dans `content/ui.json`). Elle ne figure donc pas dans `docs/a-relire.md`.
Les autres chiffres des libellés (« environ 200 ko », « environ 150 paquets ») restent des faits : `<!-- À VÉRIFIER -->`.

Si Windows demande moins d'animations (Paramètres > Accessibilité > Effets visuels > Effets d'animation),
les ondes ne pulsent plus, la photo apparaît sans effet et les paquets sont dessinés immobiles le long du trajet ;
la scène « paquet » s'affiche directement dans son état final.
Sur le globe, le paquet de chaque segment reste immobile au milieu du segment. Le réglage est relu en direct :
le changer pendant une présentation suffit, sans recharger la page.

Le texte accepte aussi deux mises en forme, pour le panneau :

```markdown
### Ce que le curieux voit
- Qu'Alice utilise WhatsApp
- L'heure de l'envoi

> Le vrai danger : un faux point d'accès.
```

Un titre `###` suivi d'une liste `- …` forme un encadré ; une ligne qui commence par `>` est un avertissement.

### Code

- `src/globe/style.ts` : toute l'apparence (couleurs, tailles en pixels, altitudes, vue de départ,
  cadrage de la caméra qui suit le trajet, vitesse du paquet). Les cibles de caméra des étapes sont dans les fiches.
- `src/globe/globe.ts` : création du globe et des marqueurs de lieux (pastilles HTML plates, taille fixe à l'écran).
- `src/globe/arc.ts` : géométrie d'un trajet (grands cercles entre les points de passage + altitude ; nulle pour les segments réels).
- `src/globe/flows.ts` : ligne fine de chaque trajet et « paquet » qui la parcourt en boucle,
  qui apparaissent ou se dissolvent. Épaisseur et taille constantes à l'écran, quel que soit le zoom.
  Le paquet est un symbole, pas le nombre réel de paquets.
- `src/globe/camera.ts` : cadrage automatique de la caméra sur un segment du trajet.
- `src/story/fiche.ts` : lecture et validation d'une fiche (en-tête, texte, espaces insécables
  de la typographie française). Utilisé par l'application et par `vite.config.ts` au build.
- `src/story/steps.ts` : charge toutes les fiches de `content/steps/` (intégrées au build).
- `src/story/engine.ts` : moteur du récit (étape courante, précédent / suivant, lecture / pause, clavier).
  Il ne connaît que le contrat `Scene` et ne dépend d'aucune vue en particulier.
- `src/scenes/types.ts` : contrat d'une scène (`enter` à chaque étape, `leave` quand on change de scène).
- `src/scenes/globe.ts` : scène globe (caméra, segments visibles ou en évidence, révélation du trajet de l'étape 0).
- `src/scenes/lieu/` : scène « lieu » (café, hôtel), illustration SVG en aplat d'après
  `docs/maquettes/cafe-illustration.html`. `style.ts` : couleurs (palette du globe) et tailles ;
  `dessin.ts` : décor, variantes, objets et point d'accroche de chaque étiquette ;
  `index.ts` : cadrage (les objets de l'étape, le décor qui identifie le lieu — machine à café, lit — et les étiquettes
  sont agrandis, jusqu'à `echelleMax`, et centrés à droite du panneau ; le reste du décor peut être coupé), étiquettes de la fiche,
  pastille « Photo × N », paquets animés ou immobiles ; `lieu.css` : ondes et apparition de la photo.
- `src/scenes/paquet/` : scène « paquet » (étapes 2, 3 et 4, 2e partie), schéma en HTML/CSS d'après
  `docs/maquettes/paquet-couches.html` : vignette de la photo qui rétrécit puis se brouille, paquets, 4 couches emboîtées.
  `style.ts` : couleurs, tailles et rythme ; `dessin.ts` : structure (tous les textes viennent des libellés de la fiche) ;
  `paquet.css` : animations ; `index.ts` : mise à l'échelle dans la place libre à côté du panneau.
- `src/scenes/vignette.ts` : la vignette de la photo, partagée par les scènes « lieu » et « paquet ».
- `src/ui/mouvement.ts` : lecture du réglage « réduire les animations », partagée par le globe et les scènes.
- `src/scenes/placeholder.ts` : écran provisoire « Vue à venir » pour les scènes connues des fiches mais pas encore écrites.
- `src/scenes/index.ts` : registre des scènes. Pour brancher une nouvelle scène,
  écrire le fichier puis l'ajouter à `implementations` : ni le moteur ni les fiches ne changent.
- `src/ui/panel.ts` : panneau de texte (paragraphes, encadrés, avertissements), vocabulaire et boutons ;
  met en évidence le segment que montre la caméra.
- `scripts/verifier-recit.mjs` : vérification dans Edge (`npm run verifier`).

Dépendances :
- `globe.gl` ; `three` (déjà utilisé par globe.gl, déclaré pour dessiner les lignes
  de largeur fixe en pixels et le paquet animé) ;
- `js-yaml` : lit l'en-tête des fiches (format YAML, lisible et facile à corriger à la main) ;
- en développement seulement, `playwright-core` : pilote Edge pour `npm run verifier`
  (sans télécharger de navigateur : il utilise l'Edge installé).
Données du câble et des lieux : [`docs/sources-donnees.md`](docs/sources-donnees.md).
