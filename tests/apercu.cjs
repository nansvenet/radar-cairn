const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert')
const read=file=>fs.readFileSync(file,'utf8')
let html=read('test.html').replace(/<link [^>]+>/g,'').replaceAll('accueil.html','#').replaceAll('questions.html','#exemple-socle').replace('>Questions</a>','>Exemple climat</a>')
for(const f of ['moteur.js','ateliers.js','config.js'])html=html.replace('<script src="'+f+'"></script>',()=>'<script>'+(f==='config.js'?'window.CAIRN_CONFIG={api:""}':read(f))+'</script>')
const app={querySelectorAll:()=>[],querySelector:()=>({querySelector:()=>({})})}
let route
const ctx={document:{getElementById:()=>app},location:{hash:'',href:'file:///demo.html'},window:{addEventListener:(k,fn)=>route=fn,scrollTo(){}}}
for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInNewContext(m[1],ctx)
assert(app.innerHTML.includes('Explorer un rapport'))
const start=app.innerHTML
let all=''
for(const type of ['angle','partage','detail','socle']){
 ctx.location.hash='#exemple-'+type
 route()
 assert(app.innerHTML.includes('Exemple fictif'))
 if(type==='angle'){assert(app.innerHTML.includes('Angle mort possible · Décision'));assert(app.innerHTML.includes('Décalage anticipé'))}
 all+='<section id="exemple-'+type+'">'+app.innerHTML.replaceAll(/<button class="btn ghost printKit".*?<\/button>/g,'')+'</section>'
}
html=html.replace('<div class="spin"></div>',()=>'<noscript>'+start.slice(0,start.indexOf('<button class="mode"'))+'</div>'+all+'</noscript>')
fs.writeFileSync(process.argv[2]||'Cairn_V2.html',html)
console.log("Aperçu autonome et 4 rapports OK")
