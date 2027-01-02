const fs=require('node:fs')
const path=require('node:path')
const {randomBytes,randomUUID}=require('node:crypto')
const passage=require('./passage.cjs')
const {clean:cleanVersion}=require('./custos.cjs')
const uuid=s=>typeof s==='string'&&/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(s)
const number=(n,max=1e8)=>Number.isFinite(n)&&n>=0&&n<=max
const label=s=>typeof s==='string'&&s.length>0&&s.length<=64
const ttl=35000
function federation({folder,id,url,getSea,summary,counts,commit,saved,active,custos,presence=()=>[],post=fetch,now=Date.now}){
 const file=path.join(folder,'foedus.json')
 let config=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):{members:{},hub:null}
 const ledger=saved||{enabled:false,rev:0,pending:{},sent:{},received:{},events:[]}
 const peers=new Map()
 const pacts=ledger.pacts??={}
 const economy=require('./mercatura.js')
 const embassy=t=>!!(t?.owner&&t.owner!==t.id&&t.rate&&getSea().imperium.state.rules.diplomacy&&t.game.state.objects.some(o=>o.type==='Ambassade'))
 const offers=(t,node,to)=>pacts[t.id]?.node===node&&pacts[t.id].to===to
 function allied(t,node,dest){
  return !!(embassy(t)&&dest?.embassy&&offers(t,node,dest.id)&&dest.offer?.node===id&&dest.offer.to===t.id)
 }
 const marks=['Maison','Champ','Arbre','Moulin',...require('./aetas.js').plans.map(p=>p.type)]
 function scenery(s){
  const coords=[]
  const point=(o,type)=>coords.push(Math.round(o.x/3),Math.round(o.y/2),type)
  const rows=s.objects.filter(o=>marks.includes(o.type))
  for(const [test,limit] of [[o=>o.type!=='Arbre',44],[o=>o.type==='Arbre',12]]){
   const part=rows.filter(test)
   for(let i=0;i<Math.min(limit,part.length);i++){
    const o=part[Math.floor(i*Math.max(1,part.length/limit))]
    point(o,marks.indexOf(o.type))
   }
  }
  for(const p of s.people.slice(0,20))point(p,p.age<18?251:250)
  return Buffer.from(coords).toString('base64')
 }
 function coast(t){
  const info=summary(t,true),s=t.game.state
  let shore=''
  if(info.pixels)for(let y=1;y<60;y+=3)for(let x=1;x<107;x+=3)shore+=info.pixels[y*107+x]
  const colony=getSea().imperium.state.colonies?.[t.id],parent=colony?.parent
  const flag=parent?require('./colonia.cjs').color(parent):info.nation?.color||require('./colonia.cjs').color(t.id==='port'?id:t.id)
  return {id:t.id,name:info.name,flag,parent,pop:s.people.length,frontier:t===getSea().capital&&getSea().imperium.state.rules.colonies,layout:s.terra?.layout,habitats:info.habitats,scene:scenery(s),shore,day:t.game.day(),age:t.game.age().name,
   houses:t.game.houses().length,embassy:embassy(t),offer:embassy(t)?pacts[t.id]:undefined,
   visit:!!(t.rate&&getSea().imperium.state.rules.diplomacy&&(t===getSea().capital||colony?.reef||t.owner&&s.objects.some(o=>o.type==='Auberge'||o.type==='Hôtel'))),
   ...(t.owner?passage.rights(getSea(),t):{})}
 }
 function readCoast(t){
  const {id,name,pop,trade,move,visit,embassy,shore,age,day,houses,offer}=t
  return {id,name,pop,flag:/^#[0-9a-f]{6}$/i.test(t.flag)?t.flag:undefined,parent:label(t.parent)?t.parent:undefined,frontier:t.frontier===true,layout:typeof t.layout==='string'&&Object.hasOwn(require('./terra.js').layouts,t.layout)?t.layout:'island',trade:trade===true,move:move===true,visit:visit===true,embassy:embassy===true,
   habitats:Array.isArray(t.habitats)?t.habitats.slice(0,2).filter(n=>Number.isInteger(n)&&n>=2&&n<require('./terra.js').labels.length):[],
   scene:typeof t.scene==='string'&&/^[a-zA-Z0-9+/]{0,304}$/.test(t.scene)&&t.scene.length%4===0?t.scene:'',
   shore:typeof shore==='string'&&/^[0-8]{720}$/.test(shore)?shore:'',age:label(age)?age:'',
   day:number(day)?day:null,houses:number(houses)?houses:null,
   offer:uuid(offer?.node)&&uuid(offer.to)?{node:offer.node,to:offer.to}:undefined}
 }
 let last=0,busy=false,closed=false,latency=null,failure='',page=0
 const world=()=>config.hub?.id||id
 const on=()=>!!url&&active()&&ledger.enabled
 function store(next){
  fs.writeFileSync(file+'.tmp',JSON.stringify(next),{mode:0o600})
  fs.renameSync(file+'.tmp',file)
  config=next
 }
 function local(){
  const sea=getSea(),c=counts()
  const islands=sea.all.filter(t=>t!==sea.capital).map(coast)
  const {clock,years}=sea.mundus.state.rules
  return {id,chat:true,clock,years,port:coast(sea.capital),market:economy.metrics(sea.all),memory:c.memory,custos:cleanVersion(custos?.advertise()),name:c.name,players:c.players,pop:c.population,accounts:c.accounts,total:sea.all.length,
   tick:c.tick,latency,islands,seen:now(),online:on()}
 }
 function list(){
  return [...peers.values()].map(n=>({...n,online:on()&&now()-n.seen<ttl&&(!config.hub||now()-last<ttl)}))
 }
 function totals(){
  const nodes=on()?list().filter(n=>n.online):[]
  const sum=k=>nodes.reduce((n,p)=>n+p[k],0)
  const remoteMarket=nodes.every(n=>n.market)?Object.fromEntries(['coins','turnover','savings'].map(k=>[k,nodes.reduce((a,n)=>a+n.market[k],0)])):null
  return {remoteMarket,remoteTick:Math.max(0,...nodes.map(n=>n.tick||0)),members:on()?1+nodes.length:0,remotePop:sum('pop'),remotePlayers:sum('players')}
 }
 function report(player=false,home){
  const nodes=[local(),...list()]
  const info={enabled:ledger.enabled,active:on(),world:world(),id,nodes,events:ledger.events,
    pending:Object.keys(ledger.pending).length}
  if(!player)Object.assign(info,{available:!!url,hub:config.hub?.origin,failure,
   members:Object.keys(config.members).map(node=>({id:node,seen:peers.get(node)?.seen,blocked:config.members[node].blocked}))})
  else{
   info.offer=home?pacts[home.id]:undefined
   info.embassy=embassy(home)
   info.local={name:nodes[0].name,port:nodes[0].port,pop:nodes[0].pop,total:nodes[0].total}
   info.nodes=nodes.filter(n=>n.id!==id).map(({id:node,name,online,islands,port,pop,total})=>({id:node,name,online,port,pop,total,
    islands:islands.map(({offer,...v})=>({...v,incoming:!!home&&offer?.node===id&&offer.to===home.id}))}))
  }
  return info
 }
 function admin(a){
  if(!url)return {error:'Un serveur Internet est nécessaire.'}
  if(a.action==='federate'){
   if(typeof a.enabled!=='boolean')return {error:'Choix invalide.'}
   ledger.enabled=a.enabled
   if(!commit())return {error:'Échec de la sauvegarde.'}
   if(!ledger.enabled){peers.clear();last=0}
   return
  }
  if(a.action==='permit'||a.action==='rotate'){
   const rotate=a.action==='rotate'
   if(!on()||config.hub||!uuid(a.node)||a.node===id||(rotate?!config.members[a.node]:config.members[a.node]||Object.keys(config.members).length>=16))return {error:'Vérifie le mode du monde, le nombre de membres et l’identifiant du serveur.'}
   const token=randomBytes(32).toString('hex')
   store({...config,members:{...config.members,[a.node]:{token,blocked:false}}})
   peers.delete(a.node)
   return {pair:url+'/#'+id+'.'+token}
  }
  if(a.action==='block'){
   if(!uuid(a.node)||!config.members[a.node]||typeof a.blocked!=='boolean')return {error:'Membre inconnu.'}
   store({...config,members:{...config.members,[a.node]:{...config.members[a.node],blocked:a.blocked}}})
   peers.delete(a.node)
   return
  }
  if(a.action==='join'){
   if(!on()||Object.keys(config.members).length||busy)return {error:'Active Foedus sur un serveur indépendant.'}
   const u=new URL(a.link),[target,token]=u.hash.slice(1).split('.')
   if((config.hub&&config.hub.id!==target)||u.protocol!=='https:'||u.username||u.password||u.pathname!=='/'||u.search||u.origin===url||!uuid(target)||target===id||!/^[a-f0-9]{64}$/.test(token))return {error:'Lien de fédération incorrect.'}
   return pulse({origin:u.origin,id:target,token})
  }
 }
 function log(text){
  ledger.events.unshift({at:now(),text})
  ledger.events.length=Math.min(25,ledger.events.length)
 }
 function queue(t,a){
  if(!on()||!uuid(a.node)||a.node===id)return 'Fédération indisponible.'
  if(a.kind==='withdraw'){
   if(!offers(t,a.node,a.to))return 'Aucun accord à retirer.'
   delete pacts[t.id];ledger.rev++
   log('Accord retiré')
   if(!commit())return 'Retrait en attente de sauvegarde.'
   return
  }
  const remote=list().find(v=>v.id===a.node&&v.online)
  const dest=a.to==='port'?remote?.port:remote?.islands.find(v=>v.id===a.to)
  if(remote?.custos&&!remote.custos.compatible)return 'Version du serveur incompatible.'
  if(!dest)return 'Serveur ou île indisponible.'
  if(a.kind==='pact'){
   if(!embassy(t)||!dest.embassy||!uuid(dest.id))return 'Deux ambassades actives sont nécessaires.'
   if(pacts[t.id])return 'Retire d’abord ton accord actuel.'
   pacts[t.id]={node:a.node,to:dest.id};ledger.rev++
   log('Accord proposé à '+dest.name)
   if(!commit())return 'Accord en attente de sauvegarde.'
   return
  }
  if(ledger.pending[a.node])return 'Un passage vers ce serveur attend confirmation.'
  const seq=(ledger.sent[a.node]||0)+1
  const item=passage.embark(getSea(),t,dest,a,seq)
  if(typeof item==='string')return item
  ledger.sent[a.node]=seq;ledger.pending[a.node]=item;ledger.rev++
  log('Envoi vers '+dest.name+' · confirmation attendue')
  t.game.record('Foedus · départ vers '+dest.name)
  if(!commit())return 'Envoi en attente de sauvegarde.'
 }
 function dividend(t,source,other,kind){
  if(kind!=='swap')return
  const dest=list().find(n=>n.online&&n.id===source)?.islands.find(v=>v.id===other)
  if(allied(t,source,dest)){t.game.state.civitas.treasury+=2;t.game.record('Concordia · prime de traité +2 pièces')}
 }
 function exchange(source,order,receipt){
  if(order&&passage.validOrder(order)){
   const prev=ledger.received[source]?.seq||0
   if(order.seq===prev+1){
    const ok=passage.land(getSea(),order)
    if(ok)dividend(getSea().find(order.to),source,order.from,order.kind)
    if(ok)custos?.flow(source,id,order)
    ledger.received[source]={seq:order.seq,ok}
    ledger.rev++
    log(ok?'Arrivée confirmée · '+(order.kind==='swap'?'commerce':'migration'):'Arrivée refusée')
   }
  }
  const item=ledger.pending[source]
  if(item&&receipt?.seq===item.order.seq&&typeof receipt.ok==='boolean'){
   if(receipt.ok)dividend(getSea().find(item.order.from),source,item.order.to,item.order.kind)
   if(receipt.ok)custos?.flow(id,source,item.order)
   passage.settle(getSea().find(item.order.from),item,receipt.ok)
   delete ledger.pending[source];ledger.rev++
   log(receipt.ok?'Passage confirmé':'Retour au village')
  }
 }
 function clean(n){
  if(!n||!uuid(n.id)||n.total<1||n.total>1001||!label(n.name)||!['players','pop','accounts','total'].every(k=>number(n[k])&&Number.isInteger(n[k]))||
    !Array.isArray(n.islands)||n.islands.length>1000||!n.islands.every(t=>t&&label(t.id)&&label(t.name)&&number(t.pop)))throw Error('État incorrect.')
  const {name,id,players,pop,accounts,total}=n
  const port=n.port?.id==='port'&&label(n.port.name)&&number(n.port.pop)?readCoast(n.port):undefined
  const keys=['coins','savings','turnover','imports','exports']
  const market=keys.every(k=>number(n.market?.[k],1e14))?Object.fromEntries(keys.map(k=>[k,n.market[k]])):undefined
  const clock=['real','hour','classic'].includes(n.clock)?n.clock:undefined
  const years=[1,7,30,365].includes(n.years)?n.years:undefined
  return {name,id,clock,years,chat:n.chat===true,port,market,memory:number(n.memory)?n.memory:null,custos:cleanVersion(n.custos),players,pop,accounts,total,latency:number(n.latency,60000)?n.latency:null,tick:number(n.tick,60000)?n.tick:null,
   islands:n.islands.map(readCoast)}
 }
 // Le chat n’entre ni dans les sauvegardes ni dans les journaux de la simulation.
 const visitors=new Map()
 const validRoster=rows=>Array.isArray(rows)&&rows.length<=64&&rows.every(r=>Array.isArray(r)&&r.length===2&&typeof r[0]==='string'&&/^[\p{L}\p{N}_-]{2,24}$/u.test(r[0])&&[0,1].includes(r[1]))
 function roster(){
  if(!on())return []
  return list().filter(n=>n.online&&visitors.has(n.id)).map(n=>({id:n.id,players:visitors.get(n.id)}))
 }
 function bubbles(t){
  const r=rooms.get(t.id)
  if(!r)return []
  const result=[],used=new Set()
  for(let i=r.rows.length-1;i>=0&&result.length<4;i--){
   const m=r.rows[i]
   if(now()-m.at>6000)break
   if(m.uid&&!used.has(m.uid)){used.add(m.uid);result.push({uid:m.uid,text:m.text.slice(0,68)})}
  }
  return result
 }
 const rooms=new Map(),throttle=new Map(),outbox=[]
 const worldRoom='world'
 const room=k=>{
  if(!rooms.has(k))rooms.set(k,{rows:[],rev:0})
  return rooms.get(k)
 }
 const validText=v=>typeof v==='string'&&v.trim().length>0&&v.length<=240&&!/[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/.test(v)
 const validLine=v=>uuid(v?.key)&&uuid(v?.node)&&validText(v.text)&&typeof v.author==='string'&&/^[\p{L}\p{N}_-]{2,24}$/u.test(v.author)&&Number.isSafeInteger(v.at)
 const canErase=(u,v)=>v.node===id&&u.name===v.author||(['admin','moderator'].includes(u.role)&&(v.node===id||!config.hub))
 function append(r,v){
  if(r.rows.some(row=>row.key===v.key&&row.node===v.node))return
  r.rows.push(v)
  if(r.rows.length>50)r.rows.shift()
  r.rev++
 }
 function erase(r,node,key){
  const i=r.rows.findIndex(v=>v.node===node&&v.key===key)
  if(i>=0){r.rows.splice(i,1);r.rev++}
 }
 function chat(user,home,body){
  if(!home||!['island','world'].includes(body.channel))return {error:'Canal indisponible.'}
  const global=body.channel===worldRoom,r=room(global?(on()?worldRoom:'standalone'):home.id)
  if(user.role==='visitor')return {error:'Lecture seule pour les visiteurs.'}
  if(global&&on()&&config.hub&&(now()-last>=ttl||!peers.get(config.hub.id)?.chat))return {error:'Chat du monde en attente du coordinateur.'}
  if(global&&on()&&config.hub&&outbox.length>=48)return {error:'Envois en attente. Réessaie bientôt.'}
  if(body.remove){
   const line=r.rows.find(v=>v.node===body.node&&v.key===body.remove)
   if(!line||!canErase(user,line))return {error:'Suppression indisponible.'}
   erase(r,line.node,line.key)
   if(global&&on()&&config.hub)outbox.push({remove:line.key})
   return {ok:true}
  }
  if(!validText(body.text))return {error:'Écris entre 1 et 240 caractères sur une ligne.'}
  const recent=(throttle.get(user.id)||[]).filter(t=>now()-t<10000)
  if(recent.length>=5)return {error:'Cinq messages en dix secondes. Patiente un instant.'}
  throttle.set(user.id,[...recent,now()])
  const line={key:randomUUID(),node:id,author:user.name,text:body.text.trim(),at:now()}
  if(!global)line.uid=home.game.persona(user.id)?.uid
  if(global&&on()&&config.hub)outbox.push(line)
  append(r,line)
  return {ok:true}
 }
 function messages(user,home,query){
  const local=room(home.id),global=room(on()?worldRoom:'standalone')
  const result={island:local.rev,world:global.rev,shared:on()}
  if(query?.channel==='world'||query?.channel==='island'){
   const r=query.channel==='world'?global:local
   result.channel=query.channel
   if(query.rev!==r.rev||query.home!==home.id||query.shared!==on())result.rows=r.rows.map(v=>({...v,erase:canErase(user,v),mine:v.node===id&&v.author===user.name,pending:outbox.some(x=>x.key===v.key)}))
   result.home=home.id
  }
  return result
 }
 function receiveChat(source,lines){
  if(!Array.isArray(lines)||lines.length>5)return null
  const r=room(worldRoom)
  for(const entry of lines){
   if(uuid(entry?.remove))erase(r,source,entry.remove)
   else if(validLine(entry))append(r,{key:entry.key,node:source,author:entry.author,text:entry.text,at:now()})
  }
  return {rows:r.rows}
 }
 function mirror(lines){
  if(!Array.isArray(lines)||lines.length>50||!lines.every(validLine))return
  const r=room(worldRoom)
  const rows=lines.filter(v=>!outbox.some(x=>x.remove===v.key&&v.node===id))
  for(const v of outbox)if(v.key&&!rows.some(x=>x.key===v.key&&x.node===id)&&!outbox.some(x=>x.remove===v.key))rows.push(v)
  const next=rows.slice(-50)
  if(JSON.stringify(next)!==JSON.stringify(r.rows)){r.rows=next;r.rev++}
 }
 function allowed(node,token){
  const key=uuid(node)&&config.members[node]
  return on()&&!config.hub&&key&&!key.blocked&&key.token===token
 }
 // Le relais conserve seulement une copie volatile. L’expéditeur reste responsable jusqu’à l’accusé.
 const relay=new Map()
 function receive(body,token){
  const source=body?.node?.id
  if(!allowed(source,token)||body.world!==id||body.schema!==1)return null
  if(body.viae)return routes.receive(source,body.viae)
  if(body.directory){
   if(!validRoster(body.directory))return null
   visitors.set(source,body.directory)
   return {directory:[{id,players:presence()},...roster().filter(v=>v.id!==source)]}
  }
  if(body.lines)return receiveChat(source,body.lines)
  if(body.part)return custos?.receivePart(source,body.part)
  if(body.answer)return custos?.answer(source,body.answer)?{ok:true}:null
  const node=clean(body.node)
  if(!Number.isInteger(body.page)||body.page<0||body.page>1000||node.islands.length>12)return null
  const old=peers.get(source)
  const islands=old?.islands.slice()||[]
  if(body.page>islands.length)return {restart:true}
  islands.splice(body.page,node.islands.length,...node.islands)
  node.islands=islands.slice(0,node.total-1)
  peers.set(source,{...node,seen:now()})
  const target=body.target
  if(target===id){if(!node.custos||node.custos.compatible)exchange(source,body.order,body.receipt)}
  else if(uuid(target)&&target!==source&&config.members[target]&&!config.members[target].blocked){
   const prior=relay.get(target+'/'+source)?.order
   if(prior&&passage.validOrder(prior)&&body.receipt?.seq===prior.seq&&body.receipt.ok===true)custos?.flow(target,source,prior)
   relay.set(source+'/'+target,{order:body.order,receipt:body.receipt})
  }else return null
  if(!commit())throw Error('Sauvegarde impossible.')
  const nodes=[local(),...list().filter(p=>p.id!==source&&p.online)]
  return {schema:1,world:id,nodes,directory:true,chat:node.chat?room(worldRoom).rows:undefined,custos:custos?.outgoing(node),packets:nodes.map(n=>({source:n.id,...(n.id===id?
    {order:ledger.pending[source]?.order,receipt:ledger.received[source]}:relay.get(n.id+'/'+source))}))}
 }
 let turn=0
 async function pulse(join){
  const hub=join||config.hub
  if(!hub||!on()||busy||closed)return
  busy=true
  try{
   if(Object.keys(ledger.pending).length&&!commit())throw Error()
   const node=local(),length=node.islands.length
   if(page>=length)page=0
   node.islands=node.islands.slice(page,page+3)
   while(node.islands.length>1&&Buffer.byteLength(JSON.stringify(node))>6800)node.islands.pop()
   const targets=[hub.id,...new Set([...peers.keys(),...Object.keys(ledger.pending),...Object.keys(ledger.received)].filter(k=>k!==hub.id))]
   const target=targets[turn++%targets.length]
   const start=performance.now()
   const response=await post(hub.origin+'/foedus',{method:'POST',redirect:'error',signal:AbortSignal.timeout(6000),
    headers:{Authorization:'Bearer '+hub.token,'Content-Type':'application/json'},
    body:JSON.stringify({world:hub.id,schema:1,node,page,target,order:ledger.pending[target]?.order,receipt:ledger.received[target]})})
   if(!response.ok)throw Error()
   const reply=await response.json()
   if(closed||!on())return {error:'Fédération suspendue.'}
   if(reply.restart){page=0;return}
   if(reply.schema!==1||reply.world!==hub.id||reply.nodes[0]?.id!==hub.id||reply.nodes.length>17||reply.packets.length>17)throw Error()
   const nodes=reply.nodes.map(clean)
   if(join)store({...config,hub})
   custos?.incoming(reply.custos,hub.id)
   if(custos&&reply.custos?.job&&nodes[0].custos?.compatible){
    const answer=custos.ticket(reply.custos.job)
    const result=await post(hub.origin+'/foedus',{method:'POST',redirect:'error',signal:AbortSignal.timeout(6000),
     headers:{Authorization:'Bearer '+hub.token,'Content-Type':'application/json'},
     body:JSON.stringify({world:hub.id,schema:1,node:{id},answer})})
    await result.body?.cancel()
   }
   latency=Math.round(performance.now()-start)
   last=now();failure=''
   page+=node.islands.length
   for(const v of nodes)if(v.id!==id)peers.set(v.id,{...v,seen:last})
   for(const p of reply.packets)if(p.source!==id&&nodes.some(n=>n.id===p.source&&(!n.custos||n.custos.compatible)))exchange(p.source,p.order,p.receipt)
   if(!commit())throw Error()
   if(reply.directory===true){
    try{
     const result=await post(hub.origin+'/foedus',{method:'POST',redirect:'error',signal:AbortSignal.timeout(2500),
      headers:{Authorization:'Bearer '+hub.token,'Content-Type':'application/json'},
      body:JSON.stringify({world:hub.id,schema:1,node:{id},directory:presence().slice(0,64)})})
     if(result.ok&&!closed&&on()){
      const data=await result.json()
      if(Array.isArray(data.directory)){
       visitors.clear()
       for(const entry of data.directory)if(nodes.some(n=>n.id===entry?.id)&&validRoster(entry.players))visitors.set(entry.id,entry.players)
      }
     }
    }catch{visitors.clear()}
   }
   if(nodes[0].chat){
    mirror(reply.chat)
    if(outbox.length){
     try{
      const lines=outbox.slice(0,5)
      const ack=await post(hub.origin+'/foedus',{method:'POST',redirect:'error',signal:AbortSignal.timeout(2500),
       headers:{Authorization:'Bearer '+hub.token,'Content-Type':'application/json'},
       body:JSON.stringify({world:hub.id,schema:1,node:{id},lines})})
      if(ack.ok&&!closed&&on()){
       const result=await ack.json()
       if(Array.isArray(result.rows)){
        outbox.splice(0,lines.length);room(worldRoom).rev++;mirror(result.rows)
       }
      }
     }catch{} // Les envois restent en mémoire jusqu’au prochain passage.
    }
   }
   const deadline=AbortSignal.timeout(4500)
   await custos?.sendCopy(reply.custos?.receive===true&&nodes[0].custos?.compatible,async part=>{
    if(closed||!on())throw Error()
    const ack=await post(hub.origin+'/foedus',{method:'POST',redirect:'error',signal:deadline,
     headers:{Authorization:'Bearer '+hub.token,'Content-Type':'application/json'},
     body:JSON.stringify({world:hub.id,schema:1,node:{id},part})})
    if(!ack.ok)throw Error()
    return ack.json()
   })
  }catch{
   failure='Coordinateur injoignable ou accès refusé.'
   return {error:failure}
  }finally{busy=false}
 }
 const routes=require('./viae.cjs').viae({folder,id,ledger,commit,world,now,getSea,
  online:node=>on()&&(node===id||list().some(n=>n.online&&n.id===node)),
  ports:()=>[local(),...list()].filter(n=>n.online).flatMap(n=>[n.port,...n.islands].filter(Boolean).map(t=>({
   port:n.id+'/'+t.id,flag:t.flag,parent:t.parent?n.id+'/'+t.parent:undefined,name:t.name,pop:t.pop,opens:t.frontier,layout:t.layout,habitats:t.habitats,scene:t.scene,shore:t.shore,visit:t.visit
  }))),
  send:async viae=>{
   const hub=config.hub
   if(!hub)return routes.receive(id,viae)
   const result=await post(hub.origin+'/foedus',{method:'POST',redirect:'error',signal:AbortSignal.timeout(4500),
    headers:{Authorization:'Bearer '+hub.token,'Content-Type':'application/json'},
    body:JSON.stringify({world:hub.id,schema:1,node:{id},viae})})
   if(!result.ok)throw Error()
   return result.json()
  }
 })
 const timer=setInterval(()=>pulse(),10000)
 timer.unref()
 return {id,travel:routes.act,chat,messages,roster,bubbles,admin,totals,receive,pulse,ledger,queue,report,close(){closed=true;clearInterval(timer)}}
}
module.exports={federation}
