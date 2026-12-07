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
npm install        # installer les dépendances (une seule fois)
npm run dev        # lancer en local : http://localhost:5173, rechargement automatique
npm run build      # vérifier les types et construire la version statique dans dist/
npm run preview    # prévisualiser dist/ : http://localhost:4173
```

La version construite (`dist/`) est un site statique : elle se publie telle quelle sur GitHub Pages.
Elle s'ouvre aussi directement : double-clic sur `dist/index.html`, sans Node ni serveur.
Pour cela, le build produit un script classique et non un module ES (Chrome bloque les modules en `file://`) :
voir `vite.config.ts`. En développement (`npm run dev`), les modules ES restent utilisés.

La vue de départ du globe (centrée sur la Suisse) se règle dans `src/globe/style.ts` (`initialView`).
Le globe ne tourne pas tout seul : on le fait pivoter à la souris ou au doigt (un doigt pour pivoter, deux pour zoomer).
Au clavier, `→` / `Espace` passent à l'étape suivante et `←` revient en arrière.

Données du globe : voir [`docs/sources-donnees.md`](docs/sources-donnees.md).

### Contenu modifiable sans toucher au code (`content/`)

| Fichier | Contenu |
|---|---|
| `content/places.json` | Lieux : nom, coordonnées, type, côté de l'étiquette |
| `content/route.json` | Arc « satellite » et segments du vrai trajet, dans l'ordre |
| `content/steps/00-ce-quon-imagine.json` | Textes de l'étape 0 : question, idée reçue, vrai trajet, fait et source |
| `content/glossary.json` | Vocabulaire (satellite, câble sous-marin) |
| `content/ui.json` | Libellés de l'interface (boutons, rubriques) |

Ces fichiers sont intégrés au build : après une modification, `npm run dev` se met à jour tout seul,
et `npm run build` régénère `dist/`.

### Code

- `src/globe/style.ts` : toute l'apparence (couleurs, tailles en pixels, altitudes, vues de caméra,
  cadrage de la caméra qui suit le trajet, vitesse du paquet).
- `src/globe/globe.ts` : création du globe et des marqueurs de lieux (pastilles HTML plates, taille fixe à l'écran).
- `src/globe/arc.ts` : géométrie d'un trajet (grand cercle + altitude).
- `src/globe/flows.ts` : ligne fine de chaque trajet et « paquet » qui la parcourt en boucle,
  qui apparaissent ou se dissolvent. Épaisseur et taille constantes à l'écran, quel que soit le zoom.
  Le paquet est un symbole, pas le nombre réel de paquets.
- `src/globe/camera.ts` : cadrage automatique de la caméra sur un segment du trajet.
- `src/story/story.ts` : enchaînement de l'étape 0 (question, idée reçue, dissolution,
  puis vrai trajet : la caméra suit chaque segment, puis revient à la vue d'ensemble).
- `src/ui/panel.ts` : panneau de texte et boutons ; met en évidence le segment que montre la caméra.

Dépendances : `globe.gl` et `three` (déjà utilisé par globe.gl, déclaré pour dessiner les lignes
de largeur fixe en pixels et le paquet animé).
Données du câble et des lieux : [`docs/sources-donnees.md`](docs/sources-donnees.md).
