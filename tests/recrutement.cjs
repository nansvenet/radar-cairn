const fs=require('fs'),vm=require('vm'),assert=require('assert')
const idx=fs.readFileSync('index.html','utf8')
function cut(a,b){return idx.slice(idx.indexOf(a),idx.indexOf(b,idx.indexOf(a)))}
const x={btoa,atob,window:{},S:{missions:[]},lireVivier:()=>[],location:{origin:'https://example.org',pathname:'/index.html'},T:String}
vm.runInNewContext(fs.readFileSync('moteur.js','utf8')+cut('var AXES','var S =')+cut('function blocMsg','var EXEMPLE'),x)
assert(x.vueCabinet().includes('Mes recrutements'))
assert.match(x.vueCabinet(), /<button type="button"[^>]*id="btn-restaurer"[^>]*aria-describedby="etat-sauvegarde"/)
let opened=0
vm.runInNewContext('(function(){'+cut('if (t.id === "btn-restaurer")','if (t.id === "btn-sauver")')+'})()',{
 t:{id:'btn-restaurer'}, document:{getElementById(id){assert.equal(id,'in-restaurer');return {click(){opened++}}}}
})
assert.equal(opened,1)
let rows=[...'deeec'].map((r,i)=>{
const a=r==='c'?'3'.repeat(24)+'22223333335':'3'.repeat(24)+'44443333'
const code=x.encodeReponse({v:4,m:'finance',i:'test00'+i,r,a,n:'Camille'})
const raw=x.decodeReponse(code)
assert(raw && raw.a===a)
return {...raw,v:4}
})
const m={nom:'Finance',id:'finance',reponses:rows}
let a=x.analyser(rows)
assert(a.pret&&a.ne===3&&a.cands.length===1)
let screen=x.vueMission(m,a)
assert(screen.includes('Préparer l’entretien')&&screen.indexOf('Camille')<screen.indexOf('En option'))
let card=x.vueCandidat(m,a,a.cands[0])
assert(card.includes('quel délai de prévenance')&&card.indexOf('quel délai')<card.indexOf('<svg'))
assert(!card.includes('Friction probable'))
assert(!x.analyser(rows.slice(1)).pret&&!x.analyser(rows.filter((_,i)=>i!==2)).pret)
a.cands[0].v=rows[1].a.slice(0,28).split('').map(Number).concat([5,2,2,2,2,2,2])
assert(x.vueCandidat(m,a,a.cands[0]).includes('Quelle décision'))
console.log('Recrutement OK • 5 codes, seuils, ordre des vues, écart et accord')
const perso=x.fichePersonnelle('Camille <test>',('44443333222244443333333322223333335').split('').map(Number))
assert(perso.includes('Camille &lt;test&gt;')&&perso.includes('des horaires prévisibles'))
assert(!/NaN|undefined|CAIRN-|data-cand|Moyenne des|Équipe<\/th>|var\(--dir\)/.test(perso))
assert.equal((perso.match(/<td>/g)||[]).length,14)
assert.equal(x.fichePersonnelle('Camille',[1,2]),'')
assert(card.includes('Équipe</th>')&&card.includes('Confidentiel RH')&&card.includes('notes-fiche'))
console.log('Fiches OK • radar individuel, tableau RH, notes et données incomplètes')
for(let i=0;i<7;i++){
 const axes=a.axes.map((v,k)=>({...v,cm:3,em:3,dm:i===k?5:3,imp:5}))
 const guide=x.guideEntretien(axes)
 assert.equal(guide.length,10)
 assert.equal(new Set(guide.map(l=>l.q)).size,10)
 assert.equal(guide[0].theme,axes[i].nom)
 assert.equal(guide[0].niveau,2)
}
for(const nuit of [true,false]){
 const svg=x.carteReseau(a.axes.map((v,i)=>({ai:i,cm:i%2?5:1,imp:3})),'Leo <b>',nuit)
 assert(svg.includes('Leo &lt;b&gt;')&&svg.includes('1080 1350'))
 assert(!/NaN|undefined|CAIRN-|Finance|Camille/.test(svg))
}
console.log('10 questions uniques, 7 priorités et 2 palettes OK')

// Parcours fictif du guide RH vers le plan d’intégration.
const plan=fs.readFileSync('integration.html','utf8').split('<script>')[1].split('</script>')[0]
function parcours(ecarts){
 const entreprise={...a,axes:a.axes.map((axe,i)=>({...axe,dm:i===0?3.5:3,em:3,...ecarts[i]}))}
 const candidat={...a.cands[0],v:Array(28).fill(3).concat([2,2,2,2,2,4,5])}
 const guide=x.guideEntretien(x.analyserCandidat(entreprise,candidat).axes)
 assert.equal(new Set(guide.map(q=>q.q)).size,10)
 assert.equal(guide.length,10)
 assert.equal(new Set(guide.map(q=>q.theme)).size,7)
 assert.equal(guide.filter(q=>q.qui==='Manager').length,5)
 const fiche=x.vueCandidat(m,entreprise,candidat)
 const hash=fiche.match(/href="integration\.html([^"]*)"/)[1]
 const nodes={},ctx=vm.createContext({document:{getElementById:id=>nodes[id]??={value:'',dataset:{}}},location:{hash},window:{}})
 vm.runInContext(plan,ctx)
 const actions=vm.runInContext('steps.map(s=>s.tasks.filter(t=>/_a[0-6]$/.test(t[0])).map(t=>t[0].slice(-1)).join(""))',ctx)
 return {guide,fiche,hash,actions:Array.from(actions)}
}
const accord=parcours({})
assert.equal(accord.hash,'')
assert(accord.actions.every(s=>!s))
assert.equal(accord.guide[0].theme,a.axes[6].nom)
assert(accord.fiche.includes('Aucun écart marqué'))
assert(accord.guide.every(q=>accord.guide.filter(r=>r.theme===q.theme).length<=2))
const double=parcours({6:{dm:5},5:{em:1.5}})
assert.equal(double.hash,'#axes=6,5')
assert.deepEqual(double.actions,['','65','','65','','65','','',''])
for(const [i,k] of [6,5].entries()){
 const pair=double.guide.slice(i*2,i*2+2)
 assert(pair.every(q=>q.theme===a.axes[k].nom))
 assert.deepEqual(Array.from(pair,q=>q.qui),['Candidat','Manager'])
}
assert(double.fiche.includes('questions 3 et 4'))
assert.equal(parcours({5:{em:1}}).hash,'#axes=5')
console.log('Guide vers Cairn 90 OK • accord, un et deux écarts, six actions ciblées')

// Trois thèmes ex æquo méritent chacun les deux points de vue.
const egalite=parcours({0:{dm:4},1:{em:2},2:{dm:2,em:4}})
for(const [i,source] of ['direction','équipe','direction et équipe'].entries()){
 const pair=egalite.guide.slice(i*2,i*2+2)
 assert(pair.every(q=>q.theme===a.axes[i].nom))
 assert.deepEqual(Array.from(pair,q=>q.qui),['Candidat','Manager'])
 assert(pair.every(q=>q.repere.includes('Écart · '+source+' ·')))
}
assert.equal(egalite.hash,'#axes=0,1')
assert(egalite.fiche.includes('questions 1 et 2'))
assert(double.fiche.includes('questions 1, 2 et 5'))
assert(parcours({5:{em:1}}).fiche.includes('questions 1, 2, 3 et 10'))
const identique=parcours({0:{dm:3}})
assert(identique.guide.every(q=>q.niveau===0&&q.repere.includes('Mêmes moyennes')))
assert(accord.guide.some(q=>q.repere.includes('Moyennes proches')))
assert.equal(new Set([...identique.fiche.matchAll(/aria-label="Question (.*?)"/g)].map(m=>m[1])).size,10)
for(let n=0;n<=7;n++){
 const axes=a.axes.map((axe,i)=>({...axe,cm:3,dm:3,em:i<n?3.75:3.74,imp:3}))
 const guide=x.guideEntretien(axes)
 assert.equal(guide.length,10)
 assert.equal(new Set(guide.map(q=>q.q)).size,10)
 assert.equal(guide.filter(q=>q.qui==='Manager').length,5)
 assert.equal(new Set(guide.filter(q=>q.niveau===1).map(q=>q.theme)).size,n)
}
console.log('Guide · égalités, seuils, origine des écarts et renvois OK')

// Les horaires fixes et la joignabilité peuvent se compenser sur le radar.
function contraste(niveau,importance=5,second=niveau){
 const equipe=x.analyser(rows.map(r=>({...r,a:'3'.repeat(r.a.length)})))
 const c={...equipe.cands[0],v:Array(28).fill(3).concat([5,4,4,4,4,4,importance])}
 c.v[24]=3-niveau;c.v[25]=3+second
 const axes=x.analyserCandidat(equipe,c).axes
 const guide=x.guideEntretien(axes)
 const fiche=x.vueCandidat(m,equipe,c)
 return {axes,guide,fiche}
}
const seul=contraste(2,3,0)
assert.equal(seul.axes[6].gap,.5)
assert(seul.guide.slice(0,2).every(q=>q.q.includes('Les horaires de travail sont')))
assert.notEqual(seul.guide[0].q,seul.guide[1].q)
const masque=contraste(2)
assert.equal(masque.axes[6].gap,0)
assert.equal(masque.guide[0].theme,masque.axes[6].nom)
assert(masque.guide[0].q.includes('Les horaires de travail sont'))
assert(masque.guide[1].q.includes('être joignable'))
assert(masque.guide.every(q=>q.niveau===0))
assert.equal(new Set(masque.guide.map(q=>q.q)).size,10)
assert.equal(masque.guide.filter(q=>q.qui==='Manager').length,5)
assert(masque.fiche.includes('La moyenne masque'))
assert(!masque.fiche.includes('Aucun écart marqué'))
assert(!masque.fiche.includes('integration.html#axes'))
for(const cas of [contraste(0),contraste(1),contraste(2,2)]){
 assert(!cas.fiche.includes('La moyenne masque'))
 assert.equal(cas.guide[0].theme,cas.axes[0].nom)
}
console.log('Radar · écarts compensés, deux situations concrètes, aucune transmission à Cairn 90 OK')

// Poste partagé, stockage local simulé et aucune transmission.
const savedDrafts=new Map()
const browser={S:{},localStorage:{
 getItem:key=>savedDrafts.get(key),setItem:(k,v)=>savedDrafts.set(k,v),removeItem:k=>savedDrafts.delete(k)
}}
vm.runInNewContext(cut('var AXES','var S =')+cut('function cleBrouillon','function router'),browser)
const mission={slug:'atelier',role:'e',w:1}
function begin(route=mission){browser.demarrerReponse(route);return browser.S.rep}
const first=begin()
first.a[0]=4
browser.ecrireBrouillon()
assert.equal(savedDrafts.size,0,'Aucune écriture par défaut')
for(const route of [mission,{...mission,role:'c'},{...mission,role:'d'},{...mission,slug:'atelier-2'},{...mission,w:2,x:'02'},{...mission,w:2,x:'03'}]){
 const r=begin(route)
 assert(!r.pending)
 r.persist=true;r.a[0]=5;r.nom='Fictif';r.k[0]='Note privée'
 browser.ecrireBrouillon()
 assert.equal(savedDrafts.get(browser.cleBrouillon(r)),'5'+'0'.repeat(r.a.length-1))
}
assert.equal(savedDrafts.size,6)
let guest=begin()
assert(guest.pending)
assert(!guest.a.some(Boolean))
browser.choisirBrouillon(guest,false,false)
guest.a[0]=2
browser.ecrireBrouillon()
browser.effacerBrouillon(guest)
assert.equal(savedDrafts.size,6)
const owner=begin()
browser.choisirBrouillon(owner,true,false)
assert.equal(owner.a[0],5)
owner.a[1]=3
browser.ecrireBrouillon()
assert(savedDrafts.get(browser.cleBrouillon(owner)).startsWith('53'))
browser.effacerBrouillon(owner)
assert.equal(savedDrafts.size,5)
assert(!begin().pending)
browser.localStorage.setItem=()=>{throw Error('Indisponible')}
browser.S.rep.persist=true
browser.ecrireBrouillon()
assert(browser.S.rep.saveError)
console.log('Brouillons OK · six contextes, session privée, reprise, effacement ciblé et stockage refusé')
vm.runInNewContext(cut('function debutPrive','function vueRepondre'),browser)
const fresh=begin()
assert.match(browser.debutPrive(fresh),/id="ux-persist">/)
const existing=begin({...mission,role:'c'})
const htmlDraft=browser.debutPrive(existing)
assert.match(htmlDraft,/id="ux-resume"/)
assert.match(htmlDraft,/Commencer sans reprendre/)
assert.doesNotMatch(htmlDraft,/Fictif|Note privée|50000/)
browser.choisirBrouillon(existing,false,false)
assert.match(browser.debutPrive(existing),/Continuer/)
assert(!existing.a.some(Boolean))
for(const script of idx.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(script[1])
console.log('Choix explicite du brouillon et syntaxe du radar OK')

// Les choix restent facultatifs même après une erreur de validation.
const fields={'ux-persist':{checked:true},'in-prenom':{value:''},'in-accord':{checked:false}}
browser.document={getElementById:id=>fields[id]}
browser.rendre=()=>{}
browser.haut=()=>{}
vm.runInNewContext(cut('function pagesRep','function cleBrouillon')+
 'function startForm(t){var r=S.rep;'+cut('if (t.id === "btn-debut"','if (t.id === "btn-prec"')+'}',browser)
const candidate=begin({slug:'essai',role:'c'})
for(const accordCandidat of [false,true]){
 fields['in-accord'].checked=accordCandidat
 browser.startForm({id:'btn-debut'})
 assert.equal(candidate.etape,-1)
 assert.match(browser.debutPrive(candidate),/id="ux-persist" checked/)
}
fields['ux-persist'].checked=false
fields['in-prenom'].value='Profil fictif'
browser.startForm({id:'btn-debut'})
assert.equal(candidate.persist,false)
assert.equal(candidate.etape,0)
const nav=[]
Object.assign(browser,{
 window:{scrollTo(){}},location:{hash:'#cabinet'},confirm:()=>false,
 history:{state:null,replaceState:(state,title,url)=>nav.push(url)}
})
vm.runInNewContext(cut('function lireHash','function pagesRep')+cut('function router','function blocMsg'),browser)
function unload(expected){
 let blocked=false
 const e={preventDefault(){blocked=true}}
 browser.prevenirSortie(e)
 assert.equal(blocked,expected)
 if(expected)assert.equal(e.returnValue,true)
}
unload(false)
candidate.a[0]=4
unload(true)
const oldURL='https://example.org/index.html#c-essai'
browser.router({oldURL})
assert.deepEqual(nav,[oldURL])
assert.equal(browser.S.rep,candidate)
candidate.persist=true
candidate.saveError=true
unload(true)
candidate.saveError=false
savedDrafts.set(browser.cleBrouillon(candidate),candidate.a.join(''))
unload(false)
savedDrafts.delete(browser.cleBrouillon(candidate))
unload(true)
const wave=begin({slug:'nouveau',role:'e',w:2,x:'12'})
browser.choisirBrouillon(wave,false,true)
fields['in-com']={value:'Commentaire fictif'}
unload(true)
delete fields['in-com']
wave.k[0]='Note fictive'
unload(true)
wave.code='code fictif'
unload(false)
wave.code=null
browser.confirm=()=>true
browser.router({oldURL})
assert.equal(browser.S.rep,null)
assert.equal(browser.S.route.vue,'cabinet')
console.log('Sortie du radar OK · validation, stockage, commentaires, départ annulé et confirmé')

// Aucune écriture dans un vrai presse-papiers, aucun envoi.
async function retourManuel(){
 const code=x.encodeReponse({v:4,m:'atelier',r:'e',i:'test001',w:2,x:'02',a:'3'.repeat(12),k:['Équipe fictive','Planning']})
 const etat={},zone={value:code,focus(){},select(){this.selected=true}}
 let blob,download,revoked
 const mock={S:{rep:{code}},T:String,Blob,navigator:{},document:{
  getElementById:id=>({'out-code':zone,'copie-etat':etat}[id]),
  createElement:()=>({click(){download=this.download},remove(){}}),body:{appendChild(){}}
 },URL:{createObjectURL:b=>{blob=b;return 'blob:test'},revokeObjectURL:url=>{revoked=url}},setTimeout:f=>f()}
 vm.runInNewContext(cut('function secoursCode()', 'app.addEventListener("click"'),mock)
 Object.assign(mock,{SLUG_LIBRE:'libre',esc:String})
 Object.assign(mock.S.rep,{slug:'atelier',role:'e',w:2,x:[0,2],a:Array(12).fill(3)})
 vm.runInNewContext(cut('var AXES','function esc(')+cut('function pagesRep','function debutPage')+cut('function effacerChoix','function manquePage'),mock)
 const screen=mock.vueRepondre()
 assert(screen.includes(code)&&screen.includes('btn-code-fichier'))
 assert.match(screen,/no-print[^]*out-code/)
 assert.match(screen,/pas chiffré/)
 await mock.copier()
 assert(zone.selected)
 assert.match(etat.textContent,/copie automatique impossible/i)
 assert.equal(blob,undefined)
 mock.navigator.clipboard={writeText:async()=>{throw Error('refus')}}
 zone.select=()=>{throw Error('sélection indisponible')}
 await mock.copier()
 assert.match(etat.textContent,/fichier/)
 let copied
 mock.navigator.clipboard.writeText=async value=>{copied=value}
 await mock.copier()
 assert.equal(copied,code)
 assert.match(etat.textContent,/aucun envoi/i)
 mock.S.rep.viv={ok:true}
 await mock.copier()
 assert.match(etat.textContent,/vivier/)
 mock.telechargerCode()
 assert.equal(download,'Cairn-code.txt')
 assert.equal(await blob.text(),code)
 assert.equal(x.decodeReponse(await blob.text()).k[0],'Équipe fictive')
 assert.equal(revoked,'blob:test')
 mock.URL.createObjectURL=()=>{throw Error('refus')}
 mock.telechargerCode()
 assert.match(etat.textContent,/impossible/i)
 assert.equal(zone.value,code)
 console.log('Retour manuel OK · copie, refus, sélection impossible et fichier relu par le radar')
}
retourManuel().catch(e=>{console.error(e);process.exitCode=1})

// Import manuel RH avec messagerie et base locales simulées.
async function importRH(){
 const dossier={id:'atelier',reponses:[]},inputs={'in-code':{},'in-code-v':{}}
 for(const field of Object.values(inputs))Object.assign(field,{setAttribute(){},focus(){}})
 let writes=0,raw=null,stockWrites=0,refus=false,quota=false
 const rh={btoa,atob,SLUG_LIBRE:'libre',document:{getElementById:id=>inputs[id]},
  rendre(){for(const field of Object.values(inputs))field.value=''},
  CLE_VIVIER:'pool',localStorage:{
   getItem(){if(refus)throw Error('refus');return raw},
   setItem(k,v){if(quota)throw Error('quota');raw=v;stockWrites++}
  },
  S:{courant:'atelier',missions:[dossier],db:{doc:()=>({update:async data=>{writes++;Object.assign(dossier,data)}})}}}
 vm.runInNewContext(cut('var AXES','var S =')+cut('function missionCourante','function creerMission')+
  cut('function importer(txt)','function lancerV2')+cut('function lireVivier','function blocVivierMission')+
  cut('function preparerRestauration','function restaurerRadar'),rh)
 const code=(i,m='atelier')=>rh.encodeReponse({v:4,m,i,r:'c',n:'Profil fictif',a:'3'.repeat(35)})
 const one=code('test01'),two=code('test02')
 const mail=s=>'Bonjour, voici mon code.\n'+s+'\nMerci beaucoup'
 await rh.importer(mail(one))
 assert.equal(writes,1,'Le texte de signature doit rester hors du code')
 const before=JSON.stringify(dossier)
 for(const bad of [one,two.slice(0,-7),two+' ; '+one,two+' ; CAIRN-abc',code('test03','autre')]){
  await rh.importer(bad)
  assert.equal(writes,1)
  assert.equal(JSON.stringify(dossier),before)
  assert(!rh.S.msg.ok)
  if(bad.includes(';'))assert.equal(inputs['in-code'].value,bad)
 }
 await rh.importer(mail(two.match(/.{1,24}/g).join('\r\n')))
 assert.equal(writes,2)
 assert.equal(dossier.reponses.length,2)
 assert(rh.S.msg.ok)
 assert.deepEqual(Array.from(dossier.reponses,r=>r.i),['test01','test02'])
 assert.equal(inputs['in-code'].value,'')
 const free=code('test04','libre')
 rh.importerVivier(free+' ; '+two)
 assert.equal(inputs['in-code-v'].value,free+' ; '+two)
 assert.equal(stockWrites,0)
 rh.importerVivier(mail(free))
 rh.importerVivier(free)
 assert.equal(JSON.parse(raw).length,1)
 assert.match(rh.S.msg.t,/déjà/)
 const saved=raw,profile=JSON.parse(raw)[0],next=code('test05','libre')
 function blocked(value){
  raw=value
  rh.importerVivier(next)
  assert.equal(stockWrites,1,'Aucune réécriture du vivier dégradé')
  assert.equal(raw,value)
  assert.equal(inputs['in-code-v'].value,next)
  assert(!rh.S.msg.ok)
 }
 for(const v of ['{','','null','{}',JSON.stringify([profile,{a:'1'}]),JSON.stringify([profile,profile]),
   JSON.stringify([{...profile,e:42}]),JSON.stringify([{...profile,i:''}])])blocked(v)
 refus=true;blocked(saved);refus=false
 quota=true;blocked(saved);quota=false
 rh.importerVivier(next)
 assert.equal(stockWrites,2)
 assert.deepEqual(JSON.parse(raw).map(p=>p.i),['test05','test04'])
 assert.deepEqual(JSON.parse(raw)[1],profile)
 assert.equal(inputs['in-code-v'].value,'')
 console.log('Vivier · huit formats invalides, accès refusé, quota et nouvel essai OK')
 console.log('Import RH OK · signature, coupures, doublons, lots refusés et reprise mission/vivier')
}
importRH().catch(e=>{console.error(e);process.exitCode=1})

// Sauvegardes fictives, lecture du fichier et stockage simulés.
function restaurationRH(){
 const db=new Map(),storage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)}
 let restore,notifications=0
 const ctx={S:{},CLE:'missions',CLE_VIVIER:'vivier',localStorage:storage,notifier(){notifications++},
  app:{addEventListener:(type,fn)=>restore=fn},rendre(){},
  FileReader:class{readAsText(f){this.result=f;this.onload()}}}
 vm.runInNewContext(cut('var AXES','var S =')+cut('function lireVivier','function relireImport')+
  cut('function lireTout','function notifier')+cut('function sauvegarder()', 'S.db = DB;'),ctx)
 const row={v:4,r:'e',i:'test001',a:'3'.repeat(32)}
 const file={cairn:1,missions:{atelier:{nom:'Atelier',reponses:[row,row]}},vivier:[]}
 const panel={},feedback={}
 let focus=0
 const button={closest:()=>panel,focus(){assert(panel.open);assert(feedback.textContent);focus++}}
 ctx.document={getElementById:id=>({'btn-restaurer':button,'etat-sauvegarde':feedback})[id]}
 const read=f=>{
  panel.open=false
  feedback.textContent=''
  const n=focus, target={id:'in-restaurer',files:[f],value:'test.json',isConnected:true}
  restore({target})
  assert.equal(target.value,'')
  assert.equal(focus,n+1)
  return {ok:feedback.className.includes('good')}
 }
 const run=f=>read(JSON.stringify(f))
 restore({target:{id:'in-restaurer',files:[]}})
 assert.equal(focus,0)
 ctx.FileReader=class{readAsText(){this.onerror()}}
 assert(!read('illisible').ok)
 assert.match(feedback.textContent,/Lecture impossible/)
 ctx.FileReader=class{readAsText(f){this.result=f;this.onload()}}
 assert(!read('{').ok)
 assert.match(feedback.textContent,/refusée/)
 const detached={id:'in-restaurer',files:[JSON.stringify(file)],isConnected:false}
 restore({target:detached})
 assert.equal(db.size,0)
 assert.equal(focus,2)
 const cabinet=ctx.document
 assert(run(file).ok)
 assert.equal(ctx.lireTout().atelier.reponses.length,1,'Doublon dans une mission neuve')
 const other={...row,i:'test002',r:'d'}
 // Deux postes créés séparément le même jour peuvent partager un code.
 {
  const local=db.get('missions'), n=notifications
  const mission={nom:'Atelier',cree:'2026-12-29',reponses:[row]}
  const uid='a'.repeat(20)
  for(const [a,b] of [[{},{}],[{uid},{}],[{uid},{uid:'b'.repeat(20)}],[{uid},{uid,exemple:true}],[{},{cree:'2026-12-28',reponses:[row,other]}]]){
   db.set('missions',JSON.stringify({atelier:{...mission,...a}}))
   const snapshot=JSON.stringify([...db])
   assert(!run({cairn:1,missions:{avant:{nom:'Avant',reponses:[]},atelier:{...mission,reponses:[other],...b}}}).ok,'Fusion de missions distinctes')
   assert.match(feedback.textContent,/même code/)
   assert.equal(JSON.stringify([...db]),snapshot)
   assert.equal(notifications,n)
  }
  db.clear()
  assert(run({cairn:1,missions:{atelier:{...mission,uid}}}).ok)
  assert.equal(ctx.lireTout().atelier.uid,uid)
  assert(run({cairn:1,missions:{atelier:{...mission,uid,reponses:[other]}}}).ok)
  assert.equal(ctx.lireTout().atelier.reponses.length,2)
  db.set('missions',local)
  console.log('Missions · cinq conflits refusés et fusion de deux copies du même dossier OK')
 }
 file.missions.atelier={nom:'Ancien nom',reponses:[row,other,other]}
 const profil={i:'profil1',n:'Profil fictif',a:'4'.repeat(35)}
 file.vivier=[profil,profil]
 assert(run(file).ok)
 assert(run(file).ok)
 assert.equal(ctx.lireTout().atelier.nom,'Atelier')
 assert.equal(ctx.lireTout().atelier.reponses.length,2)
 assert.equal(ctx.lireVivier().length,1)
 const before=JSON.stringify([...db])
 const stable=notifications
 for(const change of [
  f=>f.missions.atelier.reponses.push({...row,a:'1'}),
  f=>f.missions.atelier.reponses.push({...row,r:'z'}),
  f=>f.vivier.push({...profil,a:'0'.repeat(35)}),
  f=>f.missions.atelier.reponses.push({...row,w:2,x:'02',a:'1'.repeat(12),k:[{}]}),
  f=>f.missions=[],f=>f.cairn=2
 ]){
  const copy=structuredClone(file)
  copy.missions.nouveau={nom:'Nouveau',reponses:[]}
  change(copy)
  assert(!run(copy).ok)
  assert.equal(JSON.stringify([...db]),before)
 }
 file.missions.nouveau={nom:'Nouveau',v2:{axes:'02'},reponses:[{...row,w:2,x:'02',a:'1'.repeat(12),k:['Essai','']}]}
 file.vivier.push({...profil,i:'profil2'})
 const write=storage.setItem
 assert.equal(notifications,stable)
 {
 // Les deux collections locales doivent être vérifiées avant toute fusion.
 let writes=0
 storage.setItem=(k,v)=>{writes++;write(k,v)}
 const get=storage.getItem
 for(const [key,value] of [
  ['missions',JSON.stringify({autre:null})],
  ['missions',JSON.stringify({autre:{nom:'Autre',reponses:[row,row]}})],
  ['missions','{'],['vivier',''],['vivier','null'],
  ['vivier',JSON.stringify([profil,{...profil,i:'profil3',a:'1'}])],
  ['vivier',JSON.stringify([profil,profil])]
 ]){
  const original=db.get(key)
  db.set(key,value)
  const snapshot=JSON.stringify([...db])
  assert(!run(file).ok,'Fusion acceptée malgré des données locales invalides')
  assert.match(feedback.textContent,/données locales/i)
  assert.equal(JSON.stringify([...db]),snapshot)
  db.set(key,original)
 }
 storage.getItem=k=>{if(k==='vivier')throw Error('refus');return get(k)}
 assert(!run(file).ok)
 assert.match(feedback.textContent,/autorisations/)
 for(const key of ['missions','vivier']){
  let reads=0
  storage.getItem=k=>k===key && ++reads===2?get(k)+' ':get(k)
  assert(!run(file).ok)
  assert.match(feedback.textContent,/modifiées/)
 }
 storage.getItem=get
 assert.equal(writes,0)
 assert.equal(notifications,stable)
 assert.equal(JSON.stringify([...db]),before)
 console.log('Restauration RH · collections locales invalides, accès refusé et modifications concurrentes sans écriture OK')
 }
 let fail=true
 storage.setItem=(k,v)=>{if(fail&&k==='vivier'){fail=false;throw Error('quota')}write(k,v)}
 assert(!run(file).ok)
 assert.equal(JSON.stringify([...db]),before)
 assert.equal(notifications,stable)
 assert(run(file).ok)
 assert.equal(ctx.lireTout().nouveau.reponses[0].k[0],'Essai')
 assert.equal(ctx.lireVivier().length,2)
 console.log('Restauration RH OK · doublons, refus avant écriture, quota, reprise et vague 2')
 const status={}, downloads=[]
 let payload,removed=0,revoked=0
 Object.assign(ctx,{
  document:{getElementById:()=>status,body:{appendChild(){}},createElement:()=>({
    click(){downloads.push(JSON.parse(payload))},remove(){removed++}
  })},
  Blob:class{constructor(parts){payload=parts.join('')}},
  URL:{createObjectURL:()=>'blob:test',revokeObjectURL(){revoked++}},setTimeout:fn=>fn()
 })
 const saved=[...db]
 function refused(pattern){
  const n=downloads.length, prev=JSON.stringify([...db])
  ctx.sauvegarder()
  assert.equal(downloads.length,n,'Téléchargement indu')
  assert.match(status.textContent,pattern)
  assert.equal(JSON.stringify([...db]),prev)
 }
 db.set('vivier',JSON.stringify([profil,{a:'1'}]))
 refused(/incompatible/)
 db.set('vivier',JSON.stringify([profil,profil]))
 refused(/doublon/)
 db.clear()
 refused(/Aucune/)
 db.set('vivier',JSON.stringify([profil]))
 for(const value of ['','{','null','[]']){
  db.set('missions',value)
  refused(/incompatible/)
 }
 db.delete('missions')
 const get=storage.getItem
 storage.getItem=k=>{if(k==='vivier')throw Error('bloqué');return get(k)}
 refused(/accès/i)
 storage.getItem=get
 ctx.sauvegarder()
 assert.deepEqual(downloads.pop().vivier,[profil])
 for(const [k,v] of saved)db.set(k,v)
 ctx.sauvegarder()
 const backup=downloads.pop()
 assert.deepStrictEqual(backup.missions,JSON.parse(db.get('missions')))
 assert.deepStrictEqual(backup.vivier,JSON.parse(db.get('vivier')))
 assert.equal(removed,2)
 assert.equal(revoked,2)
 const make=ctx.document.createElement
 ctx.document.createElement=()=>({...make(),click(){throw Error("bloqué")}})
 refused(/Téléchargement impossible/)
 assert.equal(removed,3)
 assert.equal(revoked,3)
 db.clear()
 ctx.document=cabinet
 assert(run(backup).ok)
 assert.deepStrictEqual([...db],saved)
 console.log('Export RH OK · refus, vivier seul, aller-retour intégral')
}
restaurationRH()

// Impression simulée sur données fictives, sans dépendance au sélecteur CSS :has.
assert(perso.includes('data-print="prive"') && perso.includes('data-print="carte"'))
assert(card.includes('data-print="rh"') && card.includes('class="inclure-notes"'))
assert(idx.includes('#app.impression-carte:not(.prive)>:not(.carte-profil)'))
assert(idx.includes('#app.prive>:not(.detail-perso)'))
assert(idx.includes('#app.impression-rh>:not(.livrable)'))
assert(!idx.includes('.detail-perso summary,.carte-profil{display:none'))
const events={}, classes=new Set(), opt={checked:false}
const note={value:'Note confidentielle',nextElementSibling:{textContent:''}}
let printed
const papier={app:{
 classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k)},
 querySelector:()=>opt,querySelectorAll:()=>[note]
},window:{addEventListener:(k,f)=>events[k]=f,print(){
 events.beforeprint()
 printed=note.nextElementSibling.textContent
 events.afterprint()
}}}
vm.runInNewContext(cut('function imprimerFiche(', 'window.addEventListener("beforeunload"'),papier)
for(const [mode,accord,attendu] of [['rh',false,''],['rh',true,note.value],['carte',true,''],['prive',false,note.value],['carte',false,'']]){
 if(mode==="rh")classes.add("impression-rh");else classes.delete("impression-rh")
 opt.checked=accord
 papier.imprimerFiche(mode)
 assert.equal(printed,attendu)
 assert.equal(note.nextElementSibling.textContent,'')
 assert(!classes.has('prive')&&!opt.checked)
}
// Ctrl+P ne vaut pas demande explicite d'inclure les notes du rapport.
classes.add('impression-rh')
opt.checked=true
events.beforeprint()
assert.equal(note.nextElementSibling.textContent,'')
events.afterprint()
let refus=0
papier.window.alert=()=>refus++
for(const mode of ['rh','prive']){
 if(mode==='rh')classes.add('impression-rh');else classes.delete('impression-rh')
 for(const echec of [false,true]){
  opt.checked=true
  papier.window.print=()=>{
   events.beforeprint()
   printed=note.nextElementSibling.textContent
   if(echec)throw Error('refus')
   // Le navigateur omet afterprint.
  }
  papier.imprimerFiche(mode)
  assert.equal(printed,note.value)
  assert.equal(note.nextElementSibling.textContent,'')
  assert(!classes.has('prive')&&!opt.checked)
  opt.checked=true
  events.beforeprint()
  assert.equal(note.nextElementSibling.textContent,'')
  events.afterprint()
 }
}
assert.equal(refus,2)
console.log('Ctrl+P, absence de afterprint et refus RH/privé OK')
assert.equal(note.value,'Note confidentielle')
console.log('Impression simulée OK · carte, fiche privée, consentement RH et nettoyage')

// Partage simulé. Aucun appel réseau, fichier ou presse-papiers réel.
const profilTest={...x,LANG:'fr',r:{nom:'Identité Privée',a:Array(35).fill(3),code:'CAIRN-PRIVE'},
 t:{id:'btn-lien'},app:{querySelector:()=>({value:profilTest.alias})},
 copierTexte:url=>{profilTest.url=url}}
vm.runInNewContext(cut('function profilDe(', 'function radarProfilSvg('),profilTest)
for(const alias of ['', '  Lune Bleue  ', '   ']){
 profilTest.alias=alias
 vm.runInNewContext('(function(){'+cut('if (t.id === "btn-lien")','\n')+'})()',profilTest)
 const p=profilTest.url.split('#profil-')[1]
 assert.deepStrictEqual(JSON.parse(profilTest.b64d(p)),{n:alias.trim(),p:Array(7).fill(30)})
 assert.equal(profilTest.lireProfil(p).n,alias.trim())
}
for(const nuit of [true,false])for(const rythme of [3,1,5]){
 const svg=x.carteReseau(a.axes.map((v,ai)=>({ai,cm:ai===6?rythme:3,imp:3})),'',nuit)
 assert.equal((svg.match(/>Équilibre</g)||[]).length,rythme===3?7:6)
 x.AXES.slice(0,rythme===3?7:6).forEach(ax=>assert(svg.includes('>'+ax.court+'<')))
 assert(!/Identité|Privée|Mes notes|CAIRN-/.test(svg))
 if(rythme===3)assert(!/Souplesse|Stabilité|Franchise|Autonomie/.test(svg))
 else if(rythme===1)assert(svg.includes('Un cadre clair.')&&svg.includes('Stabilité'))
 else assert(svg.includes('Un rythme flexible.')&&svg.includes('Souplesse'))
}
console.log('Signature facultative, contenu du lien et équilibre des sept axes OK')
async function partageMobile(){
 for(const alias of ['','Lune Bleue'])for(const fichier of [true,false]){
  let image,partage
  const ctx={...profilTest,document:{getElementById:()=>({isConnected:true})},app:{querySelector:()=>({value:alias})},
   File:class{constructor(parts,name){this.name=name}},slugify:s=>s,
   imageProfil:n=>{image=n;return {size:12}},navigator:{canShare:()=>fichier,share:async p=>{partage=p}}}
  vm.runInNewContext(cut('function profilDe(', 'function radarProfilSvg(')+cut('async function telechargerImage(', 'function rejoindreVivier('),ctx)
  ctx.telechargerImage(ctx.r,true)
  await new Promise(resolve=>setImmediate(resolve))
  assert.equal(image,alias)
  assert.equal(ctx.lireProfil((partage.text||partage.url).split('#profil-')[1]).n,alias)
  if(fichier)assert.equal(partage.files[0].name,'profil-cairn-'+(alias||'candidat')+'.png')
 }
 console.log('Partage mobile simulé OK · fichier ou lien seul, avec et sans pseudo')
}
partageMobile().catch(e=>{console.error(e);process.exitCode=1})

// Le lien public reste distinct du code confidentiel, même en cas de refus.
async function copieProfil(){
 const lien=profilTest.url,etat={},bouton={id:'btn-lien',isConnected:true}
 const partage={essai:1,textContent:'Partage du lien seul…'}
 const champ={hidden:true,value:'',focus(){this.focused=true},select(){this.selected=true}}
 const ctx={navigator:{},T:String,document:{getElementById:id=>({
  'lien-manuel':champ,'etat-lien':etat,'partage-etat':partage,'out-code':{value:'CAIRN-PRIVE'}
 })[id]}}
 vm.runInNewContext(cut('async function copierTexte(', '/* ---------- Rendu : espace cabinet'),ctx)
 await ctx.copierTexte('CAIRN-PRIVE',bouton)
 assert(champ.hidden&&!champ.value)
 await ctx.copierTexte(lien,bouton)
 assert.equal(champ.value,lien)
 assert(!champ.hidden&&champ.focused&&champ.selected)
 assert.match(etat.textContent,/manuellement/)
 assert.match(idx,/id="lien-manuel"[^>]*readonly[^>]*hidden/)
 ctx.navigator.clipboard={writeText:async()=>{throw Error('refus')}}
 champ.select=()=>{throw Error('sélection indisponible')}
 await ctx.copierTexte(lien,bouton)
 assert.equal(champ.value,lien)
 assert.match(etat.textContent,/Sélectionnez/)
 let input
 ctx.app={addEventListener:(type,fn)=>{input=fn}}
 ctx.dessinerProfil=()=>{}
 vm.runInNewContext(cut('app.addEventListener("input",function(e){\n    if(e.target.matches(".signature"))','function imprimerFiche('),ctx)
 input({target:{matches:q=>q.includes('.signature'),closest:()=>({})}})
 assert(champ.hidden&&!champ.value)
 assert.match(etat.textContent,/nouveau/)
 let refuse
 ctx.navigator.clipboard.writeText=()=>new Promise((resolve,reject)=>{refuse=reject})
 const retard=ctx.copierTexte(lien,bouton)
 ctx.effacerLienManuel(true)
 refuse(Error('refus tardif'))
 await retard
 assert(champ.hidden&&!champ.value)
 let copie
 ctx.navigator.clipboard.writeText=async url=>{copie=url}
 await ctx.copierTexte(lien,bouton)
 assert.equal(copie,lien)
 assert.match(etat.textContent,/Lien copié/)
 assert(champ.hidden&&!champ.value)
 // Une ancienne écriture ne doit pas suivre une nouvelle copie anonyme.
 let finir,ecritures=0
 ctx.navigator.clipboard.writeText=url=>{
  ecritures++
  return new Promise(resolve=>{finir=()=>{copie=url;resolve()}})
 }
 const signe=profilTest.lienProfil('Lune',Array(7).fill(3))
 const pending=ctx.copierTexte(signe,bouton)
 const version=partage.essai
 input({target:{matches:q=>q.includes('.signature'),closest:()=>({})}})
 const doublon=ctx.copierTexte(lien,bouton)
 assert.equal(ecritures,1)
 assert(bouton.disabled)
 assert(partage.essai>version)
 assert.match(partage.textContent,/ancienne signature/)
 finir()
 await Promise.all([pending,doublon])
 assert.equal(copie,signe)
 assert(!bouton.disabled)
 assert.match(etat.textContent,/ancienne signature/)
 assert(champ.hidden&&!champ.value)
 const reprise=ctx.copierTexte(lien,bouton)
 finir()
 await reprise
 assert.equal(profilTest.lireProfil(copie.split('#profil-')[1]).n,'')
 assert.equal(etat.textContent,'Lien copié.')
 assert(!bouton.disabled)
 console.log('Copie concurrente bloquée, avertissement et reprise sans pseudo OK')
 console.log('Lien candidat OK · copie, refus, sélection impossible et signature modifiée')
}
copieProfil().catch(e=>{console.error(e);process.exitCode=1})

// Aucun fichier transmis. Les deux sorties du profil libre sont simulées.
async function erreursProfil(){
 const etat={isConnected:true,textContent:''}
 let alias='Lune',appels=0,clics=0,retraits=0,nettoyages=0
 const ctx={...profilTest,app:{querySelector:()=>({value:alias})},slugify:s=>s,
  document:{getElementById:()=>etat,body:{appendChild(){}},
   createElement:()=>({click(){clics++},remove(){retraits++}})},
  URL:{createObjectURL:()=>'blob:fictif',revokeObjectURL(){nettoyages++}},
  setTimeout:f=>f(),File:class{},navigator:{canShare:()=>true,share:async()=>{appels++}},
  imageProfil:()=>null}
 vm.runInNewContext(cut('function profilDe(', 'function radarProfilSvg(')+cut('async function telechargerImage(', 'function rejoindreVivier('),ctx)
 const run=async mobile=>{
  etat.textContent=''
  await ctx.telechargerImage(ctx.r,mobile)
  await new Promise(resolve=>setImmediate(resolve))
  return etat.textContent
 }
 assert.match(await run(false),/image.*impossible/i)
 assert.equal(clics,0)
 ctx.imageProfil=async()=>{throw Error('canvas')}
 assert.match(await run(false),/image.*impossible/i)
 ctx.imageProfil=()=>({size:0})
 assert.match(await run(false),/image.*impossible/i)
 ctx.imageProfil=()=>({size:12})
 for(const name of ['AbortError','NotAllowedError']){
  ctx.navigator.share=async()=>{appels++;throw {name}}
  assert.match(await run(true),name==='AbortError'?/annulé/i:/Copier le lien/)
 }
 assert.equal(appels,2)
 assert.equal(clics,0)
 ctx.navigator.canShare=()=>{throw Error('indisponible')}
 ctx.navigator.share=async p=>{appels++;ctx.message=p}
 await run(true)
 assert(ctx.message.url.includes('#profil-')&&!ctx.message.files)
 assert.match(await run(false),/Téléchargement demandé/)
 ctx.document.createElement=()=>({click(){throw Error('refus')},remove(){retraits++}})
 assert.match(await run(false),/Téléchargement impossible/)
 assert.equal(retraits,2)
 assert.equal(nettoyages,2)
 ctx.imageProfil=async()=>{alias='';return {size:12}}
 assert.match(await run(true),/Signature modifiée/)
 assert.equal(appels,3)
 let fin
 ctx.imageProfil=()=>new Promise(resolve=>{fin=resolve})
 const ancien=ctx.telechargerImage(ctx.r,true)
 ctx.imageProfil=()=>({size:12})
 await run(true)
 fin({size:12})
 await ancien
 assert.equal(appels,4)
 ctx.imageProfil=async()=>{etat.isConnected=false;return {size:12}}
 await run(true)
 assert.equal(appels,4)
 console.log('Profil libre OK · erreurs image, annulation, refus, lien seul, nettoyage et signature obsolète')
}
erreursProfil().catch(e=>{console.error(e);process.exitCode=1})

// Export principal de la carte. SVG produit par le radar, encodage PNG et horloge simulés.
function carteCandidate(){
 const signature={value:'Pseudo fictif'},fond={checked:false},etat={},dessin={}
 const zone={isConnected:true,dataset:{valeurs:Array(7).fill('3:4').join(',')},
  querySelector:k=>({'.signature':signature,'.fond-nuit':fond,'.dessin':dessin,'[role=status]':etat})[k]}
 const images=[],clics=[],encodages=[],urls=new Map(),delais=new Set()
 let id=0,bloquer=false
 const ctx={...x,Blob,Image:class{constructor(){images.push(this)}},
  URL:{createObjectURL:b=>{urls.set(++id,b);return id},revokeObjectURL:k=>urls.delete(k)},
  setTimeout:f=>{delais.add(f);return f},clearTimeout:f=>delais.delete(f),
  document:{body:{appendChild(){}},createElement:t=>t==='canvas'?{
   getContext:()=>({drawImage(){}}),toBlob:fn=>encodages.push(fn)
  }:{click(){if(bloquer)throw Error('refus');clics.push(this.download)},remove(){}}}}
 vm.runInNewContext(cut('function dessinerProfil(', 'function guideEntretien('),ctx)
 const lancer=()=>{ctx.exporterProfil(zone);return images.at(-1)}
 const rendre=()=>{lancer().onload();return encodages.at(-1)}
 const attendre=()=>{for(const f of [...delais]){delais.delete(f);f()}}
 const png=new Blob(['simulation'],{type:'image/png'})
 const ancien=rendre()
 signature.value=''
 ancien(png)
 assert.equal(clics.length,0,'Ancienne signature exportée')
 assert.match(etat.textContent,/modifiée/i)
 const clair=rendre()
 fond.checked=true
 clair(null)
 assert.equal(clics.length,0)
 const lent=rendre(),recent=rendre()
 recent(png)
 lent(png)
 assert.deepEqual(clics,['Cairn-Mon-style.png'])
 assert(!dessin.innerHTML.includes('Pseudo fictif'))
 attendre()
 assert.equal(urls.size,0)
 rendre()(new Blob([]))
 lancer().onerror()
 assert.deepEqual(clics.slice(1),Array(2).fill('Cairn-Mon-style.svg'))
 attendre()
 const retard=rendre()
 attendre()
 assert.match(etat.textContent,/délai/i)
 retard(png)
 assert.equal(clics.length,3)
 bloquer=true
 rendre()(png)
 assert.match(etat.textContent,/impossible/i)
 bloquer=false
 const sortie=rendre()
 zone.isConnected=false
 sortie(null)
 attendre()
 assert.equal(clics.length,3)
 assert.equal(urls.size,0)
 console.log('Carte principale OK · signature, fond, concurrence, SVG, délai, refus et sortie')
}
carteCandidate()

// Les réponses ne doivent ni ordonner le vivier ni exclure des profils.
{
 const pool=Array.from({length:26},(_,i)=>({i:'testpool'+i,n:'Profil <'+i+'>',j:'ADV',l:'Paris',e:'privé'+i+'@example.invalid',a:(i%2?'3':'1').repeat(35)}))
 const context={...x,lireVivier:()=>pool}
 vm.runInNewContext(cut('function importerVivier','function pousserCandidat'),context)
 const mission={...m,reponses:[...m.reponses,{i:pool[3].i}]}
 const render=()=>context.blocVivierMission(mission,a)
 const html=render()
 const ids=Array.from(html.matchAll(/data-pousser="([^"]+)"/g),match=>match[1])
 assert.equal(ids.length,25)
 assert.deepEqual(ids,pool.filter((_,i)=>i!==3).map(p=>p.i))
 assert(!/friction|compatible|viv-score|%|@example|<25>/.test(html))
 assert(html.includes('Profil &lt;25&gt;'))
 pool.forEach(p=>{p.a='5'.repeat(35)})
 assert.equal(render(),html)
 assert(!context.blocVivierMission(mission,{pret:false}).includes('data-pousser'))
 assert(!context.blocVivierMission({reponses:pool},a).includes('data-pousser'))
 assert(!idx.includes('scoreVivier'))
 console.log('Vivier · 25 profils accessibles, ordre inchangé, doublon exclu, coordonnées masquées')
}

// Une mission affichée peut être en retard sur le stockage local.
async function ajoutConcurrent(){
 const base={nom:'Atelier',cree:'2026-12-28',reponses:rows.slice(0,4)}
 const profil={i:'pool01',n:'Test',a:'4'.repeat(35),e:'test@example.invalid'}
 let raw,quota=false,writes=0
 const ctx={CLE:'missions',VERSION:4,lireVivier:()=>[profil],rendre(){},
  localStorage:{getItem:()=>raw,setItem(k,v){if(quota)throw Error('quota');writes++;raw=v}},
  S:{courant:'atelier',missions:[{id:'atelier',...base}]}}
 vm.runInNewContext(cut('var abonnes =','window.addEventListener("storage"')+
  cut('function missionCourante','function creerMission')+cut('function erreurMission','function vueVivier'),ctx)
 ctx.S.db=ctx.DB
 for(const state of [{atelier:{...base,reponses:rows}},{atelier:{...base,reponses:rows.slice(1,4)}},{},{atelier:{...base,nom:'Autre'}},{atelier:{...base,v2:{axes:[0,1]}}}]){
  raw=JSON.stringify(state)
  await ctx.pousserCandidat(profil.i)
  assert.equal(writes,0,'Écrasement de la mission modifiée ou supprimée')
  assert.match(ctx.S.msg.t,/actualisez/i)
 }
 raw='{illisible'
 await ctx.pousserCandidat(profil.i)
 assert.equal(writes,0)
 assert(!ctx.S.msg.ok)
 raw=JSON.stringify({atelier:base,autre:{nom:'Préservée'}})
 quota=true
 await ctx.pousserCandidat(profil.i)
 assert.equal(writes,0)
 assert(!ctx.S.msg.ok)
 assert.equal(base.reponses.length,4)
 quota=false
 await ctx.pousserCandidat(profil.i)
 assert.equal(writes,1)
 assert(ctx.S.msg.ok)
 const saved=JSON.parse(raw)
 assert.equal(saved.autre.nom,'Préservée')
 assert.equal(saved.atelier.reponses.length,5)
 assert.equal(saved.atelier.reponses[4].i,profil.i)
 assert(!raw.includes('@example.invalid'))
 await ctx.pousserCandidat(profil.i)
 assert.equal(writes,1)
 ctx.S.missions[0]={id:'atelier',...saved.atelier}
 await ctx.DB.doc('missions/atelier').update({v2:{axes:[1,3]}},ctx.S.missions[0])
 assert.equal(writes,2)
 ctx.S.missions[0].v2=[1,3]
 await ctx.DB.doc('missions/atelier').update({reponses:base.reponses},ctx.S.missions[0])
 assert.equal(writes,3)
 assert.deepEqual(JSON.parse(raw).atelier.v2.axes,[1,3])
 console.log('Vivier · ajout concurrent, suppression, remplacement, quota et nouvel essai OK')
}
ajoutConcurrent().catch(e=>{console.error(e);process.exitCode=1})

async function cycleMission(){
 const atelier={nom:'Atelier',cree:'2026-12-29',reponses:rows.slice(0,4)}
 const autre={nom:'Autre',reponses:[]}
 let raw=JSON.stringify({atelier,autre}),writes=0
 const ctx={CLE:'missions',SLUG_LIBRE:'libre',slugify:()=> 'atelier',rendre(){},window:{scrollTo(){}},
  localStorage:{getItem:()=>raw,setItem(k,v){writes++;raw=v}},S:{missions:[]}}
 vm.runInNewContext(cut('var abonnes =','window.addEventListener("storage"')+
  cut('function erreurMission','function pousserCandidat')+cut('function idAlea','function importer(txt)')+
  cut('function supprimerMission','function secoursCode'),ctx)
 ctx.S.db=ctx.DB
 const random=ctx.idAlea
 ctx.idAlea=()=> 'aaaaabbbbb'
 raw=JSON.stringify({atelier,autre,'aaaaa-bbbbb':autre})
 await ctx.creerMission('Atelier')
 assert.equal(writes,0,'Création concurrente sur un identifiant occupé')
 assert.match(ctx.S.msg.t,/actualisez/i)
 ctx.idAlea=random
 ctx.S.missions=[{id:'atelier',...atelier}]
 await ctx.creerMission('Atelier')
 const generated=ctx.S.courant
 assert.match(generated,/^[a-z0-9]{5}-[a-z0-9]{5}$/)
 const created=JSON.parse(raw)[generated]
 assert.match(created.uid,/^[a-z0-9]{20}$/)
 const stale={...created,id:generated,uid:created.uid.split('').map(c=>c==='a'?'b':'a').join('')}
 await assert.rejects(ctx.DB.doc('missions/'+generated).delete(stale),/mission-obsolete/)
 assert.equal(writes,1)
 assert.deepEqual(JSON.parse(raw).atelier,atelier)
 const demande=()=>vm.runInNewContext('(function(t){'+cut('if (t.dataset.suppr) {','if (t.dataset.q)')+'})({dataset:{suppr:"demande"}})',ctx)
 ctx.S.courant='atelier'
 demande()
 raw=JSON.stringify({atelier:{...atelier,reponses:rows},autre})
 ctx.S.missions=[{id:'atelier',...JSON.parse(raw).atelier}]
 await ctx.supprimerMission()
 assert.equal(writes,1,'Une nouvelle réponse invalide la confirmation')
 assert.match(ctx.S.msg.t,/actualisez/i)
 assert(!ctx.S.confirmeSuppr)
 await ctx.supprimerMission()
 assert.equal(writes,1)
 demande()
 await ctx.supprimerMission()
 assert.equal(writes,2)
 assert.deepEqual(JSON.parse(raw),{autre})
 for(const bad of ['{','[]','null','"texte"','']){
  raw=bad
  await assert.rejects(ctx.DB.doc('missions/test').set(atelier))
  assert.equal(raw,bad)
 }
 raw=null
 await ctx.DB.doc('missions/premiere').set(atelier)
 assert.deepEqual(JSON.parse(raw),{premiere:atelier})
 await assert.rejects(ctx.DB.doc('missions/premiere').delete())
 assert.deepEqual(JSON.parse(raw),{premiere:atelier})
 console.log('Missions · collision, suffixe, confirmation périmée, suppression et stockage illisible OK')
}
cycleMission().catch(e=>{console.error(e);process.exitCode=1})

async function retraits(){
 const original={i:'profil1',n:'Test A',a:'3'.repeat(35)}, autre={...original,i:'profil2'}, remplace={...original,a:'4'.repeat(35)}
 let raw=JSON.stringify([original,autre]),writes=0,quota=false
 const ctx={CLE:'missions',CLE_VIVIER:'pool',N_C:35,reLong:n=>new RegExp('^[1-5]{'+n+'}$'),rendre(){},window:{scrollTo(){}},
  localStorage:{getItem:()=>raw,setItem(k,v){if(quota)throw Error('quota');writes++;raw=v}},
  S:{courant:'atelier',candidat:original.i,missions:[]}}
 vm.runInNewContext(cut('var abonnes =','window.addEventListener("storage"')+
  cut('function lireVivier','function relireImport')+cut('function preparerRestauration','function restaurerRadar')+cut('function erreurMission','function pousserCandidat')+
  cut('function missionCourante','function creerMission')+cut('function retirerCandidat','function supprimerMission'),ctx)
 ctx.S.db=ctx.DB
 const retrait=(ok=false,id=original.i)=>{
  ctx.t={dataset:{retirerv:id,ok:ok?'1':''}}
  vm.runInNewContext('(function(){'+cut('if (t.dataset.retirerv != null)','if (t.id === "btn-image")')+'})()',ctx)
 }
 retrait()
 raw=JSON.stringify([remplace,autre])
 retrait(true)
 assert.equal(writes,0,'Profil remplacé sous le même identifiant')
 assert.match(ctx.S.msg.t,/modifié|changé/)
 retrait();retrait(false,'');retrait(true)
 assert.equal(writes,0)
 retrait();quota=true;retrait(true);quota=false
 assert(!ctx.S.msg.ok)
 assert.equal(writes,0)
 for(const bad of ['{',JSON.stringify([remplace,remplace]),JSON.stringify([remplace,{a:'1'}])]){
  raw=JSON.stringify([remplace]);retrait();raw=bad;retrait(true)
  assert.equal(writes,0)
 }
 raw=JSON.stringify([remplace]);retrait();raw=JSON.stringify([autre,remplace]);retrait(true)
 assert.deepEqual(JSON.parse(raw),[autre])
 assert.equal(writes,1)
 const mission=p=>({nom:'Atelier',reponses:[{...p,r:'c'},...rows.slice(0,4)]})
 const ouvrir=p=>{raw=JSON.stringify({atelier:mission(p)});ctx.S.missions=[{id:'atelier',...mission(p)}]}
 const demande=()=>vm.runInNewContext('(function(t){'+cut('if (t.dataset.supprc) {','if (t.dataset.suppr) {')+'})({dataset:{supprc:"demande"}})',ctx)
 ouvrir(original);demande();ouvrir(remplace)
 await ctx.retirerCandidat()
 assert.equal(writes,1)
 assert.match(ctx.S.msg.t,/actualisez/i)
 await ctx.retirerCandidat()
 assert.equal(writes,1)
 demande();await ctx.retirerCandidat()
 assert.equal(writes,2)
 assert.equal(JSON.parse(raw).atelier.reponses.length,4)
 console.log('Retraits · profil remplacé, annulation, quota, données invalides et nouvelle confirmation OK')
}
retraits().catch(e=>{console.error(e);process.exitCode=1})

// Un vivier invérifiable ne doit pas passer pour vide ou complet.
{
 let raw=null,refus=false,reads=0
 const profil={i:'profil1',n:'Nom fictif',a:'4'.repeat(35),e:'test@example.invalid'}
 const ctx={...x,S:{missions:[]},CLE_VIVIER:'pool',SLUG_LIBRE:'libre',
  localStorage:{getItem(){reads++;if(refus)throw Error('refus');return raw}},
  rendre(){},missionCourante:()=>m}
 vm.runInNewContext(cut('function blocMsg','var EXEMPLE')+cut('function lireVivier','function idAlea')+
  cut('function preparerRestauration','function restaurerRadar'),ctx)
 assert.match(ctx.vueVivier(),/Aucun candidat/)
 for(const value of ['{','null','',JSON.stringify([profil,{a:'1'}]),JSON.stringify([profil,profil]),JSON.stringify([profil])]){
  raw=value;refus=value===JSON.stringify([profil])
  for(const render of [()=>ctx.vueCabinet(),()=>ctx.vueVivier(),()=>ctx.vueMission(m,a)]){
   reads=0
   const html=render()
   assert.match(html,/Vivier indisponible/)
   assert.equal(reads,1)
   assert(!/Aucun candidat pour|Nom fictif|test@example|data-pousser|data-retirerv/.test(html))
  }
  ctx.pousserCandidat(profil.i)
  assert(!ctx.S.msg.ok)
 }
 refus=false;ctx.S.msg=null;reads=0
 assert(ctx.vueMission(m,a).includes('data-pousser="profil1"'))
 assert.equal(reads,1)
 assert(ctx.vueVivier().includes('Nom fictif'))
 assert(!ctx.vueCabinet().includes('Vivier indisponible'))
 console.log('Vivier · trois vues, lecture refusée ou incomplète et retour à la normale OK')
}

// Lecture des dossiers au démarrage puis après modification dans un autre onglet.
{
 let raw=null,refus=false,html=''
 const ctx={...x,CLE:'missions',S:{route:{vue:'cabinet'},missions:[],charge:'attente'},
  localStorage:{getItem(){if(refus)throw Error('refus');return raw},setItem(){},removeItem(){}},
  document:{activeElement:null},setTimeout:f=>f(),rendre(){html=ctx.vueCabinet()}}
 vm.runInNewContext(cut('function blocMsg','var EXEMPLE')+cut('function preparerRestauration','function restaurerRadar')+
  cut('var abonnes =','window.addEventListener("storage"')+cut('S.db = DB;', '\n})();'),ctx)
 assert.match(html,/Prévoyez une réponse/)
 const dossier={nom:'Atelier fictif',reponses:rows}
 const bon=JSON.stringify({atelier:dossier})
 for(const value of ['{','null','','[]',JSON.stringify({atelier:dossier,autre:null}),
  JSON.stringify({atelier:{...dossier,reponses:[rows[0],rows[0]]}}),bon]){
  raw=value;refus=value===bon
  ctx.notifier()
  assert.match(html,/Missions indisponibles/)
  assert(!/Prévoyez une réponse|Atelier fictif|btn-creer/.test(html))
  assert.equal(ctx.S.missions.length,0)
  refus=false;raw=bon;ctx.notifier()
  assert.match(html,/Atelier fictif/)
 }
 let alert=null
 const input={id:'in-nom',value:'Poste fictif',focus(){ctx.document.activeElement=input},
  form:{insertAdjacentHTML(pos,markup){assert.match(markup,/Missions indisponibles/);alert={remove(){alert=null}}}}}
 ctx.document.getElementById=id=>id==='in-nom'?input:id==='alerte-missions'?alert:null
 input.focus();raw='{';ctx.notifier()
 assert(alert)
 ctx.t=ctx.document.activeElement={id:'relire-missions'}
 raw=bon
 vm.runInNewContext('(function(){'+cut('if (t.id === "relire-missions")','if (t.id === "btn-sauver")')+'})()',ctx)
 assert.equal(alert,null)
 assert.equal(ctx.document.activeElement,input)
 assert.equal(input.value,'Poste fictif')
 assert.equal(ctx.S.charge,'ok')
 console.log('Missions · lecture impossible, liste partielle, doublons et reprise OK')
}

// Une réponse tardive et un brouillon appartiennent à leur campagne initiale.
async function campagneRecree(){
 let raw='{}',writes=0
 const ctx={btoa,atob,CLE:'missions',SLUG_LIBRE:'libre',S:{missions:[]},
  window:{scrollTo(){}},document:{getElementById:()=>null},rendre(){},
  localStorage:{getItem:()=>raw,setItem(k,v){raw=v;writes++}}}
 vm.runInNewContext(cut('var AXES','var S =')+cut('var abonnes =','window.addEventListener("storage"')+
  cut('function idAlea','function lancerV2')+cut('function lireImport','function importerVivier')+
  idx.match(/function cleBrouillon[^\n]+/)[0],ctx)
 ctx.S.db=ctx.DB
 let counter=0
 ctx.idAlea=()=>String(++counter).padStart(10,"x")
 const ouvrir=async()=>{
  await ctx.creerMission('Comptable · Finance')
  const id=ctx.S.courant
  ctx.S.missions=[{id,...JSON.parse(raw)[id]}]
  return id
 }
 vm.runInNewContext(cut('function lireHash','function pagesRep'),ctx)
 const ancien=await ouvrir()
 const code=(m,r)=>ctx.encodeReponse({v:4,m,i:'test01',r,a:'3'.repeat(r==='c'?35:32),n:'Test'})
 await ctx.DB.doc('missions/'+ancien).delete(ctx.S.missions[0])
 ctx.S.missions=[]
 const actuel=await ouvrir()
 assert.notEqual(actuel,ancien,'Code réutilisé après suppression')
 for(const slug of [actuel,'comptable-finance']){
  for(const prefix of ['c','d','e','d2-02','e2-02']){
   ctx.location={hash:'#'+prefix+'-'+slug}
   const route=ctx.lireHash()
   assert.equal(route.slug,slug)
   assert.equal(route.role,prefix[0])
   assert.equal(route.w,prefix.length===1?1:2)
  }
 }
 assert.match(actuel,/^[a-z0-9]{5}-[a-z0-9]{5}$/)
 for(const role of ['d','e','c']){
  assert.notEqual(ctx.cleBrouillon({slug:ancien,role}),ctx.cleBrouillon({slug:actuel,role}))
  for(const id of [ancien,'comptable-finance']){
   await ctx.importer(code(id,role))
   assert.match(ctx.S.msg.t,/appartient/)
   assert.equal(writes,3)
  }
 }
 await ctx.importer(code(actuel,'c'))
 assert(ctx.S.msg.ok)
 assert.equal(JSON.parse(raw)[actuel].reponses.length,1)
 console.log('Campagne recréée · six réponses tardives refusées, brouillons séparés et réponse actuelle acceptée')
}
campagneRecree().catch(e=>{console.error(e);process.exitCode=1})

// Carte imprimée sur un document local indépendant de l'adresse privée.
async function impressionCarteIsolee(){
 const signature={value:'Pseudo fictif'},etat={},dessin={},bouton={}
 const zone={isConnected:true,dataset:{valeurs:Array(7).fill('3:4').join(',')},
  querySelector:k=>({'.signature':signature,'.fond-nuit':{checked:false},'.dessin':dessin,'[role=status]':etat})[k]}
 let cadre,blob,delai,refus=false,appels=0,retraits=0
 const ctx={...x,Blob,location:{href:'https://example.invalid/#profil-SECRET'},
  URL:{createObjectURL:b=>{blob=b;return 'blob:local'},revokeObjectURL:k=>{assert.equal(k,'blob:local');retraits++}},
  setTimeout:f=>delai=f,clearTimeout:()=>{delai=null},
  document:{body:{appendChild:f=>cadre=f},createElement:()=>({style:{},remove(){},contentWindow:{
   print(){if(refus)throw Error('refus');appels++;this.onafterprint()}
  }})}}
 vm.runInNewContext(cut('function dessinerProfil(', 'function guideEntretien('),ctx)
 const lancer=()=>ctx.imprimerCarte(zone,bouton)
 lancer()
 assert.equal(cadre.src,'blob:local')
 assert.equal(cadre.referrerPolicy,'no-referrer')
 const page=await blob.text()
 assert(page.includes(dessin.innerHTML)&&page.includes('Pseudo fictif'))
 assert.doesNotMatch(page,/SECRET|example.invalid|<script|textarea|data-valeurs/)
 cadre.onload()
 assert.equal(appels,1)
 refus=true;lancer();cadre.onload()
 assert.match(etat.textContent,/impossible/i)
 refus=false;lancer();signature.value='';cadre.onload()
 lancer();delai()
 assert.equal(appels,1)
 assert.equal(retraits,4)
 assert(!bouton.disabled)
 assert(idx.includes('imprimerCarte(t.closest(".carte-profil"),t)'))
 console.log('Carte isolée · contenu, refus, signature modifiée et expiration OK')
}
impressionCarteIsolee().catch(e=>{console.error(e);process.exitCode=1})

// Une archive extraite ne doit jamais proposer un chemin de fichier à copier.
async function liensLocaux(){
 for(const origin of ['null','file://','http://localhost:8000','http://127.0.0.1:8787','https://[::1]:444','http://test.localhost']){
  const etat={isConnected:true},ctx={...x,location:{origin,pathname:'/DOSSIER_PRIVE/index.html'},LANG:'fr',
   app:{querySelector:()=>({value:''})},navigator:{share:()=>{throw Error('partage local')}},
   document:{getElementById:()=>etat},effacerChoix:()=>'',blocMsg:()=>'',slugify:String,
   imageProfil:()=>({size:1}),r:profilTest.r}
  vm.runInNewContext(cut('function urlDe(', 'function copierInvitation(')+cut('function suiviDirect(', 'function vueDirect(')+
   cut('function profilDe(', 'function radarProfilSvg(')+cut('function vueProfilLibre(', 'function lienVivier(')+
   cut('async function telechargerImage(', 'function rejoindreVivier('),ctx)
  assert.equal(ctx.lienProfil('',Array(7).fill(3)),'')
  const libre=ctx.vueProfilLibre(ctx.r)
  assert(libre.includes('btn-image')&&libre.includes('data-exportcarte'))
  assert.doesNotMatch(libre,/btn-lien|btn-partager-profil|DOSSIER_PRIVE/)
  const bloc=ctx.blocLien('Test','c-atelier')
  assert.match(bloc,/href="#c-atelier"/)
  const direct=ctx.suiviDirect({titre:'Atelier',cands:[],liens:[{role:'c',token:'SECRET'}]})
  assert.doesNotMatch(bloc+direct,/DOSSIER_PRIVE|data-invite|SECRET/)
  await ctx.telechargerImage(ctx.r,true)
  assert.match(etat.textContent,/local/i)
  ctx.location.origin='https://pilote.example.org'
  ctx.location.pathname='/index.html'
  assert.match(ctx.lienProfil('',Array(7).fill(3)),/^https:\/\/pilote.example.org\/index.html#profil-/)
  assert.match(ctx.blocLien('Test','c-atelier'),/data-invite/)
  assert.match(ctx.vueProfilLibre(ctx.r),/btn-lien/)
 }
 console.log('Profil et invitations · six origines locales et témoin HTTPS OK')
}
liensLocaux().catch(e=>{console.error(e);process.exitCode=1})
