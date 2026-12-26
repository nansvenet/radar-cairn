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
