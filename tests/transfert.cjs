const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
function app(path){
 const html=fs.readFileSync(path,'utf8'),nodes=new Map(),events=[]
 const get=id=>{
  if(!nodes.has(id))nodes.set(id,{value:'',checked:false,focus(){},querySelectorAll:()=>[]})
  return nodes.get(id)
 }
 const ctx=vm.createContext({document:{getElementById:get,querySelectorAll:()=>[],addEventListener(){}},window:{scrollTo(){}},structuredClone,confirm(msg){events.push('confirm');return ctx.accept},alert(msg){events.push('alert')}})
 const run=s=>vm.runInContext(s,ctx)
 run(html.split('<script>')[1].split('</script>')[0])
 return {run,get,events,ctx}
}
async function test(){
 const m=app('matrice.html'),b=app('besoin.html')
 const send=x=>b.get('file').onchange({target:{files:[{size:JSON.stringify(x).length,text:async()=>JSON.stringify(x)}]}})
 const sample=m.run('JSON.stringify(transferData())')
 assert(!/Léa|Hugo|Marc|Inès|Qualifier une demande|Assistant commercial/.test(sample))
 const data=JSON.parse(sample)
 assert.equal(data.tasks.length,5)
 assert.equal(data.team[0][0],0)
 b.run("d.goal='À préserver';dirty=true")
 const before=b.run('JSON.stringify(d)')
 b.ctx.accept=false;await send(data)
 assert.equal(b.run('JSON.stringify(d)'),before)
 assert.deepEqual(b.events,['confirm'])
 b.ctx.accept=true;await send(data)
 assert.equal(b.run('solve(d,0).total'),34)
 assert.equal(b.run('solve(d,2).total'),14)
 assert.match(b.get('message').value,/^Exemple fictif/)
 assert(b.run('dirty&&d.t.every(t=>t[3]===2)&&d.example>=0&&valid(d)'))
 // Rejouer les changements de charge dans le même diagnostic, sans capacité résiduelle héritée.
 for(const [pris,reste] of [[140,34],[100,6],[120,14]]){
  m.run('d.p[1][2]="'+pris+'"')
  const poste=m.run('transferData()')
  assert.equal(poste.team[1][0],140-pris)
  await send(poste)
  assert.equal(b.events.at(-1),'confirm')
  assert.equal(b.run('solve(d,0).total'),m.run('calc().now.total'))
  assert.equal(b.run('solve(d,2).total'),reste)
  assert.equal(m.run('calc().later.total'),reste)
  assert(b.get('lead').innerHTML.includes('class="metric">'+reste+' h</div>'))
 }
 console.log('Reprises successives avec Hugo à 140, 100 puis 120 h · restes de 34, 6 puis 14 h')
 const keep=b.run('JSON.stringify(d)')
 for(const damage of [
  x=>x.tasks[1][0]='  '+x.tasks[0][0].toUpperCase(),
  x=>x.team[0][1].pop(),x=>x.team[0][1][0]=3,x=>x.team[0][0]=-1,
  x=>x.tasks[0][1]=0,x=>x.tasks[0][0]='a'.repeat(101),x=>x.tasks=[]
 ]){
  const copy=structuredClone(data);damage(copy);await send(copy)
  assert.equal(b.events.at(-1),'alert')
  assert.equal(b.run('JSON.stringify(d)'),keep)
 }
 m.run('d.p[0][2]="141"')
 assert.throws(()=>m.run('transferData()'),/surcharge/)
 m.run("d.t=Array.from({length:41},(_,i)=>({...task('test'+i),on:true}))")
 assert.throws(()=>m.run('transferData()'),/40 missions/)
 for(let i=0;i<10;i++){
  m.ctx.size=2+i%2;m.ctx.offset=i
  m.run(`start(false);d.p=Array.from({length:size},(_,n)=>['Manager '+n,'140',String(100+n*5)])
   d.t=Array.from({length:40},(_,k)=>({...task(String(k).padStart(3,'0')+'x'.repeat(97)),on:true,h:String(k%6+1),v:d.p.map((p,n)=>(n+k+offset)%5),train:d.p.map((p,n)=>(n+k+offset)%5===3&&k%2===0)}))`)
  const transfert=m.run('transferData()')
  await send(transfert)
  assert.equal(b.run('JSON.stringify(d.p.map(p=>p.slice(1)))'),JSON.stringify(transfert.team))
  assert.equal(b.events.at(-1),'confirm')
  assert(b.run('valid(JSON.parse(JSON.stringify(d)))&&d.example===-1'))
  assert.equal(b.run('solve(d,0).total'),m.run('calc().now.total'))
  assert.equal(b.run('solve(d,2).total'),m.run('calc().later.total'))
 }
 console.log('Transfert OK · 34 h / 14 h · 10 équipes fictives · annulation et refus sans écrasement')
 const draft=()=>{
  b.run('update()')
  b.get('help').onclick()
  const msg=b.get('message').value
  assert(!msg.includes('Mission fictive')&&!msg.includes('Personne 1'))
  return msg
 }
 await send({version:'cairn-poste-1',demo:true,tasks:[['Mission fictive',6]],team:[[2,[2]]]})
 assert.match(b.get('lead').innerHTML,/4 h incertaines/)
 assert.match(draft(),/4 h par mois à couvrir.*4 h dont la récurrence reste à confirmer/)
 b.run('d.t[0][3]=0;d.target=10')
 assert.match(draft(),/4 h par mois à couvrir.*4 h récurrentes/)
 assert.doesNotMatch(draft(),/à confirmer/)
 assert.match(b.get('result').innerHTML,/4 h du poste sans contenu/)
 b.run('d.p[0][1]=6')
 assert.match(draft(),/0 h par mois à couvrir/)
 b.run("d.t.push(['Pic',2,0,1],['Inconnu',3,0,2]);d.p[0][2].push(2,2);d.p[0][1]=2")
 assert.match(draft(),/9 h par mois à couvrir.*4 h récurrentes.*2 h ponctuelles.*3 h dont la récurrence reste à confirmer/)
 console.log('Brouillon OK · récurrence inconnue, confirmée, couverture complète et solde mixte')
 const msg=b.get('message'),copy=b.get('copy')
 const custom=msg.value+' Référence interne fictive.'
 msg.value=custom;msg.oninput()
 b.run('d.p[0][1]=3;update()')
 assert.equal(msg.value,custom)
 assert.equal(b.get('request').hidden,false)
 assert.equal(copy.disabled,true)
 assert.match(b.get('latest').textContent,/8 h par mois à couvrir/)
 b.run("d.p[0][1]='';update()")
 assert.equal(copy.disabled,true)
 assert.equal(msg.value,custom)
 b.run('d.p[0][1]=3;update()')
 assert.equal(copy.disabled,true)
 const copies=[]
 b.ctx.navigator={clipboard:{writeText:async text=>copies.push(text)}}
 await copy.onclick()
 assert.equal(copies.length,0)
 b.ctx.accept=false
 b.get('regenerate').onclick()
 assert.equal(msg.value,custom)
 msg.value=b.get('latest').textContent+' Référence interne fictive.'
 msg.oninput()
 b.get('review').onclick()
 await copy.onclick()
 assert.deepEqual(copies,[msg.value])
 assert(!b.run('JSON.stringify(d)').includes('Référence interne'))
 b.run('update()')
 assert.equal(copy.disabled,false)
 b.run('d.p[0][1]=4;update()')
 assert.equal(copy.disabled,true)
 b.ctx.accept=true
 b.get('regenerate').onclick()
 assert.match(msg.value,/7 h par mois à couvrir/)
 assert(!msg.value.includes('Référence interne'))
 msg.value+=' Annotation';msg.oninput()
 b.run('dirty=false')
 b.ctx.accept=false
 b.run('start(0)')
 assert.match(msg.value,/Annotation/)
 b.ctx.accept=true
 await send(data)
 assert(!msg.value.includes('Annotation'))
 assert(b.get('request').hidden)
 console.log('Retouches, relecture, copie simulée et séparation des dossiers OK')
}
test().catch(e=>{console.error(e);process.exitCode=1})

// Lecture différée des deux formats avec interventions pendant l’attente.
async function repriseDiagnostic(){
 const b=app('besoin.html'), m=app('matrice.html')
 b.ctx.accept=true
 const poste=m.run('JSON.stringify(transferData())')
 const diagnostic=b.run('JSON.stringify(d)')
 const lancer=()=>{
  let fin
  const attente=b.get('file').onchange({target:{files:[{size:100,text:()=>new Promise(resolve=>{fin=resolve})}]}})
  return async texte=>{fin(texte);await attente}
 }
 const photo=()=>b.run('JSON.stringify({d,dirty,draftEdited})')
 for(const [texte,modifier] of [
  [poste,()=>b.get('edit').oninput({target:{dataset:{k:'p:0:1'},value:'17'}})],
  [diagnostic,()=>b.get('decide').oninput({target:{dataset:{},id:'goal',value:'Objectif récent'}})],
  [poste,()=>{b.get('message').value='Annotation privée';b.get('message').oninput()}],
  [diagnostic,()=>b.run('start(2)')]
 ]){
  const finir=lancer()
  modifier()
  const avant=photo(),nb=b.events.length,brouillon=b.get('message').value
  await finir(texte)
  assert.equal(b.events.length,nb,'Confirmation obsolète')
  if(b.run('dirty||draftEdited'))assert.match(b.get('state').textContent,/Import annulé/)
  assert.equal(photo(),avant)
  assert.equal(b.get('message').value,brouillon)
 }
 const ancien=lancer(),recent=lancer()
 await recent(poste)
 const etat=photo()
 assert.equal(b.run('solve(d,0).total'),34)
 assert.equal(b.run('solve(d,2).total'),14)
 assert.match(b.get('message').value,/^Exemple fictif/)
 assert.equal(b.run('JSON.stringify(d.p.map(p=>p.slice(1)))'),JSON.stringify(JSON.parse(poste).team))
 await ancien(diagnostic)
 assert.equal(photo(),etat)
 const obsolete=lancer(),dernier=lancer()
 await dernier(diagnostic)
 const nb=b.events.length
 await obsolete('{')
 assert.equal(b.events.length,nb)
 assert.equal(b.run('JSON.stringify(d)'),diagnostic)
 assert(b.get('imported').hidden)
 console.log('Reprise diagnostic OK · heures, décisions, brouillon, changement de dossier, imports concurrents')
}
repriseDiagnostic().catch(e=>{console.error(e);process.exitCode=1})

// Du bouton de la matrice au lecteur du diagnostic, sans téléchargement externe.
async function fichierPoste(){
 const m=app('matrice.html'),b=app('besoin.html')
 b.ctx.accept=true
 let refus='clic',fichier,nom,crees=0,liberes=0
 Object.assign(m.ctx,{Blob,setTimeout:fn=>fn(),URL:{
  createObjectURL(blob){
   if(refus==='url')throw Error('URL indisponible')
   fichier=blob
   return 'blob:test-'+(++crees)
  },
  revokeObjectURL(){liberes++}
 }})
 m.ctx.document.createElement=()=>({click(){
  if(refus==='clic')throw Error('Téléchargement bloqué')
  nom=this.download
 }})
 const exporter=m.get('transfer').onclick
 const message=()=>m.get('transferStatus').textContent
 m.run('mark()')
 const avant=m.run('JSON.stringify(d)')
 for(refus of ['clic','url']){
  assert.doesNotThrow(exporter)
  assert.match(message(),/impossible/i)
  assert.match(message(),/Cairn-Poste.json/)
  assert.equal(crees,liberes)
  assert.equal(m.run('JSON.stringify(d)'),avant)
  assert(m.run('dirty'))
 }
 refus=''
 exporter()
 assert.equal(nom,'Cairn-Poste.json')
 assert.equal(crees,liberes)
 assert.match(message(),/5 missions/)
 assert.match(message(),/Reprendre/)
 assert.match(message(),/Cairn-Matrice.json/)
 assert(m.run('dirty'))
 const contenu=await fichier.text()
 assert.equal(contenu,m.run('JSON.stringify(transferData())'))
 assert.doesNotMatch(contenu,/Hugo|Léa|Marc|Inès|Assistant commercial/)
 await b.get('file').onchange({target:{files:[fichier]}})
 assert.equal(b.run('solve(d,0).total'),34)
 assert.equal(b.run('solve(d,2).total'),14)
 assert.match(b.get('message').value,/^Exemple fictif/)
 m.run('result();preparePrint()')
 for(const id of ['res','paper']){
  const text=m.get(id).innerHTML.replace(/<[^>]+>/g,'')
  assert.match(text,/34 h par mois à couvrir/)
  assert.match(text,/52 h de besoin mensuel.*18 h.*38 h.*14 h par mois/)
  assert.match(text,/20 h par mois de plus/)
  assert.match(text,/Exemple fictif/)
 }
 for(const id of ['lead','result']){
  const text=b.get(id).innerHTML.replace(/<[^>]+>/g,' ')
  assert.match(text,/Cas fictif.*Heures non couvertes par mois/)
  assert.match(text,/34 h.*34 h.*14 h/)
  assert.match(text,/20 h par mois de plus/)
 }
 assert.match(b.get('appendix').innerHTML,/disponibles par mois/)
 m.run('d.t.forEach(t=>t.train.fill(false));result();preparePrint()')
 assert.doesNotMatch(m.get('paper').innerHTML,/20 h par mois de plus/)
 assert.match(m.get('res').innerHTML,/34 h par mois à couvrir/)
 console.log('Restitutions · 52 h mensuelles, couverture de 18 puis 38 h, reste de 34 puis 14 h')
 m.run('start(true)')
 exporter()
 assert(!m.run('dirty'))
 assert.doesNotMatch(message(),/Cairn-Matrice.json/)
 const n=crees
 m.run('d.t.forEach(t=>t.on=false)')
 exporter()
 assert.equal(crees,n)
 assert.match(message(),/Sélectionnez/)
 console.log('Fichier poste OK · refus URL et clic, reprise du Blob, 34 h puis 14 h, matrice préservée')
}
fichierPoste().catch(e=>{console.error(e);process.exitCode=1})

async function soldeIdentique(){
 const {get,run,ctx}=app('besoin.html')
 const copies=[]
 ctx.navigator={clipboard:{writeText:async text=>copies.push(text)}}
 run(`d={...fresh(-1),role:'ADV',target:'140',t:[['Relances','6','0',0],['Contrôle','6','0',0]],p:[['ADV','6',[2,0]]],decision:'Former au contrôle',gates:[true,true,true,true]};draw()`)
 const edit=(j,v)=>get('edit').oninput({target:{dataset:{k:'m:0:'+j},value:String(v)}})
 const message=get('message'),copy=get('copy'),initial=message.value
 message.value+=' 6 h de Contrôle restent à couvrir.';message.oninput()
 run('update()')
 assert.equal(copy.disabled,false)
 edit(0,2)
 assert(run('d.gates.every(Boolean)'))
 assert(get('changes').hidden)
 assert.equal(run('solve(d,2).left.join()'),'0,6')
 edit(0,0);edit(1,2)
 assert.equal(run('solve(d,2).left.join()'),'6,0')
 assert.equal(run('proposal'),initial)
 assert.equal(copy.disabled,true)
 assert.equal(get('changes').hidden,false)
 assert.match(message.value,/Contrôle/)
 await copy.onclick()
 assert.deepEqual(copies,[])
 assert(run('d.gates.every(x=>!x)'))
 assert.match(get('record').textContent,/À revalider.*Former au contrôle/)
 assert.match(get('ready').textContent,/À revalider/)
 message.value=message.value.replace('Contrôle','Relances');message.oninput()
 assert(copy.disabled)
 get('review').onclick()
 await copy.onclick()
 assert.deepEqual(copies,[message.value])
 for(let g=0;g<4;g++)get('decide').oninput({target:{dataset:{g:String(g)},checked:true}})
 assert.doesNotMatch(get('record').textContent,/À revalider/)
 assert(!copy.disabled)
 console.log('Même solde · permutation, brouillon, relecture et décision imprimable OK')
}
soldeIdentique().catch(e=>{console.error(e);process.exitCode=1})

// Une démonstration ne doit pas devenir une demande commerciale par simple copie.
async function copieExemple(){
 const {get,run,ctx}=app('besoin.html'),copies=[]
 const msg=get('message'),copy=get('copy')
 ctx.accept=true
 ctx.navigator={clipboard:{writeText:async text=>copies.push(text)}}
 for(let i=0;i<4;i++){
  run('start('+i+')')
  get('help').onclick()
  assert.match(msg.value,/^Exemple fictif/)
  assert.equal(get('contact').hidden,true)
  assert.equal(get('demoInfo').hidden,false)
  await copy.onclick()
  assert.equal(copies[i],msg.value)
  assert.equal(copies[i].split('Exemple fictif').length,2)
 }
 msg.value='Texte personnalisé';msg.oninput()
 await copy.onclick()
 assert.match(copies.at(-1),/^Exemple fictif.*Texte personnalisé/s)
 let selected=''
 msg.select=()=>{selected=msg.value}
 ctx.navigator.clipboard.writeText=async()=>{throw Error('refus')}
 msg.value='Version manuelle';msg.oninput()
 await copy.onclick()
 assert.match(selected,/^Exemple fictif.*Version manuelle/s)
 let reject
 ctx.navigator.clipboard.writeText=()=>new Promise((_,fail)=>{reject=fail})
 const pending=copy.onclick()
 run('start(0)')
 selected=''
 reject(Error('refus tardif'))
 await pending
 assert.equal(selected,'')
 run('start(-1);d.t=[["Tâche",10,0,0]];d.p=[["Équipe",2,[2]]];d.role="Essai";draw()')
 get('help').onclick()
 assert.equal(get('contact').hidden,false)
 assert.equal(get('demoInfo').hidden,true)
 assert.match(msg.value,/^Bonjour/)
 assert.doesNotMatch(msg.value,/Exemple fictif/)
 console.log('Copie · quatre exemples, retouches, refus, changement de dossier et diagnostic personnel OK')
}
copieExemple().catch(e=>{console.error(e);process.exitCode=1})
