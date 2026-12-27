// Exporte une copie vérifiée dans un nouveau fichier. Ne modifie jamais un serveur actif.
const fs=require('node:fs')
const {decode}=require('../custos.cjs')
const [src,world,dest]=process.argv.slice(2)
if(!src||!world||!dest)throw Error('Indiquer la copie .gz, l’identifiant du monde et un nouveau fichier de destination.')
const box=decode(fs.readFileSync(src),world)
fs.writeFileSync(dest,JSON.stringify(box.data),{flag:'wx',mode:0o600})
console.log('Copie du '+new Date(box.at).toISOString()+' · '+(1+(box.data.islands?.length||0))+' îles · '+dest)
