---
etape: 3
titre: "Découpage en paquets"
niveau: 5
vue: rapprochee
scene: paquet
evenement: decoupage
parametres: { pointdevue: alice }
libelles:
  decoupage-total: "environ 150 paquets"
  couche1-titre: "1 · Accès réseau — Wi-Fi"
  couche1-detail: "Du téléphone d'Alice à la borne du café"
  couche2-titre: "2 · Internet — IP"
  couche2-detail: "De : téléphone d'Alice → À : serveur Meta"
  couche3-titre: "3 · Transport — TCP"
  couche3-detail: "Paquet n° 37 sur environ 150"
  couche4-titre: "4 · Application — WhatsApp (contenu)"
  couche4-contenu-alice: "Un morceau de la photo, déjà chiffré sur le téléphone d'Alice"
exemples: [couche3-detail]
vocabulaire: [paquet, adresse-ip, port, tcp, quatre-couches]
---
La photo chiffrée est découpée en environ 150 paquets.
<!-- À VÉRIFIER : nombre de paquets (≈ 150 pour ≈ 200 ko), sans source dans docs/scenario.md. -->

Chaque paquet porte une étiquette : l'adresse de départ, l'adresse d'arrivée et un numéro d'ordre.

Avant de partir, chaque morceau de la photo est emballé dans 4 couches, comme des enveloppes glissées les unes dans les autres.
<!-- Image reprise de la légende de la maquette docs/maquettes/paquet-couches.html. -->
