# Brancher le radar sur Google Sheet (environ 10 minutes, sur ordinateur)

Tant que ce n'est pas fait, la page du test tourne en **mode démonstration** : bandeau jaune, rien n'est envoyé, les réponses restent sur le téléphone. C'est utile pour tester, mais ça ne marchera pas pour une vraie équipe.

## 1. Créer le Google Sheet
1. Connectez-vous à Google avec **cairn.affinites@gmail.com**.
2. Allez sur sheets.google.com et créez une feuille vide. Nommez-la **Radar Cairn · réponses**.

## 2. Coller le script
1. Dans la feuille : menu **Extensions → Apps Script**.
2. Effacez tout ce qu'il y a dans `Code.gs`.
3. Collez le contenu du fichier `apps-script/Code.gs` du dépôt (sur GitHub : ouvrez le fichier, bouton **Copy raw file**).
4. Cliquez sur l'icône disquette (Enregistrer).

## 3. Publier en application web
1. En haut à droite : **Déployer → Nouveau déploiement**.
2. Roue dentée à côté de « Sélectionner le type » : **Application Web**.
3. Description : `radar v1`.
4. **Exécuter en tant que : Moi** (cairn.affinites@gmail.com).
5. **Qui a accès : Tout le monde**. C'est nécessaire pour que le site puisse envoyer les réponses. Personne ne peut lire la feuille : le script ne renvoie que des moyennes, et seulement avec le bon lien secret.
6. **Déployer**. Google demande d'autoriser l'accès :
   - choisissez le compte cairn.affinites ;
   - écran « Google n'a pas validé cette application » : **Paramètres avancés → Accéder à … (non sécurisé)**. C'est normal, c'est votre propre script ;
   - **Autoriser** (il demande l'accès à la feuille et à l'envoi d'e-mails).
7. Copiez l'**URL de l'application Web** (elle finit par `/exec`).

## 4. Brancher le site
1. Sur GitHub, ouvrez `config.js`, cliquez sur le crayon (Modifier).
2. Collez l'URL entre les guillemets : `api: "https://script.google.com/macros/s/…/exec"`.
3. **Commit changes**. Après 1 à 2 minutes, le bandeau jaune disparaît de https://nansvenet.github.io/radar-cairn/test.html.

## 5. Vérifier (2 minutes)
1. Ouvrez la page du test sur votre téléphone, choisissez « Je teste sur mon équipe », mettez votre propre adresse.
2. Vous devez recevoir l'e-mail « Votre radar d'équipe est prêt ».
3. Dans la feuille, l'onglet **Radars** a une ligne de plus.

## Ce que contient la feuille
- **Radars** : chaque radar créé (prénom, entreprise, équipe, e-mail, effectif, secteur, fonction, date). C'est votre fichier de prospects.
- **Entreprises** : les espaces dirigeant.
- **Reponses** : les réponses, sans nom ni e-mail pour les membres d'équipe.
- **Retours** : note d'utilité (1 à 5), demande de rappel et téléphone. **Regardez cet onglet chaque jour** : une demande de rappel, c'est un appel à passer sous 48 heures.

## Si vous modifiez le script plus tard
**Déployer → Gérer les déploiements → crayon → Version : Nouvelle version → Déployer**. L'URL ne change pas.

Limite Gmail gratuite : environ 100 e-mails par jour, largement assez pour les tests.
