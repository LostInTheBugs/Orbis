const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const {randomBytes} = require('node:crypto')
const {createIsland} = require('./engine.js')
const {archipelago}=require('./archipelago.cjs')

const {storage,settings,release,checkUpdates}=require('./nexus.cjs')

// En mode Internet, le proxy local transporte uniquement des clients distants.
function host({folder = path.join(__dirname, '.orbis'), port = 8787, address = '127.0.0.1', firstInvite=false, publicOrigin} = {}) {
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
  const adminKey=web?.adminKey||randomBytes(32).toString('hex')
  const worldKey=web?.worldKey||randomBytes(32).toString('hex')
  const adminPage=fs.readFileSync(path.join(__dirname,'nexus.html'),'utf8')
    .replace('__ONLINE__',web?'yes':'no')
    .replace(/<script src="(terra|exploratio|maris|aetas|natura|anima|industria|mobilitas|cultura|scientia|religio|justitia|sanitas|aqua|energia|pecunia|mercatura|civitas|urbanus|historia|career|familia|domus|officina|nundinae|emporium|culina|hospitium|engine|art|fairview|render|members|worlds|dashboard|network).js"><\/script>/g,(_,name)=>'<script>\n'+fs.readFileSync(path.join(__dirname,name+'.js'),'utf8')+'\n</script>')
  let lastArchive=Date.now(), archiveError=false, checking=false
  const personal=!!web||!!saved?.islands
  const clients=new Map()
  function disconnect(id){
    clients.get(id)?.game?.release(id)
    clients.delete(id)
  }
  const access=require('./access.cjs').access(folder,()=>config.mode,disconnect,Date.now,personal)
  const users=()=>access.report().users
  const social=require('./social.cjs').social({folder,users,clients})
  let sea=archipelago(saved,users(),personal)
  function summary(t,preview=false){return sea.describe(t,users(),clients,preview)}
  function manifest(preview=false,home){
    const accounts=users()
    const wild=home&&!sea.imperium.colony(home)&&sea.discover(home)
    return (wild?[...sea.all,wild]:sea.all).map(t=>sea.describe(t,accounts,clients,preview,home))
  }
  const html = fs.readFileSync(path.join(__dirname, 'index.html'))
  const atlasPage=require('./atlas.cjs').page(web?'online':'node')
  function metadata(){
    return {name:config.name,nodeId:access.nodeId,mode:config.mode,protocol:release.protocol,
      version:release.version,personal,players:clients.size,capacity:config.capacity,day:sea.capital.game.day(),islands:personal?sea.all.length:undefined,population:sea.all.reduce((n,t)=>n+t.game.state.people.length,0)}
  }
  let federation
  const metrics=require('./metrics.cjs').monitor(folder,()=>{
    const info=metadata(),peers=web?.peers()||[]
    const f=federation?.totals()
    const market=require('./mercatura.js').metrics(sea.all)
    const total=k=>f?.members&&f.remoteMarket?market[k]+f.remoteMarket[k]:null
    return {...market,fedTick:f?.members?Math.max(f.remoteTick,metrics.latest().tick||0):null,fedCoins:total('coins'),fedSavings:total('savings'),fedTurnover:total('turnover'),members:f?.members||0,fedPopulation:f?.members?info.population+f.remotePop:null,
      fedPlayers:f?.members?info.players+f.remotePlayers:null,players:info.players,accounts:users().length,population:info.population,islands:sea.all.length,
      servers:1+peers.filter(p=>p.online).length}
  })
  const atlas=require('./publisher.cjs').publisher(folder,()=>({...metadata(),tickMs:metrics.latest().tick}))
  function stats(body,world){
    return {...metrics.report(body.range,world),peers:web?.peers()||[],name:config.name}
  }
  let dirty=!saved||sea.all.length-1!==(saved?.islands?.length||0)
  let savingError=false
  const custos=require('./custos.cjs').create({
    folder,id:access.nodeId,url:web?.url,snapshot:()=>snapshot(),issue:hours=>access.issue('player',hours,'Custos'),
    counts:()=>({...metadata(),cpu:metrics.latest().cpu,tick:metrics.latest().tick,lowDisk:metrics.lowDisk()})
  })
  federation=require('./foedus.cjs').federation({
    folder,custos,presence:social.presence,id:access.nodeId,url:web?.url,getSea:()=>sea,summary,saved:saved?.foedus,
    active:()=>config.mode!=='standalone',
    counts:()=>({...metadata(),accounts:users().length,tick:metrics.latest().tick,memory:metrics.latest().memory}),
    commit:()=>{dirty=true;save();return !savingError}
  })
  const snapshot=(map=sea)=>({format:release.saveFormat,...map.snapshot(),foedus:structuredClone(federation.ledger)})
  const common=['status','issue','revoke','backup']
  const actions={
    '/nexus':new Set([...common,'custos','receiveCopy','replicate','campaign','permit','rotate','block','join','config','atlasAdd','atlasRemove','check']),
    '/monde':new Set([...common,'federate','imperium','mundus','found','rename','bankPolicy','populationLimit','setRate','generate','restore','change'])
  }
  async function manage(body,worldAdmin,actor){
    const issuer=actor?.name||(worldAdmin?'Monde':'Nexus')
    let target=sea.find(body?.isle||'port')
    if(!target&&body?.action!=='status')return {error:'Île introuvable.'}
    target??=sea.capital
    switch(body?.action){
      case 'status': break
      case 'custos':
      case 'receiveCopy':
      case 'replicate':
      case 'campaign': {
        const result=custos.configure(body,federation.report())
        if(result?.error)return result
        access.log(issuer,'Custos · '+body.action)
        break
      }
      case 'federate':
      case 'permit':
      case 'rotate':
      case 'block':
      case 'join': {
        const result=await federation.admin(body)
        if(result?.error)return result
        access.log(issuer,'Foedus · '+body.action)
        if(result?.pair)return result
        break
      }
      case 'atlasAdd':
      case 'atlasRemove': {
        const result=atlas.configure(body)
        if(result.error)return result
        access.log('Nexus',body.action==='atlasAdd'?'Ajout d’un annuaire Atlas':'Retrait d’un annuaire Atlas')
        break
      }
      case 'issue': {
        if(body.role==='player'&&[1,24,168].includes(body.hours)&&!body.localOnly){
          const routed=await custos.invite(federation.report(),body.hours)
          if(routed)return routed
        }
        const {code,error,ticketId}=access.issue(body.role,body.hours,issuer)
        if(error)return {error}
        return {link:server.invite+'#'+code,ticketId}
      }
      case 'revoke': {
        const result=access.revoke(body.id,issuer)
        if(result.error)return result
        break
      }
      case 'change': {
        const result=access.change(actor,body)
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
      case 'imperium': {
        const error=sea.imperium.configure(body.rules,body.borders,body.militia,body.leagues)
        if(error)return {error}
        dirty=true;save()
        access.log(issuer,'Réglages d’Imperium mis à jour')
        break
      }
      case 'mundus': {
        const error=sea.mundus.configure(body.rules)
        if(error)return {error}
        dirty=true;save()
        access.log(issuer,'Réglages de Mundus mis à jour')
        break
      }
      case 'found': {
        const error=sea.mundus.create()
        if(error)return {error}
        dirty=true;save()
        access.log(issuer,'Fondation d’une civilisation autonome')
        break
      }
      case 'rename': {
        const error=require('./terrarum.cjs').rename(target,body.title)
        if(error)return {error}
        dirty=true;save()
        access.log(issuer,'Territoire renommé · '+summary(target).name)
        break
      }
      case 'bankPolicy': {
        const error=require('./pecunia.js').policy(target.game.state,body)
        if(error)return {error}
        dirty=true;save()
        access.log(issuer,'Politique monétaire · '+summary(target).name)
        break
      }
      case 'populationLimit': {
        const s=target.game.state
        if(!Number.isInteger(body.limit)||body.limit<Math.max(8,s.people.length+(s.reserved||0))||body.limit>1000)return {error:'Choisis de 8 à 1 000 places, sans descendre sous la population et les retours réservés.'}
        s.populationLimit=body.limit
        dirty=true;save()
        access.log(issuer,'Plafond de '+summary(target).name+' · '+body.limit)
        break
      }
      case 'setRate':
        if(sea.mundus.state.rules.clock!=='classic'&&body.rate>1)return {error:'Horloge fixe active.'}
        if(![0,1,2,4].includes(body.rate))return {error:'Vitesse inconnue.'}
        target.rate=body.rate
        dirty=true
        save()
        access.log(issuer,'Vitesse de '+summary(target).name+' ×'+body.rate)
        break
      case 'generate': {
        if(Object.values(federation.ledger.pending).some(v=>v.order.from===target.id))return {error:'Attends la confirmation des passages de cette île.'}
        if([...clients.values()].some(p=>p.isle===target.id))return {error:'Déconnecte les joueurs de cette île avant de la remplacer.'}
        if(!body.terra||body.confirm!==true)return {error:'Création non confirmée.'}
        const next=createIsland(null,undefined,body.terra)
        store.archive(snapshot(),'avant')
        const data=snapshot()
        const row=target.owner?data.islands.find(t=>t.id===target.id):data
        for(const k of ['offers','pacts'])if(data[k])data[k]=data[k].filter(o=>o.from!==target.id&&o.to!==target.id)
        const {base,saving,enabled}=target.game.state.bank
        Object.assign(next.state.bank,{base,saving,enabled})
        next.state.populationLimit=target.game.state.populationLimit
        sea.mundus.applyLimits({id:target.id,game:next})
        row.world=next.state
        row.rate=1
        store.save(data)
        sea.clearDeals(target.id)
        target.game=next
        next.residents.clear()
        for(const uid of target.residents)next.residents.add(uid)
        target.residents=next.residents
        target.rate=1
        target.preview=null
        target.revision++
        dirty=savingError=false
        access.log(issuer,'Nouveau monde généré')
        break
      }
      case 'restore': {
        if(clients.size)return {error:'Déconnecte les joueurs et attends cinq secondes avant de restaurer.'}
        const data=store.read(body.id)
        if(Object.values(federation.ledger.voyages||{}).some(v=>v.active))return {error:'Attends le retour des voyageurs avant de restaurer une archive.'}
        if((data.foedus?.rev||0)!==federation.ledger.rev||Object.keys(federation.ledger.pending).length)return {error:'Cette restauration annulerait des passages entre serveurs. Choisis une archive après les derniers échanges.'}
        // Une archive classique restaure seulement le port. Les nouvelles îles sont conservées.
        const current=snapshot()
        if(current.islands){
          const archivedNations={...data.mundus?.nations,...data.imperium?.colonies}
          const retained=current.islands.filter(row=>(!current.mundus.nations[row.id]&&!current.imperium.colonies[row.id])||archivedNations[row.id])
          for(const row of data.islands||[])if(archivedNations[row.id]&&!retained.some(t=>t.id===row.id))retained.push(row)
          // Garder les centres des îles de l’archive alignés sur leurs balises.
          if(data.imperium?.borders&&data.islands){
            const slots=new Map(data.islands.map(row=>[row.id,row.slot]))
            retained.sort((a,b)=>(slots.get(a.id)??Infinity)-(slots.get(b.id)??Infinity))
          }
          current.islands=retained.map((row,i)=>({...row,slot:i+1}))
          const archived=new Map((data.islands||[]).map(t=>[t.owner,t]))
          data.islands=current.islands.map(t=>{
            const old=archived.get(t.owner)
            return old?{...t,world:old.world,rate:old.rate}:t
          })
        }
        const restored=archipelago(data,users(),personal)
        store.archive(snapshot(),'avant')
        store.save(snapshot(restored))
        sea=restored
        target=sea.find(target.id)||sea.capital
        for(const t of sea.all)t.revision=Date.now()
        dirty=savingError=false
        access.log(issuer,'Restauration du village')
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
    const island=target.game
    if(!worldAdmin){
      const {nodeId,tickets,log}=access.report()
      return {release,custos:custos.report(federation.report()),federation:federation.report(),metrics:stats(body,false),config,atlas:atlas.report(),access:{nodeId,tickets,log,users:[]},connected:[],players:clients.size,
        invite:server.invite,archives:store.list(),savingError,archiveError}
    }
    return {release,custos:{flows:custos.flows()},federation:federation.report(),metrics:stats(body,true),imperium:sea.imperium.report(),mundus:{...sea.mundus.report(),memory:Math.round(process.memoryUsage().rss/1048576),cpu:metrics.latest().cpu??0},actorRole:actor?.role,isle:target.id,islands:personal?manifest():undefined,idleSlow:sea.mundus.state.rules.clock==="classic"&&!!web&&config.persistent&&clients.get(target.owner)?.isle!==target.id,config,access:access.report(),connected:[...clients.keys()],players:clients.size,world:island.state,day:island.day(),rate:target.rate,revision:target.id+'/'+target.revision,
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

  const survey=require('./exploratio.js')
  function horizons(t){
    if(!personal)return []
    return sea.imperium.state.rules.diplomacy?sea.all.filter(b=>b!==t&&sea.mundus.nation(b)).map(b=>({id:b.id,name:sea.mundus.nation(b).name})):[]
  }
  function sail(t,a){
    if(!t.rate)return 'Île en pause.'
    const g=t.game,dest=survey.coasts(g.state,horizons(t)).find(d=>d.key===a.key)
    return survey.order(g.state,a,dest,sea.mundus.state.rules.exploration,uid=>g.controlled(uid)||t.residents?.has(uid))
  }
  function update(request,user) {
    const client=user.id
    const {actions,version} = request
    if ( !Array.isArray(actions) || actions.length>24) return null
    if (clients.size>=config.capacity && !clients.has(client)) return {full:true}
    const home=personal?sea.byOwner(user.citizenOf||client):sea.capital
    const target=personal&&request.isle?(request.isle==='reef'?(sea.imperium.colony(home)?home:sea.discover(home)):sea.find(request.isle)):home
    if(!target||!home)return null
    const island=target.game
    const playable=target===home&&user.role!=='visitor'
    const writable=playable&&!user.citizenOf
    const resident=playable&&user.citizenOf?access.assign(user,island):null
    if(resident)home.residents.add(resident)
    let peer=clients.get(client)
    if(!peer){
      const used=new Set([...clients.values()].map(p=>p.slot))
      let slot=1
      while(used.has(slot)) slot++
      peer={slot}
      clients.set(client,peer)
    }
    if(peer.game!==island||!playable)peer.game?.release(client)
    peer.game=island
    peer.isle=target.id
    peer.livesHere=playable
    peer.last=Date.now()
    peer.away=peer.manualAway||request.away===true
    const {x,y}=request.pointer||{}
    peer.pointer=Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&x<640&&y>=0&&y<360?{x,y}:null
    const peers=[...clients.values()].filter(p=>p!==peer&&p.isle===target.id&&p.pointer).map(p=>({slot:p.slot,...p.pointer}))
    const errors = []
    const applied=new Set()
    for (const action of actions) {
      if(!writable&&!(playable&&action?.command==='persona')){errors.push(target===home?'Les visiteurs peuvent seulement observer.':'Tu visites cette île. Retourne chez toi pour construire.');break}
      if(action?.command==='persona'){
        if(action.op==='createHero'&&!writable){errors.push('Personnalise ton citoyen réservé.');continue}
        if(action.op==='play'){
          if(user.citizenOf&&(!resident||action.uid!==resident)){errors.push('Choisis ton propre personnage.');continue}
          if(!user.citizenOf&&home.residents.has(action.uid)){errors.push('Ce personnage est réservé à un citoyen.');continue}
        }
        const error=!target.rate&&!['leave','play'].includes(action.op)?'Île en pause.':island.control(client,action,user.name)
        if(error)errors.push(error)
        else if(!['walk','outside','leave','play'].includes(action.op))dirty=true
        continue
      }
      if(island.persona(client)){errors.push('Reviens au mode civilisation pour gérer le village.');break}
      if(action?.command){
        const error=action.command==='survey'?sail(target,action):action.command==='bank'?island.bank(action):action.command==='industry'?island.industry(action):action.command==='urban'?island.urban(action):personal&&action.command==='passage'?federation.queue(target,action):
          personal&&action.command==='imperium'?sea.imperium.order(target,action):
          personal&&action.command==='autonomy'?sea.mundus.policy(target,action):
          personal&&action.command==='gift'?sea.mundus.gift(target,action.to):action.command==='politics'?island.politics(action):action.command==='propose'?island.propose(action.law):action.command==='families'?island.policy(action.enabled):action.command==='research'?island.research(action.tech):action.command==='explore'?island.explore():personal?sea.commerce(target,action):'Archipel requis.'
        if(error){errors.push(error);continue}
        if(action.command==='urban')target.revision++
        applied.add(action.command==='bank'?'Pecunia':action.command==='industry'?'Industria':action.command==='urban'?'Urbanisme':action.command==='politics'?'Politica':action.command==='propose'?'Pétition':action.command==='families'?'Hameaux':action.command==='research'?'Recherche':'Navigation')
      }else if (action?.rate!==undefined) {
        errors.push('Seul l’administrateur peut régler le temps dans Nexus.')
        continue
      } else {
        const error = island.act(action?.tool,action)
        if (error) {errors.push(error);continue}
        target.revision++
        if(action.tool===5)target.preview=null
        applied.add(['','Maison','Champ','Forêt','Route','Terre','Retrait','Port','Chantier naval','Phare'][action.tool]||island.state.objects.at(-1).type)
      }
      dirty = true
    }
    if (applied.size) {
      save()
      access.log(user.name,[...applied].join(', '))
    }
    const {objects,roads,fill,anima,historia,...dynamic} = island.state
    // Les constructions autonomes et les plantations incrémentent aussi la révision.
    // Les dates de repousse sont incluses dans chaque mise à jour.
    const revision=target.id+'/'+target.revision
    const state = version === revision ? {...dynamic,...(request.archiveSeq===historia.seq&&request.mindDay===island.day()?{}:{historia}),...(request.mindDay===island.day()?{}:{anima}),ready:objects.map(o=>o.ready)} : island.state
    return {alerts:social.summary(client),bubbles:federation.bubbles(target),chat:federation.messages(user,home,request.chat),persona:island.persona(client),user:access.publicUser(user),name:config.name,state,rate:target.rate,peers,
      territory:personal?{id:target.id,home:home.id,writable,playable,resident,name:summary(target).name}:undefined,
      survey:request.marine?{rules:sea.mundus.state.rules.exploration,nations:horizons(target)}:undefined,
      maritime:personal&&request.marine&&writable?sea.report(home,users()):undefined,
      clock:sea.mundus.state.rules.clock,years:sea.mundus.state.rules.years,
      federation:personal&&request.chart&&federation.ledger.enabled?federation.report(true,home):undefined,
      imperium:personal&&request.mapOpen?sea.imperium.report(home,request.chart===true):undefined,
      mundus:personal&&request.mapOpen?sea.mundus.report(home):undefined,
      chart:personal&&request.chart===true?manifest(true,home):undefined,slot:peer.slot,version:revision,players:clients.size,error:errors[0],savingError}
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
    const admin=Object.hasOwn(actions,req.url),worldAdmin=req.url==='/monde'
    const {remoteAddress,localAddress}=req.socket
    const local=!web&&(remoteAddress===localAddress||remoteAddress==='127.0.0.1'||remoteAddress==='::1')
    if(!admin && !local && !(web&&['/solo','/atlas'].includes(req.url)) && config.mode==='standalone' && req.url!=='/info' && req.url!=='/coop')return reject(403)
    if(admin){
      if(!web&&!local&&!worldAdmin)return reject(403)
      res.setHeader('X-Frame-Options','DENY')
      if(req.method==='GET'){
        res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(adminPage.replaceAll('__SCOPE__',worldAdmin?'monde':'nexus'))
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
    if (req.method!=='POST' || !['/nexus','/monde','/sync','/auth','/account','/foedus'].includes(req.url)) return reject(404)
    const token=req.headers.authorization?.match(/^Bearer (.+)$/)?.[1]
    const actor=worldAdmin&&token!==worldKey?access.resolve(token,local):null
    if(admin&&(worldAdmin?token!==worldKey&&actor?.role!=='admin':token!==adminKey))return reject(403)
    if (req.headers['content-type']!=='application/json') return reject(415)
    req.setEncoding('utf8')
    let body=''
    try {
      for await (const chunk of req) {
        body+=chunk
        if(body.length>(req.url==='/foedus'?8192:4096)) return reject(413)
      }
      const payload=JSON.parse(body)
      let result
      if(req.url==='/foedus'){
        result=federation.receive(payload,token)
        if(!result)return reject(403)
      }else if(admin){
        if(!actions[req.url].has(payload?.action))return reject(403)
        if(actor&&access.resolve(token,local)?.role!=='admin')return reject(403)
        try{result=await manage(payload,worldAdmin,actor?access.resolve(token,local):null)}
        catch{result={error:'Opération refusée. Vérifie les paramètres, le fichier et l’espace disque.'}}
      }else if(req.url==='/auth'){
        if(!payload)return reject(400)
        const ip=web&&require('node:net').isIP(req.headers['x-real-ip'])?req.headers['x-real-ip']:remoteAddress
        result=await access.auth(payload,ip,local,sea.byOwner)
        if(result.user&&sea.provision(result.user)){dirty=true;save()}
      }else{
        const user=access.resolve(token,local)
        if(!user)return reject(403)
        if(!payload)return reject(400)
        if(req.url==='/account'&&payload?.action==='viae'&&personal){
          if(['shareMap','message'].includes(payload.op)&&typeof payload.to==='string'&&payload.to.startsWith(federation.id+'/')){
            const dest=users().find(v=>v.name===payload.to.split('/')[1]&&!v.banned)
            if(!dest||social.blockedPair(user.id,dest.id))return reject(403)
          }
          result=await federation.travel(user,sea.byOwner(user.citizenOf||user.id),payload)
        }else if(req.url==='/account'&&payload?.action==='social'){
          const home=personal?sea.byOwner(user.citizenOf||user.id):sea.capital
          result=social.act(user,home,payload,federation.roster())
          if(result.changed){dirty=true;save();if(savingError)result.warning='Sauvegarde en attente.'}
        }else if(req.url==='/account'&&payload?.action==='chat')result=federation.chat(user,personal?sea.byOwner(user.citizenOf||user.id):sea.capital,payload)
        else result=req.url==='/account'?access.account(user,payload):update(payload,user)
      }
      if(!result) return reject(400)
      const json=JSON.stringify(result)
      if(req.url==='/sync'&&json.length>16384&&/(?:^|,)\s*gzip\s*(?:$|,)/i.test(req.headers['accept-encoding']||'')){
        const compressed=await require('node:util').promisify(require('node:zlib').gzip)(json,{level:1})
        return res.writeHead(200,{'Content-Type':'application/json','Content-Encoding':'gzip','Vary':'Accept-Encoding'}).end(compressed)
      }
      res.writeHead(200,{'Content-Type':'application/json'}).end(json)
    } catch { if(!res.headersSent) reject(400) }
  }
  const server=tls?require('node:https').createServer(tls,handle):http.createServer(handle)
  server.syncFederation=()=>federation.pulse()
  let previousTime=performance.now()
  const clock=setInterval(()=>{
    const now=performance.now(),elapsed=(now-previousTime)/1000
    previousTime=now
    const rules=sea.mundus.state.rules,localHour=sea.mundus.localHour()
    for(const [client,peer] of clients) if(Date.now()-peer.last>5000) disconnect(client)
    const active=new Set([...clients.values()].map(p=>p.isle))
    const residents=new Set([...clients.values()].filter(p=>p.livesHere).map(p=>p.isle))
    for(const t of sea.all){
      const empty=personal?!residents.has(t.id):!active.has(t.id)
      if(!t.rate||(empty&&!config.persistent))continue
      const before=t.game.state.uid
      const fixed=rules.clock!=='classic'
      const dt=fixed?elapsed*50/(rules.clock==='hour'?3600:86400):(web&&empty ? .05/36 : .05*t.rate)
      // Regrouper les pas hors champ. Une visite ne modifie pas la vitesse de l’île.
      const distant=web&&empty&&!active.has(t.id)
      t.pending=(t.pending||0)+dt
      t.idle=(t.idle||0)+1
      if(distant&&t.pending<.2&&t.id!=='port'&&t.idle<100)continue
      t.idle=0
      if(distant&&t.id==='port'&&t.pending<.005)continue
      while(t.pending>1e-8){
        const step=Math.min(distant?.25:.05,t.pending)
        t.game.tick(step,rules.years,localHour,Math.min(.2,elapsed)*step/dt)
        t.pending-=step
      }
      if(t.game.state.uid!==before)t.revision++
      if(personal){
        const s=t.game.state
        if(s.maris.survey?.contact){
          const b=sea.find(s.maris.survey.contact)
          delete s.maris.survey.contact
          if(b&&sea.mundus.nation(b)&&sea.imperium.state.rules.diplomacy){
            sea.mundus.adjust(t,b,5)
            t.game.record('Premier contact · '+sea.mundus.nation(b).name+' · relations +5')
          }
        }
        if(s.maris.lastDecision!==t.game.day()){
          s.maris.lastDecision=t.game.day()
          if((t===sea.capital||sea.imperium.culture(t))&&(s.people.length>=10||sea.imperium.state.colonies[t.id])){
            s[s.maris.native]++
            if(t.game.govern())t.revision++
          }
          if(t!==sea.capital){
            sea.imperium.daily(t)
            sea.mundus.daily(t,sea.imperium.culture(t))
          }
        }
      }
      dirty=true
    }
    metrics.step(performance.now()-now)
  },50)
  const autosave=setInterval(()=>{
    metrics.sample()
    try{custos.watch(federation.report(),{saving:savingError,archive:archiveError,disk:metrics.report(15,false).storage?.free<512})}catch{console.error("Custos · journal indisponible")}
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
  server.on('close',()=>{custos.close();federation.close();metrics.close();atlas.close();clearInterval(clock);clearInterval(autosave);save()})
  server.listen(port,address,()=>{
    save()
    const url=web?.url||(tls?'https://':'http://')+address+':'+server.address().port
    server.nexus=url+'/nexus'+(web?'':'#'+adminKey)
    server.monde=url+'/monde'+(web?'':'#'+worldKey)
    server.invite=url+'/coop'
    if(!web&&firstInvite&&!users().length){
      server.firstInvite=server.invite+'#'+access.issue('player',1).code
    }
    server.atlas=url+'/atlas'
    atlas.refresh()
    if(require.main===module) {
      console.log('Orbis · Belle-Rive\nConnexion au village · invitations dans Nexus\n'+server.invite)
      console.log('Administration du serveur\n'+server.nexus+'\nAdministration du monde\n'+server.monde)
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
