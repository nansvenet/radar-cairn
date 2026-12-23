// Exécute les actions Apps Script avec un tableur et une messagerie en mémoire.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert')
const mails=[],sheets={},db={getSheetByName:n=>sheets[n],insertSheet(n){
 const data=[]
 return sheets[n]={data,appendRow:r=>data.push(r),setFrozenRows(){},getLastColumn:()=>data[0].length,
 getDataRange:()=>({getValues:()=>data}),getRange:(i,j)=>({setValue:v=>data[i-1][j-1]=v})}
}}
let locked=false
const server={SpreadsheetApp:{getActiveSpreadsheet:()=>db,flush(){}},Utilities:{getUuid:()=>crypto.randomUUID()},
 LockService:{getScriptLock:()=>({waitLock(){assert(!locked);locked=true},releaseLock(){locked=false}})},
 MailApp:{sendEmail:m=>mails.push(m)}}
vm.runInNewContext(fs.readFileSync('apps-script/Code.gs','utf8'),server)
const {session}=require('./experience.cjs')
const tick=()=>new Promise(setImmediate)
async function run(){
 const key=server.creerDossierRH_('Comptable',3,2)
 const other=server.creerDossierRH_('Autre',4,1)
 const stats=(token=key)=>server.traiter_({action:'suiviRH',token})
 const ids=stats().liens.map(l=>l.token)
 assert.equal(new Set(ids).size,6)
 assert(!stats(ids[1]).ok)
 assert(!server.traiter_({action:'infoRH',token:key}).ok)
 let cut=false
 const network=async(url,opts)=>{
   const data=JSON.parse(opts.body)
   const result=server.traiter_(data)
   if(cut&&data.action==='envoyerRH'){cut=false;throw Error('interruption')}
   return {ok:true,json:async()=>JSON.parse(JSON.stringify(result))}
 }
 let open=async hash=>{let x=session(hash,{},'index.html',network);await tick();return x}
 const rh=await open('#rh-'+key)
 assert(rh.app.innerHTML.includes('#invite-'+ids[0]))
 assert(!rh.app.innerHTML.includes(key))
 for(let i=0;i<5;i++){
   const x=await open('#invite-'+ids[i])
   const html=()=>x.app.innerHTML
   x.node('in-prenom').value='Camille';x.node('in-accord').checked=true
   x.click('btn-debut')
   for(let j=0;j<8;j++){
     let k=[...new Set([...html().matchAll(/data-q="(\d+)"/g)].map(m=>+m[1]))]
     assert.equal(k.length,i===4&&j===7?7:4)
     for(let q of k)x.select(q,q<24?3:q>=28?5:i===4?2:4)
     x.click('btn-suiv')
   }
   assert(html().includes('envoyer-rh'))
   assert.equal(sheets.RetoursRH.data.length,i+1)
   cut=i===4
   x.click('envoyer-rh');await tick()
   if(i===4){
     assert(html().includes('Réception non confirmée'))
     x.click('envoyer-rh');await tick()
   }
   assert(html().includes('Réponse reçue'))
   assert.equal(html().includes('Comment je travaille'),i===4)
   const nouvellePage=await open('#invite-'+ids[i]);assert(!nouvellePage.app.innerHTML.includes('Comment je travaille'))
   assert.equal(sheets.RetoursRH.data.length,i+2)
   assert(!Object.keys(x.mem).some(k=>k.includes(ids[i])))
   assert.equal(!!stats().equipe,i>=3)
   assert(!JSON.stringify(stats()).includes(ids[i]))
   assert(!server.traiter_({action:'envoyerRH',token:ids[i],a:'1'.repeat(i===4?35:32),v:4,n:'B',accord:true}).ok)
 }
 assert.equal(stats(other).cands.length,0)
 assert.equal(stats().equipe.length,28)
 assert.equal(stats().cands.length,1)
 assert(!server.traiter_({action:'envoyerRH',token:ids[5],a:'1'.repeat(32),v:4,n:'B',accord:true}).ok)
 rh.click('actualiser-rh');await tick()
 assert(rh.app.innerHTML.includes('Camille'))
 rh.click('',{cand:'c1'})
 assert(rh.app.innerHTML.includes('horaires plus prévisibles'))
 assert(!rh.app.innerHTML.includes('data-supprc'))
 sheets.DossiersRH.data[1][1]=Date.now()-1
 assert(!stats().ok&&!server.traiter_({action:'infoRH',token:ids[5]}).ok)
 assert.equal(mails.length,0)
 console.log('Collecte directe OK • 5 parcours complets, confirmation perdue, doublons, rôles, seuil, isolation, expiration')
}
run().catch(e=>{console.error(e.stack.slice(0,800));process.exitCode=1})
