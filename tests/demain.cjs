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
for(let [i,x] of [500,300,50,2,3,1].entries())get('m'+i).value=String(x)
get('metrics').oninput()
assert.match(get('verdict').textContent,/Suspendre/)
get('m5').value='0';get('metrics').oninput()
assert.match(get('verdict').textContent,/qualité a baissé/)
get('m4').value='1';get('metrics').oninput()
assert.match(get('verdict').textContent,/encourageant/)
get('remove').onclick()
assert(get('actions').hidden)
run('reset(0)')
console.log(run('factors.map((_,i)=>sum(r=>net(r,i)))'))
