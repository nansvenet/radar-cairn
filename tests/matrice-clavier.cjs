const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const html=fs.readFileSync('matrice.html','utf8')
const nodes=new Map(),events={}
let focus='',scroll='',renders=0
function get(id){
 if(!nodes.has(id))nodes.set(id,{
  checked:false,focus(){focus=id},scrollIntoView(){scroll=id},
  setAttribute(k,v){this[k]=v},close(){},showModal(){},
  set innerHTML(x){this.html=x;if(id==='table')renders++},get innerHTML(){return this.html}
 })
 return nodes.get(id)
}
const ctx=vm.createContext({document:{getElementById:get,querySelectorAll:()=>[],querySelector:get,addEventListener:(k,fn)=>events[k]=fn},window:{scrollTo(){}}})
const run=s=>vm.runInContext(s,ctx)
run(html.split('<script>')[1].split('</script>')[0])
const key=(cell,key,opts={})=>{
 let handled=false
 events.keydown({target:{dataset:{cell}},key,preventDefault(){handled=true},...opts})
 return handled
}
const at=cell=>'[data-cell="'+cell+'"]'
assert(html.includes('href="#afterGrid"')&&html.includes('id="afterGrid"'))
const initial=renders
for(const [from,k,to] of [['1,1','ArrowRight','1,2'],['1,2','ArrowLeft','1,1'],['1,2','ArrowDown','2,2'],['2,2','ArrowUp','1,2'],['2,2','Home','2,0'],['2,0','End','2,3']]){
 assert(key(from,k));assert.equal(focus,at(to));assert.equal(scroll,focus)
}
assert(key('2,3','ArrowRight'));assert.equal(focus,at('2,3'))
get('filter').checked=true
key('1,1','ArrowDown');assert.equal(focus,at('4,1'))
key('4,1','ArrowUp');assert.equal(focus,at('1,1'))
assert(run('d.t[1].train[1]'))
for(const [k,opts] of [['Enter',{}],['Tab',{}],['4',{altKey:true}],['1',{ctrlKey:true}],['2',{metaKey:true}],['3',{isComposing:true}],['ArrowUp',{shiftKey:true}]]){
 assert(!key('1,1',k,opts))
}
assert(!key(undefined,'4'))
key('1,1','4',{shiftKey:true})
assert(!run('d.t[1].train[1]'))
assert.equal(run('calc().now.total'),18)
assert.match(get(at('1,1'))['aria-label'],/Hugo.*Autonome/)
assert.match(get('levelStatus').textContent,/Autonome/)
assert.equal(renders,initial)
key('1,1','0')
assert.match(get('counter').textContent,/47 \/ 48/)
assert.match(get('board').innerHTML,/Vérifier avec Hugo/)
assert.equal(run('calc().now.total'),34)
const click=data=>events.click({target:{closest:()=>({dataset:data})}})
click({cell:'1,1'});click({value:'2'})
assert.equal(focus,at('1,1'));assert.equal(run('d.t[1].v[1]'),2)
assert.equal(renders,initial)
get('filter').checked=false
run("d.p=Array.from({length:40},(_,i)=>['P'+i,'0','0']);d.t=Array.from({length:120},(_,i)=>task('T'+i));draw()")
const large=renders
for(let i=0;i<120;i++)key(i+',39',String(1+i%4))
assert.equal(renders,large)
assert.match(get('counter').textContent,/120 \/ 4800/)
assert.equal(run('d.t[119].v[39]'),4)
console.log('Navigation, filtre, choix, disponibilité et 120 saisies sans reconstruction OK')
