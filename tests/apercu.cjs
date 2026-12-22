const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert')
const read=file=>fs.readFileSync(file,'utf8')
let html=read('test.html').replace(/<link [^>]+>/g,'').replaceAll('accueil.html','#').replaceAll('questions.html','#exemple-socle').replace('>Questions</a>','>Exemple climat</a>')
for(const f of ['moteur.js','direction.js','ateliers.js','config.js'])html=html.replace('<script src="'+f+'"></script>',()=>'<script>'+(f==='config.js'?'window.CAIRN_CONFIG={api:""}':read(f))+'</script>')
html=html.replace('</head>',()=>'<style>'+read('direction.css')+'</style></head>')
const app={querySelectorAll:()=>[],querySelector:()=>({querySelector:()=>({})})}
let route
const ctx={document:{getElementById:()=>app},location:{hash:'',href:'file:///demo.html'},window:{addEventListener:(k,fn)=>route=fn,scrollTo(){}}}
for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInNewContext(m[1],ctx)
assert(app.innerHTML.includes('Explorer un rapport'))
const start=app.innerHTML
let all=''
const dirigeant=process.argv.includes('--direction')
ctx.location.hash='#exemple-direction'
route()
assert(app.innerHTML.includes('Carte des écarts'))
const vue=app.innerHTML
if(dirigeant)html=html.replace('if (!h) return accueil();','if (!h) return afficherDirection(Direction.exemple()); if(h==="radar")return accueil();').replaceAll('href="#"','href="#radar"').replace('<title>Radar de compatibilité','<title>Rapport dirigeant')

for(const type of ['angle','partage','detail','socle']){
 ctx.location.hash='#exemple-'+type
 route()
 assert(app.innerHTML.includes('Exemple fictif'))
 if(type==='angle'){assert(app.innerHTML.includes('Angle mort possible · Décision'));assert(app.innerHTML.includes('Décalage anticipé'))}
 all+='<section id="exemple-'+type+'">'+app.innerHTML.replaceAll(/<button class="btn ghost printKit".*?<\/button>/g,'')+'</section>'
}
html=html.replace('<div class="spin"></div>',()=>'<noscript><style>.dir-tools,.dir-detail{display:none}</style>'+(dirigeant?vue:start.slice(0,start.indexOf('<button class="mode"'))+'</div>'+all)+'</noscript>')
fs.writeFileSync(process.argv[2]||'Cairn_V2.html',html)
const finalCtx={...ctx,location:{hash:"",href:"file:///preview.html"}}
for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInNewContext(m[1],finalCtx)
assert(app.innerHTML.includes(dirigeant?"Carte des écarts":"Explorer un rapport"))
console.log("Aperçu autonome, rapport de direction et 4 rapports managers OK")
