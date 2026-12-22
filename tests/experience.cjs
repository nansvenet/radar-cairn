const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync(f,'utf8')
function session(hash,mem={},file='index.html',network){
 const hooks={},nodes={},noop=()=>{},location={hash,origin:'https://example.org',pathname:'/index.html'}
 let focused,scroll
 function node(id){return nodes[id]??={value:'',style:{},dataset:{},addEventListener:(k,fn)=>{hooks[k]=fn},querySelectorAll:()=>[],querySelector:()=>null,setAttribute(k,v){this[k]=v},focus(){focused=id},scrollIntoView(){scroll=id}}}
 const app=node('app')
 const document={documentElement:{},body:{classList:{toggle:noop}},getElementById:node,querySelector:()=>null,addEventListener:noop,createTreeWalker:()=>({nextNode:()=>null})}
 const localStorage={getItem:k=>mem[k]??null,setItem:(k,v)=>mem[k]=v,removeItem:k=>delete mem[k]}
 const ctx={location,document,window:{addEventListener:(k,fn)=>hooks[k]=fn,scrollTo:noop},navigator:{language:'fr'},localStorage,NodeFilter:{SHOW_TEXT:4},URLSearchParams,btoa,atob,setTimeout:f=>f(),console}
 if(network){Object.assign(ctx,{fetch:network,AbortController,setTimeout,clearTimeout});ctx.window.CAIRN_CONFIG={recrutementApi:'https://example.org/exec'}}
 let src=read(file)
 if(file==='index.html')vm.runInNewContext(read('moteur.js'),ctx)
 for(const m of src.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInNewContext(m[1],ctx)
 function click(id,dataset={}){hooks.click({target:{closest:()=>({id,dataset})},preventDefault:noop})}
 function select(k,v){for(let i=1;i<=5;i++)node('q'+k+'-'+i).dataset.v=i;click('',{q:String(k),v:String(v)})}
 return {location,node,click,select,app,hooks,mem,scroll:()=>scroll,focus:()=>focused}
}
function complete(x,name='Camille'){
 x.node('in-prenom').value=name;x.node('in-accord').checked=true;x.click('btn-debut')
 for(let j=0;j<8;j++){
   let html=x.app.innerHTML,keys=[...new Set([...html.matchAll(/data-q="(\d+)"/g)].map(m=>+m[1]))]
   assert.equal(keys.length,j===7?7:4)
   keys.forEach(i=>x.select(i,i<24?3:i<28?2:5))
   x.click('btn-suiv')
 }
 return x.app.innerHTML.match(/<textarea id="out-code"[^>]*>([^<]+)/)[1]
}
async function run(){
 const x=session('#c-finance')
 x.node('in-accord').checked=true;x.node('in-prenom').value='Camille';x.click('btn-debut')
 x.select(0,3);x.select(2,2);x.click('btn-suiv')
 assert.equal(x.focus(),'question-1');assert.equal(x.scroll(),'question-1')
 assert.equal(x.node('ux-count').textContent,'2 / 35 réponses')
 const y=session('#c-finance',x.mem);assert.match(y.app.innerHTML,/Reprendre/);y.click('ux-reset');assert.doesNotMatch(y.app.innerHTML,/Reprendre/)
 const code=complete(y)
 assert.match(code,/^CAIRN-/)
 let rh=session('#cabinet')
 rh.node('in-nom').value='Finance'
 function submit(id){rh.hooks.submit({target:{id},preventDefault(){}})}
 submit('f-nouvelle');await new Promise(setImmediate)
 assert.match(rh.app.innerHTML,/Copier l’invitation/)
 for(let role of 'dec')assert(rh.app.innerHTML.includes('#'+role+'-finance'))
 async function add(c){rh.node('in-code').value=c;submit('f-import');await new Promise(setImmediate)}
 await add(code+' '+code);assert.match(rh.app.innerHTML,/Plusieurs codes/)
 await add(code);await add(code);assert.match(rh.app.innerHTML,/déjà été ajoutée/)
 for(let i=0;i<4;i++){
 let data={i:'test00'+i,m:'finance',r:i?'e':'d',v:4,a:'3'.repeat(24)+'4'.repeat(8)}
 await add('CAIRN-'+Buffer.from(JSON.stringify(data)).toString('base64url'))
 }
 assert.match(rh.app.innerHTML,/Préparez vos entretiens/)
 rh.click('',{cand:rh.app.innerHTML.match(/data-cand="([^"]+)"/)[1]})
 assert.match(rh.app.innerHTML,/délai de prévenance/)
 console.log('Parcours RH et candidat OK • 35 choix, oubli, reprise, effacement, import, doublon et fiche')
}
if(require.main===module)run().catch(e=>{console.error(e.stack.slice(0,700));process.exitCode=1})
module.exports={session,complete}
