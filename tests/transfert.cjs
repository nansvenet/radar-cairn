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
 assert(b.run('dirty&&d.t.every(t=>t[3]===2)&&d.example>=0&&valid(d)'))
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
  await send(m.run('transferData()'))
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
}
test().catch(e=>{console.error(e);process.exitCode=1})
