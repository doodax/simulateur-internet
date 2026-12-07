---
etape: 6
titre: "Le serveur de Meta"
niveau: 2
vue: globe
scene: globe
camera: { lat: 48.3, lng: 5.3, altitude: 0.25 }   # région : Lausanne et le serveur Meta
trajet:
  visibles: [lausanne-meta]
  evidence: [lausanne-meta]
lieux: [lausanne, meta]
vocabulaire: [datacenter, serveur, cloud]
copies: [2]
fait: "Les médias (photos, vidéos…) sont conservés chiffrés jusqu'à 30 jours sur les serveurs de WhatsApp."
source: { label: "Politique de confidentialité de WhatsApp (EEE)", url: "https://www.whatsapp.com/legal/privacy-policy-eea/revisions/20230717?lang=fr" }
simplification: "Un seul serveur Meta, « en Europe », sans ville précise."
---
Les paquets arrivent dans un datacenter de Meta, en Europe. Le serveur garde la photo, toujours chiffrée : c'est la deuxième copie.

Il envoie à Bob un petit message : le lien vers la photo et la clé.
<!-- À VÉRIFIER : fonctionnement exact (lien et clé envoyés à Bob), sans source dans docs/scenario.md. -->

Meta ne peut pas voir la photo, mais sait qui écrit à qui, et quand.
<!-- À VÉRIFIER : métadonnées connues de Meta ; sourcer (politique de confidentialité ?). -->
