const fs=require('node:fs')
const path=require('node:path')
const {origin,randomKey,keyPattern}=require('./atlas.cjs')

function publisher(folder,info){
  const file=path.join(folder,'atlas.json')
  let config=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):{url:'',targets:[]}
  const status=new Map(),latency=new Map()
  let stopped=false, sequence=Promise.resolve()
  const pendingRemovals=new Map()
  function store(next){
    fs.writeFileSync(file+'.tmp',JSON.stringify(next),{mode:0o600})
    fs.renameSync(file+'.tmp',file)
    config=next
  }
  async function send(target,withdraw){
    const {nodeId,...details}=info()
    const body=withdraw?{action:'withdraw',nodeId,owner:target.owner}:
      {action:'publish',nodeId,owner:target.owner,url:config.url,...details}
    try{
      const start=performance.now()
      const response=await fetch(target.origin+'/v1/servers',{
        method:'POST',redirect:'error',signal:AbortSignal.timeout(4500),
        headers:{Authorization:'Bearer '+target.key,'Content-Type':'application/json'},
        body:JSON.stringify(body)
      })
      await response.body?.cancel()
      if(!response.ok)throw Error('Refus HTTP '+response.status)
      if(!withdraw)latency.set(target.origin,Math.round(performance.now()-start))
      return withdraw?'Retiré':'Publié'
    }catch(e){latency.delete(target.origin);return e.message.startsWith('Refus HTTP')?e.message:'Injoignable'}
  }
  function refresh(){
    // Sérialiser les envois pour qu’un retrait suive toujours une publication en vol.
    sequence=sequence.then(async()=>{
      await Promise.all([...pendingRemovals].map(async ([url,target])=>{
        const state=await send(target,true)
        if(state==='Retiré'||Date.now()-target.since>180000)pendingRemovals.delete(url)
      }))
      if(stopped||info().mode!=='public')return
      await Promise.all(config.targets.map(async t=>{
        const state=await send(t,false)
        if(config.targets.includes(t))status.set(t.origin,state)
      }))
    })
    return sequence
  }
  function configure({action,link,url,target}){
    if(action==='atlasAdd'){
      if(info().mode!=='public')return {error:'Active d’abord le mode public.'}
      if(config.targets.length>=6)return {error:'Six annuaires maximum.'}
      let host,destination,key
      try{
        const endpoint=new URL(link)
        key=endpoint.hash.slice(1)
        endpoint.hash=''
        destination=origin(endpoint.href)
        host=origin(url)
        if(!keyPattern.test(key))throw Error()
      }catch{return {error:'Vérifie le lien de publication Atlas et l’adresse du jeu.'}}
      if(config.targets.length&&config.url!==host)return {error:'Retire les annonces avant de changer l’adresse du jeu.'}
      if(config.targets.some(t=>t.origin===destination))return {error:'Annuaire déjà ajouté.'}
      const item={origin:destination,key,owner:randomKey()}
      store({url:host,targets:[...config.targets,item]})
    }else{
      const remove=config.targets.filter(t=>action==='atlasClear'||target===t.origin)
      const keep=config.targets.filter(t=>!remove.includes(t))
      store({url:keep.length?config.url:'',targets:keep})
      for(const t of remove){
        status.delete(t.origin);latency.delete(t.origin)
        pendingRemovals.set(t.origin,{...t,since:Date.now()})
      }
    }
    refresh()
    return {}
  }
  function report(){
    return {url:config.url,targets:config.targets.map(t=>({origin:t.origin,ms:latency.get(t.origin),state:status.get(t.origin)||'En attente'})),
      removing:[...pendingRemovals.keys()]}
  }
  const timer=setInterval(refresh,30000)
  timer.unref()
  return {configure,report,refresh,close(){stopped=true;clearInterval(timer)}}
}
module.exports={publisher}
