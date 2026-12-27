const fs=require('node:fs')
const path=require('node:path')
const http=require('node:http')
const https=require('node:https')
const {randomBytes,createHash}=require('node:crypto')
const release=require('./version.json')
const randomKey=()=>randomBytes(32).toString('hex')
const digest=value=>createHash('sha256').update(value).digest('hex')
const keyPattern=/^[a-f0-9]{64}$/

function origin(raw){
  if(typeof raw!=='string'||raw.length>255)throw Error('Adresse invalide.')
  const u=new URL(raw)
  if(!['https:','http:'].includes(u.protocol)||u.username||u.password||u.search||u.hash||u.pathname!=='/')
    throw Error('Indique une adresse HTTP ou HTTPS sans chemin ni identifiants.')
  return u.origin
}
function page(kind){
  return fs.readFileSync(path.join(__dirname,'atlas.html'),'utf8')
    .replace('__KIND__',kind).replace('__PROTOCOL__',String(release.protocol))
    .replace('/* ART */',()=>fs.readFileSync(path.join(__dirname,'art.js'),'utf8'))
}
function validEntry(d){
  return typeof d.name==='string' && d.name.length<=36 && d.name.trim() &&
    typeof d.version==='string' && /^\d{1,5}\.\d{1,5}\.\d{1,5}$/.test(d.version) &&
    Number.isSafeInteger(d.players)&&Number.isSafeInteger(d.capacity)&&d.players>=0&&
    d.players<=d.capacity&&d.capacity<=10000&&d.capacity>=1 &&
    Number.isSafeInteger(d.population)&&d.population>=0&&d.population<=10000000&&
    Number.isSafeInteger(d.protocol)&&d.protocol>0
}

// Atlas reçoit des annonces. Aucune connexion sortante vers les mondes annoncés.
function directoryHandler({key,now=Date.now,localEntry}={}){
  if(!keyPattern.test(key))throw Error('Clé Atlas incorrecte.')
  const entries=new Map()
  const html=page('directory')
  function purge(){
    for(const [id,d] of entries)if(now()-d.lastSeen>=180000)entries.delete(id)
  }
  async function handle(req,res){
    res.setHeader('Cache-Control','no-store')
    res.setHeader('Referrer-Policy','no-referrer')
    res.setHeader('X-Content-Type-Options','nosniff')
    const stop=code=>res.writeHead(code).end()
    if(req.method==='GET'&&['/','/atlas'].includes(req.url))
      return res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(html)
    if(req.url!=='/v1/servers')return stop(404)
    purge()
    if(req.method==='GET'){
      const own=localEntry?.()
      const servers=[...entries.values()].map(({owner,tickMs,...d})=>({...d,online:now()-d.lastSeen<90000}))
      if(own?.mode==='public')servers.unshift({...own,lastSeen:now(),online:true})
      return res.writeHead(200,{'Content-Type':'application/json','Access-Control-Allow-Origin':'*'})
        .end(JSON.stringify({schema:1,servers}))
    }
    if(req.method!=='POST')return stop(405)
    if(req.headers.authorization!=='Bearer '+key)return stop(403)
    if(req.headers['content-type']!=='application/json')return stop(415)
    try{
      let body=''
      req.setEncoding('utf8')
      for await(const part of req){
        body+=part
        if(body.length>2048)return stop(413)
      }
      const d=JSON.parse(body)
      if(typeof d.nodeId!=='string'||!/^[a-f0-9-]{36}$/.test(d.nodeId)||!keyPattern.test(d.owner))return stop(400)
      const owner=digest(d.owner)
      const old=entries.get(d.nodeId)
      if(old&&old.owner!==owner)return stop(409)
      if(d.action==='withdraw'){
        entries.delete(d.nodeId)
        return stop(204)
      }
      if(!old&&entries.size>=500)return stop(503)
      if(d.action!=='publish'||d.mode!=='public'||!validEntry(d))return stop(400)
      const {nodeId,name,version,protocol,players,capacity,population}=d
      const url=origin(d.url)
      const own=localEntry?.()
      if(own&&(own.nodeId===nodeId||own.url===url))return stop(409)
      if([...entries.values()].some(e=>e.url===url&&e.nodeId!==nodeId))return stop(409)
      const tickMs=Number.isFinite(d.tickMs)&&d.tickMs>=0&&d.tickMs<=60000?d.tickMs:null
      entries.set(nodeId,{owner,nodeId,name,url,version,protocol,players,capacity,population,tickMs,lastSeen:now()})
      return stop(204)
    }catch{return stop(400)}
  }
  handle.peers=()=>{purge();return [...entries.values()].map(({owner,...d})=>({...d,online:now()-d.lastSeen<90000}))}
  return handle
}

function directory({key,now=Date.now,port=8790,address='127.0.0.1',tls}={}){
  const handle=directoryHandler({key,now})
  const server=tls?https.createServer(tls,handle):http.createServer(handle)
  server.listen(port,address,()=>{server.url=(tls?'https://':'http://')+address+':'+server.address().port})
  return server
}

function startDirectory(address){
  const folder=path.join(__dirname,'.orbis-atlas')
  fs.mkdirSync(folder,{recursive:true})
  const file=path.join(folder,'publication.key')
  if(!fs.existsSync(file))fs.writeFileSync(file,randomKey(),{mode:0o600,flag:'wx'})
  const key=fs.readFileSync(file,'utf8').trim()
  const {ATLAS_TLS_CERT:cert,ATLAS_TLS_KEY:priv,ATLAS_HOST,ATLAS_PORT}=process.env
  if(!!cert!==!!priv)throw Error('Certificat et clé TLS requis ensemble.')
  const server=directory({key,address:address||ATLAS_HOST||'127.0.0.1',port:Number(ATLAS_PORT||8790),
    tls:cert?{cert:fs.readFileSync(cert),key:fs.readFileSync(priv)}:null})
  server.on('listening',()=>{
    console.log('Orbis Atlas · annuaire à partager avec les joueurs\n'+server.url)
    console.log('Lien de publication réservé aux hébergeurs de confiance\n'+server.url+'/#'+key)
  })
}
if(require.main===module)startDirectory()
module.exports={directoryHandler,directory,origin,randomKey,keyPattern,page,startDirectory}
