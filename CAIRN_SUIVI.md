# Cairn Affinités — Journal du pilote

## Session 00 · 25 décembre 2026 à 02 h 02 (Paris)
Préparation hors des 60 créneaux du 26 au 30 décembre. Révision distante de départ 80b3f03f34b59a6d839daeb6fb97d1322a5e8a8a sur cairn-v2-pilote. Journal absent à la lecture initiale.

- Problème rencontré — repérer les tâches sans relais imposait de parcourir toutes les lignes. Les compétences non évaluées pouvaient être confondues avec une absence de compétence.
- Livraison — matrice.html ajoute quatre compteurs et des listes par niveau de couverture, les relais à former ou à perfectionner, le filtre du futur poste et une synthèse imprimée de toute l’équipe. Une ligne incomplète reste à vérifier sauf si au moins deux personnes sont déjà autonomes. Le lien vers besoin.html ouvre le diagnostic distinct sans transmettre de noms. Les deux liens de l’accueil ont été contrôlés dans le code.
- Vérification — tests/matrice.cjs enrichi. Exécution de node tests/matrice.cjs, node tests/besoin.cjs (1 500 simulations), node tests/recrutement.cjs et node tests/integration.cjs réussie. git diff --check sans erreur. Exemple fictif de 12 tâches dont 5 sur le poste, 34 h puis 14 h restantes. Aucun retour utilisateur réel.
- Limites — tests Node avec interface simulée. Chromium indisponible (lanceur présent, exécutable manquant). Rendu mobile, bureau et impression physique non vérifiés. La dépendance à un seul relais ne mesure pas à elle seule la criticité métier.
- Priorité suivante — accélérer la saisie de tâches personnalisées par collage multiligne, dédoublonner et préserver les évaluations existantes. Vérifier les exports et le parcours clavier dès qu’un navigateur est disponible.

## Session 00 bis · 25 décembre 2026 à 02 h 04 (Paris)
Session manuelle supplémentaire hors des 60 créneaux. Branche cairn-v2-pilote vérifiée à e9cc2a1313aed3788147fe4d10c3e5b4e6dbd250. Journal relu.

- Problème — une PME disposant déjà de sa liste devait ressaisir chaque tâche.
- Changement — matrice.html permet de coller une colonne sans en-tête, avec aperçu, compteur et annulation. Les différences de casse, espaces, apostrophes et accents Unicode équivalents ne créent plus de doublons. Les entrées invalides bloquent le lot sans remplacement. Les tâches ajoutées restent vierges et hors du poste.
- Tests — node tests/matrice.cjs enrichi (108 nouvelles lignes sur 12 existantes, 120 au total, 121 refusées, doublons, colonnes multiples, annulation, conservation des évaluations et du solde simulé de 14 h). node tests/besoin.cjs (1 500 simulations), node tests/integration.cjs, node tests/recrutement.cjs et git diff --check réussis.
- Limites — tests Node sur interface simulée. Chromium indisponible. Collage texte uniquement, aucun chargement de fichier Excel. Aucun retour utilisateur réel.
- Prochaine priorité — vérifier les longues matrices à l’impression et l’accessibilité clavier, notamment la perte de focus lors de la sélection des tâches du poste.

## Point de vigilance avant les sessions programmées · 25 décembre 2026

À intégrer aux tests de la matrice, sans compter cette note comme une session. Contrôle du code à la révision 5a51899 : le collage et la banque emploient `taskKey`, mais la validation lors du changement d’étape utilise seulement `trim().toLowerCase()` et `valid()` ne rejette pas les noms de tâches équivalents dans une sauvegarde JSON.

- Cas fictif de non-régression : Léa a 20 h mobilisables, 12 h déjà prises, une mission sélectionnée de 6 h « Contrôle d’entrée » au niveau 4. Le solde attendu est 0 h. Si la même mission est saisie avec l’apostrophe droite (« Contrôle d'entrée »), le calcul peut afficher à tort 4 h à couvrir. Le collage reconnaît déjà ces deux graphies comme un doublon.
- Attendu : contrôler les doublons de tâches avec une règle cohérente en saisie manuelle, banque, collage et import JSON, signaler toute collision avant le calcul sans fusion silencieuse des évaluations ou charges contradictoires. Contre-test : deux missions réellement distinctes de 6 h chacune pour 8 h libres doivent laisser 4 h à couvrir.
- Résultat observé par lecture et exécution isolée du calcul et des validateurs, pas par clics dans un navigateur. À reproduire sur la dernière révision avant toute correction, puis vérifier au niveau de l’interface si possible. Aucun changement de fonctionnalité livré par cette note.

## Session 01 · 26 décembre 2026 à 00 h 13 (Paris)

- Base vérifiée sur cairn-v2-pilote — 661c6a759ad12b30b9cc5248afb0299a55661655. Reproduction du signalement du 25 décembre avant modification. Avec 8 h libres et une mission de 6 h, la variante d’apostrophe était acceptée à l’import et créait artificiellement 4 h de travail non couvert.
- matrice.html — la saisie manuelle, le calcul, le changement d’étape, l’impression et les fichiers JSON utilisent la même comparaison que la banque et le collage. Les deux lignes sont indiquées, sans fusion de niveaux ou d’heures. Un fichier en conflit est refusé sans modifier la matrice ouverte. Le focus est rétabli après sélection et suit la prochaine case visible quand le filtre retire la ligne.
- tests/matrice.cjs — exécution Node réussie. Une tâche laisse 0 h, son doublon bloque le calcul, deux tâches distinctes laissent bien 4 h. Cas NFC, casse, espaces, apostrophes, import, impression de l’avertissement et focus simulé vérifiés. Dix équipes fictives de 2 ou 3 managers, chacune avec 120 tâches, testées avant et après ajout d’un doublon. Lien vers besoin.html contrôlé. node tests/besoin.cjs réussi sur 1 500 simulations.
- Limites — aucun retour réel. Tests Node avec interface simulée. Chromium indisponible (exécutable manquant). Pas de contrôle visuel. Un ancien export avec doublons nécessite de corriger les libellés sur une copie avant reprise.
- Priorité suivante — vérifier la pagination à 120 tâches, les en-têtes répétés et les libellés longs, puis le parcours clavier dans un navigateur disponible.

## Session 02 · 26 décembre 2026 à 02 h 13 (Paris)

- Base distante vérifiée sur cairn-v2-pilote — 5b9adb458466a1300b6bc30727f763abb828019e. Journal relu. Le rendu HTML initial pour 40 personnes et 120 tâches donnait six tableaux de 120 lignes avec légende hors en-tête.
- matrice.html — impression A4 paysage par blocs de sept personnes au plus, lignes numérotées identiques entre groupes, en-têtes et légende répétés, espace accru pour les libellés longs. Chiffres foncés lisibles sans fond. « Imprimer le tableau du poste » limite le document aux tâches cochées sans bilan ni heures. Les noms et les niveaux des personnes restent visibles.
- tests/matrice-impression.cjs ajouté et exécuté sous Node. Six dimensions fictives, dont deux matrices de 120 × 40. Vérification des 4 800 valeurs sans omission ni répétition pour chacune, libellés courts et longs, distinction poste/rapport, absence de tâche hors sélection dans le document réduit et conservation des saisies. node tests/matrice.cjs et node tests/besoin.cjs réussis, dont le contrôle du lien besoin.html et 1 500 simulations.
- Limites — contrôle du HTML généré sous interface simulée. Chromium absent, MiniBrowser WebKit sans affichage fonctionnel. Pas de validation visuelle des sauts de page ni de PDF navigateur. Aucun retour utilisateur réel.
- Priorité suivante — sur les grandes matrices, accélérer la navigation au clavier entre cellules et vérifier la conservation du focus dans le filtre et après sélection de niveau. Revoir ensuite le transfert des missions vers le diagnostic détaillé.

## Session 03 · 26 décembre 2026 à 04 h 11 (Paris)

- Base distante vérifiée sur cairn-v2-pilote — 7f948aae25ea1c06f16a361a9c87ec6b3703c0c9. Journal relu. Chaque changement de niveau recréait toutes les cellules et demandait une ouverture du sélecteur.
- matrice.html — flèches entre cases visibles, Début et Fin dans la ligne, niveaux 1 à 4 et remise à zéro sur une case active. Le choix au clic ou par Entrée est conservé. Ajout du lien « Passer le tableau », du contour de focus et de l’annonce du niveau sélectionné. Modification ciblée du bouton et mise à jour des synthèses sans reconstruire la grille.
- tests/matrice-clavier.cjs ajouté. Node a vérifié la navigation filtrée, les limites, le retour du sélecteur, la conservation de Tab, les raccourcis modifiés, le retrait d’une hypothèse de formation et la charge recalculée. Sur 4 800 cases fictives, 120 changements de niveau sans remplacement du tableau. node tests/matrice.cjs, node tests/matrice-impression.cjs et node tests/besoin.cjs réussis, dont le contrôle du lien et les 1 500 simulations.
- Limites — interface simulée. Chromium toujours sans exécutable. Défilement réel, focus visuel sur écran étroit et annonce vocale à vérifier. Aucun retour utilisateur réel.
- Prochaine priorité — examiner la reprise des missions cochées dans besoin.html sans ressaisie, avec correspondance explicite des niveaux et des capacités, sans transférer de noms dans les URL ni écraser un diagnostic ouvert.

## Session 04 · 26 décembre 2026 à 06 h 18 (Paris)

- Base vérifiée sur cairn-v2-pilote — 998c393a90f13859b8fc801c521c9a390225c0d7. Journal relu. Le lien du diagnostic imposait une ressaisie de toutes les heures et des compétences.
- matrice.html et besoin.html — transfert local via Cairn-Poste.json et bouton Reprendre. Seules les missions cochées, leurs volumes, les heures libres et les niveaux utiles au calcul passent dans le fichier. Les noms sont remplacés par des numéros de colonne. Les libellés restent à contrôler. Aucune donnée dans le lien. Confirmation avant remplacement, durée à vérifier et économies initiales nulles. Seules les progressions explicitement cochées sont simulées. Les heures de surcharge et les sélections au-delà de 40 missions sont signalées sans troncature.
- tests/transfert.cjs ajouté. Les deux moteurs donnent 34 h puis 14 h sur le cas commercial et les mêmes soldes respectifs sur dix équipes fictives de deux ou trois managers, 40 missions de 100 caractères. Vérification des exclusions, de l’annulation, des imports refusés sans écrasement et de la sauvegarde. Commandes Node réussies pour tests/transfert.cjs, tests/matrice.cjs, tests/matrice-clavier.cjs, tests/matrice-impression.cjs et tests/besoin.cjs (1 500 simulations).
- Limites — tests Node sur interface simulée. Chromium indisponible. Téléchargement et sélecteur de fichiers natifs à tester. Le fichier contient des informations d’équipe, à garder en interne. Pas de retour utilisateur réel.
- Prochaine priorité — examiner la lisibilité et la pertinence des dix questions du radar et le passage des sujets confirmés à Cairn 90, avec un cas sans écart et un cas à deux priorités.

## Session 05 · 26 décembre 2026 à 08 h 16 (Paris)
- Départ vérifié sur cairn-v2-pilote à 8b1bb1bbac58013ad4891af8d3d0314bb5a67c06. Le guide concentrait quatre questions sur un thème même sans écart marqué et la synthèse omettait le second sujet proposé à Cairn 90.
- index.html — En cas d’accord, les trois thèmes les plus importants pour le candidat ouvrent chacun un échange à deux voix. Pour deux écarts ou plus, les deux premiers figurent dans la synthèse avec leurs repères et leurs questions respectives (1 et 2, puis 3 et 4). Un seul écart conserve quatre questions. Toujours dix questions, cinq par interlocuteur, sur sept thèmes.
- tests/recrutement.cjs — Échec reproduit avant correction sur le cas sans écart (décision au lieu de disponibilité). Après correction, le lien généré ouvre le script de integration.html sans fragment en cas d’accord, avec un thème pour un écart et avec #axes=6,5 pour deux écarts direction et équipe. Six actions ciblées vérifiées sur trois étapes, sans nom ni score dans le lien.
- Sept scripts Node réussis dans tests/ (besoin.cjs, integration.cjs, matrice-clavier.cjs, matrice-impression.cjs, matrice.cjs, recrutement.cjs, transfert.cjs), dont 1 500 simulations et dix équipes fictives. recrutement.cjs relancé avec succès après ajustement du libellé.
- Limites — DOM simulé, aucun retour réel. Le lanceur Chromium est installé mais son exécutable manque. Pagination de la synthèse à deux sujets et rendu mobile à vérifier.
- Prochaine priorité — contrôler la fidélité des actions et des notes de Cairn 90 lors du retrait puis du remplacement d’un thème, y compris après export et réouverture.

## Session 06 · 26 décembre 2026 à 10 h 20 (Paris)
- Départ vérifié sur cairn-v2-pilote à d5a9680f42e01f5bbe522f81d1e878c5aec6df70. Défaut reproduit avant correction dans Cairn 90. Après remplacement du thème Disponibilité par Coopération, trois coches invisibles restaient dans le JSON et pouvaient réapparaître au retour du thème.
- integration.html — confirmation avant le retrait d’un thème avec des actions réalisées, annulation possible et retour du focus au choix modifié. Nettoyage des coches hors plan et des notes sans étape valide, y compris à la reprise des anciens fichiers. Les notes des neuf étapes restent attachées à leur date relative. Rappel à l’enregistrement que le JSON contient les notes en clair.
- tests/integration.cjs — simulation d’un plan fictif avec cinq actions cochées. Après annulation, cinq restent cochées. Après remplacement et réouverture, deux sur 27 restent cochées, la note de J+7 est conservée et absente du message, de la fiche d’accueil et de l’agenda. Retour au thème initial sans réactivation des trois coches. Export et réouverture simulés via les gestionnaires du formulaire.
- Les sept scripts Node tests/*.cjs ont réussi, dont 1 500 simulations de besoin et dix équipes fictives de transfert. Aucun retour utilisateur réel. Chromium indisponible (exécutable manquant). Confirmation native, clavier et sélecteur de fichier à vérifier en navigateur.
- Prochaine priorité — vérifier les identifiants des rendez-vous à l’export répété d’un même plan Cairn 90 et après réouverture. Éviter les doublons sans inclure de données nominatives.

## Session 07 · 26 décembre 2026 à 12 h 19 (Paris)
- Départ vérifié sur cairn-v2-pilote à d370b9457bea4af9b554843db01ac5675af6f854. Échec reproduit avant correction dans tests/integration.cjs. Deux exports successifs du même plan produisaient neuf nouveaux identifiants de rendez-vous.
- integration.html — chaque plan reçoit un identifiant aléatoire local conservé dans son JSON. Chaque étape garde son identifiant lors d’un report et le numéro de révision du calendrier augmente. Indications pour reprendre un plan ou en créer un autre. Un ancien JSON sans identifiant reste lisible et doit être réenregistré pour conserver son nouvel identifiant.
- tests/integration.cjs — neuf identifiants distincts et stables après export répété, reprise et report fictif du 11 au 18 janvier 2027. Neuf événements de révision 1, aucun nom du cas fictif, note privée, organisateur ou invité dans le fichier simulé. Nouveau plan distinct, anciens fichiers acceptés et champs d’agenda mal formés refusés.
- Sept scripts Node tests/*.cjs réussis, dont 1 500 simulations de besoin et dix équipes fictives de transfert. Limites — navigateur Chromium sans exécutable et aucun import dans un agenda réel. La stabilité des identifiants ne garantit pas la suppression des doublons par chaque application. Les anciens exports ICS ne peuvent pas être rapprochés rétroactivement.
- Prochaine priorité — examiner les liens et les libellés de l’accueil vers les parcours besoin, matrice, radar et intégration, y compris au clavier et sur petit écran si possible.

## Point de vigilance du 26 décembre · demande d’accompagnement

À reprendre dans une prochaine session, sans compter cette note comme une livraison. Sur besoin.html à 7f5f204, le calcul affiche correctement les heures non couvertes de récurrence incertaine, mais le brouillon copiable les omet. Cas fictif : import matrice, une mission de 6 h/mois, personne autonome avec 2 h/mois libres ; la carte affiche 4 h incertaines, tandis que le brouillon annonce seulement « 0 h récurrentes et 0 h ponctuelles ». Conserver les 4 h et l’incertitude dans la demande (ex. « Il reste 4 h par mois à couvrir dans la simulation ; leur récurrence reste à confirmer. »). Contre-tests : modifier seulement la récurrence en récurrente donne 4 h récurrentes et aucune heure incertaine ; une capacité de 6 h pour 6 h de besoin donne 0 h. Tester le brouillon sans envoyer de message. Reproduction par script isolé sur DOM simulé, non en navigateur. Revalider sur la dernière révision avant correction.

## Session 08 · 26 décembre 2026 à 14 h 16 (Paris)
- Départ vérifié à b223779dd64333810304b1e9681231f712e31995 sur cairn-v2-pilote. Note de vigilance conservée. Reproduction sur cette révision du brouillon qui omettait les 4 h de récurrence inconnue pour 6 h de besoin et 2 h disponibles.
- besoin.html — diagnostic et brouillon partagent le solde total et sa ventilation. L’avertissement sur les heures du poste sans mission, auparavant ajouté après la construction du texte, est désormais visible.
- accueil.html — choix explicite entre matrice et diagnostic direct, boutons empilés sur petit écran, annonce des dix questions. Focus visible et déplacé à la rubrique demandée lors des changements de vue.
- tests/transfert.cjs et tests/accueil.cjs — vérification sans envoi du brouillon à 4 h incertaines puis 4 h récurrentes, 0 h et 9 h mixtes (4 + 2 + 3). Quatre destinations, ancres et focus simulé vérifiés. Les huit scripts Node tests/*.cjs ont réussi, dont 1 500 simulations et dix équipes fictives.
- Limites — DOM simulé, Chromium sans exécutable. Aucune validation visuelle mobile ni manipulation réelle au clavier. Aucun retour utilisateur réel.
- Prochaine priorité — permettre le retour vers l’accueil depuis les outils autonomes en protégeant les saisies non enregistrées. Vérifier annulation et reprise.

## Session 09 · 26 décembre 2026 à 16 h 18 (Paris)
- Départ vérifié à 37e15f70fb4a3d2cd569241c223f7d9da24f6e6b sur cairn-v2-pilote. Aucun lien direct vers l’accueil dans les trois outils autonomes et aucun avertissement de sortie du navigateur pour les saisies modifiées.
- matrice.html, besoin.html et integration.html — lien Accueil au clavier avec focus visible. Demande de confirmation native avant sortie si modifications, y compris pour une liste en attente dans la matrice ou un brouillon de demande retouché dans le diagnostic. Ce brouillon reste exclu du JSON. L’export complet demandé remet l’état de modification à zéro pour les données du fichier.
- tests/accueil.cjs — échec initial sur le lien absent. Sur chaque outil, sortie libre initialement, événement de départ bloqué après saisie fictive sans altération de la valeur, export JSON simulé, nouvelle modification puis reprise du fichier et vérification de la valeur restaurée. Liste en attente et brouillon testés. Les huit scripts Node tests/*.cjs ont réussi, dont 1 500 simulations et dix équipes fictives de transfert.
- Limites — Chromium sans exécutable. DOM simulé, aucun retour utilisateur réel. Le navigateur décide de présenter ou non la confirmation, surtout sur mobile. Un téléchargement demandé peut être annulé sans que l’outil le sache. Vérifier le fichier avant de quitter.
- Prochaine priorité — examiner la perte des retouches du brouillon de demande lors du recalcul de besoin.html et permettre de les conserver sans transmettre un bilan périmé.

## Session 10 · 26 décembre 2026 à 18 h 14 (Paris)
- Départ vérifié à 4400fbfa84281c3b2934a51a93c24fe9e57f025b sur cairn-v2-pilote. Échec reproduit dans tests/transfert.cjs. Une heure disponible supplémentaire effaçait la précision du manager en ramenant le solde de 9 h à 8 h.
- besoin.html — le texte retouché reste intact. Si la proposition change, la nouvelle version apparaît à côté du brouillon. Le bouton de copie attend une relecture explicite ou un remplacement confirmé. Une saisie invalide bloque aussi ce bouton. Un changement de dossier confirmé efface le brouillon. Retouches exclues du JSON et bloc de demande masqué à l’impression.
- tests/transfert.cjs — simulations vérifiées pour les soldes de 9, 8 puis 7 h, saisie temporairement vide, annulation et confirmation du remplacement, copie simulée après relecture, refus de changer de dossier et import accepté sans reprise des annotations. Les huit scripts Node tests/*.cjs passent, dont 1 500 simulations et dix équipes fictives de transfert.
- Limites — aucun envoi, aucune donnée réelle. DOM et presse-papiers simulés. Chromium sans exécutable. La relecture reste humaine et la sélection manuelle du texte reste possible. Le brouillon ne survit pas à la fermeture de l’onglet.
- Prochaine priorité — contrôler le parcours invitation depuis l’accueil jusqu’au questionnaire du bon rôle, y compris les codes copiés avec espaces et les codes invalides, sans envoyer de réponse.

## Session 11 · 26 décembre 2026 à 20 h 20 (Paris)
- Départ vérifié à af127f24cb10414757e7911e47d158443fa196b9 sur cairn-v2-pilote. L’accueil rejetait les espaces de copie et présélectionnait le candidat. Le second formulaire transformait le code comme un nom de mission, avec troncature à 30 caractères pouvant supprimer le suffixe -2.
- accueil.html et index.html — choix explicite du rôle sur l’accueil. Les deux formulaires retirent les espaces périphériques, normalisent les majuscules et conservent le code jusqu’à 40 caractères. Refus des formats incorrects, du code réservé libre et des jetons directs, avec invitation à ouvrir le lien reçu.
- tests/accueil.cjs — échec reproduit avant correction sur les espaces. Après correction, 18 parcours fictifs simulés (deux formulaires, trois rôles, trois longueurs) jusqu’à la lecture de la mission et la construction des 35 questions candidat ou 32 questions direction et équipe. Onze entrées invalides et rôle vide refusés par formulaire. Les huit scripts Node tests/*.cjs et la compilation des scripts intégrés des deux pages ont réussi.
- Limites — aucun questionnaire envoyé. La validation locale vérifie le format et ne peut pas confirmer l’existence d’une mission. Chromium sans exécutable. Affichage des messages natifs et collage mobile à vérifier.
- Prochaine priorité — examiner la reprise et l’effacement des réponses partielles du radar sur un navigateur partagé. Vérifier l’isolation des missions, rôles et vagues avec des cas fictifs.

## Session 12 · 26 décembre 2026 à 21 h 13 (Paris)
- Départ vérifié à add54dd2c749e17ffe39836acafb7b2bf33dffff. Le test initial reproduit une écriture dans le stockage local dès le premier choix. Un autre répondant suivant le même lien pouvait reprendre ces choix par le bouton principal.
- index.html — sauvegarde des nouveaux brouillons du radar désactivée par défaut. Option pour appareil personnel, avertissement sur la lecture possible via le même lien. Si un brouillon existe, la reprise est distincte du démarrage à zéro. Une session sans sauvegarde peut être effacée sans supprimer le brouillon précédent. Le nettoyage prévu après réception d’une invitation directe reste inchangé.
- tests/recrutement.cjs — six contextes fictifs isolés par mission, rôle, vague et thèmes. Vérification du démarrage vierge, de la reprise volontaire, du contenu limité aux choix, de la suppression ciblée et d’un refus de stockage. Contrôle du texte des boutons et compilation du radar. Les huit scripts Node tests/*.cjs ont réussi, dont 1 500 simulations de besoin et dix équipes fictives de transfert.
- Limites — stockage et interface simulés, Chromium sans exécutable. Aucun envoi ni retour réel. La reprise volontaire ne vérifie pas l’identité. Toute personne utilisant le même navigateur et le lien peut reprendre un brouillon volontairement enregistré. Sans sauvegarde, recharger perd les choix.
- Prochaine priorité — examiner la sortie et le rechargement en cours de questionnaire sans sauvegarde, ainsi que la conservation du choix de sauvegarde après une erreur de validation du nom ou du consentement.

## Session 13 · 27 décembre 2026 à 00 h 18 (Paris)
- Départ vérifié à 6900be3ac3bbcf185b8fe71f5a11ca57004316cd sur cairn-v2-pilote. Échec reproduit sur la case de sauvegarde décochée après validation incomplète. Le radar abandonnait aussi le questionnaire sans avertissement lors d’un changement de rubrique.
- index.html — choix de sauvegarde conservé après erreur de nom ou de consentement et modifiable avant de commencer. Demande de confirmation pour rechargement, fermeture et changement de rubrique si des réponses ou commentaires du questionnaire en cours risquent d’être perdus. Vérification du brouillon réel, y compris si un autre onglet l’a supprimé. Aucune nouvelle écriture de données.
- tests/recrutement.cjs — validation incomplète, retrait de l’option, questionnaire vierge, choix non sauvegardé, écriture refusée, brouillon intact puis supprimé, commentaire en cours puis mémorisé en session, annulation et confirmation du changement de rubrique. Les huit scripts Node tests/*.cjs ont réussi, dont 1 500 simulations et dix équipes fictives de transfert.
- Limites — événements et stockage simulés. Chromium sans exécutable. Affichage de la confirmation native dépendant du navigateur, historique mobile à tester. Aucun envoi ni retour réel. La protection s’arrête à la génération du code manuel.
- Prochaine priorité — examiner la récupération du code de réponse manuel si la copie échoue et éviter de faire croire que la copie vaut transmission.

## Session 14 · 27 décembre 2026 à 02 h 15 (Paris)
- Départ vérifié à 6f6afc5538322bc5b1df6bc2c8a9245cf5cd2d65 sur cairn-v2-pilote. La copie du code renvoyait toujours à la personne invitante, même pour le vivier. La solution de repli supposait la sélection du texte possible.
- index.html — messages distincts pour le vivier et le questionnaire sur invitation. Copie et téléchargement sans envoi. Si le presse-papiers est indisponible, sélection manuelle et fichier texte facultatif à nom neutre. Avertissement de confidentialité avant téléchargement du fichier non chiffré. Code et formulaire du vivier exclus de l’impression par le style no-print.
- tests/recrutement.cjs — échec initial sur le message de repli. Tests simulés du rendu, presse-papiers absent, refusé puis disponible, sélection impossible, échec de création du fichier et libération de son URL. Fichier identique au code, décodé avec le commentaire fictif accentué. Les huit scripts Node tests/*.cjs ont réussi, dont 1 500 simulations de besoin et dix équipes fictives de transfert.
- Limites — aucun envoi ni donnée réelle. Chromium sans exécutable. Téléchargement natif, impression et partage mobile à vérifier. Le fichier contient les réponses et doit rester privé.
- Prochaine priorité — vérifier côté RH le traitement d’un code reçu deux fois, d’un code incomplet ou de plusieurs codes collés ensemble, avec reprise après erreur sans perte des réponses déjà importées.

## Session 15 · 27 décembre 2026 à 04 h 15 (Paris)
- Départ vérifié à 3c51666f4ec72530feb5091882bf214b4f59dfab sur cairn-v2-pilote. Échec reproduit dans tests/recrutement.cjs — le décodeur supprimait tous les espaces et accolait « Merci » au code reçu. Un second code très court pouvait aussi passer inaperçu.
- index.html — lecture commune aux missions et au vivier, y compris les codes répartis sur plusieurs lignes avant une signature. Refus du collage de plusieurs codes avant toute écriture. Pour une saisie illisible ou multiple, le texte reste dans le champ pour correction. Formulaires exclus de l’impression par le style no-print.
- tests/recrutement.cjs — import fictif avec signature, doublon, code tronqué, deux codes dont un incomplet, autre mission, reprise avec code coupé tous les 24 caractères et contrôle des deux identifiants enregistrés. Vivier vérifié avec collage multiple, ajout puis doublon. Les huit scripts Node tests/*.cjs ont réussi, dont 1 500 simulations de besoin et dix équipes fictives de transfert.
- Limites — base et interface simulées. Chromium sans exécutable. Aucun courriel lu ou envoyé. La lecture se limite à 16 384 caractères après le préfixe et 256 fragments. Les messages citant plusieurs codes nécessitent un tri manuel.
- Prochaine priorité — tester la restauration de sauvegardes RH contenant des doublons ou des réponses invalides et vérifier que les dossiers déjà présents restent intacts en cas de refus.

## Session 16 · 27 décembre 2026 à 06 h 16 (Paris)
- Départ vérifié à e5e3edf8f7d9056f409244c51f93d27ffbf7cdfc sur cairn-v2-pilote. Échec reproduit avec une sauvegarde fictive contenant deux fois la même réponse. Une mission neuve comptait deux réponses au lieu d’une.
- index.html — validation des missions, réponses et profils avant écriture. Fusion par identifiant dans chaque mission et dans le vivier, priorité aux données locales. Compteurs des ajouts et doublons. Retour à l’état initial si la seconde écriture échoue, alerte distincte si ce retour échoue aussi. Rappel de confidentialité du fichier et possibilité de sélectionner à nouveau le même fichier.
- tests/recrutement.cjs — restauration répétée, doublons internes et locaux, nom local préservé, six sauvegardes invalides refusées sans modification, échec simulé de la seconde écriture sans notification intermédiaire, reprise réussie avec commentaire de vague 2. Les huit scripts Node tests/*.cjs ont réussi, dont 1 500 simulations de besoin et dix équipes fictives de transfert.
- Limites — FileReader et stockage simulés. Chromium sans exécutable. Aucun retour utilisateur réel. Vérification du format cairn 1 avec réponses version 4. Les anciennes réponses incompatibles entraînent un refus explicite. Le stockage sur deux clés ne garantit pas une transaction en cas de fermeture brutale ou d’écriture simultanée.
- Prochaine priorité — examiner la sauvegarde elle-même en cas de stockage illisible. Éviter qu’un fichier vide ou incomplet soit présenté comme une sauvegarde réussie.

## Session 17 · 27 décembre 2026 à 08 h 18 (Paris)
- Départ vérifié à 9cc3c5cdd92348b8e3b87bed6b3fd0bfef3ae374 sur cairn-v2-pilote. Défaut reproduit sur un vivier fictif contenant un profil valide et un profil illisible. Le téléchargement omettait le second sans avertissement.
- index.html — lecture brute des deux collections et simulation de la restauration en mémoire avant export. Aucun téléchargement si accès refusé, données incompatibles, doublons ou ensemble vide. Message accessible dans le panneau. Le navigateur doit encore confirmer la réception du fichier.
- tests/recrutement.cjs — refus sans écriture, JSON invalide, accès bloqué, doublons, vivier seul, échec du clic et nettoyage du lien, export puis restauration à l’identique de deux missions et deux profils fictifs. Huit scripts Node tests/*.cjs réussis, dont 1 500 simulations de besoin et dix équipes fictives de transfert.
- Limites — stockage, fichier et clic simulés. Exécutable Chromium absent. Aucun retour réel. Les données incompatibles restent locales sans réparation automatique. Une collection absente ne permet pas de détecter une suppression antérieure.
- Prochaine priorité — rendre le sélecteur de fichier de restauration RH accessible au clavier et vérifier le retour du focus après lecture ou refus.

## Session 18 · 27 décembre 2026 à 10 h 20 (Paris)
- Départ vérifié à 8e3ef74a02491b01d7958606c8c26f15d691b5e9 sur cairn-v2-pilote. Le libellé de restauration associé à un champ masqué était inaccessible par tabulation. Le rendu suivant fermait le panneau.
- index.html — bouton natif de sélection du fichier, résultat associé au bouton, réouverture du panneau et retour du focus après succès, refus ou erreur de lecture. Une lecture terminée après disparition du champ est ignorée avant toute écriture.
- tests/recrutement.cjs — absence du bouton reproduite avant correction. Tests du déclenchement du sélecteur, annulation, erreur de lecture, JSON illisible, sélection devenue obsolète sans écriture, focus et message après restauration ou refus. Huit scripts Node tests/*.cjs réussis, dont 1 500 simulations de besoin et dix équipes fictives de transfert.
- Limites — DOM et lecture simulés. Chromium sans exécutable. Tabulation, dialogue système et annonce par lecteur d’écran à confirmer en navigateur. Aucun retour utilisateur réel.
- Prochaine priorité — vérifier le contenu imprimé du rapport RH et de la carte candidat pour repérer les informations confidentielles éventuellement visibles hors du livrable choisi.

## Session 19 · 27 décembre 2026 à 12 h 14 (Paris)
- Départ vérifié à 834eb4fc8d6b7e8b83781a466ea77cb82f3e8bb2 sur cairn-v2-pilote. Les règles d’impression masquaient la carte et privilégiaient les repères privés. Le gestionnaire copiait toutes les notes RH sur papier.
- index.html — impression de la carte seule par défaut pour le candidat, bouton distinct pour sa fiche privée avec notes. Carte publique rétablie à l’impression. Rapport RH limité au livrable, notes sur demande pour une impression. Nettoyage des copies après impression et rappel sur les en-têtes et pieds de page.
- tests/recrutement.cjs — absence de choix reproduite avant correction. Contrôle du balisage et des sélecteurs, cinq impressions simulées avec et sans notes, retour carte après fiche privée, nettoyage sans perte de la saisie. Compilation des scripts intégrés et huit suites Node tests/*.cjs réussies, dont 1 500 simulations de besoin et dix équipes fictives de transfert.
- Limites — Chromium sans exécutable. Aucun PDF ni aperçu navigateur vérifié. Contrôler pagination, comportement des événements d’impression sur mobile et URL ajoutée par le navigateur. Aucun retour utilisateur réel.
- Prochaine priorité — examiner la confidentialité du partage par lien depuis le profil libre, notamment la cohérence entre le pseudo facultatif de la carte et le prénom transmis par les autres formats.

## Point de vigilance du 27 décembre · carte candidat

À reprendre lors des prochains tests de partage, sans compter cette note comme une session. Sur index.html à 7f41036, `carteReseau` place sept scores neutres de 3/5 sur le cercle d’équilibre mais choisit les libellés de préférence haute (`cm>=3`) sur chaque axe, dont « Souplesse ». Le titre reste correctement neutre. Attendu : pour chaque score exactement à 3, indiquer l’équilibre en conservant l’identification de l’axe, sans attribuer de préférence. Contre-tests : six scores neutres et rythme seul à 1/5 ou 5/5 ; conserver respectivement les formulations positives « Un cadre clair / Stabilité » et « Un rythme flexible / Souplesse ». Le graphique n’est pas une note de mérite. Vérifier également l’absence de prénom si signature vide, l’absence de notes privées et la cohérence aperçu/PNG/PDF si un navigateur est disponible. Défaut reproduit sur les chaînes SVG, pas sur un rendu réel. Revalider sur la dernière révision avant correction.

## Session 20 · 27 décembre 2026 à 14 h 19 (Paris)
- Départ vérifié à 9af34986a2291aaaf56242e71ca18ae981498c83 sur cairn-v2-pilote. Point de vigilance conservé hors décompte. Deux défauts reproduits sur profil fictif. Le lien contenait le prénom du questionnaire malgré une signature vide. Sept scores à 3/5 donnaient zéro libellé d’équilibre.
- index.html — lien, image secondaire et partage mobile utilisent la signature facultative de la carte. Sans signature, aucun nom repris. Rappel du caractère transmissible du lien. À 3/5 la carte affiche le nom court de chaque axe et « Équilibre ». Les deux extrêmes de disponibilité conservent leurs formulations positives.
- tests/recrutement.cjs — décodage de trois liens (vide, pseudo, espaces), contenu limité à la signature et sept moyennes arrondies. Quatre partages mobiles simulés, avec ou sans fichier et pseudo. Six SVG vérifiés sur palettes claire et nuit, neutralité et rythme à 1 ou 5, sans notes privées. Huit scripts Node tests/*.cjs réussis, dont 1 500 simulations de besoin et dix équipes fictives de transfert.
- Limites — Chromium sans exécutable. Aucun partage réel. Dimensions et lisibilité des textes sur PNG et PDF à contrôler visuellement. Les liens déjà diffusés conservent leur contenu initial.
- Prochaine priorité — traiter le refus du presse-papiers dans copierTexte, actuellement silencieux, pour permettre une copie manuelle du lien sans exposer de code RH.

## Session 21 · 27 décembre 2026 à 16 h 21 (Paris)
- Départ vérifié à b1df4ca671b7f29120c88dd67d963c2860b27653 sur cairn-v2-pilote. Refus silencieux reproduit en l’absence de presse-papiers. Le champ de secours ne recevait aucun lien.
- index.html — état de copie accessible et lien public en lecture seule en cas d’échec. Tentative de sélection et consigne manuelle. Changer la signature efface le lien affiché et invalide les retours tardifs. Le code de réponse RH reste séparé.
- tests/recrutement.cjs — presse-papiers absent, refus, sélection impossible, refus tardif, changement de signature par événement, code privé rejeté et copie réussie. Huit scripts Node tests/*.cjs réussis, dont 1 500 simulations de besoin et dix équipes fictives de transfert.
- Limites — DOM et presse-papiers simulés. Chromium sans exécutable. Aucun partage réel. Changer le pseudo ne révoque pas un ancien lien et ne vide pas le presse-papiers du système.
- Prochaine priorité — examiner les échecs silencieux du partage mobile et de la seconde image du profil libre, dont le cas où le navigateur ne produit aucun fichier.

## Session 22 · 27 décembre 2026 à 18 h 12 (Paris)
- Départ vérifié à 8d1bea731ce0b1d5f06d8b73124e6d75d07f3e32 sur cairn-v2-pilote. Échec reproduit sur le format image secondaire du profil libre. Une image absente laissait le statut vide.
- index.html — messages distincts pour une image indisponible, le partage du lien seul, une annulation, un refus et une demande de téléchargement. Aucun nouvel envoi après annulation. Nettoyage du lien temporaire même si le clic échoue. Avant partage ou téléchargement, vérification de la signature, de la présence du panneau et de la dernière demande.
- tests/recrutement.cjs — simulations de fichier absent ou vide, erreur de rendu, annulation et refus sans relance, détection de fichier indisponible, clic réussi ou refusé, nettoyage, changement de pseudo, demandes concurrentes et départ de la page. Huit scripts Node tests/*.cjs réussis, dont 1 500 simulations de besoin et dix équipes fictives de transfert.
- Limites — Chromium sans exécutable. Aucun partage réel. Tester le délai de préparation sur mobile et la réception des fichiers dans le navigateur. Une action déjà confiée au système ne peut plus être annulée par le site.
- Prochaine priorité — contrôler les délais et erreurs de téléchargement de la carte principale PNG, notamment le repli SVG et les changements de signature pendant le rendu.

## Session 23 · 27 décembre 2026 à 20 h 15 (Paris)
- Départ vérifié à 506f5e5915c326e1f5a2491f95f0537e3fae7724 sur cairn-v2-pilote. Défaut reproduit sur la carte principale. Supprimer le pseudo pendant l’encodage déclenchait encore un téléchargement avec l’ancienne signature.
- index.html — contrôle de la signature et du fond avant téléchargement, seule la dernière demande active peut aboutir. Repli SVG si le PNG est vide ou indisponible. Arrêt après 15 secondes avec invitation à réessayer ou imprimer. Nettoyage des liens temporaires et message en cas de refus.
- tests/recrutement.cjs — SVG fictif produit par le radar. Encodage, horloge et téléchargement simulés. Vérification du changement de pseudo ou de fond, de deux demandes concurrentes, du PNG vide, de l’erreur de lecture, du délai suivi d’un retour tardif, du refus de clic, du départ et de la libération des URL. Huit scripts Node tests/*.cjs réussis, dont 1 500 simulations de besoin et dix équipes fictives de transfert.
- Limites — Chromium sans exécutable. Aucun PNG réel ni retour utilisateur. Délai de 15 secondes choisi à titre provisoire, à mesurer sur téléphone. Un téléchargement déjà lancé reste sous le contrôle du navigateur.
- Prochaine priorité — vérifier sur la matrice la réouverture des sauvegardes volumineuses et la préservation des modifications intervenues pendant la lecture du fichier.

## Session 24 · 27 décembre 2026 à 21 h 19 (Paris)
- Départ vérifié à 1e5723b2c40abf2972fcfc463167695364a2463e sur cairn-v2-pilote. Écrasement reproduit lors d’une lecture différée avec confirmation acceptée. Le poste saisi entre-temps était remplacé par le poste du fichier.
- matrice.html — abandon de la lecture si une autre demande ou une nouvelle matrice intervient. Protection des modifications et du lot en cours de saisie. Contrôle avant export des contraintes de réouverture et de la limite commune de 500 000 octets. Conservation du signal de modification si le clic échoue.
- tests/matrice.cjs — lecture différée, deux imports concurrents, réinitialisation, saisie par lot, refus de remplacement, fichier trop lourd, heures trop longues et clic refusé. Aller-retour JSON identique pour 120 tâches et 40 personnes fictives (4 800 cellules, 65 087 octets). Simulation de fermeture du dialogue alignée sur son gestionnaire. Huit scripts Node tests/*.cjs réussis, dont 1 500 simulations de besoin et dix équipes fictives de transfert vers besoin.html.
- Limites — Chromium sans exécutable. Fichiers Blob en mémoire et interface simulée. La réception effective du fichier sur disque reste à vérifier. Aucun retour utilisateur réel.
- Prochaine priorité — examiner la reprise de Cairn-Poste.json dans besoin.html en cas de saisie ou de changement de dossier pendant la lecture. Vérifier que les heures et les personnes restent associées au bon diagnostic.

## Session 25 · 28 décembre 2026 à 00 h 16 (Paris)
- Départ vérifié à 2adaa07432cfb3991c61b84b467bd9f302935123 sur cairn-v2-pilote. Une lecture lente de Cairn-Poste.json proposait encore de remplacer le diagnostic après la modification d’une disponibilité. La confirmation simulée effaçait cette saisie.
- besoin.html — les deux formats de reprise contrôlent la demande en cours, le dossier et les modifications intervenues pendant la lecture. Un message signale l’annulation pour conserver les saisies. Les lectures dépassées ne déclenchent plus de confirmation ni d’alerte tardive.
- tests/transfert.cjs — disponibilité, objectif, brouillon, changement de dossier, deux ordres de lecture et fichier obsolète illisible. Comparaison des heures et niveaux par personne dans dix équipes fictives de deux ou trois managers. Cas de référence inchangé avec 34 h restant à couvrir immédiatement et 14 h après formation envisagée. Les huit scripts Node tests/*.cjs ont réussi, dont 1 500 simulations de besoin.
- Limites — lecture différée et interface simulées. Chromium sans exécutable. Aucun retour utilisateur réel. Les modifications antérieures à la sélection du fichier restent soumises à la confirmation habituelle.
- Prochaine priorité — vérifier que les sauvegardes du diagnostic respectent ses propres contraintes de réouverture, notamment les heures en notation exponentielle, les champs longs et le comportement si le téléchargement échoue.

## Session 26 · 28 décembre 2026 à 02 h 19 (Paris)
- Départ vérifié à b2077a501c3e3ddd67aabfff4ddf1428ff7fe115 sur cairn-v2-pilote. Défaut reproduit sur une saisie fictive de 140 heures sous la forme 1.4e2. Calcul accepté, sauvegarde refusée à la réouverture.
- besoin.html — validation commune à la lecture et à l’écriture, notation scientifique finie admise et limite commune de 150 000 octets. Les diagnostics partiels restent enregistrables. Conservation des seuls champs prévus, rappel du brouillon exclu et maintien de l’alerte de sortie si le clic échoue. Retour du focus sur une saisie numérique inachevée.
- tests/besoin.cjs — aller-retour JSON avec trois écritures exponentielles, textes de 500 et 900 caractères, diagnostic incomplet, annotation privée exclue et champ supplémentaire ignoré à la reprise. Refus de trois nombres incompatibles et d’un texte trop long, clic refusé puis nouvelle tentative, focus simulé. Huit scripts Node tests/*.cjs réussis, dont 1 500 simulations de besoin et dix équipes fictives de transfert.
- Limites — Blob en mémoire et navigateur simulé. Chromium sans exécutable. Un clic sans erreur ne garantit pas la réception sur disque. Les anciennes versions du pilote peuvent refuser la notation scientifique.
- Prochaine priorité — vérifier le transfert depuis matrice.html lors d’une erreur de téléchargement de Cairn-Poste.json, avec conservation du signal de modifications non enregistrées et indication claire du fichier à reprendre.

## Session 27 · 28 décembre 2026 à 04 h 20 (Paris)
- Départ vérifié à 441baaf498cbb8edf725ddcdef851df4f757a2a1 sur cairn-v2-pilote. Un clic refusé sur le téléchargement du poste levait une exception sans consigne de reprise.
- matrice.html — gestion commune des téléchargements JSON et libération du lien temporaire même après échec. Message accessible sur le bouton d’export, distinction entre Cairn-Poste.json pour le diagnostic et Cairn-Matrice.json pour conserver la grille complète. L’export du poste ne remet pas à zéro le signal de modification.
- tests/transfert.cjs — échecs simulés du clic et de création du lien, nouvelle tentative, contrôle du contenu sans noms de colonnes, absence de sélection et réouverture du fichier Blob dans besoin.html. Cinq missions fictives, 34 h restant à couvrir puis 14 h après formation envisagée. Huit scripts Node tests/*.cjs réussis, dont 1 500 simulations de besoin et dix équipes fictives de transfert.
- Limites — Chromium sans exécutable. Interface et clic simulés, réception effective sur disque non vérifiée. Un blocage silencieux du navigateur reste possible.
- Prochaine priorité — traiter les colonnes de même nom avant calcul et transfert. Cas reproduit séparément avec deux colonnes « A » de 10 h disponibles et 20 h de relances. Solde affiché de 0 h, alors qu’il reste 10 h si une seule personne a été saisie deux fois. Permettre de distinguer les homonymes sans fusion automatique.

## Session 28 · 28 décembre 2026 à 06 h 15 (Paris)
- Départ vérifié à 4b977e3a48b39e61e1c807d58412c6b993dcf91f sur cairn-v2-pilote. La navigation bloquait déjà certains doublons. Le calcul et le transfert directs comptaient deux disponibilités de 10 h pour deux colonnes « A » et le tableau affichait un faux relais si la personne était la même.
- matrice.html — contrôle des noms affichés, y compris casse, espaces, apostrophes et accents composés. Alerte avec numéros de colonnes et retour au second champ. Bilan, impression et transfert suspendus jusqu’à clarification. La grille reste modifiable et sauvegardable sans fusion automatique.
- tests/matrice.cjs — 20 h de relances fictives, solde de 10 h après retrait du doublon ou 0 h pour deux personnes distinctes après précision du service. Quatre formes de collision, vérification du focus, du blocage de l’impression et du transfert, sauvegarde et reprise sans perte puis correction. Huit scripts Node tests/*.cjs réussis, dont 1 500 simulations de besoin et dix équipes fictives de transfert.
- Limites — Chromium sans exécutable. Interface et impression simulées. Les noms différents d’une même personne ne sont pas détectés. Un homonyme doit être distingué par son initiale ou son service.
- Prochaine priorité — contrôler la cohérence des hypothèses de formation après retrait puis nouvelle sélection d’une mission. Vérifier que les heures projetées et le transfert ne reposent pas sur une case devenue invisible.

## Session 29 · 28 décembre 2026 à 08 h 21 (Paris)
- Départ vérifié à 6d162abc3e166cf7ab2f22deff4fc9d9dc45a8d6 sur cairn-v2-pilote. Après retrait puis nouvelle sélection, une progression conservée pouvait influencer le solde sans être identifiable dans la charge si on sautait l’étape 2.
- matrice.html — la charge et sa version imprimable identifient chaque autonomie simulée avec les heures attribuées, y compris 0 h. Rappel de la conservation des hypothèses et du retour à « Futur poste ». Calcul et format de transfert inchangés. Lien vers besoin.html contrôlé dans le code.
- tests/matrice.cjs — échec reproduit avant correction puis réussite. Simulation de 10 h de relances et 3 h de suivi. Mission retirée absente du transfert, puis 13 h restantes aujourd’hui et 3 h après progression. À saturation ou après changement de niveau annulant la progression, 13 h restantes. Contrôle du HTML imprimable et des codes transférés. Huit scripts Node tests/*.cjs réussis dont 1 500 simulations de besoin et dix équipes fictives de transfert.
- Limites — exécutable Chromium absent. DOM et impression simulés, aucun retour utilisateur réel. Les heures de formation restent à réserver séparément.
- Prochaine priorité — tester la lisibilité de la charge avec 40 personnes en perfectionnement sur une même mission, notamment la pagination et le risque de débordement des libellés longs.

## Session 30 · 28 décembre 2026 à 10 h 13 (Paris)
- Départ vérifié à cc522b44529ae0df79bdfdd579923565e4feb9c0 sur cairn-v2-pilote. Quarante hypothèses sur une mission donnaient une longue énumération dans un seul bloc avec consigne d’éviter les sauts de page.
- matrice.html — à partir de sept personnes concernées, tableau comparant les heures actuelles et projetées par personne, avec mention des autonomies simulées même à 0 h et solde en bas. En-tête imprimable répétable avec la mission, libellés longs sécables. Présentation courte conservée jusqu’à six personnes. Aucun changement de calcul. Lien vers besoin.html présent.
- tests/matrice-impression.cjs — échec initial sur absence du tableau puis succès sur HTML écran et impression simulés. Quarante personnes fictives, intitulés longs avec chevrons, 10 h à couvrir, 7 h projetées et 3 h restantes. Cas mixte avec une personne déjà autonome vérifié. Les huit scripts Node tests/*.cjs passent, dont dix équipes de transfert et 1 500 simulations de besoin.
- Limites — Chromium installé sans son exécutable. Pagination A4, répétition effective des titres et largeur mobile restent à vérifier visuellement.
- Prochaine priorité — examiner le rapport « Futur poste » imprimé, où les hypothèses individuelles restent dans un bloc unique pour les grandes équipes. Vérifier la redondance et le maintien du contexte de mission.

## Session 31 · 28 décembre 2026 à 12 h 14 (Paris)
- Départ vérifié à 243bed554aa0b5b2e2f8d27f51ce58df0553a98c sur cairn-v2-pilote. Dans le bilan imprimé du futur poste, 40 hypothèses sur une mission produisaient 80 mentions de personnes. Le premier autonome était proposé comme référent sans vérification de sa disponibilité.
- matrice.html — une seule mention par personne et mission dans cette section. Jusqu’à six personnes, mention de la simulation à côté du nom. Au-delà, regroupement par niveau et hypothèse, cinq noms maximum par ligne, mission et autonomie actuelle dans l’en-tête répétable. À l’écran comme à l’impression, validation avec un référent qualifié disponible à confirmer. Calcul et transfert inchangés.
- tests/matrice-impression.cjs — échec reproduit puis 40 mentions pour 40 personnes fictives, huit lignes pour les 40 hypothèses, six catégories sur cas mixte, exclusion d’une tâche, échappement, données intactes, 40 cases à l’écran et format compact à deux personnes. Huit scripts Node tests/*.cjs réussis, dont contrôle du lien besoin.html, dix équipes de transfert et 1 500 simulations de besoin.
- Limites — HTML imprimable et interactions simulés. Chromium sans exécutable. Pagination et répétition effective des titres à vérifier sur papier ou PDF.
- Prochaine priorité — contrôler les dix questions du radar lorsque plusieurs axes ont des écarts identiques ou nuls. Vérifier que les formulations distinguent les écarts observés des sujets à explorer.

## Point de vigilance du 28 décembre · brouillon et décision à revalider

Test à reprendre lors des prochaines sessions, note non comptée comme livraison. Sur besoin.html à be6616b, le brouillon retouché est déclaré actuel dès que le texte généré redevient identique, même si les missions non couvertes ont changé. Cas fictif : Relances et Contrôle, 6 h récurrentes chacune ; ADV a 6 h libres, autonome seulement sur Relances. Retoucher le brouillon pour préciser « 6 h de Contrôle restent à couvrir ». Basculer l’autonomie vers Contrôle : le diagnostic doit maintenant afficher 6 h de Relances non couvertes et 0 h de Contrôle, mais le total reste 6 h. Actuellement l’avertissement disparaît et la copie du texte obsolète est autorisée. Attendu : conserver le brouillon, bloquer la copie jusqu’à revalidation explicite selon les données/résultats significatifs, pas uniquement la phrase de synthèse ; un brouillon non retouché peut s’actualiser normalement. Contrôles : copie après revalidation, aucun avertissement sans modification, remise à zéro des quatre validations après modification significative. Dans le bilan imprimable, conserver la décision écrite mais la signaler « À revalider » si les hypothèses ont changé. Reproduction par JS avec page simulée, pas PDF réel. Revalider sur la dernière version avant changement.

## Session 32 · 28 décembre 2026 à 14 h 19 (Paris)
- Départ vérifié à a1eec9dfaf21522f752a83dc6b1e1fdf22626395 sur cairn-v2-pilote. Priorité à la note de vigilance ajoutée après la session 31. Reproduction confirmée avant correction, la copie du brouillon retouché restait possible après permutation des missions à solde constant.
- besoin.html — comparaison locale du poste, des missions, heures, récurrences, disponibilités et compétences. Le texte retouché est conservé et sa copie via le bouton suspendue jusqu’à relecture explicite ou régénération. La décision écrite reste visible avec « À revalider » à l’écran et dans le bilan imprimable tant que les quatre vérifications ne sont pas confirmées. Une saisie identique conserve ces validations.
- tests/transfert.cjs — simulation ADV, Relances et Contrôle de 6 h chacune, disponibilité de 6 h. Restes de 0 et 6 h puis 6 et 0 h, proposition identique. Échec initial puis succès sur conservation, blocage de la copie, correction et relecture, quatre validations réinitialisées puis rétablies, mention imprimable et saisie inchangée. Huit scripts Node tests/*.cjs réussis dont dix équipes fictives de transfert.
- Limites — navigateur Chromium local sans exécutable. Presse-papiers, écran et impression simulés. Le texte libre reste sous la responsabilité de l’équipe, la relecture ne certifie pas son contenu. Aucune donnée envoyée.
- Prochaine priorité — reprendre les dix questions du radar en cas d’écarts nuls ou ex æquo, comme prévu à la session 31.

## Session 33 · 28 décembre 2026 à 16 h 12 (Paris)
- Départ vérifié à c51d8612c158b509b39897a232bde3f402bdced2 sur cairn-v2-pilote. Le guide laissait déduire les écarts des notes arrondies. À trois thèmes ex æquo, le premier obtenait une relance au détriment du troisième. Les renvois fixes oubliaient parfois la question 5 ou 10.
- index.html — chaque repère distingue moyennes identiques, proches ou écart avec la direction, l’équipe ou les deux. Seuil de 0,75 avant arrondi explicité. Quand les trois premiers thèmes partagent le même niveau de priorité, chacun reçoit une question par interlocuteur. Renvois calculés sur la liste finale et cases nommées par numéro, interlocuteur et thème. Cairn 90 conserve au plus deux axes et aucun en cas d’accord.
- tests/recrutement.cjs — échec initial sur l’origine de l’écart puis succès. Simulations de trois égalités, accord total, moyennes proches, huit répartitions de 0 à 7 écarts avec valeurs de 0,74 et 0,75. Dix questions distinctes, cinq par interlocuteur, renvois, dix libellés accessibles distincts et lien vers Cairn 90 vérifiés. Les huit scripts Node tests/*.cjs passent.
- Limites — profils fictifs et rendu HTML simulé. Exécutable Chromium absent. Pagination du guide et lecture avec technologie d’assistance à confirmer. Les seuils restent des repères de discussion.
- Prochaine priorité — examiner la cohérence entre le guide et les détails du radar quand des réponses opposées se compensent dans une même moyenne.

## Session 34 · 28 décembre 2026 à 18 h 16 (Paris)
- Départ vérifié à 1eb20d089ebc2c2bf1abdbc22fff128ccb5c1ee3 sur cairn-v2-pilote. Cas fictif de disponibilité, candidat 1, 5, 3, 3 et équipe 3, 3, 3, 3. Même moyenne de 3 mais deux différences de 2 points. Le guide ouvrait sur la prise de décision et la synthèse pouvait donner une impression d’accord général.
- index.html — pour une moyenne proche de celle de l’équipe, reprise du seuil du détail RH (écart individuel de 1,5 point ou plus, importance du thème au moins 3 sur 5). Questions contextualisées sur les pratiques, synthèse nuancée et exclusion de ces thèmes des points communs suggérés. Les écarts de moyenne restent prioritaires. Aucun changement de score ou de transmission vers Cairn 90.
- tests/recrutement.cjs — échec initial puis succès. Deux écarts compensés, un seul écart, accord réel simulé, faible différence et faible importance. Dix questions distinctes, cinq par interlocuteur, aucun axe envoyé à Cairn 90 dans le cas compensé. Huit scripts Node tests/*.cjs réussis.
- Limites — simulation sans retour terrain. Chromium local sans exécutable. Vérifier la pagination avec les questions longues. Le détail vise les réponses de l’équipe, les différences avec la direction restent analysées par moyenne.
- Prochaine priorité — vérifier si le vivier du pilote expose un classement chiffré susceptible d’être pris pour une recommandation de recrutement. Examiner la présentation et la navigation avant modification.

## Session 35 · 28 décembre 2026 à 20 h 20 (Paris)
- Départ vérifié à 654882ff232b27a6f1d770b99d11a9f29c7bac32 sur cairn-v2-pilote. Dans une mission prête, le vivier classait les candidats par frictions puis score, affichait des pourcentages et limitait l’accès aux vingt premiers.
- index.html — retrait du calcul et du tri de compatibilité, des jauges et des verdicts. Tous les profils restants apparaissent dans l’ordre du vivier. Ajout manuel conservé avec bouton nommé par profil et rappel de vérifier l’intérêt pour le poste. Textes harmonisés, liste sur une colonne mobile et volet du vivier exclu de l’impression de mission.
- tests/recrutement.cjs — 26 profils fictifs dont un déjà lié, échec initial avec 20 profils sur les 25 attendus puis 25 disponibles. Même HTML après changement de toutes les réponses, ordre et échappement contrôlés, adresses absentes du volet, états en attente et entièrement associé vérifiés. Huit scripts Node tests/*.cjs réussis.
- Limites — HTML simulé, Chromium local sans exécutable. Affichage mobile, impression effective et clic d’ajout en navigateur à confirmer. La liste complète peut être longue.
- Prochaine priorité — tester l’ajout manuel depuis le vivier si la mission a été modifiée dans un autre onglet et vérifier le comportement en cas d’échec de sauvegarde.

## Session 36 · 28 décembre 2026 à 21 h 20 (Paris)
- Départ vérifié à 0b86aefa17addd766e92aa5b9c4124ee6a6af97d sur cairn-v2-pilote. Écrasement reproduit lors de l’ajout depuis le vivier avec une mission affichant quatre réponses alors que cinq étaient déjà enregistrées.
- index.html — contrôle de la mission stockée avant mise à jour des réponses ou des axes de deuxième vague. En cas de divergence ou de suppression, écriture refusée et invitation à actualiser. La lecture d’un stockage illisible interrompt aussi la mise à jour. Protection commune à l’ajout depuis le vivier, à l’import, au retrait de candidature et au lancement de la deuxième vague.
- tests/recrutement.cjs — échec initial avec une écriture indue puis réussite. Simulation de réponse ajoutée ou retirée ailleurs, mission supprimée ou renommée, axes modifiés, JSON illisible, quota saturé, nouvel essai, second clic et conservation de l’autre mission. Contrôle des mises à jour successives avec vague 2. Huit scripts Node tests/*.cjs réussis.
- Limites — stockage et onglets simulés, Chromium local sans exécutable. La relecture ne rend pas atomiques deux écritures simultanées. Création et suppression de missions suivent encore des chemins séparés.
- Prochaine priorité — vérifier la création de deux missions homonymes depuis des onglets désynchronisés et le risque de suppression d’une mission ayant reçu de nouvelles réponses depuis la confirmation affichée.

## Session 37 · 29 décembre 2026 à 00 h 12 (Paris)
- Départ vérifié à e0a197597a113ef28116bdf5534a2e5c9248262a sur cairn-v2-pilote. Écrasement reproduit à la création d’une mission homonyme dans un onglet en retard. La suppression ignorait aussi les réponses arrivées pendant la confirmation.
- index.html — relecture stricte du stockage local commune aux écritures de missions. Création refusée si le code est déjà pris, suffixe habituel conservé après actualisation. Suppression liée à la version affichée lors de la demande initiale. En cas de changement, refus et nouvelle confirmation nécessaire.
- tests/recrutement.cjs — échec initial avec écriture indue puis réussite. Simulation de deux vues décalées, nom identique, création suffixée, réception d’une cinquième réponse pendant la confirmation, refus puis suppression après nouvelle demande, autre mission préservée, cinq contenus de stockage invalides, première création sur stockage vide et refus sans confirmation. Huit scripts Node tests/*.cjs réussis.
- Limites — onglets et stockage simulés. Chromium local sans exécutable. Les écritures strictement simultanées entre lecture et sauvegarde ne sont pas atomiques.
- Prochaine priorité — examiner la confirmation de retrait d’un candidat et du vivier après actualisation dans un autre onglet, notamment si un profil a été remplacé sous le même identifiant.

## Session 38 · 29 décembre 2026 à 02 h 21 (Paris)
- Départ vérifié à da9396e1f6c61ec6b08b940df23de80e2fc9a5e3 sur cairn-v2-pilote. Retrait indu reproduit après remplacement du profil sous le même identifiant pendant une confirmation. Les erreurs de sauvegarde du retrait dans le vivier étaient silencieuses.
- index.html — confirmation liée au contenu du profil dans le vivier et à la version initiale de la mission pour une candidature. Refus des retraits ambigus ou périmés et message en cas d’échec. Relecture de la liste complète pour conserver les autres profils, y compris les ajouts intervenus entre les deux clics.
- tests/recrutement.cjs — échec initial avec écriture indue puis succès. Simulations de remplacement dans les deux parcours, annulation, quota saturé, JSON tronqué, doublon, entrée invalide, ajout concurrent distinct, confirmation manquante et nouvel essai. Huit scripts Node tests/*.cjs réussis.
- Limites — stockage et clics simulés. Chromium local sans exécutable. Pas de garantie atomique entre la dernière lecture et l’écriture.
- Prochaine priorité — contrôler l’import d’un code dans un vivier partiellement illisible. La lecture destinée à l’affichage filtre des entrées et pourrait les perdre à la prochaine sauvegarde.

## Session 39 · 29 décembre 2026 à 04 h 18 (Paris)
- Départ vérifié à f1e17f1db5e069f5daa22cc7eabc2cca4e8e8553 sur cairn-v2-pilote. Écrasement reproduit lors de l’import d’un code valide dans un vivier illisible. La lecture destinée à l’affichage assimilait des erreurs à une liste vide ou partielle.
- index.html — validation de la collection complète avant ajout et retrait avec les règles de sauvegarde. Refus des données invalides ou ambiguës. Si la lecture ou la sauvegarde échoue, l’import conserve le code dans le champ et y replace le focus sans désigner le code comme invalide.
- tests/recrutement.cjs — écriture indue reproduite puis huit formats invalides, accès refusé et quota saturé testés sans altération du stockage. Nouvel essai réussi avec conservation du premier profil et effacement du champ après succès. Les huit scripts Node tests/*.cjs passent.
- Limites — stockage et interface simulés. Chromium local sans exécutable. Les données déjà dégradées ne sont pas réparées. L’affichage seul peut encore masquer une anomalie.
- Prochaine priorité — signaler dès l’ouverture du vivier une lecture incomplète ou impossible pour éviter de présenter une liste vide ou un effectif partiel comme fiable.

## Session 40 · 29 décembre 2026 à 06 h 20 (Paris)
- Départ vérifié à 6e02c4741d32e70c11e836fc48870805b8a0c9db sur cairn-v2-pilote. Un vivier illisible semblait vide ou présentait un effectif partiel.
- index.html — Mes recrutements, Mission et Vivier affichent une alerte si la lecture ou la validation complète échoue. Le compteur disparaît et l’association à une mission est bloquée même depuis une vue déjà ouverte. Une liste réellement vide reste identifiable.
- tests/recrutement.cjs — alerte absente reproduite avant correction. Trois vues testées avec données tronquées, entrée invalide, identifiants en double et accès refusé, puis retour à la normale. Les huit scripts Node tests/*.cjs passent.
- Limites — stockage et rendu simulés, exécutable Chromium local absent. Aucune réparation des données illisibles.
- Prochaine priorité — vérifier si lireTout() masque aussi les erreurs de lecture des missions dans Mes recrutements.

## Session 41 · 29 décembre 2026 à 08 h 21 (Paris)
- Départ vérifié à 6a93d16deb45666cbefb12f6482556c48f679e58 sur cairn-v2-pilote. Une erreur de lecture déclenchait les conseils de première utilisation comme si aucun dossier n’existait.
- index.html — validation des missions avec les règles de restauration. Alerte « Missions indisponibles » et bouton Réessayer. En cours de saisie, alerte près du formulaire et blocage de la soumission jusqu’à la reprise.
- tests/recrutement.cjs — défaut reproduit avant correction. Stockage absent, JSON tronqué, vide, null, tableau, dossier invalide, réponse dupliquée, accès refusé, reprise et conservation du poste saisi au nouvel essai. Les huit scripts Node tests/*.cjs passent.
- Limites — tests simulés. Chromium sans exécutable local. Aucune réparation des dossiers. Pendant la saisie, les informations précédentes restent visibles avec l’alerte.
- Prochaine priorité — vérifier que restaurerRadar refuse une collection locale déjà dégradée avant de la fusionner avec une sauvegarde.

## Session 42 · 29 décembre 2026 à 10 h 18 (Paris)
- Départ vérifié à 1b6ea135446fca5dd95570179a2ade64fb2cf640 sur cairn-v2-pilote. Fusion acceptée à tort en présence d’un dossier local invalide absent du fichier importé.
- index.html — contrôle complet des missions et du vivier locaux avant fusion. Nouvelle lecture avant écriture pour détecter les changements intervenus pendant la préparation. Messages distincts pour accès refusé, données locales invalides et conflit entre onglets.
- tests/recrutement.cjs — défaut reproduit avant correction. Sept états locaux invalides, un refus de lecture et deux modifications concurrentes simulées, sans écriture ni notification de succès. Reprise et quota testés. Les huit scripts Node tests/*.cjs passent.
- Limites — Chromium local sans exécutable. Tests simulés. Le contrôle juste avant écriture ne garantit pas une transaction atomique entre les deux clés du stockage.
- Prochaine priorité — vérifier le risque de fusion de deux missions différentes qui portent le même code de poste lors d’un transfert entre appareils.

## Session 43 · 29 décembre 2026 à 12 h 13 (Paris)
- Départ vérifié à bd9cb077c4defbac2af0d3306b2a687e4ed5b7a2 sur cairn-v2-pilote. Fusion indue reproduite entre deux dossiers fictifs de même code, même intitulé et même date sur des appareils distincts.
- index.html — identifiant interne aléatoire conservé à la création, à la lecture et à la restauration. Refus de la restauration entière en cas de conflit, avec conseil de comparaison dans un profil séparé. Contrôle de l’identité avant modification ou suppression.
- tests/recrutement.cjs — cinq conflits bloqués sans changement de stockage, fusion de deux copies de même origine et reprise d’un ancien dossier avec réponse commune réussies. Les huit scripts Node tests/*.cjs passent. Test recrutement relancé avec succès après ajout du refus de suppression depuis un dossier remplacé.
- Limites — simulations, Chromium local absent. Pour les anciens dossiers sans identifiant, la réponse commune est un indice et son absence bloque les apports de réponses même légitimes. Les liens de questionnaire restent fondés sur le code court.
- Prochaine priorité — tester la réutilisation d’un code court après suppression et recréation d’un poste, afin d’éviter d’importer une réponse de l’ancienne campagne.

## Point de vigilance du 29 décembre · réutilisation d’un plan Cairn 90

Test à reprendre sur la dernière version, note non comptée comme session. Sur integration.html à a59ce45, ouvrir le plan fictif Camille, cocher une action et saisir une note J+7 « TEMOIN_PRIVE_CAMILLE ». Modifier le prénom en Morgan puis décaler la date d’arrivée : les notes, la progression 1/27 et les neuf identifiants agenda restent ceux du plan initial. C'est correct pour une correction d’identité ou un report de la même arrivée, mais pas pour un nouveau recruté. Prévoir un choix explicite : corriger pour la même personne (conserver l’historique), ou démarrer un plan pour une autre (nouvelle identité agenda, zéro action cochée, aucune note précédente), sans effacement silencieux. Le bouton « Repartir de zéro » efface déjà ces données ; préciser son rôle et vérifier le parcours. Le document d’accueil, le mail et le calendrier générés ne contenaient pas la note dans le test JS simulé ; PDF réel et import agenda non vérifiés.

Pour le bilan, démontrer le parcours complet sur une PME fictive : contrôler le travail réel avant de recruter (34 h/mois à couvrir, 14 h si les hypothèses de formation réussissent) puis, si un recrutement est justifié, définir une vraie première mission dans Cairn 90. Marquer comme non vérifiés les tests natifs mobile, fichier, impression et agenda qui n'auront pas été exécutés. Ne pas confondre liens de source du pilote et site public effectivement testé.

## Session 44 · 29 décembre 2026 à 14 h 22 (Paris)
- Départ vérifié à c79cc30ecb3d9e192a117a9ea89e1eed3a8571be sur cairn-v2-pilote. Priorité au signalement ajouté après la session 43. Risque de reprendre les notes du précédent accueil en changeant simplement le prénom.
- integration.html — prénom en lecture seule sur exemple, plan avec notes, coches ou identité agenda. « Corriger le prénom » conserve le suivi. « Autre personne · nouveau plan » demande confirmation avant remise à zéro et précise que les anciens événements importés restent dans l’agenda.
- tests/integration.cjs — absence de verrou reproduite avant correction. Simulation Camille puis Morgan, correction et report avec 1/27, note J+7 et neuf identifiants conservés, annulation sans changement puis nouveau plan sans note ni coche, neuf identifiants distincts du premier plan. Les huit scripts Node tests/*.cjs passent.
- Limites — Chromium local absent, interactions simulées. Focus mobile, impression PDF et import agenda natif non vérifiés. Le manager reste responsable du choix entre correction et nouvel accueil.
- Prochaine priorité — reprendre le contrôle des réponses tardives après suppression et recréation d’un poste de même nom (suite de la session 43).

## Session 45 · 29 décembre 2026 à 16 h 18 (Paris)
- Départ vérifié à 6a060d3bc10481d8f390028323c0a0ea745d1095 sur cairn-v2-pilote. Réutilisation du code reproduite après suppression puis recréation de « Comptable · Finance ». Une réponse tardive pouvait ainsi rejoindre le mauvais dossier.
- index.html — nouveau code aléatoire en deux groupes de cinq caractères pour chaque création. Le code ne reprend plus le nom du poste. Les anciens dossiers et liens restent inchangés. Le contrôle avant écriture protège un code déjà occupé.
- tests/recrutement.cjs — six réponses tardives refusées pour les trois rôles, brouillons séparés, réponse actuelle acceptée, collision simulée sans écrasement. Les huit scripts Node tests/*.cjs passent. Suite recrutement relancée avec dix lectures de liens anciens et nouveaux, dont la vague 2, toutes réussies.
- Limites — simulation, Chromium local absent. Une ancienne invitation reste ouvrable. Le code sert à distinguer les campagnes et ne garantit ni authentification ni unicité absolue.
- Prochaine priorité — vérifier sur la matrice et le diagnostic le parcours de démonstration de 34 h puis 14 h par mois, notamment la cohérence des unités dans les restitutions imprimées.

## Session 46 · 29 décembre 2026 à 18 h 19 (Paris)
- Départ vérifié à 8a99c5f2e74aded34717e8282741f13729ad87fa sur cairn-v2-pilote. La matrice présentait un besoin mensuel comme « 34 h à couvrir aujourd’hui ».
- matrice.html — période précisée dans la synthèse et par mission. Affichage du volume, des heures couvertes et du gain conditionnel. Mention de simulation fictive reprise sur la synthèse de charge de l’exemple.
- besoin.html — gain de formation isolé par rapport au scénario après simplification, disponibilité mensuelle explicite en annexe.
- tests/transfert.cjs — échec initial sur le libellé. Après correction, test du transfert par fichier simulé, des contenus écran et impression et du retrait des hypothèses. Huit scripts Node tests/*.cjs réussis, dont dix équipes fictives.
- Démonstration pour le bilan — exemple Assistant commercial, 5 missions totalisant 52 h/mois. Couverture de 18 h, puis 38 h si les progressions réussissent. Reste de 34 puis 14 h/mois. Les 20 h supplémentaires sont conditionnelles, le tutorat reste à prévoir.
- Limites — HTML simulé, exécutable Chromium local absent. Pagination A4 et lecture sur téléphone non vérifiées ici.
- Prochaine priorité — vérifier si la mention fictive reste visible dans la demande d’accompagnement préparée depuis un exemple de diagnostic afin d’éviter la confusion avec une demande réelle.

## Session 47 · 29 décembre 2026 à 20 h 19 (Paris)
- Départ vérifié à 66397d4de83f91d73fb6bb165a3c08fa6c193863 sur cairn-v2-pilote. Le brouillon d’accompagnement reprenait les chiffres d’un exemple sans indiquer leur origine fictive.
- besoin.html — mention « Exemple fictif » dans la proposition et la copie, y compris après retouche et en cas de sélection de secours. Libellés adaptés, adresse de contact masquée pour les simulations. Un refus tardif de copie ne sélectionne plus le texte du dossier suivant.
- tests/transfert.cjs — défaut reproduit avant correction. Quatre exemples et import fictif depuis la matrice, copie sans doublon, texte personnalisé, refus immédiat et tardif, retour au diagnostic personnel vérifiés. Les huit scripts Node tests/*.cjs passent.
- Limites — presse-papiers et interface simulés, Chromium local absent. Une copie manuelle hors bouton reste sous le contrôle de l’utilisateur. Aucun envoi externe.
- Prochaine priorité — vérifier le marquage des exemples fictifs dans les supports partageables de Cairn 90, en particulier le message d’accueil et les rappels agenda.

## Session 48 · 29 décembre 2026 à 21 h 14 (Paris)
- Départ vérifié à c3f32dd76f2bbbc0235c4078533f9053df04876a sur cairn-v2-pilote. Le message de Camille et les rappels de démonstration pouvaient être confondus avec un accueil réel une fois sortis de Cairn 90.
- integration.html — repère fictif sur les boutons, dans le message et les neuf titres de rendez-vous, noms des fichiers JSON et ICS distincts. Un refus tardif de copie ne sélectionne plus le message du plan suivant.
- tests/integration.cjs — absence de mention reproduite avant correction. Contrôles après réouverture JSON, copie sans note privée, neuf titres marqués et lignes ICS de 75 octets au maximum, noms des fichiers, retour au plan vierge et changement de plan pendant la copie. Les huit scripts Node tests/*.cjs passent.
- Limites — navigateur Chromium local sans exécutable. Tests simulés, sans envoi ni import agenda natif. Aucun changement des fichiers déjà téléchargés.
- Prochaine priorité — tester deux ouvertures JSON successives dans Cairn 90 avec lectures terminées dans le désordre pour vérifier qu’un ancien plan ne remplace pas le dernier choisi.

## Session 49 · 30 décembre 2026 à 00 h 16 (Paris)
- Départ vérifié à 1777530c32797df9d8a79d1eaab4da57ca9371b8 sur cairn-v2-pilote. Défaut reproduit en simulation, le fichier de Camille lu en retard remplaçait le plan de Morgan et ses notes.
- integration.html — seule la dernière ouverture demandée peut aboutir. Une modification pendant la lecture annule l’import avec un message. L’ouverture d’un exemple ou la création d’un plan vierge invalide les lectures précédentes.
- tests/integration.cjs — lectures inversées, erreur obsolète, dernier fichier invalide, changement de poste, coche, note, thème, exemple et plan vierge, puis reprise et refus de remplacement vérifiés. Les huit scripts Node tests/*.cjs passent.
- Limites — fichiers et interface simulés, exécutable Chromium local absent. Sélecteur de fichiers natif non vérifié.
- Prochaine priorité — vérifier le traitement des dates impossibles ou hors plage dans les sauvegardes Cairn 90, avec maintien du plan courant en cas de refus.

## Session 50 · 30 décembre 2026 à 02 h 20 (Paris)
- Départ vérifié à 94f4504c3dbcf64370dd6a99dea34f4c1e79f587 sur cairn-v2-pilote. Une sauvegarde datée du 29 février 2027 remplaçait le plan actif malgré la date impossible.
- integration.html — contrôle de la date avant confirmation et remplacement, message de refus spécifique. Blocage de la sauvegarde en cas de saisie invalide ou incomplète. Les brouillons sans date restent autorisés et leur nom de fichier le précise.
- tests/integration.cjs — défaut reproduit avant correction. Six dates invalides refusées sans confirmation ni modification du plan. Bornes 2000 et 2099, 29 février 2028, date vide, sauvegarde hors plage et saisie incomplète contrôlées. Les huit scripts Node tests/*.cjs passent.
- Limites — fichiers et champ de date simulés. Chromium local sans exécutable. Comportement du sélecteur natif à vérifier.
- Prochaine priorité — tester les échecs de téléchargement JSON et ICS de Cairn 90, avec reprise, message visible et conservation des modifications.

## Session 51 · 30 décembre 2026 à 04 h 22 (Paris)
- Départ vérifié à 29927be1c01239200d72f379d526f22a98d50899 sur cairn-v2-pilote. Un échec de création du lien de téléchargement interrompait Cairn 90 sans explication visible.
- integration.html — messages près des commandes JSON et agenda, nettoyage du lien après tentative, maintien de l’alerte de fermeture en cas d’erreur et rappel de vérifier les téléchargements.
- tests/integration.cjs et tests/accueil.cjs — défaut reproduit avant correction, simulation du lien adaptée. Quatre refus simulés (création du lien et clic pour chaque format), plan intact, alerte conservée, reprise JSON identique et neuf événements sans note interne. Les huit scripts Node tests/*.cjs passent.
- Limites — interface simulée avec de vrais Blob. Chromium local sans exécutable. Un refus silencieux du navigateur ou une annulation après le clic reste indétectable.
- Prochaine priorité — vérifier le contenu imprimé de la fiche d’accueil et du plan manager après alternance des deux exports, notamment la confidentialité des notes.

## Session 52 · 30 décembre 2026 à 06 h 14 (Paris)
- Départ vérifié à a5cdcb49a6b6027b68b0bbb609e61c02a4a10cae sur cairn-v2-pilote. Les styles d’impression directe (Ctrl+P) exposaient par défaut les notes du manager.
- integration.html — fiche d’accueil par défaut. Seule la commande Plan manager active les notes, avec mention interne et retour au mode partageable même si l’impression échoue.
- tests/integration.cjs — contrôle CSS en échec avant correction. Quatre impressions alternées et un refus simulés, note fictive absente de la fiche et présente dans le plan, état et alerte conservés. Les huit scripts Node tests/*.cjs passent.
- Limites — Chromium local sans exécutable. Vérifier les PDF réels, notamment le plan manager sur les navigateurs où la boîte d’impression est asynchrone. Relire les champs communs avant partage.
- Prochaine priorité — examiner la confidentialité de l’impression directe du radar après consultation du rapport entreprise et de la carte candidat.

## Session 53 · 30 décembre 2026 à 08 h 15 (Paris)
- Départ vérifié à 93a1de2b5bdd89d88a3373cc9f34e604a4f967b2 sur cairn-v2-pilote. Avec la case RH cochée, Ctrl+P incluait la note fictive. Sans événement afterprint, le texte destiné au papier et l’accord pouvaient subsister.
- index.html — les notes RH nécessitent la case et le bouton du rapport. Libellé précisé, alerte en cas de refus, retrait des copies imprimables et remise à zéro de l’accord même sans afterprint. La saisie reste intacte.
- tests/recrutement.cjs — échec reproduit avant correction. Contrôle de Ctrl+P, alternance rapport, carte et fiche privée, deux refus et deux retours sans afterprint. Les huit scripts Node tests/*.cjs passent.
- Limites — simulation Node. Exécutable Chromium local absent. Vérifier les aperçus réels et les navigateurs à impression asynchrone. Ctrl+P conserve le contenu du rapport RH hors notes.
- Prochaine priorité — examiner le risque de divulgation du lien privé via les en-têtes et pieds de page du navigateur lors de l’impression de la carte candidat.

## Session 54 · 30 décembre 2026 à 10 h 15 (Paris)
- Départ vérifié à a4f814bad51bfece0b0a58abc197caf179fb9577 sur cairn-v2-pilote. L’impression de la carte utilisait la page du questionnaire dont l’adresse privée pouvait apparaître dans les marges.
- index.html — le bouton imprime le SVG dans un document local temporaire sans adresse du profil ni référent HTTP. Annulation si la carte change pendant la préparation, nettoyage et conseil de télécharger le PNG en cas de refus. Avertissement maintenu pour Ctrl+P.
- tests/recrutement.cjs — nouveau test en échec avant ajout. Document Blob réel avec pseudo fictif et sans lien privé, cadre et impression simulés. Refus, retrait du pseudo, expiration et libération des quatre URL vérifiés. Huit scripts Node tests/*.cjs réussis et syntaxe des deux scripts intégrés vérifiée.
- Limites — Chromium local sans exécutable. Vérifier les marges et la prise en charge des cadres imprimés sur mobile. Ctrl+P utilise encore la page courante.
- Prochaine priorité — contrôler la cohérence entre la carte et les autres formats du profil après suppression du pseudo, notamment le lien à copier.

## Session 55 · 30 décembre 2026 à 12 h 15 (Paris)
- Départ vérifié à b495df24cfea5e710c4a36e37768a2c393b1220d sur cairn-v2-pilote. Après retrait du pseudo, deux écritures du lien candidat pouvaient se chevaucher et laisser un doute sur le lien à partager.
- index.html — une seule copie du lien à la fois. Si la signature change en cours de copie, le résultat de la première tentative est explicité et le candidat est invité à recopier le lien. Les confirmations de partage obsolètes sont remplacées par un rappel sur les fichiers et liens déjà créés.
- tests/recrutement.cjs — avant correction, deux écritures simulées au lieu d’une. Après correction, seconde tentative bloquée, avertissement après succès tardif et reprise vérifiée en décodant le nouveau lien sans pseudo. Huit scripts Node tests/*.cjs réussis. Syntaxe des deux scripts intégrés vérifiée.
- Limites — presse-papiers et partage mobile simulés, Chromium local sans exécutable. Aucun effacement rétroactif des copies ou liens déjà transmis.
- Prochaine priorité — vérifier le parcours de lancement depuis les liens du pilote, notamment le comportement hors ligne et les dépendances externes des démonstrations fictives pour le bilan.

## Point de vigilance du 30 décembre · mesure de l’essai IA

À intégrer au bilan ou aux prochains tests de Cairn Demain (module optionnel), sans compter cette note comme une session. Sur demain.html à 5aacbc0, le verdict compare les temps et erreurs mais pas le travail effectivement achevé. Cas fictif d’atelier vélo : méthode habituelle 18 min, 3 demandes résolues et 1 demande de précision nécessaire ; IA 10 min (contrôle compris), 2 résolues et la même demande de précision, 1 brouillon encore non validé qui promet à tort une date. En saisissant zéro erreur sur les messages effectivement envoyés, le verdict annonce 8 min économisées et « Résultat encourageant ». Or il reste du travail et une erreur à corriger. Le texte recommande déjà des lots comparables ; rendre le verdict conditionnel à la même quantité de travail achevé, noter les demandes en attente et inclure leur traitement/correction. Distinguer erreurs interceptées en revue et erreurs transmises (suspension et analyse si critique). Contre-tests : 18 min dans les deux lots achevés = aucun gain net ; une erreur critique saisie = suspension. Reproduction JS simulée, pas de test navigateur. Ne pas en faire un blocage de la matrice elle-même.

Bilan : donner des liens de source identifiés comme tels. Pour une démonstration interactive privée, proposer l’archive de la révision finale servie localement, sans publier ni modifier main. Les essais natifs non réalisés restent non vérifiés ; le navigateur local a été tenté le 29 décembre mais l’exécutable manque et le navigateur distant ne peut atteindre le serveur local. Conseiller un essai limité sur données fictives plutôt qu’une ouverture publique sans contrôle des parcours natifs.

## Session 56 · 30 décembre 2026 à 14 h 20 (Paris)
- Départ vérifié à 3e44b07a1b3a081572e5476fd3a1bb0c0ee9a83b sur cairn-v2-pilote. Note intermédiaire conservée, hors décompte. Sur l’atelier vélo fictif, le bilan annonçait 8 minutes gagnées malgré un brouillon restant.
- demain.html — même lot pour les deux méthodes, décompte des dossiers en attente et des erreurs interceptées ou transmises. Aucun solde avant achèvement des deux lots. Une erreur critique entraîne une consigne de suspension même avec un bilan incomplet. Les anciens exports restent lisibles et demandent les nouveaux totaux.
- tests/demain.cjs — défaut reproduit avant correction. Tests des attentes, quantités incohérentes, ancien format, erreurs critiques, égalité à 18 minutes et gain de 6 minutes sur quatre dossiers achevés. Les neuf scripts Node tests/*.cjs passent.
- Contrôle statique du pilote — moteur.js, config.js et i18n.js présents et vérifiés avec node --check. Inter dépend de Google Fonts. Aucun appel IA effectué.
- Limites — simulation Node, Chromium local sans exécutable. La comparaison repose sur les déclarations du manager. Rendu mobile et impression des champs ajoutés à vérifier.
- Prochaine priorité — sécuriser la démonstration locale du radar en empêchant la copie de liens de profil inutilisables ou révélant le chemin local quand le site est ouvert depuis une archive.

## Session 57 · 30 décembre 2026 à 16 h 12 (Paris)
- Départ vérifié à f13e2e6657989b23dd3532f79e77f8f90f08f456 sur cairn-v2-pilote. Depuis une archive, le lien du profil commençait par null/DOSSIER_PRIVE/index.html et révélait le chemin local. Les invitations présentaient le même risque.
- index.html — en fichier local ou sur une adresse de boucle locale reconnue, conserver le téléchargement de l’image, la carte et l’aperçu du questionnaire. Retirer les liens de profil et les invitations à copier, expliquer comment les obtenir en ligne. Conserver le suivi du dossier.
- tests/recrutement.cjs — défaut reproduit avant correction. Six origines simulées dont fichier, localhost, IPv4 et IPv6, contrôle HTTPS, vérification des boutons, des liens et du refus de partage local. Les neuf scripts Node tests/*.cjs passent.
- Limites — Chromium local sans exécutable. Aucune transmission réelle. La détection des adresses locales ne garantit pas qu’un site intranet soit accessible à un destinataire externe.
- Prochaine priorité — préparer un parcours reproductible pour le bilan avec une PME fictive, les résultats attendus de la matrice et de la charge, et les vérifications manuelles encore requises.

## Session 58 · 30 décembre 2026 à 18 h 21 (Paris)
- Départ vérifié à 029a3e30266f0603b5509c6b3dee8981c11317c0 sur cairn-v2-pilote. Le reste après progression ne distinguait pas le manque de temps du manque de relais.
- matrice.html — décomposition à l’écran et à l’impression. Déficit de temps = besoin moins capacité totale, au minimum zéro. Le complément du reste dépend des compétences et disponibilités. Explication masquée en cas de surcharge ou de niveaux manquants sur le poste.
- Démo fictive pour le bilan — matrice.html, Exemple, Futur poste, Charge. Sur 52 h mensuelles, 18 h couvertes puis 38 h si Hugo devient autonome sur les devis et les réclamations. Reste 14 h dont 12 h au-delà des 40 h libres et 2 h sans relais disponible. Passer « Déjà pris » de Hugo de 120 à 140 h donne 34 h restantes (32 + 2). À 100 h, les 60 h libres ne suffisent toujours pas à prendre en charge les 6 h d’avoirs. Rétablir 120 h puis exporter les missions et reprendre Cairn-Poste.json dans besoin.html.
- tests/matrice.cjs — absence du détail reproduite. Trois capacités et retour initial vérifiés, surcharge, conservation du volume et limites par personne. Une hypothèse de test corrigée, Hugo peut aussi reprendre des tâches déjà maîtrisées. Neuf scripts Node tests/*.cjs réussis, transfert inclus.
- Limites — HTML simulé, Chromium local absent. Contrôler pagination A4 et lecture mobile. Hypothèses de temps divisible à confirmer avec l’équipe.
- Prochaine priorité — préparer le rapport visuel de l’avant-dernière session, vérifier les preuves de livraison et les limites avant la clôture.

## Session 59 · 30 décembre 2026 à 20 h 14 (Paris)
- Départ vérifié à c22bd4d9e681789a3326b2c51810e921136b9f28. 58 sessions numérotées avant cette entrée, hors 00 et 00 bis. Aucun dossier Cairn_Secours trouvé dans les fichiers enregistrés accessibles.
- Il manquait une procédure commune pour rejouer la démonstration et distinguer simulation et validation sur appareil. VERIFICATION_PILOTE.md décrit le cas fictif de négoce, les soldes attendus, les contrôles de confidentialité et la recette manuelle à consigner. tests/bilan_pilote.py prépare le bilan visuel en trois pages. Aucune modification du site.
- Neuf scripts Node réussis. Six destinations locales HTTP 200 après relecture intégrale des réponses (deux connexions interrompues au premier contrôle des seuls statuts). Brouillon produit avec ReportLab, trois pages et texte dans les limites des pages contrôlés avec PyMuPDF.
- Limites — pas de binaire Chromium local. Le contrôle HTTP ne valide ni navigation par fragment, ni impression, ni usage réel sur téléphone et ordinateur. Les dix équipes sont simulées.
- Clôture à 21 h 15 Paris même en cas de retard. Recompter les sessions, vérifier révisions et secours, actualiser les constats et lancer python tests/bilan_pilote.py Cairn_Affinites_Bilan.pdf SHA_court nombre_sessions avec les valeurs vérifiées. Enregistrer le PDF et livrer le bilan complet dans le fil même si une étape échoue.

## Session 60 · 30 décembre 2026 à 21 h 18 (Paris)
- Clôture. Départ 34549d1679f5c162ab0170ed4ce020d517c411b9, 21 fichiers locaux identiques aux empreintes distantes. Sessions 01 à 59 sans trou avant cette entrée, 00 et 00 bis hors décompte. Aucun résultat pour Cairn_Secours dans les fichiers enregistrés.
- Risque traité — une capacité précédente pouvait fausser l’interprétation du poste après plusieurs imports. tests/transfert.cjs contrôle désormais trois reprises sur le même diagnostic, sans réinitialisation intermédiaire. Aucun défaut de calcul constaté. Aucun changement de comportement du site.
- Neuf scripts Node réussis dont 1 500 simulations du diagnostic et dix équipes fictives de deux ou trois managers. Pour Hugo à 140, 100 puis 120 h, soldes après progression de 34, 6 puis 14 h identiques dans les deux outils.
- tests/parcours_navigateur.py et VERIFICATION_PILOTE.md — parcours local à 360 et 1 280 px avec téléchargement et reprise. Lancement Playwright bloqué avant navigation, exécutable Chromium absent. MiniBrowser sans affichage. Aucun retour réel. tests/bilan_pilote.py — quatrième page avant/après, génération et inspection du rendu des quatre pages effectuées sur maquette.
- Priorité avant ouverture — rejouer sur téléphone et ordinateur, examiner exports et effacement, puis observer une démonstration sur données fictives. Avis de lancement limité. Pas de publication.
