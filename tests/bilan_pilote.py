# Usage Linux avec ReportLab et DejaVu Sans : python tests/bilan_pilote.py sortie.pdf SHA_court nombre_sessions
from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
import sys
for n,s in [('r',''),('b','-Bold')]:fm.registerFont(TTFont(n,'/usr/share/fonts/truetype/dejavu/DejaVuSans'+s+'.ttf'))
c=Canvas(sys.argv[1],pagesize=(595,842))
c.setTitle('Cairn Affinités | Préparation du lancement')
ink='#123438';green='#007662';sand='#F5F5EF';rust='#98401E'
def rect(x,y,w,h,col):
 c.setFillColor(col);c.rect(x,842-y-h,w,h,fill=1,stroke=0)
def t(y,s,size=11,x=42,col=ink,f='r'):
 assert x+fm.stringWidth(s,f,size)<568,s
 c.setFont(f,size);c.setFillColor(col);c.drawString(x,842-y,s)
def p(y,s):
 line=''
 for w in s.split():
  if fm.stringWidth(line+' '+w,'r',11)>504:
   t(y,line);y+=17;line=''
  line=(line+' '+w).strip()
 t(y,line);return y
def page(i,tag,title):
 rect(0,0,595,842,sand);rect(0,0,595,6,green)
 t(46,'CAIRN AFFINITÉS     /     '+tag,10,42,green,'b')
 t(103,title,25,42,ink,'b')
 rect(42,785,511,1,green);t(807,'30 DÉC. 2026     /     BRANCHE PILOTE     •     '+sys.argv[2],9);t(807,str(i)+'   /   4',9,517)
def head(y,s):t(y,s,15,42,green,'b')
def block(y,h,s):
 head(y,h);assert p(y+24,s)<y+100
page(1,'DÉCISION DU 1er JANVIER','Ouvrir un pilote limité')
p(139,'Le dirigeant peut déjà vérifier la charge, préparer un entretien et organiser les 90 premiers jours. Je recommande un essai sur données fictives avant toute ouverture publique.')
rect(42,194,511,105,ink)
for x,a,b in [(59,'60','sessions prévues'),(226,sys.argv[3],'entrées numérotées'),(402,'9','scripts réussis')]:
 t(246,a,28,x,'#AAF0CA','b');t(273,b,10,x,'white')
p(325,'Le décompte exclut les deux séances préparatoires du 25 décembre et les notes intermédiaires. Les tests Node simulent les interfaces. Aucun retour de PME réelle ne valide encore le parcours.')
block(415,'01   Démontrer la valeur en cinq minutes','Commencer par cinq missions et quatre personnes. Faire varier la disponibilité d’un collègue et demander au dirigeant pourquoi il reste des heures à couvrir.')
block(528,'02   Protéger les échanges','Conserver les fichiers en local. Vérifier ce que contiennent chaque export et chaque lien. Garder la collecte directe hors du périmètre initial tant que les accès ne sont pas validés.')
block(641,'03   Décider du périmètre','Mettre en avant la matrice, le radar et Cairn 90. Garder Cairn Demain en option. Valider le public du pilote, le circuit des données et la personne responsable du feu vert.')
c.showPage()
page(2,'MATRICE ET CHARGE','Que reste-t-il à couvrir ?')
p(141,'PME fictive de négoce • Quatre collègues et cinq missions d’assistanat commercial. Les barres représentent les mêmes 52 heures supplémentaires par mois.')
for y,label,n in [(215,'Compétences actuelles',18),(302,'Si Hugo devient autonome sur les devis et les réclamations',38)]:
 t(y,label,11,42,ink,'b')
 w=511*n/52
 rect(42,y+13,w,36,green);rect(42+w,y+13,511-w,36,'#F1D4BD')
 t(y+36,str(n)+' h couvertes',10,55,'white','b');t(y+36,str(52-n)+' h restantes',10,55+w,ink,'b')
block(402,'Avant, un solde de 14 h. Maintenant, deux causes.','L’équipe dispose de 40 h. Même si chacun savait tout faire, il manquerait 12 h. Pour les 2 h supplémentaires, du temps est libre chez des collègues qui ne maîtrisent pas les missions restantes. Ces deux causes expliquent ensemble les 14 h.')
block(520,'La formation libérerait-elle vraiment 20 h ?','Dans Matrice, choisir Exemple, Futur poste puis Charge. Remplacer les 120 h déjà prises de Hugo par 140. Le reste remonte à 34 h. À 100 h, il reste encore 6 h pour les avoirs. Le temps de tutorat est à prévoir séparément.')
block(640,'Du tableau au diagnostic','Le collage de listes, les quatre niveaux et les alertes de relais unique facilitent la saisie. Rétablir 120 h, exporter les missions et reprendre Cairn-Poste.json dans le diagnostic. Vérifier 34 h puis 14 h. Les intitulés restent lisibles dans le fichier.')
c.showPage()
page(3,'PARCOURS ET CONTRÔLES','De l’entretien à J+90')
block(155,'Radar  /  Des écarts aux questions','Le rapport traduit les écarts en cinq paires de questions, une par interlocuteur. Exemple fictif sur les horaires. Au candidat, « Quel préavis vous aide à vous organiser ? » Au manager, « Lors du dernier changement, quand avez-vous prévenu l’équipe ? »')
block(274,'Candidat  /  Un partage choisi','La carte PNG montre sept préférences avec un pseudo facultatif. L’impression de la carte est isolée. Un lien déjà copié conserve son ancien pseudo. Les notes du rapport RH requièrent une option et un clic explicite.')
block(390,'Cairn 90  /  Des thèmes aux rendez-vous','Deux thèmes au maximum passent dans le plan, sans nom ni score. Neuf jalons de J−7 à J+90. À J+7, comparer l’engagement sur les horaires à une situation vécue. Les notes du manager restent hors de la fiche d’accueil et de l’agenda.')
rect(42,495,511,3,green)
block(535,'Tests réussis en simulation','1 500 simulations de besoin et dix équipes fictives de deux ou trois managers pour le transfert. Contrôles de doublons, surcharge, dates invalides, échecs de téléchargement et reprise des fichiers. Aucun entretien réel.')
t(651,'Encore à vérifier avant ouverture',15,42,rust,'b')
p(678,'Chromium local indisponible. Sur téléphone et ordinateur, tester le clavier, la navigation, les PDF A4, le PNG, les fichiers JSON et l’import agenda. Contrôler les accès, l’effacement et les données en clair avant de traiter une candidature réelle.')
t(768,"Ouvrir la fiche de vérification du pilote sur GitHub",10,42,green,"b")
c.linkURL("https://github.com/nansvenet/radar-cairn/blob/cairn-v2-pilote/VERIFICATION_PILOTE.md",(42,70,330,88))
c.showPage()
page(4,'AVANT ET APRÈS','Ce qui a changé pour les PME')
for y,title,before,after in [
 (150,'Matrice','Une case vide pouvait passer pour une compétence absente.','Les niveaux manquants restent à vérifier. Le collage accepte jusqu’à 120 tâches au total et signale les doublons.'),
 (264,'Diagnostic','Une lecture tardive pouvait remplacer un dossier plus récent.','La reprise vérifie le dossier actif. Dans le test final, les imports successifs donnent bien 34, 6 puis 14 h restantes.'),
 (378,'Entretien','Un thème pouvait mobiliser quatre questions malgré un accord.','Les priorités du candidat guident la discussion en cas d’accord. Les ex æquo sont testés et les dix questions restent distinctes.'),
 (492,'Partage','Un lien local copié pouvait être inutilisable par le destinataire.','La carte PNG reste disponible. Le partage de liens locaux est écarté et un échec de téléchargement est signalé.'),
 (606,'Intégration','Une date impossible ou une lecture tardive fragilisait la reprise.','Le plan courant est protégé. Les erreurs d’export du calendrier sont signalées pour permettre une nouvelle tentative.')]:
 head(y,title)
 p(y+21,'Avant  /  '+before)
 p(y+59,'Après  /  '+after)
rect(42,723,511,48,ink)
t(743,'Recette 360 et 1 280 px en attente. Le test Playwright a été lancé,',10,53,'white')
t(759,'mais Chromium est absent. Aucun écran réel validé par ce test.',10,53,'white')
c.save()
