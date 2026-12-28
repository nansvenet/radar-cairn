const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const nodes={},get=id=>nodes[id]??={checked:false,value:''}
const html=fs.readFileSync('matrice.html','utf8')
const ctx=vm.createContext({document:{getElementById:get,querySelectorAll:()=>[],addEventListener(){}},window:{scrollTo(){},print(){}}})
const run=s=>vm.runInContext(s,ctx)
run(html.split('<script>')[1].split('</script>')[0])
for(const [size,count,long] of [[1,0,false],[4,12,false],[7,13,false],[8,14,false],[40,120,false],[40,120,true]]){
 Object.assign(ctx,{size,count,long})
 run(`start(false);d.p=Array.from({length:size},(_,i)=>['P'+i+(long?'Z'.repeat(45):''),'140','120']);d.job='<interne>';d.t=Array.from({length:count},(_,j)=>({...task('T'+j+(long?'X'.repeat(96):'')),on:j%5===0,h:'5',v:d.p.map((p,i)=>(j+i)%5)}))`)
 const initial=run('JSON.stringify(d)')
 run('preparePrint()')
 const sheets=[...get('paper').innerHTML.matchAll(/<table class="matrixPrint">([\s\S]*?)<\/table>/g)]
 assert.equal(sheets.length,Math.ceil(size/7)*run('printRanges().length'))
 const cells=new Set()
 for(const [,body] of sheets){
  assert(body.includes('&lt;interne&gt;')&&body.includes('Mission du poste')&&body.includes('Non renseigné'))
  const people=Array.from(body.matchAll(/<th scope="col">P(\d+)/g),m=>Number(m[1]))
  assert(people.length>0&&people.length<=7)
  const rows=[...body.matchAll(/<th scope="row"><b>(\d+)( ✓)?<\/b> · T(\d+)[^<]*<\/th>(.*?)<\/tr>/g)]
  assert(rows.length<=13)
  for(const [,num,selected,id,values] of rows){
   assert.equal(+num,+id+1)
   assert.equal(!!selected,+id%5===0)
   const levels=[...values.matchAll(/class="dot c(\d)"/g)]
   assert.equal(levels.length,people.length)
   people.forEach((p,i)=>{
    const key=p+':'+id
    assert(!cells.has(key));cells.add(key)
    assert.equal(+levels[i][1],(p+Number(id))%5)
   })
  }
 }
 assert.equal(cells.size,size*count)
 assert.equal(run('JSON.stringify(d)'),initial)
 console.log(size,count,long?'long':'court',sheets.length,'tableaux',cells.size,'cases')
}
run("start(true);d.t[0].name='SECRET HORS POSTE';printAll(true);window.onbeforeprint()")
let part=get('paper').innerHTML
assert(!part.includes('SECRET HORS POSTE')&&!part.includes('Capacité mensuelle')&&!part.includes('Continuité du travail'))
assert.equal(part.split('scope="row"').length-1,5)
run('window.onafterprint();window.onbeforeprint()')
assert(get('paper').innerHTML.includes('SECRET HORS POSTE'))
console.log('Impression limitée aux tâches cochées puis retour au rapport complet OK')
// Une même mission, quarante hypothèses, sept heures disponibles à répartir.
run(`start(false);d.p=Array.from({length:40},(_,i)=>['P'+i+'<test>'+'Z'.repeat(38),'140',i<7?'139':'140']);
 d.t=[{...task('Relances <PME>'+'X'.repeat(80)),on:true,h:'10',v:d.p.map(()=>3),train:d.p.map(()=>true)}];
 preparePrint()`)
function charge(source){
 const table=source.match(/<table class="allocation">([\s\S]*?)<\/table>/)
 assert(table,'Tableau de charge manquant')
 assert.match(table[1],/<thead>.*Relances &lt;PME&gt;.*Aujourd’hui.*Après progression.*<\/thead>/)
 const rows=table[1].match(/<tbody>(.*)<\/tbody>/)[1].split('</tr>').filter(Boolean)
 assert.equal(rows.length,40)
 rows.forEach((row,i)=>{
  assert(row.includes('P'+i+'&lt;test&gt;'+'Z'.repeat(38)))
  assert(row.includes('Autonomie simulée'))
  assert(row.endsWith('<td>0 h</td><td>'+(i<7?1:0)+' h</td>'))
 })
 assert.match(table[1],/Reste à couvrir.*<td>10 h<\/td><td>3 h<\/td>/)
}
charge(run('analysisHTML()'))
charge(get('paper').innerHTML)
run('d.t[0].v[0]=4;d.t[0].train[0]=false')
assert.match(run('analysisHTML()'),/Z<\/th><td>1 h<\/td><td>1 h<\/td>/)
console.log('Charge · 40 lignes, 7 h projetées, 3 h restantes, noms échappés et cas mixte OK')
// Le bilan du poste distingue les progressions des autonomies acquises.
run('d.t[0].v[0]=3;d.t[0].train[0]=true')
const before=run('JSON.stringify(d)')
const all=run('report(true)')
assert.equal((all.match(/&lt;test&gt;/g)||[]).length,40,'Une seule mention par personne dans le bilan du poste')
assert.match(all,/<thead>.*Relances &lt;PME&gt;.*Aucun relais autonome confirmé.*<\/thead>/)
assert.equal((all.match(/<th scope="row">Progression simulée/g)||[]).length,8)
assert(!all.includes('<input'))
assert.equal((run('report(false)').match(/data-train=/g)||[]).length,40)
assert.equal(run('JSON.stringify(d)'),before)
run(`d.t[0].v.splice(0,5,4,0,1,2,3);d.t[0].train.fill(false,0,5);d.t.push({...task('HORS POSTE'),on:false})`)
const mixed=run('report(true)')
assert(!mixed.includes('HORS POSTE'))
for(const [i,label] of ['Autonome','À renseigner','Aucune compétence constatée','Formation nécessaire','À approfondir','Progression simulée'].entries()){
 const row=mixed.split('</tr>').find(s=>s.includes('P'+i+'&lt;test&gt;'))
 assert(row.includes(label),label)
}
assert(mixed.includes('Une seule personne autonome'))
assert(!run('report(false)').includes('valider les résultats avec P0'))
console.log('Futur poste · 40 noms uniques, six groupes et écran interactif préservé')
run("start(false);d.p=[['Test A','140','140'],['Test B','140','100']];d.t=[{...task('Relances'),on:true,v:[4,3],train:[false,true]}];preparePrint()")
const small=run('report(true)')
assert(!small.includes('skillsPrint'))
assert.equal(small.split('Test B').length,2)
assert(small.includes('Test B (progression simulée)'))
assert(get('paper').innerHTML.includes(small))
assert(run('report(false)').includes('data-train="0,1" checked'))
console.log('Petite équipe · rapport compact et hypothèse cochée OK')
