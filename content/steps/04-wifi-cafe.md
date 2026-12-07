---
etape: 4
titre: "Le Wi-Fi ouvert du café"
niveau: 4
vue: rapprochee
scene: lieu
parametres: { lieu: cafe, paquets: envoi }
objets: [telephone, borne, routeur, fibre, curieux]
etiquettes:
  telephone: "Téléphone d'Alice"
  borne: "Borne Wi-Fi ouverte"
  routeur: "Routeur du café"
  fibre: "Fibre vers le fournisseur d'accès"
  curieux: "Ordinateur d'un curieux"
vocabulaire: [wi-fi, point-d-acces, metadonnees, tls]
# À VÉRIFIER : simplification « Wi-Fi ouvert classique » et Wi-Fi Enhanced Open (voir docs/a-relire.md).
simplification: "On suppose un Wi-Fi ouvert classique, sans chiffrement de la liaison radio. Certains réseaux ouverts récents (Wi-Fi Enhanced Open) chiffrent cette liaison."
---
Les paquets partent du téléphone d'Alice vers la borne Wi-Fi du café. Un curieux assis à la table voisine peut capter les ondes.

### Ce que le curieux voit
- Qu'Alice utilise WhatsApp
- L'heure de l'envoi
- La quantité de données
- Des adresses techniques du téléphone (adresse MAC, souvent aléatoire, et adresse IP privée)
<!-- À VÉRIFIER : ce qu'un voisin voit réellement sur un Wi-Fi ouvert non chiffré (nom du service, heure, volume, adresses). Trouver une source. -->

### Ce qu'il ne voit pas
- La photo
- Le texte du message
- Que la photo est destinée à Bob
<!-- À VÉRIFIER : le curieux voit seulement que le téléphone échange avec des serveurs de WhatsApp (contenu et destinataire chiffrés). Source. -->

> Le vrai danger : un faux point d'accès, par exemple nommé « Starbucks_Free », installé par quelqu'un d'autre.
<!-- À VÉRIFIER : expliquer et sourcer le risque du faux point d'accès. « Starbucks_Free » est un nom d'exemple. -->
