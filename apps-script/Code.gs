/**
 * Cairn Affinités · serveur du radar de compatibilité (Google Apps Script)
 *
 * Ce script reçoit les réponses du site et les range dans ce Google Sheet.
 * Il ne renvoie jamais une réponse individuelle de l'équipe : seulement des
 * moyennes, et seulement à partir de MIN_EQUIPE réponses.
 *
 * Mise en place : voir apps-script/MISE-EN-PLACE.md
 */

var SITE = "https://nansvenet.github.io/radar-cairn/test.html";
var EXPEDITEUR = "Cairn Affinités";
var MIN_EQUIPE = 3;
var NB_QUESTIONS = 32; // 7 thèmes × 4 questions + 4 questions de socle

var ONGLETS = {
  DossiersRH:["id","fin","contenu"],RetoursRH:["id","contenu"],
  Campagnes: ["radar_id","numero","date","version"],
  Entreprises: ["id", "cle", "date", "entreprise", "prenom", "email", "effectif", "secteur", "fonction", "radar_direction"],
  Radars: ["id", "cle", "date", "type", "entreprise_id", "entreprise", "prenom", "email", "equipe", "effectif", "secteur", "fonction", "consentement"],
  Reponses: ["radar_id", "role", "date", "reponses", "envoi", "prevision"],
  Retours: ["radar_id", "date", "utile", "rappel", "telephone"]
};

/* ---------- points d'entrée ---------- */

function doPost(e) {
  var sortie;
  try {
    var corps = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    sortie = traiter_(corps);
  } catch (err) {
    sortie = { ok: false, erreur: String(err && err.message || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(sortie)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return ContentService.createTextOutput(JSON.stringify({ ok: true, service: "radar-cairn" })).setMimeType(ContentService.MimeType.JSON);
}

function traiter_(c) {
  switch (c.action) {
    case "suiviRH": case "envoyerRH": case "infoRH": return collecteRH_(c);
    case "relancer": return relancer_(c);
    case "creerEquipe": return creerEquipe_(c);
    case "creerEntreprise": return creerEntreprise_(c);
    case "info": return info_(c);
    case "repondre": return repondre_(c);
    case "resultats": return resultats_(c);
    case "entreprise": return vueEntreprise_(c);
    case "retour": return retour_(c);
    default: throw new Error("Action inconnue");
  }
}

/* ---------- stockage ---------- */

function onglet_(nom) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(nom);
  if (!sh) {
    sh = ss.insertSheet(nom);
    sh.appendRow(ONGLETS[nom]);
    sh.setFrozenRows(1);
  }
  return sh;
}
function lignes_(nom) {
  var v = onglet_(nom).getDataRange().getValues(), entetes = v[0], out = [];
  for (var i = 1; i < v.length; i++) {
    var o = {};
    for (var j = 0; j < entetes.length; j++) o[entetes[j]] = v[i][j];
    out.push(o);
  }
  return out;
}
function ajouter_(nom, obj) {
  onglet_(nom).appendRow(ONGLETS[nom].map(function (k) { return obj[k] === undefined ? "" : obj[k]; }));
}
function trouver_(nom, id) {
  var l = lignes_(nom);
  for (var i = 0; i < l.length; i++) if (String(l[i].id) === String(id)) return l[i];
  return null;
}
function verrou_(fn) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { var result=fn(); SpreadsheetApp.flush(); return result; } finally { lock.releaseLock(); }
}

/* ---------- utilitaires ---------- */

function idCourt_() {
  var a = "abcdefghijkmnpqrstuvwxyz23456789", s = "r";
  for (var i = 0; i < 7; i++) s += a.charAt(Math.floor(Math.random() * a.length));
  return s;
}
function cle_() { return "k" + Utilities.getUuid().replace(/-/g, "").slice(0, 19); } // commence par une lettre : le Sheet ne le transforme pas en nombre
function texte_(v, max) { return String(v === undefined || v === null ? "" : v).replace(/[\r\n\t]+/g, " ").trim().slice(0, max || 120); }
function email_(v) {
  v = texte_(v, 120).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) throw new Error("Adresse e-mail invalide");
  return v;
}
function echapper_(s) {
  return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
}
function lienManager_(r) { return SITE + "#m-" + r.id + "-" + r.cle; }
function lienEquipe_(r,n) { return SITE + "#r-" + r.id + CairnV2.suffixe(n); }

function envoyer_(a, sujet, paragraphes, boutons) {
  var html = '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.55;color:#0E1A2B;max-width:560px">' +
    '<p style="font-weight:bold;color:#2B4BFF;margin:0 0 16px">Cairn Affinités</p>' +
    paragraphes.map(function (p) { return '<p style="margin:0 0 14px">' + p + "</p>"; }).join("") +
    (boutons || []).map(function (b) {
      return '<p style="margin:0 0 10px"><a href="' + b[1] + '" style="display:inline-block;background:' + (b[2] || "#2B4BFF") +
        ';color:#fff;text-decoration:none;font-weight:bold;padding:12px 18px;border-radius:999px">' + b[0] + "</a></p>" +
        '<p style="margin:0 0 18px;font-size:12px;color:#5B6577;word-break:break-all">' + b[1] + "</p>";
    }).join("") +
    '<p style="margin:24px 0 0;font-size:12px;color:#5B6577">Gardez cet e-mail : il contient vos liens personnels. Une question ? Répondez simplement à ce message.</p></div>';
  MailApp.sendEmail({ to: a, subject: sujet, htmlBody: html, name: EXPEDITEUR });
}

/* ---------- actions ---------- */

function creerEquipe_(c) {
  if (!c.consentement) throw new Error("Consentement manquant");
  var r = {
    id: idCourt_(), cle: cle_(), date: new Date(), type: "equipe", entreprise_id: "",
    entreprise: texte_(c.entreprise, 80), prenom: texte_(c.prenom, 40), email: email_(c.email),
    equipe: texte_(c.equipe, 60) || "Mon équipe", effectif: texte_(c.effectif, 20), secteur: texte_(c.secteur, 40),
    fonction: texte_(c.fonction, 30), consentement: "oui"
  };
  if (!r.prenom || !r.entreprise) throw new Error("Prénom et entreprise obligatoires");
  verrou_(function () { ajouter_("Radars", r); });
  envoyer_(r.email, "Votre radar d'équipe est prêt",
    ["Bonjour " + echapper_(r.prenom) + ",",
     "Votre radar « " + echapper_(r.equipe) + " » est prêt. Deux liens à garder :",
     "<b>1. Le lien à transférer à votre équipe.</b> Chacun répond en 10 minutes, de façon anonyme.",
     "<b>2. Votre lien personnel.</b> Il vous permet de répondre vous-même, puis d'afficher vos résultats dès " + MIN_EQUIPE + " réponses de l'équipe. Ne le transférez pas."],
    [["Lien pour votre équipe", lienEquipe_(r), "#FF6A4D"], ["Votre lien personnel", lienManager_(r)]]);
  return { ok: true, id: r.id, cle: r.cle };
}

function creerEntreprise_(c) {
  if (!c.consentement) throw new Error("Consentement manquant");
  var managers = (c.managers || []).slice(0, 30).map(function (m) {
    return { prenom: texte_(m.prenom, 40), email: email_(m.email), equipe: texte_(m.equipe, 60) };
  }).filter(function (m) { return m.prenom; });
  var ent = { id: idCourt_(), cle: cle_(), date: new Date(), entreprise: texte_(c.entreprise, 80), prenom: texte_(c.prenom, 40),
    email: email_(c.email), effectif: texte_(c.effectif, 20), secteur: texte_(c.secteur, 40), fonction: texte_(c.fonction, 30) };
  if (!ent.prenom || !ent.entreprise) throw new Error("Prénom et entreprise obligatoires");
  var base = { date: new Date(), entreprise_id: ent.id, entreprise: ent.entreprise, effectif: ent.effectif, secteur: ent.secteur, consentement: "oui" };
  var dir = Object.assign({}, base, { id: idCourt_(), cle: cle_(), type: "direction", prenom: ent.prenom, email: ent.email, equipe: "Direction", fonction: ent.fonction });
  ent.radar_direction = dir.id;
  var equipes = managers.map(function (m) {
    return Object.assign({}, base, { id: idCourt_(), cle: cle_(), type: "equipe", prenom: m.prenom, email: m.email,
      equipe: m.equipe || ("Équipe de " + m.prenom), fonction: "Manager" });
  });
  verrou_(function () {
    ajouter_("Entreprises", ent);
    ajouter_("Radars", dir);
    equipes.forEach(function (r) { ajouter_("Radars", r); });
  });
  var lienDir = SITE + "#d-" + ent.id + "-" + ent.cle;
  envoyer_(ent.email, "Votre espace entreprise est prêt",
    ["Bonjour " + echapper_(ent.prenom) + ",",
     "Votre espace « " + echapper_(ent.entreprise) + " » est prêt. " + equipes.length + " manager" + (equipes.length > 1 ? "s ont" : " a") + " reçu son propre radar par e-mail.",
     "Votre lien personnel vous montre l'avancement de chaque équipe et la carte de l'entreprise. Il vous permet aussi de répondre au radar de direction, que vos managers reçoivent également. Ne le transférez pas."],
    [["Votre espace entreprise", lienDir]]);
  equipes.forEach(function (r) {
    envoyer_(r.email, ent.prenom + " vous invite à faire le radar de votre équipe",
      ["Bonjour " + echapper_(r.prenom) + ",",
       echapper_(ent.prenom) + " (" + echapper_(ent.entreprise) + ") lance le radar de compatibilité dans l'entreprise. Il compare votre vision du travail avec celle de votre équipe, et propose des ateliers concrets là où elles s'écartent.",
       "<b>Votre rapport reste privé :</b> " + echapper_(ent.prenom) + " voit une vue d'ensemble de l'entreprise, pas le détail de votre équipe.",
       "<b>1.</b> Transférez le premier lien à votre équipe : 10 minutes chacun, anonyme. <b>2.</b> Gardez le deuxième pour vous. <b>3.</b> Le troisième, c'est le radar de direction : répondez-y comme membre de l'équipe de " + echapper_(ent.prenom) + "."],
      [["Lien pour votre équipe", lienEquipe_(r), "#FF6A4D"], ["Votre lien personnel", lienManager_(r)], ["Radar de direction", lienEquipe_(dir), "#0E1A2B"]]);
  });
  return { ok: true, id: ent.id, cle: ent.cle, direction: { id: dir.id, cle: dir.cle },
    equipes: equipes.map(function (r) { return { prenom: r.prenom, equipe: r.equipe, lien: lienEquipe_(r) }; }) };
}

function numero_(id, campagnes) {
  return (campagnes || lignes_("Campagnes")).reduce(function(n,x){
    return String(x.radar_id)===String(id)?Math.max(n,Number(x.numero)):n;
  },1);
}
function relancer_(c) {
  return verrou_(function(){
    var r=trouver_("Radars",c.id);
    if(!r || String(c.cle)!==String(r.cle)) throw new Error("Lien personnel invalide");
    var n=numero_(r.id);
    CairnV2.verifier(c,n);
    var p=reponsesDe_(CairnV2.campagne(r.id,n));
    if(!p.manager || p.equipe.length<MIN_EQUIPE) throw new Error("Mesure incomplète");
    ajouter_("Campagnes",{radar_id:r.id,numero:n+1,date:new Date(),version:2});
    return {ok:true,campagne:n+1,lienEquipe:lienEquipe_(r,n+1)};
  });
}
function info_(c) {
  var r = trouver_("Radars", c.id);
  if (!r) throw new Error("Radar introuvable");
  CairnV2.verifier(c,numero_(r.id));
  return { ok: true, prenom: r.prenom, entreprise: r.entreprise, equipe: r.equipe, type: r.type };
}

function repondre_(c) {
  var r = trouver_("Radars", c.id);
  if (!r) throw new Error("Radar introuvable");
  var a = String(c.reponses || "");
  if (!new RegExp("^[1-5]{" + NB_QUESTIONS + "}$").test(a)) throw new Error("Réponses incomplètes");
  var role = c.role === "m" ? "m" : "e";
  if (role === "m" && String(c.cle) !== String(r.cle)) throw new Error("Lien personnel invalide");
  verrou_(function () {
    var n=numero_(r.id);
    CairnV2.verifier(c,n);
    var rid=CairnV2.campagne(r.id,n);
    var req=String(c.envoi||"");
    if(!/^[a-z0-9-]{12,64}$/i.test(req)) throw new Error("Rechargez la page pour envoyer cette réponse.");
    var previous=lignes_("Reponses").filter(function(x){return String(x.radar_id)===rid && x.role===role;});
    if(previous.some(function(x){return x.envoi===req;})) return;
    if(role==="m" && previous.length) throw new Error("Réponse manager déjà reçue. Actualisez le rapport.");
    var prev=CairnV2.prediction(role,c.prevision);
    var sheet=onglet_("Reponses");
    if(sheet.getLastColumn()===4) sheet.getRange(1,5).setValue("envoi");
    if(sheet.getLastColumn()===5) sheet.getRange(1,6).setValue("prevision");
    ajouter_("Reponses", { radar_id:rid,role:role,date:new Date(),reponses:"'"+a,envoi:req,prevision:prev });
  });
  return { ok: true };
}

function decoder_(s) { return String(s).replace(/^'/, "").split("").map(Number); }

/* Moyennes par thème (7) et par question de socle (4). */
function scores_(rows) { return CairnV2.scores(rows); }
function reponsesDe_(id, banque) {
  var rep = (banque || lignes_("Reponses")).filter(function (x) { return String(x.radar_id) === String(id); });
  var m = rep.filter(function (x) { return x.role === "m"; });
  var dernier=m[m.length-1];
  var e = rep.filter(function (x) { return x.role === "e"; }).map(function (x) { return decoder_(x.reponses); });
  return { manager: dernier?decoder_(dernier.reponses):null, prevision:String(dernier && dernier.prevision || ""), equipe:e };
}

function resultats_(c) {
  var r = trouver_("Radars", c.id);
  if (!r || String(c.cle) !== String(r.cle)) throw new Error("Lien personnel invalide");
  var n=numero_(r.id), rep=reponsesDe_(CairnV2.campagne(r.id,n));
  var avant=n>1?reponsesDe_(CairnV2.campagne(r.id,n-1)):null;
  return Object.assign({ok:true,prenom:r.prenom,entreprise:r.entreprise,equipe:r.equipe,type:r.type,
    lienEquipe:lienEquipe_(r,n),managerARepondu:!!rep.manager,nEquipe:rep.equipe.length,min:MIN_EQUIPE,
    manager:rep.manager?scores_([rep.manager]):null},CairnV2.periode(rep,avant,n,MIN_EQUIPE));
}

function vueEntreprise_(c) {
  var ent = trouver_("Entreprises", c.id);
  if (!ent || String(c.cle) !== String(ent.cle)) throw new Error("Lien personnel invalide");
  var radars = lignes_("Radars").filter(function (r) { return String(r.entreprise_id) === String(ent.id); });
  var dir=null, campagnes=lignes_("Campagnes"), toutes=lignes_("Reponses");
  var equipes=radars.map(function(r){
    var n=numero_(r.id,campagnes), rep=reponsesDe_(CairnV2.campagne(r.id,n),toutes);
    var o=CairnV2.carte({equipe:r.equipe,prenom:r.prenom,type:r.type,campagne:n,
      nEquipe:rep.equipe.length,managerARepondu:!!rep.manager},rep,MIN_EQUIPE,
      n>1?reponsesDe_(CairnV2.campagne(r.id,n-1),toutes):null);
    if (r.type==="direction") o.lienEquipe=lienEquipe_(r,n);
    if (r.type === "direction") { o.cleManager = r.cle; o.id = r.id; dir = o; }
    return o;
  });
  return { ok: true, entreprise: ent.entreprise, prenom: ent.prenom, min: MIN_EQUIPE,
    direction: dir, equipes: equipes.filter(function (o) { return o.type !== "direction"; }) };
}

function retour_(c) {
  var r = trouver_("Radars", c.id);
  if (!r || String(c.cle) !== String(r.cle)) throw new Error("Lien personnel invalide");
  verrou_(function () {
    ajouter_("Retours", { radar_id: r.id, date: new Date(), utile: texte_(c.utile, 2), rappel: c.rappel ? "oui" : "non", telephone: texte_(c.telephone, 30) });
  });
  return { ok: true };
}

// Recrutement pilote. Création réservée à l’éditeur du classeur.
function onOpen(){
  SpreadsheetApp.getUi().createMenu("Cairn").addItem("Préparer un recrutement","nouveauDossierRH").addToUi();
}
function nouveauDossierRH(){
  var ui=SpreadsheetApp.getUi();
  function demander(label){
    var r=ui.prompt("Cairn · recrutement",label,ui.ButtonSet.OK_CANCEL);
    return r.getSelectedButton()===ui.Button.OK?r.getResponseText().trim():"";
  }
  var site=demander("Adresse HTTPS de la page index.html du pilote");
  if(!site)return;
  if(!/^https:\/\/[a-z0-9.-]+(?:\/[a-z0-9_-]+)*\/index\.html$/i.test(site))return ui.alert("Adresse invalide.");
  var titre=demander("Poste et équipe, sans nom de personne");
  if(!titre)return;
  var ne=Number(demander("Combien de membres hors direction ? De 3 à 10. Tous devront répondre."));
  if(!ne)return;
  var nc=Number(demander("Nombre de candidatures prévues, de 1 à 10"));
  if(!nc)return;
  var cle=verrou_(function(){return creerDossierRH_(titre,ne,nc);});
  ui.alert("Lien RH privé à conserver et à transmettre uniquement à la personne chargée du recrutement. Accès pendant 30 jours.\n\n"+site+"#rh-"+cle);
}
function jetonRH_(){return "r"+Utilities.getUuid().replace(/-/g,"");}
function creerDossierRH_(titre,ne,nc){
  if(!titre||!Number.isInteger(ne)||ne<3||ne>10||!Number.isInteger(nc)||nc<1||nc>10)throw Error("Vérifiez les effectifs.");
  var cle=jetonRH_(),liens=[];
  function groupe(role,n){for(var i=1;i<=n;i++)liens.push({role:role,no:i,token:jetonRH_()});}
  groupe("d",1);groupe("e",ne);groupe("c",nc);
  ajouter_("DossiersRH",{id:cle,fin:Date.now()+30*86400000,contenu:JSON.stringify({titre:texte_(titre,80),liens:liens})});
  return cle;
}
function collecteRH_(c){
  return verrou_(function(){
    var refus={ok:false,erreur:"Ce lien est invalide, fermé ou expiré. Demandez un nouveau lien à la personne qui vous a invité."};
    if(typeof c.token!=="string"||!/^r[a-f0-9]{32}$/.test(c.token))return refus;
    var admin=c.action==="suiviRH",dossier,inv;
    var trouve=lignes_("DossiersRH").some(function(d){
      if(Number(d.fin)<=Date.now()||!Number.isFinite(Number(d.fin)))return false;
      dossier=JSON.parse(d.contenu);
      if(admin)return d.id===c.token;
      inv=dossier.liens.find(function(l){return l.token===c.token;});
      return !!inv;
    });
    if(!trouve)return refus;
    var recues={};
    lignes_("RetoursRH").forEach(function(r){recues[r.id]=r.contenu;});
    if(!admin){
      if(c.action==="infoRH")return {ok:true,titre:dossier.titre,role:inv.role,recue:!!recues[c.token]};
      if(c.action!=="envoyerRH")return refus;
      var candidat=inv.role==="c";
      if(c.v!==4||typeof c.a!=="string"||!(candidat?/^[1-5]{35}$/:/^[1-5]{32}$/).test(c.a)||
         (candidat&&(typeof c.n!=="string"||!texte_(c.n,40)||c.accord!==true)))return {ok:false,erreur:"Vérifiez les réponses et le prénom."};
      var contenu=JSON.stringify({a:c.a,n:candidat?texte_(c.n,40):""});
      if(recues[c.token])return contenu===recues[c.token]?{ok:true,recue:true}:{ok:false,erreur:"Ce lien a déjà servi. Aucune réponse remplacée."};
      ajouter_("RetoursRH",{id:c.token,contenu:contenu});
      return {ok:true,recue:true};
    }
    var equipe=[],direction=[],candidats=[],effectif=0;
    var suivi=dossier.liens.map(function(l){
      if(l.role==="e")effectif++;
      var r=recues[l.token],ligne={role:l.role,no:l.no,recue:!!r};
      if(!r){ligne.token=l.token;return ligne;}
      var rep=JSON.parse(r),v=rep.a.split("").map(Number);
      if(l.role==="c")candidats.push({n:rep.n,i:"c"+l.no,v:v});
      else if(l.role==="d")direction=v;
      else equipe.push(v);
      return ligne;
    });
    var out={ok:true,titre:dossier.titre,liens:suivi,cands:candidats};
    if(equipe.length===effectif&&effectif>=3&&direction.length){
      out.direction=direction.slice(0,28);
      out.equipe=out.direction.map(function(_,i){return equipe.reduce(function(s,v){return s+v[i];},0)/effectif;});
    }
    return out;
  });
}

// --- moteur généré ---
// Source commune au radar et aux missions. Copier dans Apps Script via tests/sync.cjs.
var CairnV2 = (function () {
  function mean(list) { return list.reduce(function (a,b) { return a+b; },0)/list.length; }
  function scores(rows) {
    if (!rows.length) return null;
    var themes=[], socle=[];
    for (var i=0;i<7;i++) themes.push(mean(rows.map(function(row){return mean(row.slice(i*4,i*4+4));})));
    for (var k=28;k<32;k++) socle.push(mean(rows.map(function(row){return row[k];})));
    return {themes:themes,socle:socle};
  }
  // Heuristiques de discussion à calibrer en pilote. Jamais de notes individuelles dans la sortie.
  function signal(values, gaps) {
    var m=mean(values);
    return {
      partage: mean(values.map(function(x){return (x-m)*(x-m);})) >= 1-1e-10,
      detail: gaps.filter(function(x){return x>=1.5;}).length>=2
    };
  }
  function niveau(d) { return d>=1 ? 2 : d>=0.5 ? 1 : 0; }
  function analyse(manager,rows) {
    var m=scores([manager]), e=scores(rows);
    return e.themes.map(function(value,i){
      var k=i*4, diff=Math.abs(value-m.themes[i]);
      var flags=signal(rows.map(function(row){return mean(row.slice(k,k+4));}),
        manager.slice(k,k+4).map(function(x,j){return Math.abs(x-mean(rows.map(function(row){return row[k+j];})));}));
      return {i:i,d:diff,niveau:niveau(diff),partage:flags.partage,detail:flags.detail};
    });
  }
  function bilan(p,min) {
    if (p.equipe.length<min) return {equipeScores:null};
    return {equipeScores:scores(p.equipe),axes:p.manager?analyse(p.manager,p.equipe):null,
      vigilance:p.equipe.some(function(row){return row.slice(28).some(function(v){return v<=2;});})};
  }
  function carte(o,p,min,avant) {
    var b=bilan(p,min);
    if(b.equipeScores){
      o.alerte=b.equipeScores.socle.some(function(v){return v<3;});
      o.ecarts=b.axes?b.axes.map(function(a){return a.d;}):null;
      if(b.axes && avant && avant.manager && avant.equipe.length>=min)
        o.precedents=analyse(avant.manager,avant.equipe).map(function(a){return a.d;});
      o.nuance=!!b.axes && b.axes.some(function(a){return a.partage||a.detail;});
    }
    return o;
  }
  function campagne(id,n){return n>1?id+'@'+n:id;}
  function suffixe(n){return n>1?'-'+n:'';}
  function verifier(c,n){
    if((c.campagne||1)!==n) throw new Error("Cette campagne est terminée. Demandez le nouveau lien.");
  }
  function prediction(role,valeur){
    if(valeur==null || valeur==="")return "";
    if(role!=="m" || typeof valeur!=="string" || !/^[1-5]{7}$/.test(valeur))
      throw new Error("Prévision invalide. Choisissez une valeur par thème ou passez cette étape.");
    return valeur;
  }
  function periode(p,avant,n,min){
    var b=bilan(p,min);
    b.campagne=n;
    if(b.axes && p.prevision){
      var prev=prediction("m",p.prevision);
      b.axes.forEach(function(a){
        a.prevu=Number(prev[a.i]);
        a.erreur=Math.abs(a.prevu-b.equipeScores.themes[a.i]);
      });
    }
    if(avant && avant.manager && avant.equipe.length>=min)
      b.avant={n:avant.equipe.length,manager:scores([avant.manager]),equipe:scores(avant.equipe)};
    return b;
  }
  return {prediction:prediction,scores:scores,signal:signal,niveau:niveau,analyse:analyse,carte:carte,
    campagne:campagne,suffixe:suffixe,verifier:verifier,periode:periode};
})();
