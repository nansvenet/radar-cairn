const fs=require('node:fs'),path='apps-script/Code.gs',marker='// --- moteur généré ---'
const s=fs.readFileSync(path,'utf8').split(marker)[0].trimEnd()+'\n\n'+marker+'\n'+fs.readFileSync('moteur.js','utf8')
fs.writeFileSync(path,s)
