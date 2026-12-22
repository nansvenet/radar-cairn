// Ce rapport ne consomme que les agrégats de la carte entreprise.
var Direction = (function(){
  "use strict";
  var themes=["Décision","Hiérarchie","Organisation","Franc-parler","Travail collectif","Changement","Disponibilité"];
  var courts=["Déc.","Hiér.","Org.","Par.","Éq.","Chg.","Disp."];
  var conseils=[
    ["Clarifier les validations","Quelle décision a attendu un feu vert cette semaine ?","Choisir une décision réversible, un plafond et un délai de réponse.","Demandes en attente depuis plus de 24 h"],
    ["Rendre le bon interlocuteur accessible","Quand un blocage dure, à qui peut-on s’adresser ?","Nommer un relais et fixer un délai de rappel.","Blocages de plus de deux jours"],
    ["Distinguer urgence et priorité","Quelle demande a déplacé une tâche prévue cette semaine ?","Définir un critère d’urgence et protéger un créneau de travail.","Interruptions pendant le créneau protégé"],
    ["Faire émerger les objections","Quel risque aurait gagné à être discuté plus tôt ?","Prévoir un tour d’objections avant chaque décision importante.","Décisions rouvertes faute de discussion"],
    ["Organiser les renforts","À quel moment une demande d’aide se perd-elle ?","Essayer un binôme de renfort et un créneau de disponibilité.","Demandes de renfort sans réponse"],
    ["Tester un changement réversible","Quel changement peut-on essayer sur une seule tâche ?","Définir une durée d’essai, un critère d’arrêt et un responsable.","Temps gagné et reprises nécessaires"],
    ["Clarifier les attentes hors horaires","Quel message exige réellement une réponse avant la reprise ?","Distinguer astreinte prévue et information à lire le lendemain.","Sollicitations hors horaires et urgences en attente"]
  ];
  function esc(x){return String(x==null?"":x).replace(/[&<>"']/g,function(c){return "&#"+c.charCodeAt(0)+";";});}
  function fmt(n){return n.toLocaleString("fr-FR",{maximumFractionDigits:3});}
  function niveau(n){return CairnV2.niveau(n);}
  function model(r){
    var all=(r.direction?[r.direction]:[]).concat(r.equipes);
    return all.map(function(o,i){
      var ready=o.managerARepondu && o.nEquipe>=r.min && Array.isArray(o.ecarts) && o.ecarts.length===7 && o.ecarts.every(Number.isFinite);
      var d=ready?o.ecarts:null, max=ready?Math.max.apply(null,d):null;
      var axis=ready?d.indexOf(max):-1;
      var risk=o.nEquipe>=r.min && !!o.alerte;
      var type=risk?0:!ready?4:max>=1?1:o.nuance?2:max>=0.5?3:5;
      var before=ready && o.campagne>1 && o.precedents && o.precedents.length===7 && o.precedents.every(Number.isFinite)?o.precedents:null;
      return {id:i,name:o.equipe||"Équipe",n:o.nEquipe,wave:o.campagne||1,m:o.managerARepondu,
        d:d,max:max,axis:axis,risk:risk,split:ready&&o.nuance,type:type,before:before};
    }).sort(function(a,b){return a.type-b.type || b.max-a.max || a.id-b.id;});
  }
  var labels=["Climat prioritaire","Écart net","À approfondir","À surveiller","En collecte","Moyennes proches"];
  function plan(t,min){
    if(t.risk)return ["Préserver la confidentialité","Un indicateur du socle est sous 3 sur 5. Identifiez un interlocuteur de confiance avant toute restitution collective.","Proposer un canal confidentiel sans demander qui a répondu quoi. Si des faits graves sont évoqués, mobiliser un professionnel qualifié.","Vérifier que le canal est connu et accessible","Direction · sous 48 h"];
    if(!t.d){
      var manque=Math.max(0,min-t.n);
      return ["Terminer la collecte",(!t.m?"La réponse du responsable manque. ":"")+(manque?"Il manque "+manque+" réponse"+(manque>1?"s":"")+" pour atteindre le seuil collectif.":"Le seuil collectif est atteint."),
        "Vérifier le lien avec le responsable et adresser un rappel collectif sans identifier les non-répondants.","Vérifier si la comparaison est disponible","Responsable · sous 3 jours"];
    }
    if(t.type===2)return ["Comprendre les expériences différentes","Dans quelles situations deux personnes peuvent-elles vivre la même règle différemment ?","Demander au manager de comparer deux situations de travail sans identifier les personnes. Un écart peut se cacher dans la moyenne.","Choisir une règle à clarifier puis vérifier sa compréhension","Manager · cette semaine"];
    if(t.type===5)return ["Conserver une pratique utile","Quelle règle mérite de rester en place ?","Documenter un exemple et demander si cette règle fonctionne aussi en période de pointe.","Vérifier son application dans un autre contexte","Manager · prochain point"];
    return conseils[t.axis].concat("Manager · cette semaine");
  }
  function fiche(t,min){
    var a=plan(t,min);
    return '<div class="dir-lead"><div><span class="dir-tag t'+t.type+'">'+labels[t.type]+'</span><h2>'+esc(t.name)+' · '+a[0]+'</h2><p>'+a[1]+'</p></div><div class="dir-next"><b>'+a[4]+'</b><p>'+a[2]+'</p><strong>À J+14</strong> · '+a[3]+'</div></div>'+
      (t.split && t.type!==2?'<p class="dir-warn">Les moyennes masquent aussi des différences de perception. Le manager peut les explorer dans son rapport.</p>':'');
  }
  function tendance(t){
    if(!t.before)return '';
    var a=t.d.map(function(v,i){return {i:i,v:v,b:t.before[i],diff:v-t.before[i]};}).sort(function(a,b){return Math.abs(b.diff)-Math.abs(a.diff);})[0];
    return '<p class="dir-change"><b>'+esc(t.name)+'</b> · C'+(t.wave-1)+' → C'+t.wave+' · '+(Math.abs(a.diff)<0.00001?"Écarts stables":themes[a.i]+' · '+fmt(a.b)+' → '+fmt(a.v)+' pt · écart '+(a.diff>0?"en hausse":"en baisse"))+'</p>';
  }
  function dossier(t,min){
    return '<article class="dir-sheet" data-sheet="'+t.id+'">'+fiche(t,min)+
      (t.d?'<div class="dir-bars">'+themes.map(function(name,i){
        return '<div><span>'+name+'</span><i><b class="lv'+niveau(t.d[i])+'" style="width:'+25*t.d[i]+'%"></b></i><strong>'+fmt(t.d[i])+'</strong>'+(t.before?'<span>avant '+fmt(t.before[i])+'</span>':'')+'</div>';
      }).join("")+'</div><p class="dir-muted">Écarts absolus sur 4 points. Ils ne précisent pas dans quel sens les avis divergent.</p>':'')+
      '</article>';
  }
  function render(r,exemple){
    var rows=model(r), first=rows[0], ready=rows.filter(function(t){return t.d;});
    var alerts=rows.filter(function(t){return t.risk;}).length;
    var nets=ready.filter(function(t){return t.max>=1;}).length;
    var top=themes.map(function(x,i){return {theme:x,n:ready.filter(function(t){return t.d[i]>=1;}).length};}).filter(function(a){return a.n>0;}).sort(function(a,b){return b.n-a.n;});
    var trends=rows.map(tendance).join("");
    var h='<section class="dir"><div class="dir-tools"><a href="#">← Accueil du radar</a><button type="button" data-print>Imprimer la synthèse</button></div>'+
    '<header class="dir-head"><div class="dir-kicker">'+(exemple?'Démonstration · données fictives':'Confidentiel · direction')+'</div><h1>'+esc(r.entreprise)+'</h1><p>Rapport de direction · dernière campagne de chaque équipe</p><div class="dir-stats">'+
    [[ready.length+' / '+rows.length,'Équipes comparables'],[alerts,'Alertes de climat'],[nets,'Équipes avec écart net'],[rows.length-ready.length,'Collectes à finir']].map(function(a){return '<div><b>'+a[0]+'</b><span>'+a[1]+'</span></div>';}).join("")+'</div></header>';
    if(!first)return h+'<p>Créez une équipe pour commencer.</p></section>';
    h+='<div class="dir-box"><div class="dir-kicker">Première action proposée</div>'+fiche(first,r.min)+'</div>';
    if(top.length && top[0].n>=2){
      var major=top.filter(function(a){return a.n===top[0].n;}).map(function(a){return a.theme;});
      h+='<div class="dir-cross"><strong>Sujet transversal · '+major.join(" et ")+'</strong><p>'+top[0].n+' équipes sur '+ready.length+' présentent un écart net '+(major.length===1?"sur ce thème.":"pour chacun de ces thèmes.")+' Comparez les contraintes communes avant de modifier une règle dans toute l’entreprise.</p></div>';
    }
    h+='<div class="dir-box"><h2>Carte des écarts</h2><p class="dir-muted">Sélectionnez une équipe pour préparer votre échange. Le comité de direction compte comme une équipe.</p>'+
      '<div class="dir-key"><span>● Proches &lt; 0,5</span><span>◆ À surveiller ≥ 0,5 et &lt; 1</span><span>▲ Net ≥ 1</span><span>— Incomplet</span></div>'+
      '<div class="dir-map"><div class="dir-line dir-label"><span>Équipe</span>'+themes.map(function(x,i){return '<span><span class="long">'+x+'</span><span class="short">'+courts[i]+'</span></span>';}).join("")+'</div>';
    rows.forEach(function(t){
      h+='<button type="button" class="dir-line" data-id="'+t.id+'" aria-pressed="'+(t===first)+'" aria-controls="dir-detail"><span class="dir-name"><b>'+esc(t.name)+'</b><small>'+labels[t.type]+' · '+t.n+' rép. · C'+t.wave+'</small></span>'+
        themes.map(function(x,i){var v=t.d?t.d[i]:null,n=v==null?-1:niveau(v),desc=x+' · '+(v==null?"Comparaison indisponible":fmt(v)+' pt · '+["Moyennes proches","À surveiller","Écart net"][n]);
        return '<span class="dir-cell lv'+n+'" title="'+desc+'"><span class="dir-sr">'+desc+'</span><span aria-hidden="true">'+(v==null?'—':['●','◆','▲'][n]+'<span class="long"> '+fmt(v)+'</span>')+'</span></span>';}).join("")+'</button>';
    });
    h+='</div><p class="dir-muted">Comparaison après réponse du responsable et de '+r.min+' collaborateurs au minimum. Les alertes de climat sont indépendantes de cette comparaison. Les compteurs peuvent se recouper.</p></div>';
    h+='<div class="dir-box dir-detail" id="dir-detail" tabindex="-1"><label for="dir-select">Préparer l’échange</label> <select id="dir-select">'+rows.map(function(t){return '<option value="'+t.id+'">'+esc(t.name)+' · '+labels[t.type]+'</option>';}).join("")+'</select><div data-panel aria-live="polite">'+dossier(first,r.min)+'</div></div>';
    h+='<div class="dir-box"><h2>Sujets communs</h2><p class="dir-muted">Nombre d’équipes présentant un écart net par thème. Un écart élevé appelle une discussion et ne mesure pas un coût.</p>'+
      (top.length?top.map(function(a){return '<div class="dir-rank"><b>'+a.theme+'</b><progress max="'+ready.length+'" value="'+a.n+'" aria-label="'+a.theme+'"></progress><span>'+a.n+' / '+ready.length+'</span></div>';}).join(""):ready.length?'<p>Aucun écart net parmi les équipes comparables.</p>':'<p>En attente de la première comparaison.</p>')+'</div>';
    h+='<div class="dir-box"><h2>Depuis la campagne précédente</h2>'+(trends?'<p class="dir-muted">Plus forte variation absolue par équipe comparable sur deux campagnes. Vérifiez le périmètre et la participation avant de conclure.</p>'+trends:'<p class="dir-muted">Deux campagnes complètes sur une même équipe sont nécessaires pour observer une évolution.</p>')+'</div>';
    h+='<div class="dir-box"><h2>Ordre du jour proposé</h2><p class="dir-muted">Traitez chaque sujet avec le responsable concerné. Les délais proposés sont adaptables.</p>'+rows.map(function(t){
      var a=plan(t,r.min);
      return '<div class="dir-task"><b>'+esc(t.name)+'</b><div><strong>'+a[0]+'</strong><p>'+a[2]+'</p><small>À J+14 · '+a[3]+'</small></div><span>'+a[4]+'</span></div>';
    }).join("")+'</div>';
    h+='<p class="dir-muted">Les réponses individuelles et les prévisions des managers restent hors de cette synthèse. Conservez ce rapport en accès restreint.</p></section>';
    return h;
  }
  function bind(root,r){
    var list=model(r),select=root.querySelector("#dir-select"),print=root.querySelector("[data-print]");
    if(print)print.onclick=function(){
      // Retirer le fragment privé des en-têtes ajoutés par le navigateur.
      var link=location.href;
      var privateLink=location.hash.indexOf("#d-")===0;
      if(privateLink){
        try{history.replaceState(history.state,"",location.pathname+location.search+"#synthese");}
        catch(e){window.alert("Désactivez les en-têtes et pieds de page du navigateur avant de partager une impression.");}
      }
      try{window.print();}finally{if(location.hash==="#synthese" && privateLink)history.replaceState(history.state,"",link);}
    };
    if(!select)return;
    var buttons=root.querySelectorAll("[data-id]");
    function choose(id,jump){
      var team=list.find(function(t){return t.id===Number(id);});
      if(!team)return;
      select.value=String(team.id);
      buttons.forEach(function(b){b.setAttribute("aria-pressed",b.dataset.id===select.value);});
      root.querySelector("[data-panel]").innerHTML=dossier(team,r.min);
      if(jump){var p=root.querySelector("#dir-detail");p.focus();p.scrollIntoView({block:"start"});}
    }
    select.onchange=function(){choose(select.value,false);};
    buttons.forEach(function(b){b.onclick=function(){choose(b.dataset.id,true);};});
  }
  function exemple(){
    function team(equipe,n,ecarts,precedents,alerte,nuance){
      return {equipe:equipe,nEquipe:n,managerARepondu:true,campagne:precedents?2:1,ecarts:ecarts,precedents:precedents,alerte:alerte,nuance:nuance};
    }
    return {entreprise:"Atelier Morel",min:3,direction:team("Direction",4,[.25,.25,.5,.75,.25,.25,.25]),equipes:[
      team("Production",8,[.5,.25,1.25,.75,.25,.5,.25],[.5,.25,.75,.5,.25,.5,.25],true),
      team("Commerce",6,[1.5,.25,1,.25,.5,.5,.75],[.75,.25,1,.25,.5,.5,.75]),
      team("Logistique",5,[.25,.25,1.25,.25,.5,.5,1],[.25,.25,2,.25,.5,.5,1]),
      team("Études",4,[.25,0,.25,.25,.25,0,.25],null,false,true),
      team("Achats",2,null),
      team("Administration",5,[.25,0,.25,.25,0,.25,.25])
    ]};
  }
  return {render:render,bind:bind,exemple:exemple,model:model};
})();
