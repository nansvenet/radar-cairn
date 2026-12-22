const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm")
const ctx={}
for(const file of ["moteur.js","direction.js"])vm.runInNewContext(fs.readFileSync(file,"utf8"),ctx)
const D=ctx.Direction,example=D.exemple()
const report=D.render(example,true)
for(const text of ["6 / 7","3 équipes sur 6","Climat prioritaire","Production · Préserver la confidentialité","Écarts","écart en baisse","écart en hausse"])assert(report.includes(text),text)
const teams=D.model(example)
assert.deepEqual(Array.from(teams,t=>t.type),[0,1,1,2,3,4,5])
const incomplete={min:3,entreprise:"Réserve",equipes:[{equipe:"Seule",nEquipe:2,alerte:true,managerARepondu:true,ecarts:Array(7).fill(3),precedents:Array(7).fill(1),campagne:2}]}
assert.equal(D.model(incomplete)[0].type,4)
assert.equal(D.model(incomplete)[0].before,null)
assert(!D.render(incomplete,false).includes("Climat prioritaire"))
assert(D.render(incomplete,false).includes("Il manque 1 réponse"))
incomplete.equipes[0].nEquipe=3
incomplete.equipes[0].managerARepondu=false
assert.equal(D.model(incomplete)[0].type,0)
assert.equal(D.model(incomplete)[0].d,null)
incomplete.equipes[0].alerte=false
assert(D.render(incomplete,false).includes("réponse du responsable manque"))
const root={nodes:{},querySelector(sel){return this.nodes[sel] ||= {focus(){},scrollIntoView(){}}},querySelectorAll(){return this.buttons}}
root.buttons=Array.from(teams,t=>({dataset:{id:String(t.id)},setAttribute(k,v){this[k]=v}}))
D.bind(root,example)
for(const b of root.buttons){
 b.onclick()
 assert.equal(root.nodes['#dir-select'].value,b.dataset.id)
 assert(root.nodes['[data-panel]'].innerHTML.includes('data-sheet="'+b.dataset.id+'"'))
 assert.equal(root.buttons.filter(x=>x['aria-pressed']).length,1)
}
root.nodes['#dir-select'].value="1";root.nodes['#dir-select'].onchange()
assert(root.nodes['[data-panel]'].innerHTML.includes("Production"))
assert(D.render({min:3,entreprise:'A',equipes:[]},false).includes("Créez une équipe"))
console.log('Rapport dirigeant OK • seuil, priorités, évolution, sélection, cas vide')
