const fs=require('node:fs')
const path=require('node:path')
const {randomBytes}=require('node:crypto')
const passage=require('./passage.cjs')
const {clean:cleanVersion}=require('./custos.cjs')
const uuid=s=>typeof s==='string'&&/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(s)
const number=(n,max=1e8)=>Number.isFinite(n)&&n>=0&&n<=max
const label=s=>typeof s==='string'&&s.length>0&&s.length<=64
const ttl=35000
function federation({folder,id,url,getSea,summary,counts,commit,saved,active,custos,post=fetch,now=Date.now}){
 const file=path.join(folder,'foedus.json')
 let config=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):{members:{},hub:null}
 const ledger=saved||{enabled:false,rev:0,pending:{},sent:{},received:{},events:[]}
 const peers=new Map()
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
  const islands=sea.all.filter(t=>t.owner).map(t=>({id:t.id,name:summary(t).name,pop:t.game.state.people.length,...passage.rights(sea,t)}))
  return {id,custos:cleanVersion(custos?.advertise()),name:c.name,players:c.players,pop:c.population,accounts:c.accounts,total:sea.all.length,
   tick:c.tick,latency,islands,seen:now(),online:on()}
 }
 function list(){
  return [...peers.values()].map(n=>({...n,online:on()&&now()-n.seen<ttl&&(!config.hub||now()-last<ttl)}))
 }
 function totals(){
  const nodes=on()?list().filter(n=>n.online):[]
  const sum=k=>nodes.reduce((n,p)=>n+p[k],0)
  return {members:on()?1+nodes.length:0,remotePop:sum('pop'),remotePlayers:sum('players')}
 }
 function report(player=false){
  const nodes=[local(),...list()]
  const info={enabled:ledger.enabled,active:on(),world:world(),id,nodes,events:ledger.events,
    pending:Object.keys(ledger.pending).length}
  if(!player)Object.assign(info,{available:!!url,hub:config.hub?.origin,failure,
   members:Object.keys(config.members).map(node=>({id:node,seen:peers.get(node)?.seen,blocked:config.members[node].blocked}))})
  else info.nodes=nodes.filter(n=>n.id!==id).map(({id,name,online,islands})=>({id,name,online,islands}))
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
  const remote=list().find(v=>v.id===a.node&&v.online)
  const dest=remote?.islands.find(v=>v.id===a.to)
  if(remote?.custos&&!remote.custos.compatible)return 'Version du serveur incompatible.'
  if(!dest)return 'Serveur ou île indisponible.'
  if(ledger.pending[a.node])return 'Un passage vers ce serveur attend confirmation.'
  const seq=(ledger.sent[a.node]||0)+1
  const item=passage.embark(getSea(),t,dest,a,seq)
  if(typeof item==='string')return item
  ledger.sent[a.node]=seq;ledger.pending[a.node]=item;ledger.rev++
  log('Envoi vers '+dest.name+' · confirmation attendue')
  t.game.record('Foedus · départ vers '+dest.name)
  if(!commit())return 'Envoi en attente de sauvegarde.'
 }
 function exchange(source,order,receipt){
  if(order&&passage.validOrder(order)){
   const prev=ledger.received[source]?.seq||0
   if(order.seq===prev+1){
    const ok=passage.land(getSea(),order)
    if(ok)custos?.flow(source,id,order)
    ledger.received[source]={seq:order.seq,ok}
    ledger.rev++
    log(ok?'Arrivée confirmée · '+(order.kind==='swap'?'commerce':'migration'):'Arrivée refusée')
   }
  }
  const item=ledger.pending[source]
  if(item&&receipt?.seq===item.order.seq&&typeof receipt.ok==='boolean'){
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
  return {name,id,custos:cleanVersion(n.custos),players,pop,accounts,total,latency:number(n.latency,60000)?n.latency:null,tick:number(n.tick,60000)?n.tick:null,
   islands:n.islands.map(({id,name,pop,trade,move})=>({id,name,pop,trade:trade===true,move:move===true}))}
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
  return {schema:1,world:id,nodes,custos:custos?.outgoing(node),packets:nodes.map(n=>({source:n.id,...(n.id===id?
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
   node.islands=node.islands.slice(page,page+12)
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
  }catch{
   failure='Coordinateur injoignable ou accès refusé.'
   return {error:failure}
  }finally{busy=false}
 }
 const timer=setInterval(()=>pulse(),10000)
 timer.unref()
 return {admin,totals,receive,pulse,ledger,queue,report,close(){closed=true;clearInterval(timer)}}
}
module.exports={federation}
