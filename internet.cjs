const fs=require('node:fs')
const path=require('node:path')
const {origin,keyPattern,randomKey,directoryHandler}=require('./atlas.cjs')

function secret(folder,name){
  const file=path.join(folder,name+'.key')
  if(!fs.existsSync(file))fs.writeFileSync(file,randomKey()+'\n',{mode:0o600,flag:'wx'})
  const value=fs.readFileSync(file,'utf8').trim()
  if(!keyPattern.test(value))throw Error('Clé incorrecte · '+name)
  return value
}
function internet(folder,address,publicOrigin,metadata){
  const url=origin(publicOrigin)
  if(!url.startsWith('https://')||address!=='127.0.0.1')throw Error('Mode Internet · HTTPS public et écoute locale 127.0.0.1 requis.')
  const adminKey=secret(folder,'nexus')
  const worldKey=secret(folder,'monde')
  if(worldKey===adminKey)throw Error('Les clés du serveur et du monde doivent être distinctes.')
  const key=secret(folder,'atlas')
  const directory=directoryHandler({key,localEntry:()=>({...metadata(),url})})
  const home=fs.readFileSync(path.join(__dirname,'home.html'))
  const picture=fs.readFileSync(path.join(__dirname,'Apercu.png'))
  function serve(req,res){
    if(req.url==='/v1/servers'){
      directory(req,res)
      return true
    }
    if(req.method!=='GET')return false
    if(req.url==='/'||req.url==='/index.html'){
      res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(home)
      return true
    }
    if(req.url==='/village.png'){
      res.writeHead(200,{'Content-Type':'image/png'}).end(picture)
      return true
    }
    return false
  }
  return {url,adminKey,worldKey,serve,peers:directory.peers}
}
module.exports={internet}
