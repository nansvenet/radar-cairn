const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const html=fs.readFileSync('accueil.html','utf8')
for(const url of ['index.html#cabinet','matrice.html','besoin.html','integration.html']){
 assert(html.includes('href="'+url+'"'))
 assert(fs.existsSync(url.split('#')[0]))
}
const ids=[...html.matchAll(/id="([^"]+)"/g)].map(m=>m[1])
for(const [,id] of html.matchAll(/href="#([^"]+)"/g))assert(ids.includes(id))
let focused='',route
const nodes=Object.fromEntries(ids.map(id=>[id,{id,querySelector(){return this},focus(){focused=id},scrollIntoView(){}}]))
const location={hash:''}
const pages=['accueil','exemple','invitation']
const ctx={location,document:{getElementById:id=>nodes[id],querySelectorAll:()=>pages.map(id=>nodes[id])},
 window:{scrollTo(){},addEventListener:(name,fn)=>{if(name==='hashchange')route=fn}}}
vm.runInNewContext(html.slice(html.indexOf('const el='),html.indexOf("el('join').onsubmit")),ctx)
assert.equal(focused,'')
for(const id of ['invitation','exemple','etapes','ateliers','accueil']){
 location.hash='#'+id
 route()
 assert.equal(focused,id)
 assert.deepEqual(pages.filter(p=>!nodes[p].hidden),[pages.includes(id)?id:'accueil'])
 assert.equal(nodes.ateliers.hidden,id==='invitation')
}
console.log('Accueil OK · 4 destinations, ancres, changement de vue et focus simulé')
