// Node 20+ : configurer MISTRAL_API_KEY dans l’environnement, puis node demain.mjs
// Serveur individuel de test uniquement. Ouvrir http://127.0.0.1:8787
import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
const html=readFileSync(new URL('./demain.html',import.meta.url),'utf8')
const types=['Extraction de données','Rédaction','Analyse et contrôle','Synthèse']
const origin='http://127.0.0.1:8787'
let count=0
createServer(async(req,res)=>{
 const end=(code,msg='')=>{res.writeHead(code,{'Content-Type':code===200&&req.method==='GET'?'text/html;charset=utf-8':'text/plain;charset=utf-8','Cache-Control':'no-store','Content-Security-Policy':"frame-ancestors 'none'"});res.end(msg)}
 if(req.headers.host!==origin.slice(7))return end(403)
 if(req.method==='GET'&&req.url==='/')return end(200,html)
 if(req.method!=='POST'||req.url!=='/essai'||req.headers.origin!==origin||req.headers['content-type']!=='application/json')return end(403)
 try{
 let s='';for await(const chunk of req){s+=chunk;if(s.length>256)return end(413)}
 const d=JSON.parse(s)
 if(!Array.isArray(d)||d.length!==6||!d.every(x=>Number.isFinite(x)&&x>=0&&x<=100000)||![0,1,2,3].includes(d[0])||!d[1]||d[2]>100||![0,1,2].includes(d[5]))return end(400)
 if(!process.env.MISTRAL_API_KEY)return end(503)
 if(++count>20)return end(429)
 const [t,h,r,c,p,m]=d
 const content=`Pour une PME, prépare un essai de ${types[t].toLowerCase()} sur données fictives. Charge mensuelle ${h} h, économie brute supposée ${r} % réalisée à ${[50,75,100][m]} %, contrôle ${c} h/mois, préparation ${p} h. Propose trois cas de test dont une exception, une erreur critique à rechercher, une grille de vérification et un exercice de formation. Distingue hypothèses et mesures. Toute sortie doit être validée par une personne. Réponds en français.`
 const response=await fetch('https://api.mistral.ai/v1/chat/completions',{method:'POST',headers:{Authorization:'Bearer '+process.env.MISTRAL_API_KEY,'Content-Type':'application/json'},signal:AbortSignal.timeout(30000),body:JSON.stringify({model:'mistral-small-latest',messages:[{role:'user',content}],max_tokens:1100})})
 if(!response.ok)return end(502)
 const text=(await response.json()).choices[0].message.content
 if(typeof text!=='string'||!text.trim())return end(502)
 end(200,text)
 }catch{end(502)}
}).listen(8787,'127.0.0.1',()=>console.log(origin))
