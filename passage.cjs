const {degree}=require('./scientia.js')
const market=require('./mercatura.js')
const {lots,find}=require('./maris.js')
const goods=['food','wood','stone','charge',...require('./industria.js').keys]
const jobs=['Agriculteur','Bûcheron','Mineur','Pêcheur','Artisan']
const traits=['Courage','Prudence','Ambition','Nonchalance','Générosité','Solitude','Curiosité','Sociabilité']
const integer=(v,max)=>Number.isSafeInteger(v)&&v>=0&&v<=max
const validPerson=p=>p&&typeof p.name==='string'&&/^[\p{L}0-9 ’-]{1,48}$/u.test(p.name)&&
 (p.education===undefined||integer(p.education,100))&&
 (p.degree===undefined||degree(p.degree)&&p.education>=60)&&
 (p.course===undefined?p.credits===undefined:degree(p.course)&&integer(p.credits,5)&&p.credits>0&&!p.degree&&p.education>=60)&&
 integer(p.age,69)&&p.age>=18&&jobs.includes(p.job)&&integer(p.skill,1e7)&&integer(p.coins,1e8)&&
 integer(p.dream,3)&&Array.isArray(p.traits)&&p.traits.length===3&&p.traits.every(v=>traits.includes(v))&&
 ['health','energy','joy','hunger'].every(k=>Number.isFinite(p[k])&&p[k]>=0&&p[k]<=100)
const validOrder=o=>o&&integer(o.seq,Number.MAX_SAFE_INTEGER)&&o.seq>0&&typeof o.from==='string'&&typeof o.to==='string'&&
 o.from.length<=64&&o.to.length<=64&&(o.kind==='visit'||(o.kind==='move'?validPerson(o.person):o.kind==='swap'&&goods.includes(o.give)&&goods.includes(o.take)&&o.give!==o.take))
function rights(sea,t){
 const r=sea.mundus.state.rules,opts=sea.mundus.opts(t)
 return {trade:!!(t.rate&&r.trade&&opts.trade&&find(t.game.state,'Chantier naval')),move:!!(t.rate&&r.migration&&opts.migration)}
}
function sufficient(s,key){
 return s[key]>=lots[key]+(key==='food'?2*s.people.length:key==='wood'?12:key==='stone'?3:0)
}
function embark(sea,t,dest,request,seq){
 const s=t.game.state,can=rights(sea,t)
 const {kind,give,take}=request
 const order={seq,from:t.id,to:dest.id,kind}
 if(kind==='visit'){
  if(!t.rate||!dest.visit||!sea.imperium.state.rules.diplomacy)return 'Les visites sont fermées.'
  if(s.civitas.treasury<3)return 'Il faut 3 pièces dans le trésor public.'
  s.civitas.treasury-=3
  return {order}
 }
 if(kind==='swap'){
  Object.assign(order,{give,take})
  if(!can.trade||!dest.trade)return 'Commerce automatique et chantier naval requis sur les deux îles.'
  if(!validOrder(order)||!sufficient(s,give))return 'Échange invalide ou réserves insuffisantes.'
  s[give]-=lots[give]
  return {order}
 }
 if(kind!=='move'||!can.move||!dest.move)return 'Les deux îles doivent autoriser les migrations.'
 const p=s.people.find(v=>!v.kitchen&&!Object.values(s.inns||{}).some(b=>b.owner===v.uid||b.desk?.uid===v.uid||b.guide?.uid===v.uid||b.maid?.uid===v.uid||b.rooms.some(r=>r.stay?.uid===v.uid))&&!v.dinnerTrip&&!Object.values(s.dining||{}).some(b=>b.owner===v.uid||b.chef?.uid===v.uid||b.waiter?.uid===v.uid)&&!v.shopTrip&&!Object.values(s.shops||{}).some(b=>b.owner===v.uid||b.clerk===v.uid)&&!s.fair?.stalls.some(l=>l.uid===v.uid)&&!v.workshop&&!v.custody&&!v.legal&&!s.justice.cases.some(f=>!f.closed&&f.uid===v.uid)&&!v.loan&&v.factory==null&&!Object.values(s.industry.firms).some(f=>f.owner===v.uid||f.partner===v.uid)&&!v.founderHero&&!v.heirOf&&!v.heir&&!v.legacyFrom&&!v.voyaging&&!t.residents?.has(v.uid)&&!t.game.controlled(v.uid)&&v.age>=18&&v.age<70&&!v.partner&&!v.guard&&!v.migrated&&jobs.includes(v.job)&&
   !s.civitas.council.includes(v.uid)&&v.uid!==s.civitas.chief&&
   (v.joy<65||v.hunger>=95||s.anima[v.uid].traits.includes('Curiosité'))&&
   !s.people.some(child=>child.age<18&&s.family[child.uid].parents.includes(v.uid)))
 if(!p||s.people.length<=12)return 'Aucun adulte disponible pour un départ volontaire.'
 const mind=s.anima[p.uid]
 const {name,age,job,skill,coins,health,energy,joy,hunger}=p
 order.person={name,age,job,skill,coins,health,energy,joy,hunger,education:p.education||0,degree:p.degree,course:p.course,credits:p.credits,traits:mind.traits,dream:mind.dream}
 if(!validOrder(order))return 'Départ impossible.'
 s.family[p.uid].abroad=true
 s.people.splice(s.people.indexOf(p),1)
 s.people.forEach((v,i)=>{v.id=i})
 delete s.anima[p.uid]
 s.reserved=(s.reserved||0)+1
 t.revision++
 return {order,passenger:{p,mind}}
}
function land(sea,order){
 if(!validOrder(order))return false
 const t=sea.find(order.to)
 if(order.kind==='visit'){
  if(!t?.rate||!sea.imperium.state.rules.diplomacy||t!==sea.capital&&(!t.owner||!find(t.game.state,'Auberge')&&!find(t.game.state,'Hôtel')))return false
  const s=t.game.state
  s.civitas.treasury+=3
  s.market.guests=(s.market.guests||0)+1
  t.game.record('Concordia · une délégation en visite apporte 3 pièces.')
  return true
 }
 if(!t||!t.owner)return false
 const can=rights(sea,t),g=t.game,s=g.state
 if(order.kind==='swap'){
  if(!can.trade||!sufficient(s,order.take))return false
  market.trade(s,order.take,lots[order.take],false);market.trade(s,order.give,lots[order.give],true)
  s[order.take]-=lots[order.take];s[order.give]+=lots[order.give]
  g.record('Foedus · échange reçu')
  return true
 }
 if(!can.move||s.people.length>=g.capacity()||s.food<2*(s.people.length+1))return false
 const h=g.houses().find(h=>s.people.filter(p=>p.home===h.id).length<g.beds(h.id))
 if(!h)return false
 const {name,age,job,skill,coins,health,energy,joy,hunger,traits,dream}=order.person,uid=++s.personId
 s.family[uid]={name,parents:[]}
 s.anima[uid]={traits,dream,wish:job,history:[[g.day(),'migration','un autre serveur']],since:g.day(),plan:'routine'}
 s.people.push({uid,name,age,job,skill,coins,health,energy,joy,hunger,education:order.person.education||0,degree:order.person.degree,course:order.person.course,credits:order.person.credits,migrated:true,id:s.people.length,home:h.id,x:h.x,y:h.y,path:[],wait:1,bonds:{},task:'Découvre son nouveau foyer'})
 t.revision++
 g.record(name+' arrive d’un autre serveur.')
 return true
}
function settle(t,{order,passenger},ok){
 const s=t.game.state
 if(order.kind==='visit'){
  if(!ok)s.civitas.treasury+=3
  else for(const p of s.people)p.joy=Math.min(100,p.joy+1)
  t.game.record(ok?'Concordia · retour de la délégation, moral +1':'Visite refusée · 3 pièces restituées')
  return
 }
 if(order.kind==='swap'){
  const key=ok?order.take:order.give
  if(ok){market.trade(s,order.give,lots[order.give],false);market.trade(s,key,lots[key],true)}
  s[key]+=lots[key]
 }else{
  s.reserved--
  const {p,mind}=passenger
  if(ok){
   if(p.bag)for(const k of ['food','wood','stone'])s[k]+=p.bag[k]
   for(const v of s.people)delete v.bonds[p.uid]
  }else{
   delete s.family[p.uid].abroad
   s.anima[p.uid]=mind
   s.people.push({...p,id:s.people.length,target:null,path:[],wait:0})
  }
  t.revision++
 }
 t.game.record(ok?'Foedus · passage confirmé':'Foedus · passage refusé, retour au village')
}
module.exports={embark,land,settle,validOrder,rights}
