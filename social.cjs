const Aqua=require('./aqua.js')
const fs=require('node:fs')
const path=require('node:path')
const {randomUUID}=require('node:crypto')
const goods=['food','wood','stone']
const valid=(v,max=1000)=>Number.isSafeInteger(v)&&v>0&&v<=max
const fail=error=>({error})
const blocked='Cette opération est indisponible.'
const spend=(p,n)=>{p.coins-=n;p.savings=Math.min(p.savings||0,p.coins)}
const space=p=>12-goods.reduce((s,k)=>s+p.bag[k],0)
function social({folder,users,clients,now=Date.now}){
 const file=path.join(folder,'societas.json')
 let db=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):{letters:[],links:[],blocks:[]}
 const sends=new Map(),deals=new Map()
 const priv=(id,pair)=>pair.a===id||pair.b===id
 const other=(id,pair)=>pair.a===id?pair.b:pair.a
 const between=(a,b,pair)=>priv(a,pair)&&other(a,pair)===b
 const blockedPair=(a,b)=>db.blocks.some(v=>between(a,b,v))
 function persist(change){
  const next={...db,...change}
  fs.writeFileSync(file+'.tmp',JSON.stringify(next),{mode:0o600})
  fs.renameSync(file+'.tmp',file);db=next
  return {ok:true}
 }
 const status=id=>{
  const c=clients.get(id)
  return !c||now()-c.last>5000?'offline':c.away?'away':'online'
 }
 function presence(){
  return users().filter(v=>!v.banned&&status(v.id)!=='offline').map(v=>[v.name,status(v.id)==='away'?1:0])
 }
 function summary(id){
  return db.letters.filter(v=>v.b===id&&!v.read).length+db.links.filter(l=>l.b===id&&!l.accepted).length
 }
 function contact(u,t,a){
  const x=u.id,y=t.id
  if(x===y)return fail(blocked)
  const match=v=>between(x,y,v)
  const link=db.links.find(match)
  if(a.op==='block'||a.op==='unblock'){
   const blocks=db.blocks.filter(v=>v.a!==x||v.b!==y)
   if(a.op==='block')blocks.push({a:x,b:y})
   return persist({blocks,links:db.links.filter(v=>!match(v)),letters:db.letters.map(v=>match(v)&&v.b===x?{...v,read:true}:v)})
  }
  if(blockedPair(x,y))return fail(blocked)
  if(a.op==='friend'){
   if(!link)return persist({links:[...db.links,{a:x,b:y}]})
   if(link.b===x&&!link.accepted)return persist({links:db.links.map(l=>l===link?{...l,accepted:true}:l)})
  }
  if(a.op==='remove')return persist({links:db.links.filter(v=>!match(v))})
  if(a.op==='message'){
   if(typeof a.text!=='string'||!a.text.trim()||a.text.length>240||/[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/.test(a.text))return fail('Écris un message de 1 à 240 caractères.')
   const recent=(sends.get(x)||[]).filter(v=>now()-v<10000)
   if(recent.length>=5)return fail('Patiente quelques secondes.')
   sends.set(x,[...recent,now()])
   const messages=db.letters.filter(match)
   const keep=messages.length>=100?db.letters.filter(v=>v!==messages[0]):db.letters
   return persist({letters:[...keep,{a:x,b:y,text:a.text.trim(),at:now(),read:false}]})
  }
  return fail(blocked)
 }
 function actor(id,t){
  const c=clients.get(id)
  if(!c||!c.livesHere||c.game!==t.game||status(id)==='offline')return
  const uid=t.game.persona(id)?.uid
  return t.game.state.people.find(v=>v.uid===uid)
 }
 function activeDeals(t){
  const list=[]
  for(const [key,d] of deals){
   if(d.end<=now()){deals.delete(key);continue}
   if(d.game!==t.game)continue
   if(actor(d.a,t)?.uid!==d.seller||actor(d.b,t)?.uid!==d.buyer||blockedPair(d.a,d.b))deals.delete(key)
   else list.push(d)
  }
  return list
 }
 function query(u,t,req,remote){
  const list=users().filter(v=>!v.banned),me=u.id,p=actor(me,t),s=t.game.state
  const contacts=list.filter(v=>v.id!==me).map(v=>{
   const link=db.links.find(l=>between(me,v.id,l))
   const hero=actor(v.id,t)
   return {name:v.name,status:status(v.id),hero:hero?.name,uid:hero?.uid,
    friend:link?.accepted?'yes':link?.a===me?'sent':link?'waiting':'',
    blocked:db.blocks.some(l=>l.a===me&&l.b===v.id),unread:db.letters.filter(m=>m.b===me&&m.a===v.id&&!m.read).length}
  })
  const dest=list.find(v=>v.name===req.to&&v.id!==me)
  let letters=[]
  if(dest){
   const match=m=>between(me,dest.id,m)
   letters=db.letters.filter(match).map(m=>({mine:m.a===me,text:m.text,at:m.at}))
   if(db.letters.some(m=>match(m)&&m.b===me&&!m.read))persist({letters:db.letters.map(m=>match(m)&&m.b===me?{...m,read:true}:m)})
  }
  const trades=activeDeals(t).filter(d=>priv(me,d)).map(d=>({id:d.id,name:list.find(v=>v.id===other(me,d))?.name,incoming:d.b===me,good:d.good,qty:d.qty,price:d.price}))
  return {contacts,letters,trades,remote,away:!!clients.get(me)?.manualAway,
   hero:p&&{uid:p.uid,name:p.name,coins:p.coins,bag:p.bag,home:p.home,lease:p.lease,
    houses:t.game.houses().filter(h=>h.id===p.home||s.people.filter(v=>v.home===h.id).length<t.game.age().beds)
     .map(h=>({id:h.id,price:Aqua.price(s,h.id),owner:s.market.owners[h.id],mine:s.market.owners[h.id]===p.uid})),
    owner:Object.values(s.market.owners).includes(p.uid),day:t.game.day(),next:s.civitas.next,
    candidates:t.game.candidates(),vote:s.civitas.choices?.[p.uid]||s.civitas.voted?.includes(u.name),jobs:s.society?.jobs||[],guilds:s.society?.guilds||[]}}
 }
 function act(u,t,a,remote=[]){
  if(!t)return fail(blocked)
  if(a.op==='view')return query(u,t,a,remote)
  if(u.role==='visitor')return fail('Lecture seule.')
  if(a.op==='away'){
   const c=clients.get(u.id)
   if(!c)return fail(blocked)
   c.manualAway=a.enabled===true;c.away=c.manualAway
   return {ok:true}
  }
  const dest=typeof a.to==='string'&&users().find(v=>v.name===a.to&&!v.banned&&v.id!==u.id)
  if(['friend','remove','block','unblock','message'].includes(a.op))return dest?contact(u,dest,a):fail(blocked)
  const p=actor(u.id,t),g=t.game,s=g.state
  if(!p||a.uid!==p.uid||!t.rate)return fail('Incarne un adulte sur ton île active.')
  const board=s.society??={guilds:[],jobs:[]}
  const guild=board.guilds.find(v=>v.members.includes(u.name))
  const house=()=>g.houses().find(v=>v.id===a.house)
  if(a.op==='transfer'||a.op==='offer'){
   const q=dest&&actor(dest.id,t)
   if(!q||a.recipient!==q.uid||blockedPair(u.id,dest.id))return fail('Ce personnage est indisponible.')
   if(a.op==='transfer'){
    if(!valid(a.qty)||p.coins<a.qty)return fail('Montant indisponible.')
    spend(p,a.qty);q.coins+=a.qty
   }else{
    if(!goods.includes(a.good)||!valid(a.qty,12)||!Number.isSafeInteger(a.price)||a.price<0||a.price>1000||p.bag[a.good]<a.qty)return fail('Vérifie le prix et le contenu du sac.')
    if(activeDeals(t).some(v=>v.a===u.id))return fail('Une offre est déjà ouverte.')
    const id=randomUUID()
    deals.set(id,{id,a:u.id,b:dest.id,game:g,seller:p.uid,buyer:q.uid,good:a.good,qty:a.qty,price:a.price,end:now()+120000})
   }
  }else if(a.op==='accept'||a.op==='reject'){
   const d=activeDeals(t).find(v=>v.id===a.id&&priv(u.id,v))
   if(!d)return fail('Offre expirée.')
   if(a.op==='accept'){
    if(d.b!==u.id)return fail(blocked)
    const q=actor(d.a,t)
    if(q.bag[d.good]<d.qty||space(p)<d.qty||p.coins<d.price)return fail('Stock, place ou pièces insuffisants.')
    q.bag[d.good]-=d.qty;p.bag[d.good]+=d.qty;spend(p,d.price);q.coins+=d.price
   }
   deals.delete(d.id)
  }else if(a.op==='post'){
   if(!valid(a.qty,12)||!valid(a.price)||p.coins<a.price||!goods.includes(a.good)||board.jobs.some(v=>v.author===u.name)||board.jobs.length>=40)return fail('Une commande à la fois, rémunérée à l’avance.')
   spend(p,a.price)
   board.jobs.push({id:randomUUID(),author:u.name,payer:p.uid,good:a.good,qty:a.qty,price:a.price})
  }else if(a.op==='fill'||a.op==='cancel'){
   const j=board.jobs.find(j=>j.id===a.id)
   if(!j||(j.author===u.name)!==(a.op==='cancel'))return fail(blocked)
   if(a.op==='fill'){
    if(p.bag[j.good]<j.qty)return fail('Quantité insuffisante dans le sac.')
    p.bag[j.good]-=j.qty;s[j.good]+=j.qty;p.adventure.rep+=2
    if(guild)guild.progress++
   }
   const recipient=a.op==='cancel'?s.people.find(v=>v.uid===j.payer)||p:p
   recipient.coins+=j.price;board.jobs.splice(board.jobs.indexOf(j),1)
  }else if(a.op==='buy'||a.op==='rent'){
   const h=house(),buy=a.op==='buy',cost=buy?Aqua.price(s,h?.id):3
   if(buy&&a.price!=null&&a.price!==cost)return fail('Le prix a changé. Consulte la nouvelle estimation.')
   if(!h||p.coins<cost||p.deed===p.home||s.market.owners[h.id]||buy&&Object.values(s.market.owners).includes(p.uid))return fail('Logement ou fonds indisponibles.')
   if(h.id!==p.home&&s.people.filter(v=>v.home===h.id).length>=g.age().beds)return fail('Ce logement est complet.')
   if(!buy&&p.lease?.until>g.day())return fail('Bail encore actif.')
   if(s.people.some(v=>v!==p&&v.lease?.house===h.id&&v.lease.until>g.day()))return fail('Maison déjà louée.')
   spend(p,cost);s.civitas.treasury+=cost;p.home=h.id
   if(buy){s.market.owners[h.id]=p.uid;p.deed=h.id;delete p.lease}
   else p.lease={house:h.id,until:g.day()+7}
  }else if(a.op==='vote'){
   const error=g.vote(p,a.candidate,u.name)
   if(error)return fail(error)
  }else if(a.op==='create'){
   if(guild||board.guilds.length>=16||typeof a.name!=='string'||!/^[\p{L}\p{N} ’-]{3,30}$/u.test(a.name.trim())||board.guilds.some(v=>v.name.toLowerCase()===a.name.trim().toLowerCase()))return fail('Nom de guilde indisponible.')
   board.guilds.push({id:randomUUID(),name:a.name.trim(),members:[u.name],coins:0,progress:0})
  }else if(a.op==='join'){
   const other=board.guilds.find(v=>v.id===a.id)
   if(guild||!other)return fail(blocked)
   other.members.push(u.name)
  }else if(guild&&a.op==='donate'){
   if(!valid(a.qty)||p.coins<a.qty)return fail('Montant indisponible.')
   spend(p,a.qty);guild.coins+=a.qty
  }else if(guild&&a.op==='hall'){
   if(guild.members[0]!==u.name||guild.coins<20||guild.hall||!house()||a.house!==p.home||board.guilds.some(v=>v.hall===p.home)||s.market.owners[p.home]&&s.market.owners[p.home]!==p.uid)return fail('Siège indisponible ou trésorerie insuffisante.')
   guild.hall=p.home;guild.coins-=20;s.civitas.treasury+=20
  }else if(guild&&a.op==='leave'){
   guild.members=guild.members.filter(v=>v!==u.name)
   if(!guild.members.length){s.civitas.treasury+=guild.coins;board.guilds.splice(board.guilds.indexOf(guild),1)}
  }else return fail(blocked)
  return {ok:true,changed:true}
 }
 return {act,presence,summary,blockedPair}
}
module.exports={social}
