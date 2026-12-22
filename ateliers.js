var Ateliers = (function(){
  var kits={
    "01":["Qui décide ?","Où avons-nous attendu une validation cette semaine ?","une décision réversible qui a pris du retard","je décide, je préviens, je demande un accord","un plafond de décision et une personne à joindre en cas de doute","les demandes de validation restées sans réponse après 24 h et les décisions reprises"],
    "02":["Tout est urgent ?","Quelle demande a déplacé une priorité prévue ?","une interruption récente et son effet","maintenant, cette semaine, à planifier","un critère d’urgence et une plage protégée","les interruptions pendant la plage protégée et les urgences manquées"],
    "03":["Dire les désaccords","Comment peut-on contester une idée sans freiner la réunion ?","une objection fictive à un délai trop court","fait observé, risque, alternative","un tour d’objections avant chaque décision importante","les décisions rouvertes faute de discussion"],
    "04":["Accéder au bon interlocuteur","Quand un blocage dure, vers qui se tourner ?","une demande sans réponse","résolution locale, responsable, direction","un délai de rappel et un relais en cas d’absence","les blocages de plus de deux jours"],
    "05":["Organiser l’entraide","À quel moment doit-on demander un renfort ?","une tâche qui déborde","je peux aider, je cherche un relais, je dois arbitrer","un créneau d’entraide et un binôme volontaire","les demandes de renfort non traitées"],
    "06":["Un essai réversible","Que pourrions-nous tester en petit avant de généraliser ?","un changement facile à annuler","bénéfices, risques, critères d’arrêt","un essai sur une tâche avec un point de retour","les minutes gagnées et les reprises nécessaires"],
    "07":["Se déconnecter","Que doit-on vraiment traiter avant la reprise ?","une demande fictive reçue hors horaires","astreinte prévue, prochaine prise de poste, information","un canal réservé aux urgences et une règle d’envoi différé","les sollicitations hors horaires et les urgences en attente"],
    "08":["Des règles explicites","Comment expliquer une exception de façon équitable ?","un cas fictif de modification de planning","règle commune, justification, recours","un critère écrit et un point de contact indépendant","les règles clarifiées et les exceptions documentées"],
    "09":["Signaler sans chercher un coupable","Comment réagir à une erreur de livraison fictive ?","un moyen de signaler le problème sans exposer de personne","protéger, corriger, apprendre","une procédure de retour confidentiel et un délai de traitement","les améliorations de procédure effectivement mises en place"]
  };
  function fiche(id){
    var a=kits[id];
    return '<details class="fiche"><summary>Ouvrir la fiche · '+a[0]+'</summary><p>25 min · papier, feutres et minuteur</p>'+
      (Number(id)>7?'<p><b>Avant de commencer</b> • Si une personne se sent menacée ou signale des faits graves, suspendez cet exercice et privilégiez un interlocuteur qualifié et confidentiel. Ne sollicitez aucun récit personnel.</p>':'')+
      '<ol><li><b>0–3 min</b> • « '+a[1]+' » Chacun peut passer son tour.</li><li><b>3–10 min</b> • Sur papier, proposez '+a[2]+', sans nom.</li><li><b>10–18 min</b> • Regroupez les idées en trois colonnes — '+a[3]+'. Discutez un cas ambigu.</li><li><b>18–25 min</b> • Convenez de la suite — '+a[4]+'.</li></ol><p><b>À consigner</b> • Règle, responsable volontaire, date de début et rendez-vous à J+14.</p><p><b>À J+14</b> • Comparez sur deux périodes identiques '+a[5]+'. Gardez, adaptez ou arrêtez la règle.</p><button class="btn ghost printKit" type="button">Imprimer cette fiche</button></details>';
  }
  return {fiche:fiche};
})();
