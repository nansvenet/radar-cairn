const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const html=fs.readFileSync('delegation.html','utf8')
const nodes={}, noop=()=>{}
function node(id){return nodes[id]??={value:'',add:noop,setAttribute:noop,scrollIntoView:noop,focus:noop,addEventListener:noop}}
const ctx={document:{getElementById:node,querySelector:node,querySelectorAll:()=>[]},Option:function(){},confirm:()=>true}
vm.runInNewContext(html.split('<script>')[1].split('</script>')[0],ctx)
for(let k of vm.runInNewContext('keys',ctx))assert(html.includes('id="'+k+'"'))
node('sample').onclick()
assert.match(node('result').textContent,/-60 points/)
assert.match(node('dates').textContent,/3 février 2027/)
assert.match(node('ai').value,/commercial en charge/)
assert.match(node('diagnostic').textContent,/diffèrent/)
assert(ctx.ratio('1','2').bad&&ctx.ratio('2','').bad&&ctx.ratio('3','1.2').bad)
assert.equal(ctx.ratio('0','0').pct,undefined)
node('clear').onclick()
assert(!node('p1').textContent.includes('remise'))
assert(!node('result').textContent.includes('NaN'))
assert(fs.readFileSync('accueil.html','utf8').includes('href="delegation.html"'))
console.log('Atelier OK')
