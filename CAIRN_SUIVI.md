# Cairn Affinités — Journal du pilote

## Session 00 · 25 décembre 2026 à 02 h 02 (Paris)
Préparation hors des 60 créneaux du 26 au 30 décembre. Révision distante de départ 80b3f03f34b59a6d839daeb6fb97d1322a5e8a8a sur cairn-v2-pilote. Journal absent à la lecture initiale.

- Problème rencontré — repérer les tâches sans relais imposait de parcourir toutes les lignes. Les compétences non évaluées pouvaient être confondues avec une absence de compétence.
- Livraison — matrice.html ajoute quatre compteurs et des listes par niveau de couverture, les relais à former ou à perfectionner, le filtre du futur poste et une synthèse imprimée de toute l’équipe. Une ligne incomplète reste à vérifier sauf si au moins deux personnes sont déjà autonomes. Le lien vers besoin.html ouvre le diagnostic distinct sans transmettre de noms. Les deux liens de l’accueil ont été contrôlés dans le code.
- Vérification — tests/matrice.cjs enrichi. Exécution de node tests/matrice.cjs, node tests/besoin.cjs (1 500 simulations), node tests/recrutement.cjs et node tests/integration.cjs réussie. git diff --check sans erreur. Exemple fictif de 12 tâches dont 5 sur le poste, 34 h puis 14 h restantes. Aucun retour utilisateur réel.
- Limites — tests Node avec interface simulée. Chromium indisponible (lanceur présent, exécutable manquant). Rendu mobile, bureau et impression physique non vérifiés. La dépendance à un seul relais ne mesure pas à elle seule la criticité métier.
- Priorité suivante — accélérer la saisie de tâches personnalisées par collage multiligne, dédoublonner et préserver les évaluations existantes. Vérifier les exports et le parcours clavier dès qu’un navigateur est disponible.
