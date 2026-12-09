---
etape: 4
titre: "Wi-Fi ouvert du café : qui voit quoi ?"
niveau: 5
vue: rapprochee
scene: paquet
evenement: couches
parametres: { pointdevue: curieux }
libelles:
  couche1-titre: "1 · Accès réseau — Wi-Fi"
  couche1-detail: "Du téléphone d'Alice à la borne du café"
  couche2-titre: "2 · Internet — IP"
  couche2-detail: "De : IP privée du téléphone d'Alice → À : serveur Meta"
  couche3-titre: "3 · Transport — TCP"
  couche3-detail: "Paquet n° 37 sur environ 150"
  couche4-titre: "4 · Application — WhatsApp (contenu)"
  couche4-contenu-curieux: "Illisible : chiffré de bout en bout"
  couche4-octets: "9f3a 0c7e b21d 44e8 a07f 1c92 …"
  lisible: "Lisible par le curieux"
  illisible: "Illisible pour le curieux"
exemples: [couche3-detail, couche4-octets]
vocabulaire: [metadonnees, tls]
# À VÉRIFIER : simplification « Wi-Fi ouvert classique » et Wi-Fi Enhanced Open (voir docs/a-relire.md).
simplification: "On suppose un Wi-Fi ouvert classique, sans chiffrement de la liaison radio. Certains réseaux ouverts récents (Wi-Fi Enhanced Open) chiffrent cette liaison."
---
Le curieux capte chaque paquet au passage. Il lit les enveloppes extérieures (d'où, vers où, combien), mais pas le contenu : la photo reste chiffrée.
<!-- À VÉRIFIER : reprise de la légende de la maquette docs/maquettes/paquet-couches.html ; voir aussi les deux encadrés ci-dessous. -->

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
