const fs=require('node:fs')
const path=require('node:path')
const {randomUUID}=require('node:crypto')
const {gzipSync,gunzipSync}=require('node:zlib')
const {release,compare,validate}=require('./nexus.cjs')
const {archipelago}=require('./archipelago.cjs')
const cap=6*1024*1024
const goodId=id=>typeof id==='string'&&/^[0-9a-f-]{36}$/.test(id)
function compatible(v){
 try{return compare(v).compatible}catch{return false}
}
function clean(v){
 if(!v||typeof v.version!=='string'||!/^\d{1,7}\.\d{1,7}\.\d{1,7}$/.test(v.version))return null
 const num=(n,max)=>Number.isFinite(n)&&n>=0&&n<=max?n:null
 return {version:v.version,protocol:num(v.protocol,10000),saveFormat:num(v.saveFormat,10000),
  lowDisk:v.lowDisk===true,cpu:num(v.cpu,100000),capacity:num(v.capacity,10000),accept:v.accept===true,backup:v.backup===true,
  saved:num(v.saved,Number.MAX_SAFE_INTEGER),maintenance:v.maintenance===true,compatible:compatible(v)}
}
function score(n){
 const c=n.custos
 if(!n.online||!c?.compatible||!c.accept||c.maintenance||c.lowDisk||n.tick>50||!c.capacity||n.players>=c.capacity||n.total>=1001)return Infinity
 return (n.players/c.capacity)*50+Math.min(50,(n.tick??10))+(c.cpu??25)*.15+n.pop/200+n.total/10
}
function write(file,bytes){
 fs.writeFileSync(file+'.tmp',bytes,{mode:0o600})
 fs.renameSync(file+'.tmp',file)
}
function decode(bytes,world){
 if(bytes.length>cap)throw Error('Copie trop grande')
 const box=JSON.parse(gunzipSync(bytes,{maxOutputLength:48*1024*1024}))
 if(!goodId(box.world)||box.world!==world||!compatible(box.release)||!Number.isSafeInteger(box.at))throw Error('Copie incompatible')
 validate(box.data)
 return box
}
function create({folder,id,url,counts,snapshot,issue,now=Date.now}){
 const file=path.join(folder,'custos.json'),replica=path.join(folder,'custos-replica.gz'),recovery=path.join(folder,'custos-recovery.gz')
 const state=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):
  {accept:false,backup:false,maintenance:false,targets:[],auto:false,events:[],flows:[],alarms:{},campaign:null}
 state.receivers??=[]
 state.archived??={}
 const jobs=new Map()
 let upload
 // Blocs bornés pour rester sous la limite HTTP de 8 Kio, même derrière Nginx.
 const partial=new Map()
 function receivePart(source,v){
  if(!state.receivers.includes(source)||!goodId(source)||!goodId(v?.ref)||
    !Number.isSafeInteger(v.offset)||v.offset<0||typeof v.data!=='string'||!v.data.length||v.data.length>7200||
    v.data.length%4||!/^[a-zA-Z0-9+/]+={0,2}$/.test(v.data)||typeof v.last!=='boolean')return null
  const prior=state.archived[source]
  if(prior?.ref===v.ref)return {done:true}
  if(prior&&now()-prior.at<300000)return null
  const file=path.join(folder,'custos-member-'+source+'.gz')
  const tmp=file+'.partial',bytes=Buffer.from(v.data,'base64')
  let part=partial.get(source)
  if(part?.ref!==v.ref){
   if(v.offset!==0)return {offset:0}
   part={ref:v.ref,offset:0}
   partial.set(source,part)
  }
  if(v.offset!==part.offset)return {offset:part.offset}
  if(part.offset+bytes.length>cap)return null
  try{
   fs.writeFileSync(tmp,bytes,{flag:v.offset?'a':'w',mode:0o600})
   part.offset+=bytes.length
   if(!v.last)return {offset:part.offset}
   decode(fs.readFileSync(tmp),source)
   fs.renameSync(tmp,file)
   partial.delete(source)
   state.archived[source]={ref:v.ref,at:now()}
   event('Copie du membre vérifiée · '+source.slice(0,8))
   alarm('receive'+source,'Copie du membre refusée · '+source.slice(0,8),false)
   return {done:true}
  }catch{
   partial.delete(source)
   alarm('receive'+source,'Copie du membre refusée · '+source.slice(0,8),true)
   return {offset:0}
  }
 }
 async function sendCopy(ready,send){
  if(!state.exportCopy||!ready){upload=null;return}
  try{
   if(!upload){
    const raw=Buffer.from(JSON.stringify({at:now(),world:id,release,data:snapshot()}))
    if(raw.length>48*1024*1024)throw Error()
    const bytes=gzipSync(raw,{level:3})
    if(bytes.length>cap)throw Error()
    upload={bytes,offset:0,ref:randomUUID()}
   }
   for(let i=0;i<6&&upload&&state.exportCopy;i++){
    const {bytes,offset,ref}=upload,end=Math.min(offset+5400,bytes.length)
    const result=await send({ref,offset,last:end===bytes.length,data:bytes.subarray(offset,end).toString('base64')})
    if(!upload||!state.exportCopy)return
    if(result?.done===true){
     upload=null;state.exported=now()
     event('Copie enregistrée chez le coordinateur')
     break
    }
    if(!Number.isSafeInteger(result?.offset)||result.offset<0||result.offset>=bytes.length)throw Error()
    upload.offset=result.offset
   }
   alarm('export','Envoi de la copie en échec',false)
  }catch{alarm('export','Envoi de la copie en échec',true)}
 }
 let previousTicket
 let shadow,checkpoint=0,lastStep=0,started=now(),lastBackup=null,lastPulse=0
 const persist=()=>write(file,JSON.stringify(state))
 function event(text,level='info'){
  state.events.unshift({at:now(),level,text})
  state.events.length=Math.min(80,state.events.length);persist()
 }
 function alarm(key,text,active){
  if(!!state.alarms[key]===!!active)return
  if(active)state.alarms[key]=text
  else delete state.alarms[key]
  event(active?text:'Résolu · '+text,active?'alert':'info')
 }
 function flow(from,to,order){
  const ref=from+'/'+to+'/'+order.seq
  if(state.flows.some(v=>v.ref===ref))return
  state.flows.unshift({ref,from,to,at:now(),kind:order.kind,give:order.give,take:order.take})
  state.flows.length=Math.min(48,state.flows.length)
  try{persist()}catch{state.alarms.flow='Journal des passages indisponible'}
 }
 function advertise(){
  const c=counts()
  return {...release,lowDisk:c.lowDisk,cpu:c.cpu,capacity:c.capacity,maintenance:state.maintenance,
   accept:state.accept,backup:state.backup,saved:state.saved||null}
 }
 function configure(a,f){
  if(!f.available)return {error:'Serveur Internet requis.'}
  if(a.action==='custos'){
   if(!['accept','backup','maintenance','auto'].every(k=>typeof a[k]==='boolean'))return {error:'Paramètres incomplets.'}
   state.maintenance=a.maintenance
   state.auto=!f.hub&&a.auto
   state.accept=!!f.hub&&a.accept
   state.backup=!!f.hub&&a.backup
   if(typeof a.exportCopy==='boolean')state.exportCopy=!!f.hub&&a.exportCopy
   if(!state.exportCopy)upload=null
   if(!state.backup)shadow=null
   event('Préférences Custos enregistrées')
  }else if(a.action==='receiveCopy'){
   if(f.hub||!goodId(a.node)||typeof a.enabled!=='boolean'||!f.members.some(n=>n.id===a.node&&!n.blocked))return {error:'Membre indisponible.'}
   state.receivers=state.receivers.filter(k=>k!==a.node)
   if(a.enabled)state.receivers.push(a.node)
   else partial.delete(a.node)
   event((a.enabled?'Dépôt autorisé · ':'Dépôt suspendu · ')+a.node)
  }else if(a.action==='replicate'){
   if(f.hub||!goodId(a.node)||typeof a.enabled!=='boolean'||!f.members.some(n=>n.id===a.node&&!n.blocked))return {error:'Membre indisponible.'}
   state.targets=state.targets.filter(k=>k!==a.node)
   if(a.enabled)state.targets.push(a.node)
   event((a.enabled?'Copie autorisée · ':'Copie suspendue · ')+a.node)
  }else if(a.action==='campaign'){
   if(f.hub)return {error:'Commande du coordinateur.'}
   state.campaign=a.enabled?{...release,at:now()}:null
   event(a.enabled?'Version cible · '+release.version:'Campagne clôturée')
  }else return {error:'Commande inconnue.'}
 }
 function best(f){
  if(!f.active||f.hub)return null
  return f.nodes.map(n=>n.id===id?{...n,custos:{...n.custos,accept:true}}:n)
   .filter(n=>Number.isFinite(score(n))&&!jobs.has(n.id)).sort((a,b)=>score(a)-score(b))[0]
 }
 function invite(f,hours){
  if(!state.auto||!f.active||f.hub)return null
  const n=best(f)
  if(!n)return {error:'Aucun serveur disponible pour une nouvelle île.'}
  if(n.id===id)return null
  return new Promise(resolve=>{
   const job={id:randomUUID(),hours}
   const timeout=setTimeout(()=>finish({error:'Le serveur choisi ne répond pas. Réessaie dans quelques instants.'}),18000)
   function finish(result){clearTimeout(timeout);jobs.delete(n.id);resolve(result)}
   jobs.set(n.id,{job,finish,name:n.name})
  })
 }
 function answer(node,a){
  const job=jobs.get(node)
  if(!job||job.job.id!==a?.id)return false
  let valid=false
  try{
   const u=new URL(a.link)
   valid=u.protocol==='https:'&&!u.username&&!u.password&&!u.search&&u.pathname==='/coop'&&/^#[a-f0-9]{32}$/.test(u.hash)
  }catch{}
  job.finish(valid?{link:a.link,remote:job.name}:{error:'Le membre a refusé la création.'})
  if(valid)event('Invitation routée vers '+job.name)
  return true
 }
 function ticket(job){
  if(!job||!goodId(job.id)||!state.accept||state.maintenance||![1,24,168].includes(job.hours))return {id:job?.id}
  if(previousTicket?.id===job.id)return previousTicket
  const c=counts()
  if(c.lowDisk||c.tick>50||c.players>=c.capacity)return {id:job.id}
  const v=issue(job.hours)
  previousTicket={id:job.id,link:url+'/coop#'+v.code}
  return previousTicket
 }
 function outgoing(n){
  if(!n.custos?.compatible)return {}
  const receive=state.receivers.includes(n.id)&&(!state.archived[n.id]||now()-state.archived[n.id].at>=300000)
  const response={receive,campaign:state.campaign,job:jobs.get(n.id)?.job}
  if(state.targets.includes(n.id)&&n.custos.backup&&(!n.custos.saved||now()-n.custos.saved>=300000)){
   try{
    if(!lastBackup||now()-lastBackup.at>=60000){
     const at=now(),raw=Buffer.from(JSON.stringify({at,world:id,release,data:snapshot()}))
     if(raw.length>48*1024*1024)throw Error()
     const packed=gzipSync(raw,{level:3})
     if(packed.length>cap)throw Error()
     lastBackup={at,packed:packed.toString('base64')}
    }
    response.copy=lastBackup.packed
    alarm('copy','Échec de compression de la sauvegarde',false)
   }catch{alarm('copy','Échec de compression de la sauvegarde',true)}
  }
  return response
 }
 function incoming(v,world){
  lastPulse=now()
  if(shadow){
   shadow=null;event('Coordinateur de retour · copie de secours arrêtée')
  }
  if(!v)return
  const campaign=compatible(v.campaign)?v.campaign:null
  alarm('campaign','Version cible incompatible',!!v.campaign&&!campaign)
  if(campaign?.version!==state.campaign?.version){
   state.campaign=campaign?{version:campaign.version,at:now()}:null
   event(campaign?'Version demandée · '+campaign.version:'Fin de campagne')
  }
  if(v.copy&&state.backup){
   try{
    const bytes=Buffer.from(v.copy,'base64'),box=decode(bytes,world)
    if(!state.saved||box.at>state.saved){
     write(replica,bytes)
     state.saved=box.at
     event('Copie du coordinateur vérifiée et enregistrée')
    }
    alarm('replica','Copie refusée ou illisible',false)
   }catch{alarm('replica','Copie refusée ou illisible',true)}
  }
 }
 function watch(f,issues={}){
  for(const [key,text] of [['saving','Sauvegarde locale en échec'],['archive','Archivage en échec'],['disk','Moins de 512 Mio disponibles']])alarm(key,text,issues[key])
  const active=new Set()
  if(f.active)for(const n of f.nodes){
   if(n.id===id)continue
   for(const [kind,bad,text] of [['offline',!n.online,'Serveur hors ligne'],['version',n.online&&!n.custos?.compatible,'Version incompatible ou inconnue'],['slow',n.online&&n.tick>50,'Simulation lente']]){
    const key=kind+n.id
    if(bad)active.add(key)
    alarm(key,text+' · '+n.name,bad)
   }
  }
  for(const key of Object.keys(state.alarms))if(/^(offline|version|slow)/.test(key)&&!active.has(key))alarm(key,state.alarms[key],false)
  const lost=f.active&&f.hub&&now()-(lastPulse||started)>35000
  alarm('hub','Coordinateur injoignable',lost)
  if(!lost||!state.backup||!state.saved){shadow=null;return}
  try{
   if(!shadow){
    const box=decode(fs.readFileSync(replica),f.world)
    let data=box.data
    if(fs.existsSync(recovery)){
     const prior=decode(fs.readFileSync(recovery),f.world)
     if(prior.base===box.at)data=prior.data
    }
    shadow={sea:archipelago(data,[],true),ledger:data.foedus,base:box.at}
    lastStep=now()-5000;checkpoint=0
    event('Simulation de secours démarrée en isolation')
   }
   const dt=Math.max(0,Math.min(10,(now()-lastStep)/1000))
   lastStep=now()
   const sea=shadow.sea,r=sea.mundus.state.rules,h=sea.mundus.localHour(now())
   for(const t of sea.all){
    if(!t.rate)continue
    const before=t.game.day()
    t.game.tick(dt*50/(r.clock==='real'?86400:r.clock==='hour'?3600:1800),r.years,h)
    if(before!==t.game.day()){
     const s=t.game.state
     s.maris.lastDecision=t.game.day()
     if((t===sea.capital||sea.imperium.culture(t))&&s.people.length>=10){s[s.maris.native]++;t.game.govern()}
     if(t!==sea.capital){sea.imperium.daily(t);sea.mundus.daily(t,sea.imperium.culture(t))}
    }
   }
   if(!checkpoint||now()-checkpoint>=30000){
    const data={...sea.snapshot(),format:release.saveFormat,foedus:shadow.ledger}
    const packed=gzipSync(JSON.stringify({data,base:shadow.base,world:f.world,at:now(),release}))
    if(packed.length>cap)throw Error('Copie de secours trop grande')
    write(recovery,packed)
    checkpoint=now()
   }
   alarm('standby','Erreur de reprise de la simulation',false)
  }catch{shadow=null;alarm('standby','Erreur de reprise de la simulation',true)}
 }
 function report(f){
  const {events,alarms,targets,campaign,auto,backup,accept,maintenance,saved,flows}=state
  const candidate=best(f)
  return {events,alarms,targets,campaign,auto,backup,accept,maintenance,saved,flows,
   standby:shadow?{at:checkpoint,day:shadow.sea.capital.game.day(),islands:shadow.sea.all.length}:null,
   receivers:state.receivers,exportCopy:!!state.exportCopy,exported:state.exported,archived:state.archived,
   suggested:candidate&&candidate.name+' · '+candidate.id.slice(0,8)}
 }
 return {sendCopy,receivePart,flows:()=>state.flows,report,advertise,configure,event,watch,invite,answer,ticket,outgoing,incoming,flow,
  close(){for(const j of jobs.values())j.finish({error:'Arrêt du serveur.'})}}
}
module.exports={create,clean,score,decode}
