# Sources des données

## Contours des pays du globe

- **Jeu de données** : Natural Earth, *Admin 0 – Countries*, échelle 110m (1:110 000 000).
- **Licence** : domaine public (https://www.naturalearthdata.com/about/terms-of-use/). Aucune attribution obligatoire, citée ici par honnêteté.
- **Téléchargé depuis** : https://github.com/nvkelso/natural-earth-vector (`geojson/ne_110m_admin_0_countries.geojson`), le 7 décembre 2026.
- **Fichier du projet** : `src/globe/countries.json` (177 entités).

### Traitement appliqué

- Propriétés conservées : `name` (champ `NAME`) et `iso` (champ `ADM0_A3`). Tout le reste est supprimé.
- Coordonnées arrondies à 2 décimales (environ 1 km), ce qui est invisible à l'échelle du globe.
- Résultat : 839 ko → 173 ko.

### Remarque pour le cours

Natural Earth fait des choix sur les frontières contestées (Cachemire, Crimée, Sahara occidental, etc.).
Une carte n'est jamais neutre : cela peut servir d'exemple en classe.
Le globe est une version simplifiée du monde, comme le reste de l'application.
