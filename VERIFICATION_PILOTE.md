# Vérifier Cairn Affinités avant ouverture

Utiliser une copie de la branche cairn-v2-pilote et des données fictives. Depuis le répertoire extrait, lancer `python -m http.server 8000 --bind 127.0.0.1` puis ouvrir [Accueil](http://127.0.0.1:8000/accueil.html) sur le même ordinateur. Arrêter avec Ctrl+C. Pour un téléphone physique, utiliser un environnement de test privé accessible depuis cet appareil.

## Démonstration en cinq minutes

1. Dans la [matrice](http://127.0.0.1:8000/matrice.html), choisir Exemple. La PME fictive de négoce envisage un poste d’assistant commercial. Filtrer sur le futur poste. Vérifier les cinq missions et repérer qui sait traiter une réclamation en autonomie.
2. Ouvrir Futur poste puis Charge. Les 52 h mensuelles sont réparties entre 18 h couvertes et 34 h restantes. Si Hugo devient autonome sur les devis et les réclamations, il reste 14 h dont 12 h faute de temps et 2 h faute de relais disponible. Les 20 h de Hugo sont partagées entre les missions.
3. Modifier uniquement les heures déjà prises de Hugo. À 140 h, la progression laisse 34 h à couvrir. À 100 h, les avoirs représentent toujours 6 h sans solution interne immédiate. Demander qui pourrait les apprendre et qui aurait le temps de former cette personne.
4. Rétablir 120 h. Exporter les missions puis choisir Reprendre dans le [diagnostic](http://127.0.0.1:8000/besoin.html). Ouvrir Cairn-Poste.json et retrouver les deux soldes de 34 et 14 h. Examiner le fichier séparément. Les noms des collègues doivent être absents. Les libellés de missions restent en clair.

## Recette à consigner séparément sur chaque appareil

Indiquer la révision, le navigateur, la largeur, la date et le résultat observé de chaque contrôle. Une case vide reste à vérifier.

- [ ] À 360 et 1280 px, atteindre chaque étape depuis l’accueil. Vérifier le défilement dans la grille, le focus au clavier et la lecture des niveaux sans couleur.
- [ ] Imprimer la matrice en A4 avec huit personnes et trente tâches. Vérifier la dernière colonne, la dernière tâche et la répétition des en-têtes.
- [ ] Dans le [radar RH](http://127.0.0.1:8000/index.html#cabinet), comparer les deux points de vue fictifs et retrouver cinq questions pour chaque interlocuteur. Contrôler que les notes privées sont exclues par défaut du document partagé.
- [ ] Dans le [profil libre](http://127.0.0.1:8000/index.html#libre), télécharger puis ouvrir le PNG sans pseudo. Vérifier les sept préférences et l’absence de lien local à envoyer.
- [ ] Tester le passage du rapport à [Cairn 90](http://127.0.0.1:8000/integration.html). Vérifier au plus deux thèmes, aucun nom ni score transféré, neuf jalons et aucune note privée dans la fiche d’accueil et l’agenda.
- [ ] Examiner le stockage après fermeture et réouverture puis tester l’effacement. Supprimer séparément les téléchargements fictifs. Ne pas ouvrir la collecte réelle avant validation des droits d’accès.

## Vérifications reproductibles

Lancer `for f in tests/*.cjs; do node "$f" || exit 1; done` depuis la racine. Ces simulations ne valident ni la mise en page ni les échanges réels.

Avec Playwright Python et son Chromium déjà installés, lancer `python tests/parcours_navigateur.py`. Le script utilise uniquement les deux pages locales hors connexion. Il contrôle les largeurs de 360 et 1 280 px, le changement de charge, le téléchargement et la reprise du poste. Un échec au démarrage laisse le contrôle en attente. Même réussi, ce test ne couvre ni le tactile sur appareil physique ni l’impression.
