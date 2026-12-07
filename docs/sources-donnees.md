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

## Lieux du trajet et câble transatlantique (étape 0)

Fichiers : `content/places.json` (lieux) et `content/route.json` (segments).

| Lieu | Rôle | Coordonnées utilisées | Source |
|---|---|---|---|
| Lausanne | Alice | 46,52 N ; 6,63 E | coordonnées de la ville |
| Serveur Meta (Europe) | **position symbolique**, ce n'est pas un datacenter réel | 50,0 N ; 4,0 E | choix du projet (scénario : « un seul serveur Meta en Europe ») |
| Saint-Hilaire-de-Riez (France) | station d'atterrissement de La Parée Préneau (Orange), câble Dunant | 46,72 N ; 1,95 O | [Google Cloud](https://cloud.google.com/blog/products/infrastructure/googles-dunant-subsea-cable-is-now-ready-for-service/), [Wikipédia](https://en.wikipedia.org/wiki/Dunant_(submarine_communications_cable)) |
| Virginia Beach (États-Unis) | station d'atterrissement de Virginia Beach (Telxius), câble Dunant | 36,85 N ; 75,98 O | mêmes sources, et [TE SubCom](https://www.subcom.com/documents/2021/Dunant_RFS_Final_3FEBRUARY2021.pdf) |
| Montréal | Bob | 45,5 N ; 73,57 O | coordonnées de la ville |

<!-- À VÉRIFIER : les coordonnées des villes sont arrondies et à confirmer ; les stations d'atterrissement sont placées au centre de la commune, pas à l'emplacement exact des installations. -->

- **Câble choisi :** Dunant (Google), ready for service le 19 janvier 2021 d'après Google. Les sources divergent sur
  la date de mise en service (septembre 2020 selon Wikipédia) et sur la longueur (6 400 ou 6 600 km) : ni l'une ni l'autre n'est affichée.
- **Trajet illustratif :** le câble sert d'exemple de câble transatlantique réel. Le trajet réel varie d'un envoi à l'autre,
  et rien ne dit que WhatsApp emprunte ce câble. Les segments terrestres (Lausanne → serveur Meta → station d'atterrissement,
  Virginia Beach → Montréal) sont des arcs simplifiés, pas des itinéraires réels. Le tracé en mer est aussi un arc simplifié.
- **Licence :** aucune donnée de câbles n'est importée. Les données géographiques de câbles de TeleGeography relèvent d'une
  licence commerciale (aucune licence ouverte trouvée) ; le projet n'utilise que deux paires de coordonnées de communes.
- **Fait affiché à l'étape 0 :** voir `docs/scenario.md`, « Faits vérifiés et sources » (TeleGeography, 2023). Starlink n'est pas affiché :
  la source ne le mentionne pas.
