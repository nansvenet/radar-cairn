const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const nodes={},get=id=>nodes[id]??={value:'',scrollIntoView(){},dataset:{}}
const html=fs.readFileSync('integration.html','utf8')
const ctx=vm.createContext({crypto:require('node:crypto').webcrypto,document:{getElementById:get},location:{hash:'#axes=6,0'},window:{},confirm:()=>true})
const run=s=>vm.runInContext(s,ctx)
run(html.split('<script>')[1].split('</script>')[0])
assert(get('cal').disabled)
assert.match(get('timeline').innerHTML,/horaires/)
get('demo').onclick()
assert.equal(run('steps.length'),9)
assert.equal(run('dateAt(-7)'),'2027-01-04')
assert.equal(run('dateAt(90)'),'2027-04-12')
assert.equal(run('dateAt(0)'),'2027-01-11')
assert.equal(run('calendar().split("BEGIN:VEVENT").length'),10)
assert(!run('calendar()').includes('Camille'))
function agenda(){
 const ids=()=>run('calendar()').match(/^UID:.+$/gm)
 const initial=ids()
 assert.equal(new Set(initial).size,9)
 assert.deepEqual(ids(),initial,'Identifiants modifiés au deuxième export')
 run('notes[7]="NOTE_INTERNE";globalThis.plan=JSON.stringify(state())')
 get('clear').onclick()
 get('demo').onclick()
 assert(ids().every(id=>!initial.includes(id)))
 run('restore(JSON.parse(plan))')
 assert.deepEqual(ids(),initial)
 get('start').value='2027-01-18'
 get('start').oninput()
 run('download=(name,content)=>globalThis.icsExport=content')
 get('cal').onclick()
 const ics=ctx.icsExport
 assert.match(get('mail').textContent,/^Exemple fictif/)
 assert.equal(ics.match(/^SUMMARY:\[Exemple fictif\] Cairn /gm)?.length,9)
 assert.deepEqual(ids(),initial)
 assert.match(ics,/DTSTART;VALUE=DATE:20270118/)
 assert.equal(ics.match(/^SEQUENCE:1$/gm).length,9)
 assert.doesNotMatch(ics,/Camille|Alex|Sam|NOTE_INTERNE|rapprochement|ATTENDEE|ORGANIZER/)
 run('restore(JSON.parse(JSON.stringify(state())))')
 assert.deepEqual(ids(),initial)
 assert.match(run('calendar()'),/SEQUENCE:1/)
 run('const old=JSON.parse(plan);delete old.agendaId;delete old.sequence;restore(old)')
 assert(ids().every(id=>!initial.includes(id)))
 assert.deepEqual(ids(),ids())
 assert.throws(()=>run('restore({...old,agendaId:"Camille"})'))
 assert.throws(()=>run('restore({...old,sequence:-1})'))
 console.log('Agenda OK • 9 identifiants stables, report, nouveau plan, ancien JSON et confidentialité')
}
agenda()
{
 get('demo').onclick()
 tick('0_0')
 get('timeline').oninput({target:{dataset:{note:'7'},value:'TEMOIN_PRIVE_CAMILLE'}})
 const ids=()=>run('calendar()').match(/^UID:.+$/gm)
 const initial=ids()
 assert.equal(get('person').readOnly,true,'Changement de personne sans choix explicite')
 get('correct').onclick()
 assert.equal(get('person').readOnly,false)
 get('person').value='Morgan'
 get('person').oninput()
 get('person').onblur()
 assert.equal(get('person').readOnly,true)
 get('start').value='2027-01-18'
 get('start').oninput()
 assert.deepEqual(ids(),initial)
 assert.equal(get('progress').value,1)
 assert.equal(run('notes[7]'),'TEMOIN_PRIVE_CAMILLE')
 const before=run('JSON.stringify(state())')
 ctx.confirm=()=>false
 get('clear').onclick()
 assert.equal(run('JSON.stringify(state())'),before)
 ctx.confirm=()=>true
 get('clear').onclick()
 assert.equal(get('person').readOnly,false)
 assert.equal(get('progress').value,0)
 assert.equal(run('Object.keys(notes).length'),0)
 assert.equal(run('Object.keys(done).length'),0)
 assert.equal(run('sample'),false)
 assert.match(get('mail').textContent,/^Bonjour /)
 assert.doesNotMatch(get('intro').innerHTML,/Exemple fictif/)
 assert.equal(run('sequence'),0)
 assert(!get('timeline').innerHTML.includes('TEMOIN_PRIVE_CAMILLE'))
 get('start').value='2027-01-18'
 get('start').oninput()
 assert.equal(ids().length,9)
 assert.equal(run('calendar()').match(/^SUMMARY:Cairn /gm).length,9)
 assert(ids().every(id=>!initial.includes(id)))
 console.log('Cairn 90 · correction, report, annulation et nouvel accueil sans historique OK')
}
get('demo').onclick()
assert(run('calendar().split("\\r\\n").every(s=>unescape(encodeURIComponent(s)).length<=75)'))
run("notes[0]='PRIVE';done['0_1']=true;restore(JSON.parse(JSON.stringify(state())))")
assert.equal(get('progress').value,1)
assert.match(get('timeline').innerHTML,/PRIVE/)
assert(!get('sheet').innerHTML.includes('PRIVE'))
for(let i=0;i<7;i++){run('selected=['+i+'];render()');assert(get('timeline').innerHTML.includes(run('axes['+i+'][1]')))}
get('mission').value='<script>';run('render()');assert(!get('intro').innerHTML.includes('<script>'))
assert.throws(()=>run('restore({})'))
console.log('Cairn 90 OK')

// Scénario fictif : remplacer la disponibilité par la coopération.
get('demo').onclick()
function theme(value,checked){
 const target={value:String(value),checked}
 get('themes').onchange({target})
 return target.checked
}
function tick(key){get('timeline').onchange({target:{dataset:{key},checked:true}})}
for(const k of ['0_0','0_a6','7_a6','30_a6','7_a0'])tick(k)
get('timeline').oninput({target:{dataset:{note:'7'},value:'Note privée du bilan'}})
assert.equal(get('progress').value,5)
ctx.confirm=()=>false
assert.equal(theme(6,false),true)
assert.equal(get('progress').value,5)
assert.equal(run('selected.join()'),'6,0')
ctx.confirm=()=>true
theme(6,false)
assert.equal(get('progress').value,2)
assert.equal(get('progress').max,24)
theme(4,true)
assert.equal(get('progress').max,27)
run('download=(name,content)=>globalThis.fichier=content')
get('save').onclick()
const saved=JSON.parse(ctx.fichier)
assert.deepEqual(saved.selected,[0,4])
assert.deepEqual(saved.done,{'0_0':true,'7_a0':true})
assert.equal(saved.notes[7],'Note privée du bilan')
assert(!get('mail').textContent.includes(saved.notes[7]))
assert(!get('sheet').innerHTML.includes(saved.notes[7]))
assert(!run('calendar()').includes(saved.notes[7]))
// Ancien export contenant des données devenues invisibles.
saved.done['7_a6']=true
saved.notes['999']='Note hors plan'
ctx.ancien=JSON.stringify(saved)
run('restore(JSON.parse(ancien))')
assert.equal(run('notes[999]'),undefined)
assert.equal(run('done["7_a6"]'),undefined)
theme(4,false)
theme(6,true)
assert.equal(get('progress').value,2)
assert.equal(run('notes[7]'),'Note privée du bilan')
assert.match(get('timeline').innerHTML,/Note privée du bilan/)
console.log('Retrait annulé, remplacement, export, reprise et notes par étape OK')
async function reprise(){
 get('clear').onclick()
 const target={files:[{size:ctx.fichier.length,text:async()=>ctx.fichier}],value:'plan.json'}
 await get('file').onchange({target})
 assert.equal(target.value,'')
 assert.deepEqual(JSON.parse(run('JSON.stringify(state())')),JSON.parse(ctx.fichier))
 assert.equal(get('progress').value,2)
 let copied='',filename=''
 ctx.navigator={clipboard:{writeText:async text=>{copied=text}}}
 await get('copy').onclick()
 assert.match(copied,/^Exemple fictif.*Ne pas envoyer\n\nBonjour Camille/)
 assert.doesNotMatch(copied,/Note privée/)
 ctx.download=name=>{filename=name}
 get('cal').onclick()
 assert.equal(filename,'Cairn90-exemple.ics')
 get('save').onclick()
 assert.match(filename,/^Cairn90-exemple-.*[.]json$/)
 let focus=''
 get('themes').querySelector=selector=>({focus:()=>{focus=selector}})
 ctx.confirm=()=>assert.fail('Pas de confirmation pour un thème sans action cochée')
 theme(4,false)
 assert.equal(focus,'input[value="4"]')
 let fail
 ctx.navigator.clipboard.writeText=()=>new Promise((_,reject)=>{fail=reject})
 const pending=get('copy').onclick()
 ctx.confirm=()=>true
 get('clear').onclick()
 const status=get('status').textContent
 fail(Error('refus tardif'))
 await pending
 assert.equal(get('status').textContent,status)
 get('start').value='2027-01-11'
 get('start').oninput()
 get('cal').onclick()
 assert.equal(filename,'Cairn90.ics')
 console.log('Message, neuf événements, fichiers fictifs et changement de plan pendant la copie OK')
 console.log('Réouverture JSON par le gestionnaire de fichier et retour du focus simulés OK')
}
reprise().then(importsConcurrents).then(datesPlan).catch(error=>{console.error(error);process.exitCode=1})

async function importsConcurrents(){
 let alerts=0,prompts=0
 ctx.alert=()=>alerts++
 ctx.confirm=()=>{prompts++;return true}
 const snapshot=()=>run('JSON.stringify(state())')
 const fichier=person=>{
  const plan=JSON.parse(snapshot())
  plan.fields.person=person
  plan.notes={7:'Note '+person}
  return JSON.stringify(plan)
 }
 const ouvrir=()=>{
  let finish
  const target={files:[{size:1000,text:()=>new Promise(resolve=>{finish=resolve})}],value:'test.json'}
  const pending=get('file').onchange({target})
  assert.equal(target.value,'')
  return value=>{finish(value);return pending}
 }
 const first=ouvrir(),last=ouvrir()
 await last(fichier('Morgan'))
 const latest=snapshot()
 await first(fichier('Camille'))
 assert.equal(snapshot(),latest,'Le premier fichier a remplacé le dernier plan choisi')
 assert.doesNotMatch(get('timeline').innerHTML,/Note Camille/)
 const obsolete=ouvrir(),next=ouvrir()
 await next(fichier('Alex'))
 await obsolete('{')
 assert.equal(alerts,0)
 const prior=ouvrir(),bad=ouvrir()
 await bad('{')
 await prior(fichier('Camille'))
 assert.equal(alerts,1)
 assert.equal(get('person').value,'Alex')
 for(const change of [
  ()=>{get('role').value='Atelier';get('role').oninput()},
  ()=>tick('0_0'),
  ()=>get('timeline').oninput({target:{dataset:{note:'7'},value:'Suivi à garder'}}),
  ()=>theme(2,true),
  ()=>get('demo').onclick(),
  ()=>get('clear').onclick()
 ]){
  const done=ouvrir()
  change()
  const before=snapshot(),count=prompts
  await done(fichier('Camille'))
  assert.equal(snapshot(),before)
  assert.equal(prompts,count)
  if(run('dirty'))assert.match(get('status').textContent,/Ouverture annulée/)
 }
 assert.equal(alerts,1)
 assert.equal(get('person').value,'')
 await ouvrir()(fichier('Sam'))
 assert.equal(get('person').value,'Sam')
 tick('0_0')
 const kept=snapshot(),count=prompts
 ctx.confirm=()=>{prompts++;return false}
 await ouvrir()(fichier('Morgan'))
 assert.equal(prompts,count+1)
 assert.equal(snapshot(),kept)
 console.log('Cairn 90 · lectures inversées, fichier invalide, six changements et reprise OK')
}

async function datesPlan(){
 let prompts=0,alerts=[],exports=[]
 ctx.confirm=()=>{prompts++;return true}
 ctx.alert=msg=>alerts.push(msg)
 ctx.download=(name,text)=>exports.push([name,text])
 const photo=()=>run('JSON.stringify(state())')
 const before=photo(),plan=JSON.parse(before)
 plan.fields.person='Autre accueil'
 const open=async date=>{
  plan.fields.start=date
  await get('file').onchange({target:{files:[{size:900,text:async()=>JSON.stringify(plan)}]}})
 }
 for(const date of ['2027-02-29','2028-04-31','2027-13-01','1999-12-31','2100-01-01','01/02/2027']){
  await open(date)
  assert.equal(photo(),before,'Plan remplacé pour '+date)
  assert(run('dirty'))
  assert.match(alerts.pop(),/date d’arrivée/)
  assert.equal(prompts,0)
 }
 for(const date of ['2000-01-01','2099-12-31','2028-02-29','']){
  await open(date)
  assert.equal(get('start').value,date)
  assert.equal(get('cal').disabled,!date)
  assert.equal(run('dateAt(0)'),date)
 }
 assert.equal(prompts,1)
 assert.equal(alerts.length,0)
 for(const [value,badInput] of [['2100-01-01',false],['',true]]){
  Object.assign(get('start'),{value,validity:{badInput}})
  get('start').oninput()
  get('save').onclick()
  assert.equal(exports.length,0)
  assert(get('cal').disabled)
  assert(run('dirty'))
 }
 get('start').validity.badInput=false
 get('start').oninput()
 get('save').onclick()
 assert.equal(JSON.parse(exports[0][1]).fields.start,'')
 console.log('Dates Cairn 90 · six refus sans remplacement, bornes, année bissextile et brouillon sans date OK')
}

// Tester le téléchargement lui-même avec un navigateur simulé et de vrais Blob.
async function exportsPlan(){
 const fields={},el=id=>fields[id]??={value:'',scrollIntoView(){}}
 let failure,blob,created=0,removed=0,revoked=0
 const document={getElementById:el,body:{appendChild(){}},createElement:()=>({
  click(){if(failure==='clic')throw Error('refus')},remove(){removed++}
 })}
 const env=vm.createContext({document,location:{hash:''},window:{},crypto:ctx.crypto,Blob,
  URL:{createObjectURL(data){if(failure==='url')throw Error('URL');blob=data;return 'blob:'+ ++created},
   revokeObjectURL(){revoked++}},setTimeout:fn=>fn()})
 const execute=s=>vm.runInContext(s,env)
 execute(html.split('<script>')[1].split('</script>')[0])
 el('demo').onclick()
 el('timeline').oninput({target:{dataset:{note:'7'},value:'NOTE_INTERNE'}})
 const initial=execute('JSON.stringify(state())')
 for(const [button,status] of [['cal','status'],['save','saveStatus']]){
  for(failure of ['url','clic']){
   assert.doesNotThrow(el(button).onclick)
   assert.match(el(status).textContent,/impossible/i)
   assert.equal(execute('JSON.stringify(state())'),initial)
   assert.equal(created,revoked)
   let warned=false
   env.window.onbeforeunload({preventDefault(){warned=true}})
   assert(warned)
  }
  failure=''
  el(button).onclick()
  assert.match(el(status).textContent,/téléchargements/i)
  assert.equal(created,revoked)
  if(button==='cal'){
   assert(execute('dirty'))
   assert.doesNotMatch(await blob.text(),/NOTE_INTERNE/)
   assert.equal((await blob.text()).match(/^UID:/gm).length,9)
  }else{
   assert(!execute('dirty'))
   assert.equal(await blob.text(),initial)
  }
 }
 assert.equal(removed,created)
 console.log('Cairn 90 · quatre erreurs JSON/ICS, nettoyage, alerte de fermeture et reprise OK')
}
exportsPlan().catch(error=>{console.error(error);process.exitCode=1})

// L’impression directe doit rester partageable, même après un plan interne.
{
 const els={},el=id=>els[id]??={value:'',dataset:{},scrollIntoView(){}}
 const classes=new Set()
 const env=vm.createContext({document:{getElementById:el,body:{classList:{
  toggle:(key,on)=>on?classes.add(key):classes.delete(key),remove:key=>classes.delete(key)
 }}},window:{},location:{hash:''},crypto:ctx.crypto})
 const exec=s=>vm.runInContext(s,env)
 exec(html.split('<script>')[1].split('</script>')[0])
 el('demo').onclick()
 el('timeline').oninput({target:{dataset:{note:'7'},value:'NOTE_INTERNE'}})
 const initial=exec('JSON.stringify(state())')
 assert.match(html,/body:not\(\.managerPrint\) #timeline\{display:none!important\}/)
 assert.match(html,/body\.managerPrint #sheet\{display:none!important\}/)
 let expected=false,blocked=false
 env.window.print=()=>{
  assert.equal(classes.has('managerPrint'),expected)
  assert.doesNotMatch(el('intro').innerHTML+el('sheet').innerHTML,/NOTE_INTERNE/)
  assert.match(el('sheet').innerHTML,/J\+90/)
  assert.match(el('timeline').innerHTML,/NOTE_INTERNE/)
  if(blocked)throw Error('refus')
 }
 for(const button of ['print','welcome','print','welcome']){
  expected=button==='print'
  el(button).onclick()
  env.window.onafterprint()
  assert(!classes.has('managerPrint'))
 }
 blocked=expected=true
 el('print').onclick()
 assert.match(el('status').textContent,/impossible/i)
 assert(!classes.has('managerPrint'))
 assert.equal(exec('JSON.stringify(state())'),initial)
 assert(exec('dirty'))
 console.log('Cairn 90 · impression directe, alternance, refus et notes internes OK')
}
