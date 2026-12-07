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
Le globe ne tourne pas tout seul : on le fait pivoter à la souris.

Données du globe : voir [`docs/sources-donnees.md`](docs/sources-donnees.md).

Lieux marqués et arcs du globe : [`content/places.json`](content/places.json) (noms, coordonnées, arcs).
Ce fichier est intégré au build : après une modification, `npm run dev` se met à jour tout seul,
et `npm run build` régénère `dist/`. L'apparence (couleurs, tailles) est dans `src/globe/style.ts`.

Le trajet entre deux lieux est une trace fine (`src/globe/arc.ts` pour la géométrie) sur laquelle glissent
de petites sphères (`src/globe/packets.ts`) : un symbole des paquets, pas leur nombre réel.
Leur nombre, leur taille et leur vitesse se règlent dans `style.ts` (bloc `packets`).
Dépendances : `globe.gl` et `three` (déjà utilisé par globe.gl, déclaré pour dessiner les sphères).
