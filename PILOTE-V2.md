# Cairn Affinités • V2 pilote

Version de travail du 22 décembre 2026. Base du dépôt nansvenet/radar-cairn au commit 9a0a8899a3f75c5704637d2a412da644085aa658. Aucun déploiement.

## Démonstration

Ouvrir test.html ou la version autonome Cairn_V2.html dans un navigateur. Les trois rapports sont accessibles sans inscription. Pour simuler une campagne, choisir une équipe fictive, conserver les données d’exemple, répondre aux huit blocs puis compléter par des collaborateurs fictifs. La première campagne simule des avis opposés sur les décisions. Lancer la suivante depuis le rapport, répondre et compléter une seconde fois. Comparer les moyennes et les effectifs. Les données de démonstration restent sur cet appareil. Si le navigateur interdit le stockage pour les fichiers locaux, servir le dossier localement avec Python via python -m http.server 8000 --bind 127.0.0.1 et ouvrir http://127.0.0.1:8000/test.html.

## Évolutions

Les sept axes ont une moyenne calculée sans arrondi intermédiaire. Les seuils restent 0,5 et 1. Un écart-type de population au moins égal à 1 ou au moins deux divergences de question de 1,5 point déclenchent un approfondissement. Le moteur de missions et le parcours manager partagent ces règles. Le socle est prioritaire sous 3 de moyenne. Une note de socle au plus égale à 2 entraîne un conseil collectif sans décompte ni identification de la réponse. Ces règles expérimentales peuvent être trop sensibles. Elles ne constituent ni un diagnostic individuel ni un instrument validé.

Le questionnaire manager et équipe se réfère aux quatre dernières semaines afin de limiter le recouvrement entre deux mesures trimestrielles. Les 32 items et leurs inversions restent inchangés. Ne pas comparer une campagne historique V1 portant sur six mois à une campagne V2 comme si elles étaient équivalentes. Commencer sur des équipes pilotes neuves.

## Recette reproductible

Depuis la racine du dépôt, avec Node 24 sans dépendance, lancer les commandes suivantes.

```sh
node tests/audit.cjs
node tests/serveur.cjs
node tests/apercu.cjs
```

Le premier test écrit simulations.csv et remplace ce fichier de sortie. Le troisième régénère Cairn_V2.html. La table de l’audit donne dans l’ordre le scénario, le nombre de rapports, les titres de moyennes proches, les écarts nets, les points à surveiller, les alertes et les titres de moyennes proches malgré une alerte. Les colonnes de signaux peuvent se chevaucher. La graine 22122026 reproduit les entrées de la V1. La commande node tests/sync.cjs synchronise la copie du moteur embarquée en fin de Code.gs après toute modification de moteur.js.

## Collecte pilote à vérifier avant ouverture

Le serveur reste désactivé dans config.js. Pour une recette indépendante, utiliser un nouveau tableur de test et un déploiement Apps Script distinct selon apps-script/MISE-EN-PLACE.md. Régler SITE dans Code.gs sur l’adresse HTTPS de la copie de test, jamais sur celle de la V1. Placer l’adresse /exec dans la copie de config.js de recette uniquement. Déployer ensemble le serveur et le client V2. Les clients V1 ne transmettent pas le nouvel identifiant d’envoi. Ne pas réutiliser le serveur ni le tableur V1 en activité.

Le serveur conserve la première campagne sous l’identifiant d’origine, les suivantes sous id@numero. La table Campagnes trace les ouvertures suivantes et la colonne envoi de Reponses permet de reconnaître une relance du même envoi. Un identifiant de tentative ne garantit pas une personne unique. La campagne se lance manuellement. Le lien du manager reste stable, le lien d’équipe doit être redistribué après chaque ouverture. Les courriels des campagnes suivantes ne sont pas automatiques. Les administrateurs du stockage ont accès aux données brutes.

Avant une utilisation avec des salariés, vérifier sur appareils indépendants la réception d’e-mails de test, les envois simultanés et les reprises réseau, la clôture des anciens liens, la comparaison des campagnes, l’impression et le rendu mobile. Examiner le risque de réidentification dans les petits groupes et les mises à jour successives. Définir les droits d’accès et la conservation. Le seuil de trois réponses limite l’affichage sans garantir l’anonymat. Les tests Node emploient des services Google simulés et un DOM minimal. Ils ne mesurent ni la charge réelle ni le rendu visuel.
