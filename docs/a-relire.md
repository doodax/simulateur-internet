# À relire et à vérifier

Liste de tous les points qui attendent une relecture de l'enseignant, pour avoir une vue d'ensemble.
Mise à jour : 9 décembre 2026 (moteur du récit, étapes 0 à 10 ; scènes « lieu » (étapes 1, 4 et 9) et « paquet » (étapes 2, 3 et 4, 2e partie)).

Pour retrouver les marqueurs dans le dépôt :

```powershell
Select-String -Path content\steps\*.md, docs\*.md -Pattern "À VÉRIFIER|Hypothèse"
Select-String -Path content\glossary.json -Pattern '"aVerifier": true'
```

Un point vérifié : retirer son commentaire `<!-- À VÉRIFIER … -->` (ou passer `aVerifier` à `false`),
ajouter la source dans `docs/scenario.md` (« Faits vérifiés et sources »), puis cocher ici.

## 1. Faits affichés dans les fiches (`content/steps/`)

Les exemples illustratifs (champ `exemples` des fiches : « paquet n° 37 », les octets de la couche 4) ne sont pas des faits : ils ne figurent pas ici.
Chaque fait non encore sourcé porte un commentaire `<!-- À VÉRIFIER -->` juste sous la phrase concernée
(le commentaire n'est pas affiché dans l'application).

| Fiche | Phrase affichée | Ce qu'il faut vérifier |
|---|---|---|
| [ ] `02-compression-chiffrement.md` | « de quelques mégaoctets à environ 200 kilooctets » | taille réelle après compression par WhatsApp |
| [ ] `02-compression-chiffrement.md` | « la chiffre avec une clé que seul Bob pourra utiliser » | source sur le chiffrement de bout en bout des photos WhatsApp |
| [ ] `03-paquets.md` | « environ 150 paquets » | ordre de grandeur, cohérent avec ≈ 200 ko |
| [ ] `04-2-vue-du-curieux.md` | « Il lit les enveloppes extérieures (d'où, vers où, combien), mais pas le contenu » ; couches 1 à 3 marquées « lisibles », couche 4 « illisible » | ce qu'un curieux lit réellement à chaque couche sur un Wi-Fi ouvert (en-têtes Wi-Fi, IP, TCP) ; légende reprise de la maquette, à sourcer |
| [ ] `04-2-vue-du-curieux.md` | encadré « Ce que le curieux voit » : WhatsApp, heure de l'envoi, quantité de données | ce qu'un voisin voit vraiment sur un Wi-Fi ouvert non chiffré, et par quel moyen |
| [ ] `04-2-vue-du-curieux.md` | « Des adresses techniques du téléphone (adresse MAC, souvent aléatoire, et adresse IP privée) » | formulation de l'enseignant, à sourcer |
| [ ] `04-2-vue-du-curieux.md` | encadré « Ce qu'il ne voit pas » : la photo, le texte, « Que la photo est destinée à Bob » | formulation de l'enseignant : le curieux voit seulement que le téléphone échange avec des serveurs de WhatsApp ; à sourcer |
| [ ] `04-1-wifi-cafe.md` et `04-2-vue-du-curieux.md` | simplification « On suppose un Wi-Fi ouvert classique […] (Wi-Fi Enhanced Open) chiffrent cette liaison. » | formulation de l'enseignant, à sourcer (aussi dans `docs/scenario.md`) |
| [ ] `04-1-wifi-cafe.md` | « Le vrai danger : un faux point d'accès, par exemple nommé « Starbucks_Free » […] » | expliquer et sourcer le risque ; le nom est un exemple (repris de la maquette) |
| [ ] `06-serveur-meta.md` | « le lien vers la photo et la clé » | fonctionnement réel de l'envoi des médias |
| [ ] `06-serveur-meta.md` | « Meta […] sait qui écrit à qui, et quand » | métadonnées connues de Meta ; source |
| [ ] `07-notification-push.md` | « réveillé par le service de notifications de Google » | WhatsApp sur Android passe bien par ce service ; source |
| [ ] `08-cable-transatlantique.md` | « en environ 30 millisecondes » | latence réelle (voir aussi la section 5) |
| [ ] `09-chez-bob.md` | « Des accusés de réception confirment… » | préciser lesquels : ceux de TCP, ou les coches de WhatsApp |
| [ ] `10-sauvegardes-google.md` | « Google peut lire la copie de Google Photos » | Google Photos n'est pas chiffré de bout en bout ; source |

Faits **déjà sourcés** (à relire seulement pour la formulation) :
`00-3-vrai-trajet.md` (TeleGeography, 2023), `06-serveur-meta.md` (30 jours, politique de confidentialité WhatsApp),
`07-notification-push.md` (EFF, 2026), `10-sauvegardes-google.md` (The Register, 2021).

## 2. Hypothèses du scénario, à assumer ou à changer

- [ ] Alice et Bob ont un smartphone Android (`01-alice-envoie.md`).
- [ ] Les sauvegardes automatiques sont activées chez Alice et chez Bob, y compris Google Photos chez Bob (`10-sauvegardes-google.md`).

## 3. Glossaire (`content/glossary.json`)

Les 33 définitions sont marquées `"aVerifier": true`. Elles ont été rédigées pour des élèves de 15 à 19 ans ;
à relire pour l'exactitude et le niveau :

- [ ] satellite, câble sous-marin
- [ ] application, fichier, octet (1 ko = 1 000 octets ; 1 Mo = 1 000 ko)
- [ ] compression, chiffrement de bout en bout, clé
- [ ] paquet, adresse IP, port, TCP, 4 couches (TCP/IP)
- [ ] Wi-Fi, point d'accès, métadonnées, TLS
- [ ] routeur, adresse IP privée, adresse IP publique, NAT, FAI, fibre optique
- [ ] datacenter, serveur, cloud, notification push
- [ ] latence, débit
- [ ] déchiffrement, accusé de réception
- [ ] sauvegarde, synchronisation

## 4. Choix de mise en scène faits par Claude, à valider

- [ ] **Cibles de caméra** des étapes 5 à 10 (champ `camera` de chaque fiche) : Lausanne de près (5),
  Lausanne et le serveur Meta (6), l'Europe et Montréal (7), tout le câble (8), vue d'ensemble (10).
- [ ] **Segments affichés** : l'étape 5 et l'étape 6 ne montrent que Lausanne → serveur Meta ;
  l'étape 8 met le câble en évidence et estompe les segments terrestres ; l'étape 10 n'affiche aucun segment.
- [ ] **Questions à discuter** ajoutées au texte, reprises de la colonne « Enjeu » du scénario :
  « qui détient les clés ? » (2), « qui possède les câbles ? Que se passe-t-il s'ils sont coupés ? » (8).
- [ ] **Mode lecture** : 15 secondes par étape après son animation (réglable fiche par fiche avec `duree`).
- [ ] **Vues rapprochées** (étapes 1, 4, 9) : objets et étiquettes de chaque fiche ; pas de paquets à l'étape 1
  (la photo n'est pas encore partie), paquets de la borne vers le téléphone à l'étape 9 (réception) ;
  phrase ajoutée à l'étape 4 : « Un curieux assis à la table voisine peut capter les ondes. »

## 5. Points ouverts du scénario (`docs/scenario.md`, « À vérifier »)

- [ ] Latence réelle Lausanne–Montréal, vers un serveur réellement situé à Montréal.
- [ ] Starlink : source pour la part des satellites, et préparation de l'enjeu géopolitique.
- [x] Câble transatlantique réel choisi : Amitié, Le Porge → Lynn, puis tronçon terrestre jusqu'à Montréal
  (sourcé dans `docs/scenario.md` et `docs/sources-donnees.md`).
- [ ] « Supprimer pour tous » sur Android : effet sur Google Photos et les sauvegardes.
- [ ] Étape 0 : enjeu Starlink à sourcer avant d'écrire un texte (`docs/scenario.md`, section Étape 0).

## 6. Données géographiques (`docs/sources-donnees.md`)

- [ ] Coordonnées des villes (Lausanne, Montréal), arrondies.
- [ ] Stations d'atterrissement (Le Porge 44,87 N ; 1,09 O — Lynn 42,47 N ; 70,95 O) placées au centre de la commune,
  pas à l'emplacement exact des installations.
- [ ] Longueur du câble Amitié : la source se contredit (6 783 km au total, 6 792 km en additionnant ses tronçons) ; rien n'est affiché.

## 7. Encore absent de l'application (pour mémoire)

Pas à relire, mais utile pour la vue d'ensemble :

- Vue rapprochée « paquet » (étapes 2 et 3) : écran provisoire « Vue à venir ».
- Étapes 7 et 10 : les trajets vers Google (notification, sauvegardes) ne sont pas encore dessinés.
- Compteur de copies de la photo (le champ `copies` des fiches est prêt) et question finale.
- Bouton « Ce que l'on simplifie » qui regroupe toutes les simplifications.
- Tracé du câble : arc simplifié, à revoir dans une tâche séparée.
