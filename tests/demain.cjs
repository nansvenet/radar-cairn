const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const nodes={},get=id=>nodes[id]??={value:'',validity:{valid:true},close(){},showModal(){}}
const html=fs.readFileSync('demain.html','utf8')
const ctx=vm.createContext({document:{getElementById:get},location:{origin:'file:'},confirm:()=>true})
const run=s=>vm.runInContext(s,ctx)
run(html.split('<script>')[1].split('</script>')[0])
assert.equal(get('focus').textContent,'Saisie des factures')
assert.equal(run('net(data.rows[0],1)'),54)
assert.equal(run('net(data.rows[4],2)'),0)
assert.equal(run('net(data.rows[3],0)'),-8.25)
for(let i=0;i<4;i++){run('reset('+i+')');assert(run('valid(JSON.parse(JSON.stringify(data)))'))}
run('openTask(0)')
get('title').value='Courrier'
get('hours').value='20'
get('rate').value='50'
get('form').onsubmit({preventDefault(){}})
assert.equal(run('net(data.rows[0],1)'),22.5)
assert.equal(run('valid({...data,choice:99})'),false)
get('pick').value='0'
for(let [i,x] of [500,300,50,2,3,1,10,0,0,0].entries())get('m'+i).value=String(x)
get('metrics').oninput()
assert.match(get('verdict').textContent,/Suspendre/)
get('m5').value='0';get('metrics').oninput()
assert.match(get('verdict').textContent,/qualité a baissé/)
get('m4').value='1';get('metrics').oninput()
assert.match(get('verdict').textContent,/encourageant/)
// Atelier vélo fictif. La demande de précision envoyée compte comme traitée.
function bilan(valeurs){
 run('data.numbers='+JSON.stringify(valeurs.map(String))+';render()')
 get('metrics').oninput()
 return get('verdict').textContent
}
const ancien=[18,10,0,0,0,0]
run("data.numbers=[18,10,0,0,0,0].map(String);render()")
assert(run("valid(data)"))
assert.equal(get("m6").value,"")
assert.doesNotMatch(bilan(ancien),/encourageant|Solde mesuré/)
assert(run('valid(data)'))
assert.match(bilan([...ancien,4,0,1,1]),/en attente/)
assert.doesNotMatch(get('verdict').textContent,/encourageant|8 min/)
assert.match(bilan([...ancien,4,1,1,1]),/en attente/)
assert.match(bilan([...ancien,4,5,0,0]),/Vérifiez/)
assert.match(bilan([...ancien,0,0,0,0]),/Vérifiez/)
assert.match(bilan([18,18,0,0,0,0,4,0,0,1]),/Aucun gain/)
assert.match(bilan([18,10,0,0,0,1,4,0,1,1]),/Suspendre/)
assert.match(bilan([18,10,0,0,1,1]),/Suspendre/)
assert.match(bilan([18,10,0,0,0,1,4,0,0,0]),/Vérifiez/)
assert.match(bilan([18,12,0,0,0,0,4,0,0,1]),/6 min.*encourageant/)
assert(run('valid(JSON.parse(JSON.stringify(data)))'))
assert.equal(run('valid({...data,numbers:data.numbers.concat("0")})'),false)
console.log('Atelier vélo fictif · lots, corrections, erreurs et reprise OK')
get('remove').onclick()
assert(get('actions').hidden)
run('reset(0)')
console.log(run('factors.map((_,i)=>sum(r=>net(r,i)))'))
