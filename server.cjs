const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const {randomBytes} = require('node:crypto')
const {createIsland} = require('./engine.js')

const {storage,settings,release,checkUpdates}=require('./nexus.cjs')

// En mode Internet, le proxy local transporte uniquement des clients distants.
function host({folder = path.join(__dirname, '.orbis'), port = 8787, address = '127.0.0.1', publicOrigin} = {}) {
  const certPath=process.env.ORBIS_TLS_CERT, keyPath=process.env.ORBIS_TLS_KEY
  if(!!certPath!==!!keyPath)throw Error('Indique à la fois ORBIS_TLS_CERT et ORBIS_TLS_KEY.')
  const tls=certPath?{cert:fs.readFileSync(certPath),key:fs.readFileSync(keyPath)}:null
  const store=storage(folder)
  const web=publicOrigin?require('./internet.cjs').internet(folder,address,publicOrigin,metadata):null
  const {saved}=store
  if(web&&!saved&&!fs.existsSync(path.join(folder,'nexus.json'))){
    store.config={...store.config,mode:'public',persistent:true}
    store.configure(store.config)
  }
  let config=store.config
  let island=createIsland(saved?.world,undefined,saved?undefined:{layout:'island',seed:require('./terra.js').randomSeed()})
  const adminKey=web?.adminKey||randomBytes(32).toString('hex')
  const adminPage=fs.readFileSync(path.join(__dirname,'nexus.html'),'utf8')
    .replace('__ONLINE__',web?'yes':'no')
    .replace(/<script src="(terra|engine|art|render|members|worlds).js"><\/script>/g,(_,name)=>'<script>\n'+fs.readFileSync(path.join(__dirname,name+'.js'),'utf8')+'\n</script>')
  let lastArchive=Date.now(), archiveError=false, checking=false
  const access = require('./access.cjs').access(folder,()=>config.mode,id=>clients.delete(id))
  const clients = new Map()
  const html = fs.readFileSync(path.join(__dirname, 'index.html'))
  const atlasPage=require('./atlas.cjs').page(web?'online':'node')
  function metadata(){
    return {name:config.name,nodeId:access.nodeId,mode:config.mode,protocol:release.protocol,
      version:release.version,players:clients.size,capacity:config.capacity,day:island.day(),population:island.state.people.length}
  }
  const atlas=require('./publisher.cjs').publisher(folder,metadata)
  let rate = saved?.rate ?? 1
  let revision = 0
  let dirty = !saved
  let savingError = false

  function snapshot(world=island.state,speed=rate){
    return {format:release.saveFormat,world,rate:speed}
  }

  async function manage(body){
    switch(body?.action){
      case 'status': break
      case 'atlasAdd':
      case 'atlasRemove': {
        const result=atlas.configure(body)
        if(result.error)return result
        access.log('Nexus',body.action==='atlasAdd'?'Ajout d’un annuaire Atlas':'Retrait d’un annuaire Atlas')
        break
      }
      case 'issue': {
        const {code,error,ticketId}=access.issue(body.role,body.hours)
        if(error)return {error}
        return {link:server.invite+'#'+code,ticketId}
      }
      case 'revoke': {
        const result=access.revoke(body.id)
        if(result.error)return result
        break
      }
      case 'change': {
        const result=access.change(null,body)
        if(result.error)return result
        break
      }
      case 'config': {
        const next=settings(body.config)
        if(next.capacity<clients.size)return {error:'Des joueurs sont encore connectés au-delà de cette limite.'}
        if(next.mode!=='public'&&atlas.report().targets.length)atlas.configure({action:'atlasClear'})
        store.configure(next)
        if(next.interval!==config.interval)lastArchive=Date.now()
        config=next
        access.prune()
        if(config.mode==='public')atlas.refresh()
        access.log('Nexus','Réglages modifiés · '+config.mode)
        break
      }
      case 'backup':
        store.archive(snapshot(),'manuel')
        access.log('Nexus','Archive manuelle créée')
        break
      case 'generate': {
        if(clients.size)return {error:'Déconnecte les joueurs et attends cinq secondes avant de changer de monde.'}
        if(!body.terra||body.confirm!==true)return {error:'Création non confirmée.'}
        const next=createIsland(null,undefined,body.terra)
        store.archive(snapshot(),'avant')
        store.save(snapshot(next.state,1))
        island=next
        rate=1
        revision++
        dirty=savingError=false
        access.log('Nexus','Nouveau monde généré')
        break
      }
      case 'restore': {
        if(clients.size)return {error:'Déconnecte les joueurs et attends cinq secondes avant de restaurer.'}
        const data=store.read(body.id)
        const restored=createIsland(data.world)
        store.archive(snapshot(),'avant')
        store.save(snapshot(restored.state,data.rate))
        island=restored
        rate=data.rate
        dirty=savingError=false
        revision++
        access.log('Nexus','Restauration du village')
        break
      }
      case 'check':
        if(checking)return {error:'Vérification en cours.'}
        checking=true
        try{return {update:await checkUpdates()}}
        catch{return {error:'Vérification impossible. Il faut une copie Git et un accès au dépôt privé Orbis.'}}
        finally{checking=false}
      default:return {error:'Commande inconnue.'}
    }
    return {release,idleSlow:!!web&&!clients.size&&config.persistent,config,atlas:atlas.report(),access:access.report(),connected:[...clients.keys()],players:clients.size,world:island.state,day:island.day(),rate,revision,
      invite:server.invite,archives:store.list(),savingError,archiveError}
  }

  function save() {
    if (!dirty) return
    try {
      store.save(snapshot())
      dirty = savingError = false
    } catch (error) {
      savingError = true
      console.error('Échec de la sauvegarde', error.message)
    }
  }

  function update(request,user) {
    const client=user.id
    const {actions,version} = request
    if ( !Array.isArray(actions) || actions.length>24) return null
    if (clients.size>=config.capacity && !clients.has(client)) return {full:true}
    let peer=clients.get(client)
    if(!peer){
      const used=new Set([...clients.values()].map(p=>p.slot))
      let slot=1
      while(used.has(slot)) slot++
      peer={slot}
      clients.set(client,peer)
    }
    peer.last=Date.now()
    const {x,y}=request.pointer||{}
    peer.pointer=Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&x<640&&y>=0&&y<360?{x,y}:null
    const peers=[...clients.values()].filter(p=>p!==peer&&p.pointer).map(p=>({slot:p.slot,...p.pointer}))
    const errors = []
    const applied=new Set()
    for (const action of actions) {
      if(user.role==='visitor'){errors.push('Les visiteurs peuvent seulement observer.');break}
      if ([0,1,2,4].includes(action?.rate)) {
        rate = action.rate
        applied.add(rate?'Vitesse ×'+rate:'Pause')
      } else {
        const error = island.act(action?.tool,action)
        if (error) {errors.push(error);continue}
        revision++
        applied.add(['','Maison','Champ','Forêt','Route','Terre','Retrait'][action.tool])
      }
      dirty = true
    }
    if (applied.size) {
      save()
      access.log(user.name,[...applied].join(', '))
    }
    const {objects,roads,fill,...dynamic} = island.state
    // Les maisons, routes et arbres ne changent que sur ordre d’un joueur.
    // Les dates de repousse sont incluses dans chaque mise à jour.
    const state = version === revision ? {...dynamic,ready:objects.map(o=>o.ready)} : island.state
    return {user:access.publicUser(user),name:config.name,state,rate,peers,slot:peer.slot,version:revision,players:clients.size,error:errors[0],savingError}
  }

  async function handle(req,res){
    res.setHeader('Cache-Control','no-store')
    res.setHeader('Referrer-Policy','no-referrer')
    res.setHeader('X-Content-Type-Options','nosniff')
    const reject = code=>res.writeHead(code).end()
    if(web){
      res.setHeader('X-Frame-Options','DENY')
      if(req.method==='GET')req.url=req.url.split('?')[0]
      if(req.method==='POST'&&req.headers.origin&&req.headers.origin!==web.url)return reject(403)
      if(web.serve(req,res))return
    }
    const admin=req.url==='/nexus'
    const {remoteAddress,localAddress}=req.socket
    const local=!web&&(remoteAddress===localAddress||remoteAddress==='127.0.0.1'||remoteAddress==='::1')
    if(!admin && !local && !(web&&['/solo','/atlas'].includes(req.url)) && config.mode==='standalone' && req.url!=='/info' && req.url!=='/coop')return reject(403)
    if(admin){
      if(!web&&!local)return reject(403)
      res.setHeader('X-Frame-Options','DENY')
      if(req.method==='GET'){
        res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(adminPage)
        return
      }
    }
    if(req.method==='GET'&&req.url==='/atlas')
      return res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(atlasPage)
    if (req.method==='GET' && ['/','/index.html','/coop','/solo'].includes(req.url)) {
      res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(html)
      return
    }
    if(req.method==='GET'&&req.url==='/info'){
      const available=local||config.mode!=='standalone'
      const details=available?metadata():{name:'Serveur autonome',mode:'standalone',protocol:release.protocol}
      return res.writeHead(200,{'Content-Type':'application/json','Access-Control-Allow-Origin':'*'})
        .end(JSON.stringify({...details,available}))
    }
    if (req.method!=='POST' || !['/nexus','/sync','/auth','/account'].includes(req.url)) return reject(404)
    if(admin&&req.headers.authorization!=='Bearer '+adminKey)return reject(403)
    const token=req.headers.authorization?.match(/^Bearer (.+)$/)?.[1]
    if (req.headers['content-type']!=='application/json') return reject(415)
    req.setEncoding('utf8')
    let body=''
    try {
      for await (const chunk of req) {
        body+=chunk
        if(body.length>4096) return reject(413)
      }
      const payload=JSON.parse(body)
      let result
      if(admin){
        try{result=await manage(payload)}
        catch{result={error:'Opération refusée. Vérifie les paramètres, le fichier et l’espace disque.'}}
      }else if(req.url==='/auth'){
        if(!payload)return reject(400)
        const ip=web&&require('node:net').isIP(req.headers['x-real-ip'])?req.headers['x-real-ip']:remoteAddress
        result=await access.auth(payload,ip,local)
      }else{
        const user=access.resolve(token,local)
        if(!user)return reject(403)
        if(!payload)return reject(400)
        result=req.url==='/account'?access.account(user,payload):update(payload,user)
      }
      if(!result) return reject(400)
      res.writeHead(200,{'Content-Type':'application/json'}).end(JSON.stringify(result))
    } catch { if(!res.headersSent) reject(400) }
  }
  const server=tls?require('node:https').createServer(tls,handle):http.createServer(handle)
  const clock=setInterval(()=>{
    for(const [client,peer] of clients) if(Date.now()-peer.last>5000) clients.delete(client)
    if((!clients.size && !config.persistent) || !rate) return
    // Dans un monde en ligne vide, un jour dure 30 minutes réelles.
    if(web&&!clients.size)island.tick(.05/36)
    else for(let i=0;i<rate;i++)island.tick(.05)
    dirty=true
  },50)
  const autosave=setInterval(()=>{
    access.prune()
    save()
    if(config.interval && Date.now()-lastArchive>=config.interval*60000){
      try{
        store.archive(snapshot(),'auto')
        lastArchive=Date.now()
        archiveError=false
      }catch{archiveError=true}
    }
  },5000)
  server.on('close',()=>{atlas.close();clearInterval(clock);clearInterval(autosave);save()})
  server.listen(port,address,()=>{
    save()
    const url=web?.url||(tls?'https://':'http://')+address+':'+server.address().port
    server.nexus=url+'/nexus'+(web?'':'#'+adminKey)
    server.invite=url+'/coop'
    server.atlas=url+'/atlas'
    atlas.refresh()
    if(require.main===module) {
      console.log('Orbis · Belle-Rive\nConnexion au village · invitations dans Nexus\n'+server.invite)
      console.log('Administration Nexus\n'+server.nexus)
      console.log('Explorer les mondes · '+server.atlas)
      console.log('Solo · '+url+'/solo\nArrêter et sauvegarder avec Ctrl+C')
    }
  })
  return server
}

if(require.main===module){
  const server=host({folder:process.env.ORBIS_DATA,publicOrigin:process.env.ORBIS_PUBLIC_ORIGIN,address:process.env.ORBIS_HOST||'127.0.0.1',port:Number(process.env.ORBIS_PORT||8787)})
  for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>server.close())
}
module.exports={host}
