# Cairn Affinités · Essai de collecte directe

Cette version accompagne un pilote en français avec des données fictives. Les dossiers locaux ouverts depuis « Espace RH » conservent le retour manuel. Un dossier de collecte directe se prépare dans le classeur de test. Chaque dossier dispose de son propre lien de suivi.

## Installation sur un environnement de test

1. Utiliser un classeur Google privé réservé aux essais et son projet Apps Script associé. Copier le fichier complet `apps-script/Code.gs` de la branche pilote. Le moteur est inclus à la fin.
2. Enregistrer et recharger le classeur. Vérifier la présence du menu Cairn. Déployer le script comme application web exécutée par le propriétaire dans un environnement permettant aux testeurs de poster vers l’URL /exec. Vérifier les autorisations du projet avant de les accorder. Ce fichier contient aussi les fonctions de messagerie du diagnostic d’équipe.
3. Renseigner `recrutementApi` dans `config.js` avec cette URL /exec sur la copie de test uniquement. Laisser `api` inchangé. Héberger la branche sur une adresse HTTPS de test distincte de la production.
4. Dans le classeur, choisir Cairn puis Préparer un recrutement. Saisir l’URL HTTPS de la page index.html de test, le poste, le nombre de membres de l’équipe hors direction (3 à 10) et le nombre de candidatures prévues (1 à 10). Une réponse de direction est prévue.
5. Conserver le lien RH privé affiché. Il donne accès au suivi et aux candidatures sans autre authentification. Ne pas l’envoyer aux répondants. Attribuer une invitation par personne et conserver séparément la correspondance des numéros. Le statut « en attente » signifie qu'aucune réponse n'a été reçue. Le site ne suit pas la distribution des messages.

## Recette à réaliser avant toute ouverture

- Avec cinq profils fictifs dans des navigateurs séparés, vérifier les 32 questions de chaque membre et de la direction, puis les 35 questions candidat. Envoyer manuellement les invitations à des testeurs autorisés. Le script de recrutement n’envoie pas de courriel.
- Vérifier le retour depuis un téléphone et un ordinateur, les redirections du serveur et les erreurs réseau. Sur le tableau RH, cliquer sur Actualiser les réponses. Comparer les fiches avec celles du mode local en utilisant les mêmes réponses.
- Vérifier que la moyenne reste masquée tant que la direction et tous les membres prévus n'ont pas répondu. Une personne absente peut bloquer le groupe. Une candidature supplémentaire en attente ne bloque pas les autres.
- Une réponse déjà enregistrée ne se remplace pas. Une nouvelle tentative avec le même contenu doit confirmer la réception sans doublon. Le bouton de relecture précède l’envoi.

## Limites du pilote

Les invitations et le lien RH donnent accès à leur détenteur. L’outil ne vérifie pas l’identité de chaque répondant. Les personnes ayant accès au classeur peuvent lire les réponses individuelles. Les liens expirent après 30 jours, sans suppression automatique des données. Les brouillons non envoyés peuvent rester dans le navigateur. Les codes locaux ne sont pas migrés.

À la fin du test, désactiver le déploiement de test, vider le réglage de collecte et supprimer les données fictives du classeur réservé au test. Avant des candidatures réelles, prévoir des comptes RH authentifiés, des droits par entreprise, la révocation des invitations, les durées de conservation, la suppression des dossiers et une information adaptée aux personnes.

## Tests locaux sans service externe

Depuis la racine, exécuter `node tests/collecte.cjs` et `node tests/experience.cjs` avec Node 24. Ces tests simulent le navigateur, le tableur et le transport. Ils ne valident pas le déploiement.
