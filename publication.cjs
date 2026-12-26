const fs=require('node:fs')
const path=require('node:path')
const {createHash}=require('node:crypto')
const {version}=require('./version.json')
function digest(data){return createHash('sha256').update(data).digest('hex')}
async function main(){
  const target=path.join(__dirname,'index.html')
  if(process.argv.includes('--check')){
    const response=await fetch('https://orbis.cloudfr.net/?build='+version,{redirect:'error',headers:{'Cache-Control':'no-cache'}})
    if(!response.ok)throw Error('HTTP '+response.status)
    const online=digest(Buffer.from(await response.arrayBuffer()))
    console.log('SHA-256 en ligne',online)
    if(online!==digest(fs.readFileSync(target)))throw Error('Le site diffère du fichier préparé.')
    console.log('Le site correspond au fichier préparé.')
    return
  }
  require('./build.cjs')
  const data=fs.readFileSync(target)
  console.log('Orbis',version,target,'\nSHA-256',digest(data))
}
main().catch(e=>{console.error(e.message);process.exitCode=1})
