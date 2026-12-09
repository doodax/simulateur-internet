# Scénario v1 — La photo d'Alice

> Version de travail. Document de référence édité en ligne : https://claude.ai/artifact/E5GnxQ6RzBGBn2fcZ9WEnA
> Plan général : https://claude.ai/artifact/EPnyuy2BSq5R294vGgdbbC

## En bref

Alice, au Starbucks de la rue St-Laurent à Lausanne, envoie par WhatsApp une photo à Bob,
en vacances à Montréal. Après une étape 0 où ils imaginent d'abord le trajet, puis en 10 étapes, les élèves découvrent qu'un geste banal traverse un océan,
passe par une entreprise privée et laisse des copies à plusieurs endroits.

- **Alice** : Wi-Fi ouvert du café, smartphone Android (hypothèse).
- **Bob** : Wi-Fi de son hôtel à Montréal, smartphone Android (hypothèse).
- **Modèle** : TCP/IP à 4 couches, monde simplifié, un seul « Serveur Meta » en Europe.

## Fil rouge : où se trouve la photo ?

Un compteur « Photo × N » augmente à l'écran ; une icône apparaît sur le globe à chaque copie.

| N° | Où | Étape | Chiffrée ? | Qui peut la voir |
|---|---|---|---|---|
| 1 | Téléphone d'Alice | 1 | Non, en clair sur l'appareil | Alice, et quiconque accède à son téléphone |
| 2 | Serveur Meta (Europe), jusqu'à 30 jours | 6 | Oui, de bout en bout | Personne sans la clé ; Meta voit les métadonnées |
| 3 | Téléphone de Bob | 9 | Déchiffrée pour l'affichage | Bob |
| 4 | Google Photos de Bob | 10 | Pas de bout en bout | Google |
| 5 | Sauvegarde WhatsApp d'Alice sur Google Drive | 10 | Seulement si le chiffrement des sauvegardes est activé | Google, sinon |
| 6 | Sauvegarde WhatsApp de Bob sur Google Drive | 10 | Seulement si le chiffrement des sauvegardes est activé | Google, sinon |

Les routeurs ne gardent aucune copie : les paquets ne font que passer, et ils sont chiffrés.

## Les étapes (0 à 10)

| Étape | Ce qu'on voit (niveau de zoom) | Ce qu'on explique | Vocabulaire | Enjeu / copie |
|---|---|---|---|---|
| 0. Ce qu'on imagine | Le globe : un arc très haut vers un satellite, puis le vrai trajet (1) | Les élèves prédisent le trajet de la photo ; on montre l'idée reçue, puis le vrai trajet. | satellite, câble sous-marin | Idée reçue : les satellites ne transportent qu'une petite part du trafic |
| 1. Alice envoie la photo | Le café, le téléphone d'Alice (4) | La photo existe d'abord sur le téléphone d'Alice. | application, fichier, octet | Copie 1 |
| 2. Compression et chiffrement | Le fichier rétrécit, puis se couvre d'un cadenas (5) | WhatsApp réduit la photo (quelques Mo → environ 200 ko) et la chiffre avec une clé que seul Bob pourra utiliser. | compression, chiffrement de bout en bout, clé | Qui détient les clés ? |
| 3. Découpage en paquets | La photo se découpe en environ 150 paquets étiquetés (5) | Chaque paquet porte une adresse de départ et d'arrivée, et un numéro d'ordre. | paquet, adresse IP, port, TCP, 4 couches | — |
| 4. Wi-Fi ouvert du café | En deux temps (voir « Étape 4 » ci-dessous) : le café et le curieux (4), puis le paquet vu par le curieux (5) | Sur un Wi-Fi ouvert, on peut voir qu'Alice utilise WhatsApp, pas la photo. Le vrai danger : un faux point d'accès. | Wi-Fi, point d'accès, métadonnées, TLS | Sécurité |
| 5. Routeur et fournisseur d'accès | Fibre du café vers le fournisseur d'accès (3) | Le routeur du café remplace l'adresse privée d'Alice par une adresse publique, puis le fournisseur achemine les paquets. | routeur, IP privée / publique, NAT, FAI, fibre | — |
| 6. Serveur Meta | Un datacenter en Europe (2) | Le serveur garde la photo chiffrée et envoie à Bob un petit message : le lien et la clé. | datacenter, serveur, cloud | Copie 2 ; Meta sait qui écrit à qui, et quand |
| 7. Notification push | Une alerte part vers le téléphone de Bob (2) | Le téléphone de Bob est réveillé par le service de notifications de Google. | notification push | Google sait qu'un message WhatsApp arrive à Bob, et quand |
| 8. Câble transatlantique | Le globe : l'arc traverse l'Atlantique (1) | Les paquets traversent l'océan dans une fibre posée au fond de la mer, en environ 30 ms. | câble sous-marin, latence, débit | Qui possède les câbles ? Que se passe-t-il s'ils sont coupés ? |
| 9. Chez Bob, à Montréal | L'hôtel, le Wi-Fi, le téléphone de Bob (4) | TCP remet les paquets dans l'ordre, l'appli déchiffre la photo et l'affiche. | déchiffrement, accusé de réception | Copie 3 |
| 10. La nuit : sauvegardes chez Google | Arcs vers un datacenter de Google depuis les deux téléphones (1) | Les téléphones sauvegardent les conversations sur Google Drive, et la galerie de Bob sur Google Photos. | sauvegarde, synchronisation, cloud | Copies 4 à 6 ; lisibles par Google sauf chiffrement activé |

### Étape 0 — Ce qu'on imagine

1. **Prédiction.** Avant de montrer quoi que ce soit, on demande aux élèves par où passe la photo d'Alice,
   à main levée ou en dessinant sur l'écran tactile. Le dessin se fait hors de l'application : elle ne le saisit pas.
2. **L'idée reçue.** L'application montre ce que l'on imagine souvent : un arc qui monte très haut au-dessus du globe,
   comme vers un satellite. Titre : « Ce qu'on imagine souvent ».
3. **Le vrai trajet.** L'arc se dissout, puis le vrai trajet apparaît en segments :
   Lausanne → serveur Meta (Europe, position simplifiée) → station d'atterrissement du Porge (près de Bordeaux)
   → câble transatlantique Amitié → station d'atterrissement de Lynn (près de Boston) → tronçon terrestre jusqu'à Montréal.

- **Fait affiché :** « On estime que plus de 99 % du trafic de données intercontinental passe par des câbles sous-marins.
  Les satellites en transportent une petite part. »
  Source et réserves : voir « Faits vérifiés et sources ».
- **Vocabulaire :** satellite, câble sous-marin.
- **Enjeu à développer : Starlink.** Les constellations de satellites comme Starlink sont un enjeu géopolitique
  (dépendance à une entreprise privée). À traiter en classe ; faits et exemples à sourcer avant d'écrire le moindre texte.
  <!-- À VÉRIFIER -->
- **Positions :** le câble transatlantique (Amitié) et ses points d'atterrissement sont réels et sourcés
  (voir « Faits vérifiés et sources ») ; le serveur Meta reste une position symbolique en Europe.
  Coordonnées utilisées : `docs/sources-donnees.md`.

### Étape 4 — Le Wi-Fi ouvert du café, en deux temps

1. **La mise en situation** (café, niveau 4). Les paquets partent du téléphone d'Alice vers la borne ; un curieux assis à la table
   voisine peut capter les ondes. Avertissement : le vrai danger est un faux point d'accès (nom d'exemple : « Starbucks_Free »).
2. **Le paquet vu par le curieux** (niveau 5). Les 4 couches du paquet, comme à l'étape 3, mais du point de vue du curieux :
   les couches 1 à 3 (accès réseau, IP, TCP) sont lisibles, le contenu de la couche 4 est illisible (chiffré de bout en bout).
   Sur le Wi-Fi, avant le routeur, l'adresse source de la couche IP est l'adresse **privée** du téléphone ;
   sa traduction en adresse publique (NAT) est le sujet de l'étape 5.
   Le panneau liste ce que le curieux voit et ce qu'il ne voit pas.

Étape 3 : le même schéma, vu par Alice, après le découpage de la photo chiffrée en paquets (on en montre une dizaine,
avec la mention « environ 150 paquets »). « Paquet n° 37 » est un exemple illustratif, pas un fait.

## Question finale

« Alice supprime la photo de son téléphone. Où existe-t-elle encore ? »
Réponse attendue : chez Bob, dans la galerie et le Google Photos de Bob, dans les sauvegardes Google Drive,
et jusqu'à 30 jours sur le serveur Meta. Même « Supprimer pour tous » n'efface pas une copie déjà enregistrée ou sauvegardée.

## Simplifications assumées

- Un seul serveur Meta, « en Europe », sans ville précise.
- Le DNS et l'ouverture de la connexion TCP/TLS sont déjà faits avant l'envoi.
- Un seul trajet réseau dessiné ; en réalité, il varie d'un envoi à l'autre.
- Étape 0 : l'arc « satellite » est une idée reçue dessinée, pas un trajet réel.
- Le serveur Meta a une position symbolique en Europe ; le câble (Amitié) et ses points d'atterrissement sont réels.
- Le câble est un choix plausible : on ne peut pas savoir quel câble un paquet emprunte.
- Alice et Bob sont sur Android ; sur iPhone, l'enjeu est le même avec iCloud.
- Étape 4 : on suppose un Wi-Fi ouvert classique, sans chiffrement de la liaison radio.
  Certains réseaux ouverts récents (Wi-Fi Enhanced Open) chiffrent cette liaison. <!-- À VÉRIFIER -->
- Vues rapprochées (café, hôtel) : illustrations schématiques, sans personnages ; la fenêtre de l'hôtel
  montre une ville générique, pas Montréal.

## Faits vérifiés et sources

- Médias conservés chiffrés jusqu'à 30 jours sur les serveurs WhatsApp :
  [politique de confidentialité WhatsApp, EEE](https://www.whatsapp.com/legal/privacy-policy-eea/revisions/20230717?lang=fr)
- Sauvegardes Google Drive non chiffrées de bout en bout par défaut :
  [The Register](https://www.theregister.com/2021/10/14/whatsapps_backups_encryption/)
- Notifications push : Google/Apple voient au minimum l'application, l'heure et le compte :
  [EFF](https://www.eff.org/deeplinks/2026/04/how-push-notifications-can-betray-your-privacy-and-what-do-about-it)

- Plus de 99 % du trafic de données intercontinental passe par les câbles sous-marins (estimation) :
  [TeleGeography, « Do Submarine Cables Account For Over 99% of Intercontinental Data Traffic? », 4 mai 2023](https://resources.telegeography.com/2023-mythbusting-part-3).
  Réserves de la source : c'est une estimation, faute de données sur le trafic satellitaire intercontinental ;
  le chiffre cité pour les satellites (0,37 % de la capacité internationale des États-Unis) vient de statistiques de la FCC
  qui datent de 2013 et ne concerne ni le trafic mondial ni Starlink.

- Câble Amitié : câble transatlantique qui relie Lynn (Massachusetts, États-Unis) au Porge (France) et à Bude (Royaume-Uni) ;
  consortium Meta (plus de 80 % de la propriété), Microsoft, Aqua Comms et Vodafone ; en service depuis le 16 juillet 2023 :
  [Submarine Networks, « Amitié/AEC-3 »](https://submarinenetworks.com/en/systems/trans-atlantic/amitie).
  La page donne 6 783 km de longueur totale, mais ses trois tronçons additionnés font 6 792 km : la longueur n'est pas affichée.
  Seule la branche Le Porge → Lynn est dessinée.

## À vérifier

- [ ] Latence réelle Lausanne–Montréal, vers un serveur réellement situé à Montréal
      (attention : le site de Tourisme Montréal répond depuis un CDN européen, ~6 ms).
- [ ] Starlink : la source TeleGeography ne le mentionne pas. Trouver une source pour la part des satellites
      (Starlink compris) et préparer l'enjeu géopolitique (dépendance à une entreprise privée).
- [x] Choisir un câble transatlantique réel et ses deux points d'atterrissement (Europe, Amérique) ; sourcer, et vérifier la licence avant tout usage de données de câbles.
      Choix : Amitié, Le Porge → Lynn (voir « Faits vérifiés et sources ») ; aucune donnée de câbles importée (`docs/sources-donnees.md`).
- [ ] « Supprimer pour tous » sur Android : effet sur Google Photos et les sauvegardes
      ([The Next Web, 2019](https://thenextweb.com/news/whatsapp-delete-everyone-android-iphone)).

## Lien avec le TP 2

TP existant : https://doodax.ch/gyp/2M/tp2/index.php — l'application raconte, le TP fait vérifier.
Mises à jour prévues du TP : commandes Windows (`ping -n 6`, `tracert`), règle des ~200 km/ms
dans la fibre (le ping mesure l'aller-retour), re-tester les cibles (CDN ?), corriger l'erreur PHP.
