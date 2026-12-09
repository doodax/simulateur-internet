# CLAUDE.md — Simulateur Internet

Instructions pour Claude Code sur ce projet. À lire au début de chaque session.

## Le projet en bref

Application web pédagogique pour un cours de réseau au gymnase (élèves de 15 à 19 ans, pas de futurs ingénieurs).
Elle montre, sur un globe zoomable, le trajet d'une photo envoyée par WhatsApp :
Alice, au Starbucks de St-Laurent à Lausanne, envoie une photo à Bob, en vacances à Montréal.

Objectif pédagogique : comprendre comment circule l'information d'une machine à l'autre,
le vocabulaire minimum, et pourquoi cela pose des enjeux géopolitiques, stratégiques et sociétaux
(câbles, dépendance à quelques entreprises, copies des données, métadonnées).

- Scénario détaillé : `docs/scenario.md` (source de vérité pour le contenu)
- Modèle réseau : **TCP/IP à 4 couches** (pas OSI)
- Monde **simplifié** : un seul « Serveur Meta » en Europe, pas de géographie exacte des serveurs
- **v1 = mode enseignant** (projeté en classe). Le mode élève autonome est pour la v2.

## Choix techniques

- **TypeScript + Vite**, site **statique** (pas de backend). Le résultat (`dist/`) doit s'ouvrir dans un navigateur sans Node.
- **Globe.gl** (three.js) pour le globe et les arcs animés.
- **SVG** (ou Canvas) pour les illustrations des niveaux bas (café, routeur, vignette de la photo) ;
  **HTML/CSS** pour les schémas surtout textuels (couches emboîtées du paquet).
- Pas de framework UI lourd sans le demander d'abord.
- **Globe stylisé, pas de texture photo** : océans unis, continents en polygones Natural Earth 110m
  (domaine public), style sobre et très contrasté pour rester lisible au projecteur.
  Tout le style (couleurs, données des pays) est isolé dans `src/globe/style.ts`.
  Source des données : `docs/sources-donnees.md`.
- Hébergement prévu : GitHub Pages.
- Développement sous **Windows** (PowerShell). Les élèves sont aussi sous Windows.

## Architecture attendue

```
src/
  globe/        # rendu du globe, câbles, arcs
  scenes/       # vues schématiques par niveau de zoom
  story/        # moteur du récit pas à pas (lecture, pause, étape suivante/précédente)
  ui/           # panneaux, compteur de copies, glossaire
content/        # TOUT le texte pédagogique, en Markdown/JSON, éditable sans toucher au code
  steps/        # une fiche par étape du scénario
  glossary.json # vocabulaire
  levels/       # fiches par niveau de zoom
docs/           # scénario, décisions
```

Règle clé : **aucun texte pédagogique en dur dans le code**. Tout passe par `content/`,
pour que l'enseignant puisse corriger un texte sans toucher au code.

## Les 5 niveaux de zoom (zoom sémantique)

1. Globe : continents, câbles sous-marins, latence
2. Région : points d'échange (IXP), datacenters, fournisseurs d'accès
3. Ville : fibre, antennes
4. Lieu (café, hôtel) : Wi-Fi, routeur, NAT — vue schématique, pas une carte
5. Paquet : les 4 couches TCP/IP — vue schématique

Les niveaux 4 et 5 ne sont pas géographiques : on change de vue, on ne zoome pas sur la carte.

## Façon de travailler

- **Une chose à la fois.** Une tâche = un petit incrément qui fonctionne. Pas de « fais tout le simulateur ».
- Avant une tâche de plus de quelques fichiers : proposer un plan court et attendre validation.
- Après chaque incrément qui fonctionne : proposer un commit avec un message clair en français.
- Vérifier le rendu dans le navigateur avant de dire qu'une tâche est terminée.
- Ne pas ajouter de dépendance sans dire pourquoi.
- Code commenté sobrement, en français ou en anglais, mais cohérent dans un même fichier.
- Textes de l'interface en **français**.
- Quand une commande, une dépendance ou la structure change, mettre à jour le README dans le même commit.

## Exactitude du contenu

C'est un outil d'enseignement : une erreur technique sera enseignée à des élèves.
- Ne jamais inventer un fait technique (chiffre, comportement de WhatsApp, de Google, etc.).
- Toute affirmation factuelle dans `content/` doit avoir une source dans `docs/scenario.md`
  ou être signalée `<!-- À VÉRIFIER -->` pour relecture par l'enseignant.
- Les simplifications sont assumées et listées dans l'application (bouton « Ce que l'on simplifie »).

## Définition de « v1 terminée »

1. Le scénario d'Alice et Bob se déroule de bout en bout (lecture, pause, pas à pas).
2. Les 5 niveaux de zoom fonctionnent, avec leurs fiches de vocabulaire.
3. Le compteur de copies de la photo et la question finale sont en place.
4. Chaque affirmation technique est relue et sourcée.
5. L'application tourne correctement sur un PC de l'école et au projecteur.
6. On peut modifier un texte sans toucher au code.

**Hors v1** (ne pas commencer sans accord) : mode élève, quiz, autres scénarios,
panne de câble interactive, effets visuels supplémentaires.

## Points d'attention

- Performance : WebGL doit rester fluide sur des PC d'école modestes et au projecteur.
- Données géographiques (câbles, etc.) : vérifier la licence avant de les intégrer, citer la source.
