const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const nodes={},get=id=>nodes[id]??={value:'',querySelectorAll:()=>[],focus(){}}
const html=fs.readFileSync('besoin.html','utf8')
const ctx=vm.createContext({document:{getElementById:get,querySelectorAll:()=>[]},window:{},structuredClone,confirm:()=>true})
const run=s=>vm.runInContext(s,ctx)
run(html.split('<script>')[1].split('</script>')[0])
for(let i=0;i<4;i++){
 run('start('+i+')')
 console.log(get('lead').innerHTML.match(/<h2>(.*?)<\/h2>/)[1],run('[0,1,2].map(m=>solve(d,m).total)'))
 assert(run('valid(JSON.parse(JSON.stringify(d)))'))
}
run("start(-1)")
assert(get('pdf').disabled)
run("start(0);d.p[0][0]='<img>';draw()")
assert(!get('result').innerHTML.includes('<img>'))
assert(!run('valid({})'))
assert.equal(run('solve(fresh(0),2).total'),0)
assert.equal(run('solve(fresh(1),2).by[0]'),143)
assert.equal(run('solve(fresh(2),2).by[0]'),0)
assert.equal(run('solve(fresh(2),2).by[1]'),66)
run('d.t[0][2]=100;update()');assert(get('pdf').disabled)
run('start(1);d.p[0][2][0]=4;update()')
assert(get('lead').innerHTML.includes('Vérifier'))
let x={t:[['a',10,0,1],['b',10,0,0]],p:[['x',10,[2,2]]]}
assert.equal(ctx.solve(x,0).left[0],10)
x.p.push(['y',10,[0,2]])
assert.equal(ctx.solve(x,0).total,0)
let seed=47,rand=n=>(seed=seed*16807%2147483647)%n
for(let test=0;test<500;test++){
 const t=Array.from({length:4},()=>['t',1+rand(10),rand(2),rand(3)]),p=Array.from({length:4},()=>['p',rand(14),t.map(()=>rand(5))])
 for(let m=0;m<3;m++){
  const r=ctx.solve({t,p},m),need=t.map(v=>v[1]-(m?v[2]:0))
  p.forEach((v,i)=>assert(r.use.reduce((a,b)=>a+b[i],0)<=v[1]))
  let best=0
  for(let mask=0;mask<16;mask++){
   let tot=0,cap=0
   t.forEach((_,j)=>{if(mask>>j&1)tot+=need[j]})
   p.forEach(v=>{if(v[2].some((l,j)=>(mask>>j&1)&&([2,3].includes(l)||m===2&&l===1)))cap+=v[1]})
   best=Math.max(best,tot-cap)
  }
  assert.equal(best,r.total)
 }
}
console.log('1500 simulations vérifiées')

// Tester le fichier produit par le bouton et sa reprise, y compris les saisies partielles.
async function sauvegardeDiagnostic(){
 let fichier,clics=0,nettoyage=0,refus=false
 Object.assign(ctx,{Blob,setTimeout:fn=>fn(),URL:{
  createObjectURL:b=>{fichier=b;return 'blob:test'},
  revokeObjectURL:()=>{nettoyage++}
 }})
 ctx.document.createElement=()=>({click(){if(refus)throw Error('refus');clics++}})
 const sauver=get('save').onclick
 const ouvrir=f=>get('file').onchange({target:{files:[f]}})
 run("start(0);d.target='1.4e2';d.t[0][1]='1E+2';d.p[0][1]='.5e2';modified()")
 assert.equal(run('issue()'),'')
 const avant=run('JSON.stringify(d)')
 sauver()
 ctx.exporte=JSON.parse(await fichier.text())
 assert(run('valid(exporte)'),'Export impossible à relire')
 run('start(-1)')
 await ouvrir(fichier)
 assert.equal(run('JSON.stringify(d)'),avant)
 run("start(-1);d.goal='é'.repeat(500);d.decision='A'.repeat(900);modified()")
 get('message').value='Note privée'
 get('message').oninput()
 sauver()
 assert(!run('dirty')&&run('draftEdited'))
 assert(!/Note privée/.test(await fichier.text()))
 const partiel=run('JSON.stringify(d)')
 run('start(1)')
 await ouvrir(fichier)
 assert.equal(run('JSON.stringify(d)'),partiel)
 for(const valeur of ['1e999','0x10','1'.repeat(21)]){
  ctx.valeur=valeur
  run('d.target=valeur;modified()')
  sauver()
  assert(run('dirty'))
  assert.equal(clics,2)
 }
 run("d.target='140';d.goal+='X'")
 sauver()
 assert(run('dirty'))
 assert.equal(clics,2)
 run("d.goal='Fictif'")
 refus=true
 sauver()
 assert(run('dirty'))
 assert.match(get('state').textContent,/impossible/i)
 assert.equal(nettoyage,3)
 refus=false
 sauver()
 assert.equal(clics,3)
 assert(!run('dirty'))
 const ancien=JSON.parse(await fichier.text())
 ancien.message='Note privée ajoutée au fichier'
 await ouvrir(new Blob([JSON.stringify(ancien)]))
 assert(!run('Object.hasOwn(d,"message")'))
 sauver()
 assert(!/Note privée/.test(await fichier.text()))
 let focus=false
 ctx.document.querySelectorAll=()=>[{validity:{badInput:true},focus(){focus=true}}]
 run('modified()')
 sauver()
 assert(focus&&run('dirty'))
 assert.equal(clics,4)
 console.log('Diagnostic OK · notation scientifique, limites, reprise partielle, confidentialité et échec du clic')
}
sauvegardeDiagnostic().catch(e=>{console.error(e);process.exitCode=1})
