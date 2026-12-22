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
const call=(action,args)=>server.traiter_({...args,action})
const org=call('creerEntreprise',{prenom:'Test',entreprise:'Pilote',consentement:true,email:'dir@example.com',
 managers:['A','B'].map(prenom=>({prenom,email:prenom+'@example.com'}))})
assert.equal(mails.length,3)
const [id,cle]=mails[1].htmlBody.match(/#m-([a-z0-9]+)-([a-z0-9]+)/).slice(1)
const key={id,cle}
const stats=()=>call('resultats',key)
const card=()=>call('entreprise',org).equipes[0]
db.insertSheet('Reponses').appendRow(['radar_id','role','date','reponses'])
for(let campagne=1;campagne<=2;campagne++){
 const reponses=(campagne===1?'1':'5').repeat(32)
 assert.equal(stats().nEquipe,0)
 assert.equal(card().nEquipe,0)
 assert.equal(call('info',{id,campagne}).prenom,'A')
 for(let j=0;j<5;j++){
   const v={id,campagne,role:j?'e':'m',envoi:'r'+crypto.randomUUID(),reponses}
   if(!j)v.cle=cle
   if(!j && campagne===1)v.prevision="1234543"
   call('repondre',v);call('repondre',v)
   assert.equal(stats().nEquipe,j)
   assert.equal(!!stats().equipeScores,j>=3)
   assert.equal(!!card().ecarts,j>=3)
   assert.equal(!!card().precedents,j>=3 && campagne===2)
 }
 assert.equal(card().ecarts[0],0)
 assert.equal(stats().axes[0].prevu,campagne===1?1:undefined)
 assert(!JSON.stringify(card()).includes("prevu"))
 assert(!JSON.stringify(card()).includes("prevision"))
 if(campagne===1){
   const next=call('relancer',{...key,campagne})
   assert(next.lienEquipe.endsWith('-2'))
   assert.throws(()=>call('relancer',{...key,campagne}),/terminée/)
   assert.throws(()=>call('info',{id,campagne}),/terminée/)
   assert.throws(()=>call('repondre',{id,campagne,role:'e',reponses}),/terminée/)
 }
}
assert.deepEqual([stats().avant.n,stats().avant.equipe.themes[0],stats().nEquipe,stats().equipeScores.themes[0]],[4,1,4,5])
assert.equal(sheets.Reponses.data.length,11)
assert.equal(sheets.Reponses.data[0][4],'envoi')
assert(!locked)
console.log("Serveur simulé OK • 2 campagnes, 20 appels, 10 réponses, 3 courriels simulés")
