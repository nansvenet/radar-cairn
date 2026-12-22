const fs=require('fs'),assert=require('assert'),vm=require('vm')
const html=fs.readFileSync('test.html','utf8'),gs=fs.readFileSync('apps-script/Code.gs','utf8')
function cut(source,a,b){let start=source.indexOf(a),end=source.indexOf(b,start);assert(start>=0&&end>start);return source.slice(start,end)}
const moteur=fs.readFileSync('moteur.js','utf8')
assert(gs.endsWith(moteur))
for(let file of ['test.html','index.html','accueil.html'])for(let m of fs.readFileSync(file,'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(m[1])
const app={},mem={},noop=()=>'',context={app,DEMO:true,$$:()=>[],$:()=>({}),localStorage:{setItem:(k,v)=>mem[k]=JSON.parse(v)},BASE:'',esc:String,haut:noop,feedbackHtml:noop,blocPartage:noop,brancherFeedback:noop,store:(k,v)=>v===undefined?structuredClone(mem[k]):mem[k]=structuredClone(v)}
vm.runInNewContext([moteur,fs.readFileSync('ateliers.js','utf8'),cut(html,'var AXES','var CFG'),cut(html,'var Demo','function mailsDemo'),cut(html,'function position','function feedbackHtml'),cut(gs,'function scores_','function reponsesDe_')].join('\n'),context)
vm.runInNewContext(fs.readFileSync('direction.js','utf8'),context)
const {Demo,rapport,AXES,scores_}=context
const cases=['Accord','Décalage fort','Polarisation','Difficulté isolée','Difficulté collective','Annulation interne','Seuil 0,50','Sous le seuil','Inversion des rôles','Terrain variable']
let seed=22122026
function rnd(n){seed=(1664525*seed+1013904223)>>>0;return Math.floor(seed*n/4294967296)}
function ref(rows){let avg=col=>col.reduce((x,y)=>x+y)/col.length
return {themes:Array.from({length:7},(_,i)=>avg(rows.flatMap(r=>r.slice(i*4,i*4+4)))),socle:[28,29,30,31].map(k=>avg(rows.map(r=>r[k])))}}
let lines=['entreprise;équipe;cas;axe_cible;manager;salarié_1;salarié_2;salarié_3;salarié_4;écart_max;nets;surveillance;alerte;conclusion'],tot=cases.map(x=>[x,0,0,0,0,0,0]),checks=0,pre=0,links=0
for(let n=0;n<1000;n++){
for(let k in mem)delete mem[k]
let org=Demo.creerEntreprise({entreprise:'E'+n,managers:[{prenom:'A'},{prenom:'B'}]})
let teams=Object.values(mem['cairn-demo'].radars).filter(r=>r.type==='equipe')
assert.equal(teams.length,2)
for(let [j,r] of teams.entries()){
let i=n*2+j,c=i%10,a=Math.floor(i/10)%7,k=a*4,m=Array.from({length:32},(_,l)=>l<28?1+rnd(5):4),e=Array.from({length:4},()=>m.slice())
function axis(row,x){row.splice(k,4,...(Array.isArray(x)?x:Array(4).fill(x)))}
if(c===1||c===8){axis(m,c===1?5:1);e.forEach(v=>axis(v,c===1?1:5))}
if(c===2){axis(m,3);e.forEach((v,l)=>axis(v,l<2?1:5))}
if(c===3||c===4)e.forEach((v,l)=>v[29]=(c===3?[1,4,4,4]:[1,2,2,4])[l])
if(c===5){axis(m,[1,5,1,5]);e.forEach(v=>axis(v,[5,1,5,1]))}
if(c===6||c===7){axis(m,3);e.forEach((v,l)=>axis(v,[4,l===3&&c===7?3:4,3,3]))}
if(c===9)e.forEach(v=>v.forEach((x,l)=>v[l]=Math.max(1,Math.min(5,x+rnd(5)-2))))
for(let [l,v] of [m,...e].entries()){
Demo.repondre({...r,role:l?'e':'m',reponses:v.join('')})
if(l<3){assert.equal(Demo.resultats(r).equipeScores,null);pre++}
}
let z=Demo.resultats(r);assert.equal(z.nEquipe,4)
for(let [rows,actual] of [[[m],z.manager],[e,z.equipeScores]]){
assert.deepEqual(actual,ref(rows));assert.deepEqual(scores_(rows),ref(rows));checks+=22}
rapport(z,r.id,r.cle)
let h=app.innerHTML,d=z.manager.themes.map((v,l)=>Math.abs(v-z.equipeScores.themes[l])),net=d.some(x=>x>=1),watch=d.some(x=>x>=.5&&x<1),alert=h.includes('Priorité •'),align=h.includes('<h1>Les moyennes sont proches'),num=(h.match(/<details class="fiche">/g)||[]).length
assert.equal(alert,z.equipeScores.socle.some(x=>x<3));assert(num>=7);links+=num
if(c===2)assert(h.includes('Avis partagés'))
if(c===3)assert(h.includes('Point de vigilance'))
if(c===4)assert(h.includes('<h1>Le climat'))
if(c===5)assert(h.includes('se compensent'))
if(c===0)assert(align)
assert(!(alert&&align))
let arr=tot[c];arr[1]++;arr[2]+=+align;arr[3]+=+net;arr[4]+=+watch;arr[5]+=+alert;arr[6]+=+(align&&alert)
lines.push([n,r.prenom,cases[c],[3,4].includes(c)?'Droit erreur':[0,9].includes(c)?'ensemble':AXES[a].court,...[m,...e].map(v=>'R'+v.join('')),Math.max(...d).toFixed(2),+net,+watch,+alert,h.match(/<h1>(.*?)<\/h1>/)[1]].join(';'))
}
let card=Demo.entreprise(org);
const vue=context.Direction.render(card,false)
assert(vue.includes("2 / 3") && !vue.includes(org.cle) && !vue.includes(card.direction.cleManager))
assert(!/NaN|undefined/.test(vue))
assert(card.equipes.every(t=>t.ecarts.length===7&&t.nEquipe===4));assert.equal(mem['cairn-demo'].rep.length,10)
}
console.table(tot);console.log({pre,checks,links});fs.writeFileSync('simulations.csv','\ufeff'+lines.join('\n'))
const idx=fs.readFileSync('index.html','utf8'),alt={CairnV2:context.CairnV2}
vm.runInNewContext([cut(idx,'var AXES','function importanceQ'),cut(idx,'function mean','function slugify'),...['function reLong','function longueurV1'].map(f=>cut(idx,f,'\n')),cut(idx,'function analyser','function nomsAxes')].join('\n'),alt)
let pol=0,cancel=0,miss=0
for(let line of lines.slice(1)){
let [n,j,c,a,...rest]=line.split(';'),z=alt.analyser(rest.slice(0,5).map((s,i)=>({r:i?'e':'d',a:s.slice(1),v:4})))
if(c===cases[2]&&z.axes.some(x=>x.partage))pol++
if(c===cases[5]&&z.items.some(x=>x.gap===4))cancel++
if([cases[2],cases[5]].includes(c)&&!alt.axesEnEcart(z))miss++
}
assert.deepEqual([pol,cancel,miss],[200,200,0]);console.log({pol,cancel,miss})
for(let delta of [9,19]){
let org=Demo.creerEntreprise({managers:[{prenom:'A'}]}),r=Object.values(mem['cairn-demo'].radars).find(r=>r.ent===org.id&&r.type==='equipe')
Demo.repondre({...r,role:'m',reponses:'1'.repeat(28)+'4444'})
for(let i=0;i<5;i++)Demo.repondre({...r,role:'e',reponses:Array.from({length:4},(_,j)=>4*i+j<delta?'2':'1').join('')+'1'.repeat(24)+'4444'})
let z=Demo.resultats(r)
assert.equal(z.axes[0].niveau,delta===9?0:1)
assert.equal(context.CairnV2.niveau(Demo.entreprise(org).equipes[0].ecarts[0]),z.axes[0].niveau)
}
let solo=Demo.creerEquipe({prenom:'Essai'})
function wave(campagne,x){
 for(let role of ['m','e','e','e','e'])Demo.repondre({...solo,role,campagne,reponses:String(x).repeat(32)})
}
wave(1,1)
Demo.relancer({...solo,campagne:1})
assert.throws(()=>Demo.repondre({...solo,role:'e',campagne:1,reponses:'1'.repeat(32)}))
wave(2,5)
let z=Demo.resultats(solo)
assert.deepEqual([z.nEquipe,z.avant.n,z.avant.equipe.themes[0],z.equipeScores.themes[0]],[4,4,1,5])
for(let type of ['detail','partage','socle']){context.exemple(type);assert(app.innerHTML.includes('fiche'))}
for(let a of ['','1'.repeat(31),'1'.repeat(33),'0'.repeat(32),'6'.repeat(32)])assert.throws(()=>Demo.repondre({...solo,campagne:2,role:'e',reponses:a}))
console.log("Démo OK")
let s=Demo.creerEquipe({prenom:'Lou'})
for(let n of [1,2]){
 Demo.repondre({...s,campagne:n,role:'m',reponses:'3'.repeat(32)})
 Demo.simuler({...s,campagne:n})
 assert.equal(Demo.resultats(s).axes[0].partage,n===1)
 if(n===1)Demo.relancer({...s,campagne:n})
}
console.log("Simulation guidée OK")
const miroir=Demo.creerEquipe({prenom:'Ali'})
assert.throws(()=>Demo.repondre({...miroir,role:'e',prevision:'3333333',reponses:'3'.repeat(32)}))
assert.throws(()=>Demo.repondre({...miroir,role:'m',prevision:'1234567',reponses:'3'.repeat(32)}))
Demo.repondre({...miroir,role:'m',prevision:'1322222',reponses:'3'.repeat(32)})
for(let j=0;j<4;j++) {
 if(j<3)assert(!Demo.resultats(miroir).axes)
 Demo.repondre({...miroir,role:'e',reponses:'1'.repeat(28)+'4444'})
}
const rapportTest=Demo.resultats(miroir)
assert.equal(rapportTest.axes[0].erreur,0)
assert.equal(rapportTest.axes[1].erreur,2)
rapport(rapportTest,miroir.id,miroir.cle)
assert(app.innerHTML.includes('Décalage anticipé'))
assert(app.innerHTML.includes('Angle mort possible · Hiérarchie'))
console.log('Prévisions OK')
