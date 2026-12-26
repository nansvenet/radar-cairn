const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const nodes={},get=id=>nodes[id]??={value:'',scrollIntoView(){},dataset:{}}
const html=fs.readFileSync('integration.html','utf8')
const ctx=vm.createContext({document:{getElementById:get},location:{hash:'#axes=6,0'},window:{},confirm:()=>true})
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
 let focus=''
 get('themes').querySelector=selector=>({focus:()=>{focus=selector}})
 ctx.confirm=()=>assert.fail('Pas de confirmation pour un thème sans action cochée')
 theme(4,false)
 assert.equal(focus,'input[value="4"]')
 console.log('Réouverture JSON par le gestionnaire de fichier et retour du focus simulés OK')
}
reprise().catch(error=>{console.error(error);process.exitCode=1})
