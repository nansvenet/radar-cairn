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
  Entreprises: ["id", "cle", "date", "entreprise", "prenom", "email", "effectif", "secteur", "fonction", "radar_direction"],
  Radars: ["id", "cle", "date", "type", "entreprise_id", "entreprise", "prenom", "email", "equipe", "effectif", "secteur", "fonction", "consentement"],
  Reponses: ["radar_id", "role", "date", "reponses"],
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
  try { return fn(); } finally { lock.releaseLock(); }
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
function lienEquipe_(r) { return SITE + "#r-" + r.id; }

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

function info_(c) {
  var r = trouver_("Radars", c.id);
  if (!r) throw new Error("Radar introuvable");
  return { ok: true, prenom: r.prenom, entreprise: r.entreprise, equipe: r.equipe, type: r.type };
}

function repondre_(c) {
  var r = trouver_("Radars", c.id);
  if (!r) throw new Error("Radar introuvable");
  var a = String(c.reponses || "");
  if (!new RegExp("^[1-5]{" + NB_QUESTIONS + "}$").test(a)) throw new Error("Réponses incomplètes");
  var role = c.role === "m" ? "m" : "e";
  if (role === "m" && String(c.cle) !== String(r.cle)) throw new Error("Lien personnel invalide");
  verrou_(function () { ajouter_("Reponses", { radar_id: r.id, role: role, date: new Date(), reponses: "'" + a }); });
  return { ok: true };
}

function decoder_(s) { return String(s).replace(/^'/, "").split("").map(Number); }

/* Moyennes par thème (7) et par question de socle (4). */
function scores_(liste) {
  if (!liste.length) return null;
  var themes = [], socle = [];
  for (var t = 0; t < 7; t++) {
    var s = 0;
    liste.forEach(function (a) { for (var q = 0; q < 4; q++) s += a[t * 4 + q]; });
    themes.push(Math.round(s / (liste.length * 4) * 100) / 100);
  }
  for (var k = 0; k < 4; k++) {
    var u = 0;
    liste.forEach(function (a) { u += a[28 + k]; });
    socle.push(Math.round(u / liste.length * 100) / 100);
  }
  return { themes: themes, socle: socle };
}
function reponsesDe_(id) {
  var rep = lignes_("Reponses").filter(function (x) { return String(x.radar_id) === String(id); });
  var m = rep.filter(function (x) { return x.role === "m"; }).map(function (x) { return decoder_(x.reponses); });
  var e = rep.filter(function (x) { return x.role === "e"; }).map(function (x) { return decoder_(x.reponses); });
  return { manager: m.length ? m[m.length - 1] : null, equipe: e };
}

function resultats_(c) {
  var r = trouver_("Radars", c.id);
  if (!r || String(c.cle) !== String(r.cle)) throw new Error("Lien personnel invalide");
  var rep = reponsesDe_(r.id), n = rep.equipe.length;
  return { ok: true, prenom: r.prenom, entreprise: r.entreprise, equipe: r.equipe, type: r.type, lienEquipe: lienEquipe_(r),
    managerARepondu: !!rep.manager, nEquipe: n, min: MIN_EQUIPE,
    manager: rep.manager ? scores_([rep.manager]) : null,
    equipeScores: n >= MIN_EQUIPE ? scores_(rep.equipe) : null };
}

function vueEntreprise_(c) {
  var ent = trouver_("Entreprises", c.id);
  if (!ent || String(c.cle) !== String(ent.cle)) throw new Error("Lien personnel invalide");
  var radars = lignes_("Radars").filter(function (r) { return String(r.entreprise_id) === String(ent.id); });
  var dir = null;
  var equipes = radars.map(function (r) {
    var rep = reponsesDe_(r.id), n = rep.equipe.length, eq = n >= MIN_EQUIPE ? scores_(rep.equipe) : null;
    var man = rep.manager ? scores_([rep.manager]) : null;
    var o = { equipe: r.equipe, prenom: r.prenom, type: r.type, nEquipe: n, managerARepondu: !!rep.manager, lienEquipe: lienEquipe_(r) };
    if (eq) {
      // Pour le dirigeant : la taille des écarts par thème (sans dire qui pense quoi) et les alertes de socle.
      o.ecarts = man ? eq.themes.map(function (v, i) { return Math.round(Math.abs(v - man.themes[i]) * 10) / 10; }) : null;
      o.socle = eq.socle;
    }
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
