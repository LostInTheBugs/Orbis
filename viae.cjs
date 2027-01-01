const Survey=require('./exploratio.js')
const fs=require('node:fs'),path=require('node:path')
const {randomUUID}=require('node:crypto')
const goods=['food','wood','stone']
const size=b=>goods.reduce((n,k)=>n+b[k],0)
const int=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max
const fail=error=>({error})
const valid=s=>typeof s==='string'&&/^[\p{L}\p{N}_-]{2,24}$/u.test(s)
const refused=fail('Opération indisponible. Actualise Viae.')
function viae({folder,id,ledger,commit,getSea,ports,online,world,send,now=Date.now}){
 const {geography,locate,route,rename,frontier}=require('./terrarum.cjs')
 const atlas=geography(folder)
 const file=path.join(folder,'viae.json')
 let db=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):{trips:{},clubs:[],mail:[],blocks:[]}
 function published(){
  const rows=ports()
  const linked=new Map()
  for(const p of rows){
   const [host,key]=p.port.split('/')
   if(!key?.startsWith('colonia-'))continue
   const reef=key.slice(8)+'/reef',claim=db.claims?.[reef]
   if(claim?.nameBy?.startsWith(host+'/'))linked.set(reef,{...p,port:reef,frontier:true,village:true,founder:claim.nameBy})
  }
  const extra=rows.filter(p=>p.port.endsWith('/port')&&p.opens&&p.visit).map(p=>{
   const node=p.port.split('/')[0]
   const reef=node+'/reef'
   if(linked.has(reef)){
    const colony=linked.get(reef)
    linked.delete(reef)
    return colony
   }
   return frontier(node,db.claims?.[node+'/reef'])
  })
  return rows.filter(p=>!p.port.includes('/colonia-')).concat(extra,[...linked.values()])
 }
 const busy=new Set()
 const tickets=ledger.voyages??={}
 function receive(node,a){
  if(!valid(a?.name))return refused
  const origin=node+'/'+(typeof a.isle==='string'&&a.isle.length<=64?a.isle:'port')
  const key=node+'/'+a.name,stamp=now()
  const save=(value={ok:true})=>{
   fs.writeFileSync(file+'.tmp',JSON.stringify(copy),{mode:0o600})
   fs.renameSync(file+'.tmp',file);db=copy
   return value
  }
  const copy=a.op==='view'?db:structuredClone(db)
  const {trips,clubs,mail,blocks}=copy
  const club=clubs.find(c=>c.members.includes(key))
  const t=trips[key],active=t&&!t.done&&stamp>=t.arrive&&!t.back
  const present=Object.entries(trips).filter(([,v])=>!v.done&&!v.back&&stamp>=v.arrive)
  const blocked=(x,y)=>blocks.some(b=>b[0]===x&&b[1]===y)
  if(a.op==='view'){
   const letters=mail.filter(m=>m.from===key||m.to===key).slice(-60)
   const guests=present.map(([who,v])=>({who,port:v.port,hero:v.hero,offer:v.offer,inn:v.inn,walk:v.walk,at:v.at}))
   const rows=published(),charts=new Set(Array.isArray(a.charts)?a.charts:[])
   const seen=rows.filter(p=>charts.has(p.port)).map(p=>p.port)
   if(active)seen.push(t.port)
   const map=atlas(rows,origin,key,seen,a.fog!==false)
   const ships=Object.values(trips).filter(v=>!v.done&&(v.back||v.arrive)>stamp&&v.origin).map(v=>({from:v.origin,to:v.port,arrive:v.arrive,back:v.back,duration:v.duration}))
   return {ok:true,stamp,ports:map,origin,ships,letters,guests,clubs,blocked:blocks.filter(b=>b[0]===key).map(b=>b[1]),trip:t&&!t.done?t:null}
  }
  if(a.op==='readMap'){
   const letter=mail.find(m=>m.id===a.id&&m.to===key&&m.chart)
   if(!letter||blocked(key,letter.from)||blocked(letter.from,key))return refused
   atlas(published(),origin,key,letter.chart)
   letter.read=true
   return save()
  }
  if(a.op==='message'||a.op==='block'||a.op==='shareMap'){
   const to=a.to
   if(typeof to!=='string'||to.split('/').length!==2||!valid(to.split('/')[1])||to===key||!online(to.split('/')[0]))return refused
   if(a.op==='block'){
    copy.blocks=blocks.filter(b=>b[0]!==key||b[1]!==to)
    if(a.enabled===true)copy.blocks.push([key,to])
    return save()
   }
   let chart
   if(a.op==='shareMap'){
    const p=atlas(published(),origin,key,null,a.fog!==false).find(v=>v.port===a.port&&!v.fog)
    if(!p)return fail('Explore cette terre avant de partager sa carte.')
    chart={id:randomUUID(),chart:p.port}
    a.text='Carte marine · '+p.name+' ('+p.x+', '+p.y+')'
   }
   if(blocked(to,key)||blocked(key,to)||typeof a.text!=='string'||!/^[^\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]{1,240}$/u.test(a.text)||!a.text.trim())return refused
   if(mail.filter(m=>m.from===key&&stamp-m.at<10000).length>=5)return fail('Patiente quelques secondes.')
   mail.push({...chart,from:key,to,text:a.text.trim(),at:stamp})
   copy.mail=mail.slice(-5000)
   return save()
  }
  if(a.op==='found'){
   if(club||clubs.length>=64||typeof a.title!=='string'||!/^[\p{L}\p{N} ’-]{3,30}$/u.test(a.title.trim())||clubs.some(c=>c.title.toLowerCase()===a.title.trim().toLowerCase()))return refused
   clubs.push({id:randomUUID(),title:a.title.trim(),members:[key],missions:0})
   return save()
  }
  if(a.op==='join'){
   const c=clubs.find(v=>v.id===a.club)
   if(club||!c||c.members.length>=64)return refused
   c.members.push(key);return save()
  }
  if(a.op==='leave'&&club){
   club.members=club.members.filter(m=>m!==key)
   if(!club.members.length)clubs.splice(clubs.indexOf(club),1)
   return save()
  }
  if(a.op==='depart'){
   const v=a.ticket
   if(!v||typeof v.port!=='string'||v.port.length>110||!int(v.seq,1e9)||!v.seq)return refused
   if(t&&v.seq===t.seq)return {ok:true}
   if(t&&!t.done||v.seq!==(t?.seq||0)+1)return refused
   if(!int(v.coins,1000)||!goods.every(k=>int(v.bag?.[k],12))||size(v.bag)>12||typeof v.hero!=='string'||v.hero.length>64)return refused
   const rows=published()
   const dest=atlas(rows,origin,key).find(p=>p.port===v.port&&p.visit)
   const shore=rows.find(p=>p.port===v.port)?.shore||''
   const duration=(dest?.seconds||15)*1000
   const trip={origin,duration,seq:v.seq,port:v.port,hero:v.hero,coins:v.coins,bag:Object.fromEntries(goods.map(k=>[k,v.bag[k]])),arrive:stamp+duration}
   if(dest){
    const land=Array.from(shore,(c,i)=>+c>1?i:-1).filter(i=>i>=0)
    trip.points=land.length>=3?[.2,.55,.8].map(n=>land[Math.floor(n*land.length)]):[227,378,490]
    trip.step=0
    const dock=locate(shore)
    if(dock>=0){trip.walk=[dock];trip.at=trip.arrive}
   }
   if(!dest){trip.done=true;trip.cancelled=true}
   trips[key]=trip
   return save()
  }
  if(!t||a.seq!==t.seq)return refused
  if(a.op==='return'){
   if(!t.done&&!t.back){
    delete t.offer;t.back=stamp+(t.duration||15000)
    return save({ok:true,sailing:true})
   }
   if(!t.done&&stamp<t.back)return {ok:true,sailing:true}
   t.done=true
   return save({ok:true,receipt:t})
  }
  if(!active)return refused
  if(a.op==='settle'){
   const dest=published().find(p=>p.port===t.port&&p.frontier)
   const cell=t.walk?.at(-1)
   if(!dest||dest.founder||t.offer||!Number.isInteger(cell)||stamp<t.at+(t.walk.length-1)*180||t.bag.wood<2||t.bag.stone<1)return fail('Récif libre, trajet terminé, deux bois et une pierre requis. Retire ton offre avant de fonder.')
   const place={game:{state:{}}}
   const error=rename(place,a.title)
   if(error)return fail(error)
   copy.claims??={}
   copy.claims[t.port]={cell,name:place.game.state.placeName,nameBy:key}
   t.bag.wood-=2;t.bag.stone--
   return save()
  }
  if(a.op==='walk'|| a.op==='gather'){
   const dest=published().find(p=>p.port===t.port&&p.visit)
   if(!dest?.shore)return fail('Le village ne reçoit plus de visites.')
   const from=t.walk?.at(-1)??locate(dest.shore)
   if(t.walk&&stamp<t.at+(t.walk.length-1)*180)return fail('Attends la fin du trajet.')
   if(a.op==='walk'){
    const steps=route(dest.shore,from,a.cell)
    if(!steps)return fail('Choisis une terre accessible à pied.')
    t.walk=steps;t.at=stamp
   }else{
    if(t.gathered||size(t.bag)>=12||!t.walk||from===locate(dest.shore))return fail('Éloigne-toi du quai et garde une place dans ton sac.')
    const land=atlas([dest],origin,key,t.port)[0]
    t.bag[land.resource]++;t.gathered=land.resource
   }
   return save()
  }
  if(a.op==='inn'&&!t.inn&&t.coins>=1){t.inn=true;t.coins--;return save()}
  if(a.op==='mission'&&!t.mission){
   if(a.kind==='freight'&&t.bag.wood>=2&&!t.offer){t.bag.wood-=2;t.coins+=6}
   else if(a.kind==='scout'&&t.inn&&a.point===t.points[t.step]){
    if(++t.step<3)return save()
    t.coins+=3
   }
   else return refused
   t.mission=a.kind
   if(club)club.missions++
   return save()
  }
  if(a.op==='offer'&&goods.includes(a.good)&&t.bag[a.good]>0&&int(a.price,100)&&a.price){
   t.offer={id:randomUUID(),good:a.good,price:a.price}
   return save()
  }
  if(a.op==='withdraw'){delete t.offer;return save()}
  if(a.op==='buy'){
   const seller=present.find(([who,v])=>who!==key&&v.port===t.port&&v.offer&&v.offer.id===a.offer)?.[1]
   if(!seller||size(t.bag)>=12)return refused
   const {good,price}=seller.offer
   if(t.coins<price||seller.bag[good]<1||seller.coins+price>1000000)return refused
   t.coins-=price;seller.coins+=price;seller.bag[good]--;t.bag[good]++
   delete seller.offer;return save()
  }
  return refused
 }
 async function act(user,home,a){
  if(!home||user.role==='visitor'||!online(id)||busy.has(user.id))return fail('Viae nécessite une fédération active. Réessaie dans un instant.')
  busy.add(user.id)
  try{
   const s=home.game.state
   const rules=()=>getSea?.().mundus?.state.rules.exploration||Survey.defaults
   const prefix='port:'+world()+':'
   const call=body=>send({...body,isle:home.id,name:user.name,fog:rules().fog,
    charts:body.op==='view'?s.maris?.survey?.known.filter(k=>k.startsWith(prefix)).map(k=>k.slice(prefix.length)):undefined})
   if(a.op==='surveyPort'){
    const view=await call({op:'view'})
    const p=view.ports?.find(v=>v.port===a.port&&v.port!==view.origin)
    if(!view.ok||!p||!int(p.miles,100000)||home.owner!==user.id||!home.rate||home.game.persona(user.id)||getSea().find(home.id)!==home||home.game.state!==s||prefix!=='port:'+world()+':')return refused
    const dest={key:prefix+p.port,name:published().find(v=>v.port===p.port)?.name||'Terre cartographiée',miles:p.miles}
    const error=Survey.order(s,{op:'sail',safe:a.safe},dest,rules(),uid=>home.game.controlled(uid)||home.residents?.has(uid))
    if(error)return fail(error)
    ledger.rev++
    return commit()?{ok:true}:fail('Sauvegarde en attente.')
   }
   const ticketFor=(uid,trip)=>tickets[uid]?.active&&tickets[uid].seq===trip?.seq&&tickets[uid].world===world()
   const provinces=getSea?.().imperium.provinces
   const local=()=>({survey:home.owner===user.id&&s.maris?.survey?{rules:rules(),left:s.maris.survey.trip?.left,last:s.maris.survey.journal[0]}:null,colonies:provinces?.report(home,user)||[],canRename:home.owner===user.id,me:id+'/'+user.name})
   if(a.op==='province'||a.op==='populate'){
    if(!provinces)return refused
    let error
    if(a.op==='populate'){
     const view=await call({op:'view'})
     const reef=view.ports?.find(p=>p.port===a.port)
     if(!view.ok||!reef?.visit||!ticketFor(user.id,view.trip)||reef.founder!==id+'/'+user.name||!view.trip||view.trip.port!==a.port||view.trip.back||view.trip.arrive>view.stamp)return refused
     error=provinces.found(home,user,reef)
     if(!error)ledger.rev++
    }else error=provinces.manage(home,user,a)
    if(error)return fail(error)
    return commit()?{ok:true}:fail('Sauvegarde en attente.')
   }
   if(a.op==='rename'){
    if(home.owner!==user.id)return refused
    const error=rename(home,a.title)
    if(error)return fail(error)
    return commit()?{ok:true}:fail('Sauvegarde en attente.')
   }
   let ticket=tickets[user.id]
   if(a.op==='depart'){
    const seat=home.game.persona(user.id),p=s.people.find(v=>v.uid===seat?.uid)
    if(ticket?.active||!home.rate||!p||seat.trip||p.uid!==a.uid||!int(a.coins,1000)||p.coins<a.coins||!published().some(v=>v.visit&&v.port===a.port))return refused
    const bag=Object.fromEntries(goods.map(k=>[k,p.bag[k]]))
    if(!goods.every(k=>int(bag[k],12))||size(bag)>12)return refused
    ledger.rev++
    ticket=tickets[user.id]={active:true,world:world(),seq:(ticket?.seq||0)+1,uid:p.uid,port:a.port,hero:p.name,coins:a.coins,bag}
    p.coins-=a.coins;p.savings=Math.min(p.savings||0,p.coins)
    for(const k of goods)p.bag[k]=0
    home.game.release(user.id);p.voyaging=true;p.task='En voyage'
   }
   if(ticket?.active){
    if(ticket.world!==world())return fail('Reconnecte le monde de départ.')
    if(!ticket.sent){
     if(!commit())throw Error()
     const r=await call({op:'depart',ticket})
     if(!r.ok)return r
     ticket.sent=true
    }
    const finish=async()=>{
     const r=await call({op:'return',seq:ticket.seq})
     if(!r.ok||r.sailing)return r
     const v=r.receipt,p=s.people.find(v=>v.uid===ticket.uid)
     if(!p?.voyaging||tickets[user.id]!==ticket||v?.seq!==ticket.seq||!v.done||!int(v.coins,1000010)||!goods.every(k=>int(v.bag?.[k],12))||size(v.bag)>12)return refused
     for(const k of goods)p.bag[k]=v.bag[k]
     p.coins+=v.coins;delete p.voyaging;p.task='De retour au village'
     ledger.rev++
     tickets[user.id]={seq:ticket.seq}
     if(!commit())throw Error()
     return {ok:true,landed:true,cancelled:v.cancelled}
    }
    if(a.op==='return')return await finish()
    if(a.op==='view'){
     const r=await call({op:'view'})
     if(!r.ok)return r
     if(!r.trip||r.trip.back&&r.stamp>=r.trip.back){
      const landed=await finish()
      if(!landed.landed)return landed
      return {...r,...landed,trip:null,...local()}
     }
     return {...r,...local()}
    }
   }
   if(a.op==='depart')return {ok:true}
   if(!ticket?.active&&!['view','message','block','shareMap','readMap','join','found','leave'].includes(a.op))return refused
   const r=await call({...a,seq:ticket?.seq})
   return a.op==='view'?{...r,...local()}:r
  }catch{return fail('Liaison interrompue. Rouvre Viae pour reprendre le voyage.')}
  finally{busy.delete(user.id)}
 }
 return {receive,act}
}
module.exports={viae}
