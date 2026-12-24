const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const nodes={},get=id=>nodes[id]??={checked:false,value:'',focus(){},showModal(){},close(){}}
const html=fs.readFileSync('matrice.html','utf8'),events={}
const ctx=vm.createContext({document:{getElementById:get,querySelectorAll:()=>[],querySelector:get,addEventListener:(k,fn)=>events[k]=fn},window:{scrollTo(){},print(){}},confirm:()=>true})
const run=s=>vm.runInContext(s,ctx)
run(html.split('<script>')[1].split('</script>')[0])
assert(run('valid(JSON.parse(JSON.stringify(d)))'))
assert.equal(run('selected().length'),5)
run('show(1);show(2);printAll()')
console.log(run('calc()'))
assert(run('calc().later.use.every(row=>!row[0])'))
assert(run('calc().later.total<calc().now.total'))
assert(get('paper').innerHTML.includes('Hugo'))
for(let n=0;n<5;n++){
 events.click({target:{closest:()=>({dataset:{cell:'0,1'}})}})
 events.click({target:{closest:()=>({dataset:{value:String(n)}})}})
 assert.equal(run('d.t[0].v[1]'),n)
}
run('start(false)')
assert.equal(run('calc()'),null)
for(let i=0;i<6;i++){get('bank').value=i;get('insert').onclick();get('insert').onclick()}
assert.equal(run('d.t.length'),62)
assert(run('d.t.every(t=>t.v.every(n=>n===0))'))
assert(!run('valid({})'))
console.log('OK')
