const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert')
const html=fs.readFileSync('test.html','utf8')
const source=html.slice(html.indexOf('var AXES'),html.indexOf('var CFG'))+
 html.slice(html.indexOf('function questionnaire('),html.indexOf('function repondant('))
for(const mode of ['salarié','prévoir','passer']){
 const nodes={},buttons=[]
 let sent
 function $(k){return nodes[k] ||= {style:{}}}
 const ctx={app:{},$, $$:()=>buttons,haut(){},esc:String,store(){},crypto,localStorage:{removeItem(){}},
  api(action,v){sent=v;return Promise.resolve()}}
 vm.runInNewContext(fs.readFileSync('moteur.js','utf8')+source,ctx)
 ctx.questionnaire({role:mode==='salarié'?'e':'m',id:'essai',campagne:2,intro:'',fin(){}})
 function select(){
  buttons.splice(0,buttons.length,...Array.from(ctx.app.innerHTML.matchAll(/data-k="(\d+)" data-v="3"/g),m=>({
   getAttribute:k=>k==='data-k'?m[1]:'3',parentNode:{querySelectorAll:()=>[]}
  })))
 }
 // Construire les choix du DOM minimal au moment où la page installe les événements.
 ctx.$$=()=>{select();return buttons}
 $('#go').onclick()
 for(let n=0;n<8;n++){
  assert.equal(buttons.length,4)
  assert($('#suiv').disabled)
  for(const b of buttons)b.onclick()
  assert(!$('#suiv').disabled)
  $('#suiv').onclick()
 }
 if(mode==='passer')$('#passer').onclick()
 if(mode==='prévoir'){
  assert.equal(buttons.length,7)
  for(const b of buttons)b.onclick()
  $('#suiv').onclick()
 }
 assert.equal(sent.prevision,mode==='prévoir'?'3333333':'')
 assert.equal(sent.reponses,'3'.repeat(32))
 assert.equal(sent.campagne,2)
}
console.log("Questionnaires OK")
