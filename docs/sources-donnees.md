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
| Le Porge (France, près de Bordeaux) | station d'atterrissement du Porge (Orange), câble Amitié | 44,87 N ; 1,09 O | [Submarine Networks](https://submarinenetworks.com/en/systems/trans-atlantic/amitie) |
| Lynn (Massachusetts, États-Unis, près de Boston) | station d'atterrissement de Lynn (Edge USA, filiale de Meta), câble Amitié | 42,47 N ; 70,95 O | même source |
| Montréal | Bob | 45,5 N ; 73,57 O | coordonnées de la ville |

<!-- À VÉRIFIER : les coordonnées des villes sont arrondies et à confirmer ; les stations d'atterrissement sont placées au centre de la commune, pas à l'emplacement exact des installations. -->

- **Câble choisi :** Amitié, dont Meta détient plus de 80 % (consortium avec Microsoft, Aqua Comms et Vodafone),
  en service depuis le 16 juillet 2023 (même source). Il a remplacé le câble Dunant de Google, choisi d'abord :
  un câble de Google pour une photo WhatsApp, et une arrivée en Virginie loin de Montréal, étaient peu cohérents.
  La longueur n'est pas affichée (la source donne 6 783 km, mais ses tronçons additionnés font 6 792 km).
  La branche vers Bude (Royaume-Uni) n'est pas dessinée.
- **Tracé du câble : indicatif.** Le segment « cable-transatlantique » de `content/route.json` passe par des points de passage (champ `via`)
  choisis en pleine mer pour éviter les terres (golfe de Gascogne, Atlantique Nord, sud de Terre-Neuve et de la Nouvelle-Écosse, nord de Cape Cod).
  Ce ne sont pas les coordonnées du câble réel, qui ne sont pas utilisées (voir « Licence »). Seuls les deux points d'atterrissement sont sourcés.
- **Choix plausible :** on ne peut pas savoir quel câble un paquet emprunte ; le trajet réel varie d'un envoi à l'autre.
  Les segments terrestres (Lausanne → serveur Meta → Le Porge, Lynn → Montréal) sont des arcs simplifiés,
  pas des itinéraires réels. Le tracé en mer est aussi un arc simplifié.
- **Licence :** aucune donnée de câbles n'est importée. Les données géographiques de câbles de TeleGeography relèvent d'une
  licence commerciale (aucune licence ouverte trouvée) ; le projet n'utilise que deux paires de coordonnées de communes.
- **Fait affiché à l'étape 0 :** voir `docs/scenario.md`, « Faits vérifiés et sources » (TeleGeography, 2023). Starlink n'est pas affiché :
  la source ne le mentionne pas.
