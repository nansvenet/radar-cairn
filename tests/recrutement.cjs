const fs=require('fs'),vm=require('vm'),assert=require('assert')
const idx=fs.readFileSync('index.html','utf8')
function cut(a,b){return idx.slice(idx.indexOf(a),idx.indexOf(b,idx.indexOf(a)))}
const x={btoa,atob,window:{},S:{missions:[]},lireVivier:()=>[],location:{origin:'https://example.org',pathname:'/index.html'},T:String}
vm.runInNewContext(fs.readFileSync('moteur.js','utf8')+cut('var AXES','var S =')+cut('function blocMsg','var EXEMPLE'),x)
assert(x.vueCabinet().includes('Mes recrutements'))
let rows=[...'deeec'].map((r,i)=>{
const a=r==='c'?'3'.repeat(24)+'22223333335':'3'.repeat(24)+'44443333'
const code=x.encodeReponse({v:4,m:'finance',i:'test00'+i,r,a,n:'Camille'})
const raw=x.decodeReponse(code)
assert(raw && raw.a===a)
return {...raw,v:4}
})
const m={nom:'Finance',id:'finance',reponses:rows}
let a=x.analyser(rows)
assert(a.pret&&a.ne===3&&a.cands.length===1)
let screen=x.vueMission(m,a)
assert(screen.includes('Préparer l’entretien')&&screen.indexOf('Camille')<screen.indexOf('En option'))
let card=x.vueCandidat(m,a,a.cands[0])
assert(card.includes('quel délai de prévenance')&&card.indexOf('quel délai')<card.indexOf('<svg'))
assert(!card.includes('Friction probable'))
assert(!x.analyser(rows.slice(1)).pret&&!x.analyser(rows.filter((_,i)=>i!==2)).pret)
a.cands[0].v=rows[1].a.slice(0,28).split('').map(Number).concat([5,2,2,2,2,2,2])
assert(x.vueCandidat(m,a,a.cands[0]).includes('Quelle décision'))
console.log('Recrutement OK • 5 codes, seuils, ordre des vues, écart et accord')
const perso=x.fichePersonnelle('Camille <test>',('44443333222244443333333322223333335').split('').map(Number))
assert(perso.includes('Camille &lt;test&gt;')&&perso.includes('des horaires prévisibles'))
assert(!/NaN|undefined|CAIRN-|data-cand|Moyenne des|Équipe<\/th>|var\(--dir\)/.test(perso))
assert.equal((perso.match(/<td>/g)||[]).length,14)
assert.equal(x.fichePersonnelle('Camille',[1,2]),'')
assert(card.includes('Équipe</th>')&&card.includes('Confidentiel RH')&&card.includes('notes-fiche'))
console.log('Fiches OK • radar individuel, tableau RH, notes et données incomplètes')
for(let i=0;i<7;i++){
 const axes=a.axes.map((v,k)=>({...v,cm:3,em:3,dm:i===k?5:3,imp:5}))
 const guide=x.guideEntretien(axes)
 assert.equal(guide.length,10)
 assert.equal(new Set(guide.map(l=>l.q)).size,10)
 assert.equal(guide[0].theme,axes[i].nom)
 assert.equal(guide[0].niveau,2)
}
for(const nuit of [true,false]){
 const svg=x.carteReseau(a.axes.map((v,i)=>({ai:i,cm:i%2?5:1,imp:3})),'Leo <b>',nuit)
 assert(svg.includes('Leo &lt;b&gt;')&&svg.includes('1080 1350'))
 assert(!/NaN|undefined|CAIRN-|Finance|Camille/.test(svg))
}
console.log('10 questions uniques, 7 priorités et 2 palettes OK')
