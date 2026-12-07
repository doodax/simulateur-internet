# Scénario v1 — La photo d'Alice

> Version de travail. Document de référence édité en ligne : https://claude.ai/artifact/E5GnxQ6RzBGBn2fcZ9WEnA
> Plan général : https://claude.ai/artifact/EPnyuy2BSq5R294vGgdbbC

## En bref

Alice, au Starbucks de la rue St-Laurent à Lausanne, envoie par WhatsApp une photo à Bob,
en vacances à Montréal. En 10 étapes, les élèves découvrent qu'un geste banal traverse un océan,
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

## Les 10 étapes

| Étape | Ce qu'on voit (niveau de zoom) | Ce qu'on explique | Vocabulaire | Enjeu / copie |
|---|---|---|---|---|
| 1. Alice envoie la photo | Le café, le téléphone d'Alice (4) | La photo existe d'abord sur le téléphone d'Alice. | application, fichier, octet | Copie 1 |
| 2. Compression et chiffrement | Le fichier rétrécit, puis se couvre d'un cadenas (5) | WhatsApp réduit la photo (quelques Mo → environ 200 ko) et la chiffre avec une clé que seul Bob pourra utiliser. | compression, chiffrement de bout en bout, clé | Qui détient les clés ? |
| 3. Découpage en paquets | La photo se découpe en environ 150 paquets étiquetés (5) | Chaque paquet porte une adresse de départ et d'arrivée, et un numéro d'ordre. | paquet, adresse IP, port, TCP, 4 couches | — |
| 4. Wi-Fi ouvert du café | Les paquets filent vers la borne ; un curieux à la table voisine (4) | Sur un Wi-Fi ouvert, on peut voir qu'Alice utilise WhatsApp, pas la photo. Le vrai danger : un faux point d'accès. | Wi-Fi, point d'accès, métadonnées, TLS | Sécurité |
| 5. Routeur et fournisseur d'accès | Fibre du café vers le fournisseur d'accès (3) | Le routeur du café remplace l'adresse privée d'Alice par une adresse publique, puis le fournisseur achemine les paquets. | routeur, IP privée / publique, NAT, FAI, fibre | — |
| 6. Serveur Meta | Un datacenter en Europe (2) | Le serveur garde la photo chiffrée et envoie à Bob un petit message : le lien et la clé. | datacenter, serveur, cloud | Copie 2 ; Meta sait qui écrit à qui, et quand |
| 7. Notification push | Une alerte part vers le téléphone de Bob (2) | Le téléphone de Bob est réveillé par le service de notifications de Google. | notification push | Google sait qu'un message WhatsApp arrive à Bob, et quand |
| 8. Câble transatlantique | Le globe : l'arc traverse l'Atlantique (1) | Les paquets traversent l'océan dans une fibre posée au fond de la mer, en environ 30 ms. | câble sous-marin, latence, débit | Qui possède les câbles ? Que se passe-t-il s'ils sont coupés ? |
| 9. Chez Bob, à Montréal | L'hôtel, le Wi-Fi, le téléphone de Bob (4) | TCP remet les paquets dans l'ordre, l'appli déchiffre la photo et l'affiche. | déchiffrement, accusé de réception | Copie 3 |
| 10. La nuit : sauvegardes chez Google | Arcs vers un datacenter de Google depuis les deux téléphones (1) | Les téléphones sauvegardent les conversations sur Google Drive, et la galerie de Bob sur Google Photos. | sauvegarde, synchronisation, cloud | Copies 4 à 6 ; lisibles par Google sauf chiffrement activé |

## Question finale

« Alice supprime la photo de son téléphone. Où existe-t-elle encore ? »
Réponse attendue : chez Bob, dans la galerie et le Google Photos de Bob, dans les sauvegardes Google Drive,
et jusqu'à 30 jours sur le serveur Meta. Même « Supprimer pour tous » n'efface pas une copie déjà enregistrée ou sauvegardée.

## Simplifications assumées

- Un seul serveur Meta, « en Europe », sans ville précise.
- Le DNS et l'ouverture de la connexion TCP/TLS sont déjà faits avant l'envoi.
- Un seul trajet réseau dessiné ; en réalité, il varie d'un envoi à l'autre.
- Alice et Bob sont sur Android ; sur iPhone, l'enjeu est le même avec iCloud.

## Faits vérifiés et sources

- Médias conservés chiffrés jusqu'à 30 jours sur les serveurs WhatsApp :
  [politique de confidentialité WhatsApp, EEE](https://www.whatsapp.com/legal/privacy-policy-eea/revisions/20230717?lang=fr)
- Sauvegardes Google Drive non chiffrées de bout en bout par défaut :
  [The Register](https://www.theregister.com/2021/10/14/whatsapps_backups_encryption/)
- Notifications push : Google/Apple voient au minimum l'application, l'heure et le compte :
  [EFF](https://www.eff.org/deeplinks/2026/04/how-push-notifications-can-betray-your-privacy-and-what-do-about-it)

## À vérifier

- [ ] Latence réelle Lausanne–Montréal, vers un serveur réellement situé à Montréal
      (attention : le site de Tourisme Montréal répond depuis un CDN européen, ~6 ms).
- [ ] « Supprimer pour tous » sur Android : effet sur Google Photos et les sauvegardes
      ([The Next Web, 2019](https://thenextweb.com/news/whatsapp-delete-everyone-android-iphone)).

## Lien avec le TP 2

TP existant : https://doodax.ch/gyp/2M/tp2/index.php — l'application raconte, le TP fait vérifier.
Mises à jour prévues du TP : commandes Windows (`ping -n 6`, `tracert`), règle des ~200 km/ms
dans la fibre (le ping mesure l'aller-retour), re-tester les cibles (CDN ?), corriger l'erreur PHP.
