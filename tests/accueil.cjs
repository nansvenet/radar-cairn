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

// Navigation simulée, sans stockage navigateur ni téléchargement réel.
async function retour(page){
 const source=fs.readFileSync(page+'.html','utf8')
 assert.match(source,/<a [^>]*href="accueil.html"[^>]*>[^<]*Accueil/,page)
 const controls={},events={}
 const get=id=>controls[id]??={value:'',checked:false,focus(){},dataset:{},querySelectorAll:()=>[]}
 let file
 const app=vm.createContext({
  document:{getElementById:get,querySelectorAll:()=>[],addEventListener:(k,fn)=>events[k]=fn,body:{appendChild(){}},createElement:()=>({click(){},remove(){}})},
  window:{scrollTo(){}},location:{hash:''},structuredClone,crypto:require('node:crypto').webcrypto,
  Blob,URL:{createObjectURL:blob=>{file=blob;return 'blob:test'}},setTimeout(){},confirm:()=>true
 })
 const run=s=>vm.runInContext(s,app)
 run(source.split('<script>')[1].split('</script>')[0])
 function check(expected){
  let blocked=false
  const e={preventDefault(){blocked=true}}
  app.window.onbeforeunload(e)
  assert.equal(blocked,expected,page)
  if(expected)assert.equal(e.returnValue,true)
 }
 const edit=value=>{
  const target={dataset:{},value}
  if(page==='matrice')events.input({target:{...target,id:'job'}})
  if(page==='besoin')get('edit').oninput({target:{...target,id:'role'}})
  if(page==='integration'){get('role').value=value;get('role').oninput()}
 }
 const read=()=>run(page==='matrice'?'d.job':page==='besoin'?'d.role':"$('role').value")
 check(false)
 edit('Poste fictif')
 check(true)
 assert.equal(read(),'Poste fictif')
 get('save').onclick()
 check(false)
 edit('Autre poste')
 check(true)
 await get('file').onchange({target:{files:[file]}})
 assert.equal(read(),'Poste fictif')
 check(false)
 if(page==='matrice'){get('lines').value='Tâche en attente';check(true)}
 if(page==='besoin'){get('message').oninput();check(true)}
}
Promise.all(['matrice','besoin','integration'].map(retour)).then(()=>console.log('Retour accueil · trois protections, export et reprise OK')).catch(e=>{console.error(e.message.slice(0,200));process.exitCode=1})

// Les deux formulaires doivent ouvrir la même mission, y compris les suffixes de doublon.
const radar=fs.readFileSync('index.html','utf8')
const extract=(a,b)=>radar.slice(radar.indexOf(a),radar.indexOf(b,radar.indexOf(a)))
vm.runInNewContext(html.slice(html.indexOf("el('join').onsubmit"),html.indexOf('const themes=')),ctx)
const reader={location,document:ctx.document,S:{},rendre(){}}
nodes['in-mission']={focus(){},setCustomValidity(){},reportValidity(){}}
nodes.code.setCustomValidity=nodes.code.reportValidity=()=>{}
vm.runInNewContext(extract('var AXES','function questionsV2')+extract('function slugify','function axesValides')+extract('function lireHash','function debutPage')+
 'function submit(ev){'+extract('var role = ev.submitter','\n    }\n  });')+'}',reader)
function openCode(role,value,home){
 location.href=location.hash=''
 if(home){
  nodes.role.value=role;nodes.code.value=value
  nodes.join.onsubmit({preventDefault(){}})
  return location.href.split('#')[1]||''
 }
 nodes['in-mission'].value=value
 reader.submit({submitter:{dataset:{role}}})
 return location.hash
}
for(const home of [true,false]){
 for(const role of ['d','e','c']){
  for(const code of ['comptable-finance','a'.repeat(30)+'-2','b'.repeat(40)]){
   const hash=openCode(role,'  '+code.toUpperCase()+' ',home)
   assert.equal(hash,role+'-'+code)
   location.hash='#'+hash
   const r=reader.lireHash()
   assert.equal(r.slug,code)
   assert.equal(r.role,role)
   assert.equal(reader.pagesRep(r).flatMap(p=>p.q).length,role==='c'?35:32)
  }
 }
 for(const bad of ['','  ','---','-abc','abc-','abc--def','a b','a'.repeat(41),'libre','https://example.org/#e-test','invite-r'+'a'.repeat(32)]){
  assert.equal(openCode('e',bad,home),'')
 }
 assert.equal(openCode('','test',home),'')
}
console.log('Invitations OK · deux entrées, trois rôles, 32 ou 35 questions, codes invalides refusés')
