const Nundinae=require('./nundinae.js')
const Exploration=require('./exploratio.js')
const Religio=require('./religio.js')
const Cultura=require('./cultura.js')
const Maris=require('./maris.js')
const {randomUUID}=require('node:crypto')
const cultures=[
 ['Sylvaria','#387b45','Agriculture','Pacifique','food','Fête des moissons'],
 ['Thaloria','#2865a2','Commerce','Opportuniste','wood','Marché des marées'],
 ['Valdoria','#a73327','Métallurgie','Expansionniste','stone','Feux de la forge'],
 ['Soléane','#b57816','Savoirs','Diplomatique','food','Nuit des étoiles'],
 ['Nordheim','#70458b','Sylviculture','Isolationniste','wood','Veillée des pins']
]
const defaults={limit:5,trade:true,migration:true,clock:'classic',years:1,zone:'Europe/Paris'}
function connect(saved,{all,find,territory,commerce,offers,pacts,between,enabled}){
 const state=saved||{rules:{...defaults},nations:{},relations:{},options:{},history:[],moves:0,trades:0}
 const {rules,nations,relations,options,history}=state
 rules.zone??=defaults.zone
 let zone,formatter,minute,hours
 function localHour(now=Date.now()){
  if(rules.clock!=='real')return null
  const stamp=Math.floor(now/60000)
  if(zone!==rules.zone||stamp!==minute){
   if(zone!==rules.zone)formatter=new Intl.DateTimeFormat('fr-FR',{timeZone:rules.zone,hourCycle:'h23',hour:'2-digit',minute:'2-digit'})
   const [h,m]=formatter.format(now).split(':').map(Number)
   hours=h+m/60;minute=stamp;zone=rules.zone
  }
  return hours
 }
 const groups=['all','players','npc']
 const bounds={age:[0,5],population:[8,1000],research:[0,require('./aetas.js').techs.length]}
 function applyLimits(t){
  if(rules.fairs)t.game.state.fairRules={...rules.fairs}
  else delete t.game.state.fairRules
  const a=t.game.state.aetas,group=/^(nation|colony)-/.test(t.id)?'npc':'players'
  const caps={}
  for(const key of Object.keys(bounds)){
   const values=[rules.progression?.all?.[key],rules.progression?.[group]?.[key]].filter(Number.isInteger)
   if(values.length)caps[key]=Math.min(...values)
  }
  if(Object.keys(caps).length)a.caps=caps
  else delete a.caps
 }
 all.forEach(applyLimits)
 const count=()=>Object.keys(nations).length
 const nation=t=>nations[t.id]
 const opts=t=>nation(t)||t.id.startsWith('colony-')?{trade:true,migration:true}:options[t.id]||{trade:false,migration:false}
 const pair=(a,b)=>[a.id,b.id].sort().join('/')
 const ally=(a,b)=>pacts.some(p=>between(p,a.id,b.id))
 const opinion=(a,b)=>relations[pair(a,b)]??0
 const adjust=(a,b,v)=>relations[pair(a,b)]=Math.max(-100,Math.min(100,opinion(a,b)+v))
 function log(t,b,text){
  history.unshift({a:t.id,b:b.id,day:t.game.day(),text})
  history.length=Math.min(60,history.length)
 }
 function configure(input){
  if(!input||!Number.isInteger(input.limit)||input.limit<count()||input.limit>20||input.limit<0||
    typeof input.trade!=='boolean'||typeof input.migration!=='boolean'||
    !['classic','hour','real'].includes(input.clock)||![1,7,30,365].includes(input.years))return 'Paramètres invalides. Conserve au moins le nombre de civilisations existantes.'
  const next=input.zone??rules.zone
  if(typeof next!=='string'||next.length>64)return 'Fuseau inconnu.'
  try{new Intl.DateTimeFormat('fr-FR',{timeZone:next})}catch{return 'Fuseau inconnu.'}
  if(input.newLayout!==undefined&&input.newLayout!=='rotation'&&(typeof input.newLayout!=='string'||!Object.hasOwn(require('./terra.js').layouts,input.newLayout)))return 'Relief inconnu.'
  if(input.exploration!==undefined&&!Exploration.valid(input.exploration))return 'Paramètres d’exploration invalides.'
  if(input.fairs!==undefined&&!Nundinae.valid(input.fairs))return 'Calendrier des foires invalide.'
  if(input.progression!==undefined){
   const caps={}
   for(const group of groups){
    const row=input.progression?.[group]
    if(!row||typeof row!=='object'||Array.isArray(row))return 'Groupe de progression invalide.'
    caps[group]={}
    for(const [key,[min,max]] of Object.entries(bounds)){
     const n=row[key]
     if(n==null)continue
     if(!Number.isInteger(n)||n<min||n>max)return 'Plafond de progression invalide.'
     caps[group][key]=n
    }
   }
   rules.progression=caps
   all.forEach(applyLimits)
  }
  if(input.fairs!==undefined){
   const {every,first,guests}=input.fairs
   rules.fairs={every,first,guests}
   for(const t of all){
    applyLimits(t)
    if(!every)Nundinae.close(t.game.state,t.game.record)
   }
  }
  if(input.newLayout!==undefined)rules.newLayout=input.newLayout
  if(input.exploration)rules.exploration=Object.fromEntries(Object.keys(Exploration.defaults).map(k=>[k,input.exploration[k]]))
  for(const key of Object.keys(defaults))rules[key]=key==='zone'?next:input[key]
 }
 function harbour(t){
  const g=t.game,s=g.state
  for(const [i,plan] of Maris.plans.entries()){
   if(Maris.find(s,plan.type)||Maris.reason(s,plan))continue
   for(let y=32;y<340;y+=4)for(let x=22;x<620;x+=4){
    if(Maris.site(s,plan,{x,y},g)&&!g.act(7+i,{x,y})){t.revision++;return}
   }
  }
 }
 function create(){
  if(!enabled)return 'Archipel requis.'
  const i=count()
  if(i>=rules.limit)return 'Limite de civilisations atteinte.'
  const [base,color,specialty,temper,resource,tradition]=cultures[i%cultures.length]
  const name=base+(i>=5?' '+(Math.floor(i/5)+1):'')
  const id='nation-'+randomUUID()
  const t=territory({id,owner:id,slot:all.length},{layout:i%2?'archipelago':'island',seed:name+'-'+id.slice(7,15)})
  applyLimits(t)
  const g=t.game
  // Six jours de fondation avec les mêmes coûts et les mêmes règles que les joueurs.
  for(let n=0;n<6;n++){
   g.govern()
   for(let j=0;j<125;j++)g.tick(.4)
   harbour(t)
  }
  g.state.logs=[];g.record('Fondation de '+name+'.')
  nations[id]={name,color,specialty,temper,resource,tradition}
  all.push(t)
 }
 function policy(t,input){
  if(typeof input.trade!=='boolean'||typeof input.migration!=='boolean')return 'Choix inconnu.'
  options[t.id]={trade:input.trade,migration:input.migration}
  t.game.record('Politique maritime mise à jour.')
 }
 function gift(t,to){
  const b=find(to),s=t.game.state
  if(!b||b===t||!b.rate||!t.rate)return 'Destination indisponible.'
  if(s.food<s.people.length*2+8)return 'Conserve deux jours de réserve avant un don.'
  s.food-=8;b.game.state.food+=8
  adjust(t,b,6);log(t,b,'Don de 8 vivres')
  t.game.record('Don de 8 vivres envoyé.');b.game.record('Don reçu · 8 vivres.')
 }
 function deal(t,b,kind){
  if(kind==='trade')state.trades++
  adjust(t,b,kind==='leave'?-25:kind==='ally'?20:10)
  log(t,b,kind==='leave'?'Alliance rompue':kind==='ally'?'Alliance conclue':'Échange commercial')
 }
 function migrate(t,b){
  const s=t.game.state,d=b.game.state
  if(!rules.migration||!opts(t).migration||!opts(b).migration||!t.rate||!b.rate||t===b||opinion(t,b)<-20||
    s.people.length<=12||d.people.length>=b.game.capacity()||d.food<2*d.people.length)return false
  const crisis=s.people.length>=t.game.capacity()||s.food<s.people.length||s.mood<55
  if(!crisis)return false
  const home=b.game.houses().find(h=>d.people.filter(p=>p.home===h.id).length<b.game.beds(h.id))
  if(!home)return false
  const p=s.people.find(v=>!Object.values(s.inns||{}).some(b=>b.owner===v.uid||b.desk?.uid===v.uid||b.guide?.uid===v.uid||b.maid?.uid===v.uid||b.rooms.some(r=>r.stay?.uid===v.uid))&&!v.dinnerTrip&&!Object.values(s.dining||{}).some(b=>b.owner===v.uid||b.chef?.uid===v.uid||b.waiter?.uid===v.uid)&&!v.shopTrip&&!Object.values(s.shops||{}).some(b=>b.owner===v.uid||b.clerk===v.uid)&&!s.fair?.stalls.some(l=>l.uid===v.uid)&&!v.workshop?.order&&!v.custody&&!v.legal&&!s.justice.cases.some(f=>!f.closed&&f.uid===v.uid)&&!v.loan&&v.factory==null&&!Object.values(s.industry.firms).some(f=>f.owner===v.uid||f.partner===v.uid)&&!v.founderHero&&!v.heirOf&&!v.heir&&!v.legacyFrom&&!v.voyaging&&!t.residents?.has(v.uid)&&!t.game.controlled(v.uid)&&v.age>=18&&v.age<70&&!v.partner&&!v.guard&&v.uid!==s.civitas.chief&&!s.civitas.council.includes(v.uid)&&
    !['Berger','Forestier'].includes(v.job)&&!v.migrated&&
    (v.joy<65||v.hunger>=95||s.anima[v.uid].traits.includes('Curiosité'))&&
    !s.people.some(child=>child.age<18&&s.family[child.uid].parents.includes(v.uid)))
  if(!p)return false
  // Les identifiants locaux sont remappés. Les ancêtres partagés conservent leur origine.
  const refs=new Map(Object.entries(d.family).filter(([,v])=>v.origin).map(([k,v])=>[v.origin,+k]))
  function copy(id){
   const f=s.family[id],origin=f.origin||t.id+'/'+id
   if(refs.has(origin))return refs.get(origin)
   const local=++d.personId
   refs.set(origin,local)
   d.family[local]={name:f.name,origin,abroad:true,parents:f.parents.map(copy)}
   return local
  }
  const uid=copy(p.uid),mind=s.anima[p.uid]
  for(const [id,f] of Object.entries(s.family))if(f.parents.includes(p.uid))copy(+id)
  delete d.family[uid].abroad
  s.family[p.uid].abroad=true
  s.people.splice(s.people.indexOf(p),1)
  s.people.forEach((v,i)=>{v.id=i;delete v.bonds[p.uid]})
  delete s.anima[p.uid]
  const oldName=nation(t)?.name||'une île voisine'
  const newName=nation(b)?.name||'une île voisine'
  for(const h of mind.history)h[0]+=b.game.day()-t.game.day()
  mind.since=b.game.day();mind.plan='routine';delete mind.visit
  mind.history.unshift([b.game.day(),'migration',oldName]);mind.history.length=Math.min(12,mind.history.length)
  d.anima[uid]=mind
  for(const key of ['spiritual','shrine','prayer','prayed','opinion','marched','artist','venue','outing','outingDay','post','lastPost','workplace','campus','attended','onCall','retiredCare','service','socialLevel','schoolWait'])delete p[key]
  d.people.push({...p,id:d.people.length,uid,migrated:true,home:home.id,x:home.x,y:home.y,path:[],target:null,bonds:{},wait:1,task:'Découvre son nouveau foyer'})
  t.revision++;b.revision++;state.moves++
  t.game.record(p.name+' part vivre sur '+newName+'.')
  b.game.record(p.name+' arrive depuis '+oldName+'.')
  adjust(t,b,4);log(t,b,'Migration · '+p.name)
  return true
 }
 const yard=t=>!!Maris.find(t.game.state,'Chantier naval')
 function daily(t,ai=nation(t)){
  const s=t.game.state,day=t.game.day()
  if(ai){
   if(ai.specialty==='Savoirs')s.aetas.points+=2
   s[ai.resource]+=Maris.lots[ai.resource]
   if(day%6===1){s.mood=Math.min(100,s.mood+3);t.game.record(ai.tradition+' · '+ai.name)}
   if(day%3===0)harbour(t)
   for(const offer of offers.slice().filter(o=>o.to===t.id)){
    const partner=find(offer.from)
    if(!partner||!partner.rate)continue
    const reserve=offer.take==='food'?s.people.length*2:0
    const threshold=ai.temper==='Isolationniste'?45:ai.temper==='Diplomatique'?10:20
    const ready=offer.alliance?opinion(t,partner)>=threshold:opinion(t,partner)>=-20&&s[offer.take]>=reserve+Maris.lots[offer.take]
    commerce(t,{command:ready?'accept':'cancel',id:offer.id})
   }
  }
  const others=all.filter(b=>b!==t&&b.rate&&b.id!=='port')
  const guests=rules.trade&&opts(t).trade?others.filter(b=>opts(b).trade&&opinion(t,b)>-21):[]
  if(guests.length){
   Religio.exchange(s,guests)
   if(day%7===0&&s.religio?.policy==='open'&&s.religio.origin&&s.religio.lastDiplomacy!==day){
    s.religio.lastDiplomacy=day
    for(const b of guests)if(b.game.state.religio?.policy==='open'&&b.game.state.religio.origin===s.religio.origin)adjust(t,b,1)
   }
  }
  if(guests.length&&s.fair&&!s.fair.guest&&s.fairRules?.guests!==false){
   const b=guests[day%guests.length]
   Nundinae.welcome(s,b.game.state,b.game.state.placeName||nation(b)?.name||'Île '+b.slot)
   b.revision++
  }
  if(guests.length){
   const partners=guests.map(b=>({state:b.game.state,name:b.game.state.placeName||nation(b)?.name||'Île '+b.slot}))
   Cultura.tourism(s,partners)
   if(s.inns)t.game.welcome(partners)
  }
  if(day%3===0&&opts(t).migration){
   for(const b of others.sort((a,b)=>opinion(t,b)-opinion(t,a)))if(migrate(t,b))break
  }
  if(!rules.trade||!opts(t).trade||!yard(t)||s.maris.cargo.length)return
  const partners=others.filter(b=>yard(b)&&!b.game.state.maris.cargo.length&&opinion(t,b)>-21&&!offers.some(o=>between(o,t.id,b.id)))
  if(!partners.length||offers.some(o=>o.from===t.id))return
  const b=partners[(day+t.slot)%partners.length],d=b.game.state
  if(ai&&opinion(t,b)>=40&&!ally(t,b)){
   commerce(t,{command:'ally',to:b.id})
   return
  }
  if(!opts(b).trade&&!ai)return
  const available=(w,k)=>w[k]>=Maris.lots[k]+(k==='food'?2*w.people.length:k==='wood'?30:5)
  const goods=['food','wood','stone']
  const give=ai&&available(s,ai.resource)?ai.resource:goods.filter(k=>available(s,k)).sort((a,b)=>s[b]-s[a])[0]
  const take=goods.filter(k=>k!==give&&available(d,k)).sort((a,b)=>s[a]/Maris.lots[a]-s[b]/Maris.lots[b])[0]
  if(!give||!take)return
  if(!commerce(t,{command:'trade',to:b.id,give,take})&&opts(b).trade){
   const offer=offers.find(o=>o.from===t.id&&o.to===b.id)
   if(offer)commerce(b,{command:'accept',id:offer.id})
  }
 }
 function routes(){
  return all.flatMap(t=>t.game.state.maris.cargo.filter(v=>v.from).map(v=>({from:v.from,to:t.id,kind:v.kind,
    progress:Math.max(0,Math.min(1,(t.game.state.time-v.start)/(v.end-v.start)))})))
 }
 function report(home){
  return {rules,history:history.filter(r=>!home||r.a===home.id||r.b===home.id).slice(0,15),
   routes:routes(),count:count(),moves:state.moves,trades:state.trades,options:home?opts(home):undefined}
 }
 return {state,applyLimits,opts,localHour,adjust,configure,create,policy,gift,deal,migrate,daily,report,nation,opinion,ally}
}
module.exports={connect}
