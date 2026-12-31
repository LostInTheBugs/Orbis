const Sanitas=(()=>{
 const faith=typeof module==='undefined'?Religio:require('./religio.js')
 const justice=typeof module==='undefined'?Justitia:require('./justitia.js')
 const roads=typeof module==='undefined'?Mobilitas:require('./mobilitas.js')
 const plans={
  fire:['Caserne de pompiers',2,14,5,240],
  police:['Commissariat',3,14,5,180],
  pharmacy:['Pharmacie',3,10,4,0],
  seniors:['Maison de retraite',4,18,6,110],
  court:['Tribunal',3,20,10,0],
  jail:['Prison',4,16,14,0],
  temple:['Temple',2,14,6,0]
 }
 const types=Object.values(plans).map(p=>p[0])
 const kinds=Object.fromEntries(Object.entries(plans).map(([k,p])=>[p[0],k]))
 const service={medic:'Hôpital',fire:types[0],police:types[1]}
 const reach={medic:190,fire:240,police:180}
 const day=s=>1+Math.floor(s.time/50)
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
 const sites=(s,type)=>s.objects.filter(o=>o.type===type)
 const online=(s,o)=>!s.energy.off.includes(o.id)
 const residents=s=>s.people.filter(p=>!p.voyaging)
 function init(s){
  justice.init(s);faith.init(s)
  s.sanitas??={stock:0,units:[],history:[],policy:'urgent',log:[],deaths:0,years:0}
 }
 function plan(s,a,env){
  const {kind,x,y}=a
  if(typeof kind!=='string'||!Object.hasOwn(plans,kind)||!Number.isInteger(x)||!Number.isInteger(y))return {error:'Plan de service inconnu.'}
  if(kind==='temple'&&!s.religio.known.includes(a.faith??s.religio.origin))return {error:'Tradition inconnue. Attendre la prochaine journée du Bourg.'}
  const [name,age,wood,stone]=plans[kind]
  if(s.aetas.age<age||s.wood<wood||s.stone<stone)return {error:'Âge ou réserves insuffisants.'}
  if(sites(s,name).length>=4)return {error:'Quatre établissements de ce type maximum.'}
  if(x<16||x>623||y<20||y>349||env.elevation(x,y)<14||!env.reachable({x,y})||env.soil(x,y).type===6||s.objects.some(o=>Math.abs(x-o.x)<30&&Math.abs(y-o.y)<22))return {error:'Choisis une clairière accessible.'}
  return {name,wood,stone}
 }
 function build(s,a,env){
  if(a.kind==='belief'||a.kind==='rite')return faith.order(s,a,env)
  if(a.kind==='penal')return justice.order(s,a)
  if(a.kind==='policy'){
   if(s.aetas.age<3||!['urgent','all'].includes(a.value))return 'Priorité inconnue.'
   s.sanitas.policy=a.value;return
  }
  const v=plan(s,a,env)
  if(v.error)return v.error
  s.wood-=v.wood;s.stone-=v.stone
  const o=env.add(v.name,a.x,a.y)
  if(a.kind==='temple'){o.faith=a.faith??s.religio.origin;o.devotion=0}
  env.record(v.name+' en service')
 }
 function log(s,text){
  const list=s.sanitas.log
  list.unshift('J'+day(s)+' · '+text);list.length=Math.min(8,list.length)
 }
 function hospitals(s,controlled=()=>false){
  const pool=residents(s).filter(p=>p.age>=18&&p.age<65&&p.health>=55&&(!p.post||p.post==='medicine')&&!controlled(p.uid)&&p.factory==null&&!p.builder&&!p.guard&&!p.artist&&!p.spiritual&&!p.legal&&!p.custody)
   .sort((a,b)=>Number(b.post==='medicine')-Number(a.post==='medicine')||(b.education||0)-(a.education||0)||a.uid-b.uid)
  const list=sites(s,'Hôpital').map(o=>({o,team:[],beds:0,used:0,powered:online(s,o)}))
  for(const p of pool.slice(0,list.length*4)){
   const h=list.find(v=>v.o.id===p.workplace&&v.team.length<4)||list.reduce((a,b)=>a.team.length<=b.team.length?a:b)
   h.team.push(p.uid)
  }
  for(const h of list){
   const doctors=h.team.filter(uid=>pool.find(p=>p.uid===uid)?.post==='medicine').length
   h.beds=(h.team.length*2+doctors)*(h.powered?2:1)
  }
  return list
 }
 function coverage(s,kind,env){
  const bases=kind==='medic'?hospitals(s,env.controlled).filter(h=>h.beds).map(h=>h.o):sites(s,service[kind])
  return target=>{
   const base=bases.slice().sort((a,b)=>distance(a,target)-distance(b,target))[0]
   if(!base||distance(base,target)>reach[kind])return null
   const path=route(s,base,target,env)
   if(!path.length)return null
   let seconds=0,p=base
   for(const q of path){
    const d=distance(p,q),n=Math.max(1,Math.ceil(d/5))
    for(let i=0;i<n;i++)seconds+=d/n/speed(s,{x:p.x+(q.x-p.x)*i/n,y:p.y+(q.y-p.y)*i/n},q)
    p=q
   }
   return Math.ceil(seconds)
  }
 }
 const speed=(s,p,q)=>(q.lane?54:24)/(1+roads.intensity(s,roads.cell(p))*.016)
 const route=(s,base,target,env)=>roads.byRoad(s,{x:base.x,y:base.y,age:30,haul:true},target,env.direct,env.walk)
 function dispatch(s,kind,base,target,env,extra={}){
  if(!base||!target||distance(base,target)>reach[kind])return false
  const path=route(s,base,target,env)
  if(!path.length)return false
  s.sanitas.units.push({kind,x:base.x,y:base.y,base:base.id,target:target.id,path,elapsed:0,...extra})
  return true
 }
 function care(s,p,reserved=false){
  const v=s.sanitas
  const dose=reserved||v.stock>0&&(v.policy==='all'||p.health<65||p.ill)
  if(dose){if(!reserved)v.stock--;delete p.ill}
  p.health=Math.min(100,p.health+(s.aetas.known.includes('Médecine')?15:9)+(dose?6:0))
  s.urban.treated++
 }
 function finish(s,u){
  const row=s.sanitas.history.at(-1),late=u.elapsed>8
  if(!row)return
  row.calls++;row.seconds+=u.elapsed
  if(late)row.late++
  if(u.kind==='medic'){
   const p=s.people.find(p=>p.uid===u.patient&&!p.voyaging)
   if(u.reserved&&(late||!p))s.sanitas.stock=Math.min(120,s.sanitas.stock+1)
   if(!p)return
   if(late){p.health=Math.min(100,p.health+3);s.urban.treated++}
   else{const sick=!!p.ill;care(s,p,u.reserved);if(sick&&!p.ill)row.sick--}
   row.treated++
  }else if(u.kind==='police'){
   justice.investigate(s,u.file,u.elapsed)
   if(!late)row.solved++
   else penalize(s,u.target)
  }else{
   const ev=s.natura.event
   if(!late&&ev?.name==='Incendie'&&!ev.contained){
    const tree=s.objects.find(o=>o.id===u.target)
    if(tree)tree.ready=Math.min(tree.ready,s.time+52)
    ev.contained=true;ev.detail='Feu maîtrisé par les pompiers.';s.urban.rescues++
   }
  }
  log(s,({medic:'Ambulance',fire:'Pompiers',police:'Patrouille'})[u.kind]+' · '+u.elapsed.toFixed(1)+' s'+(late?' · intervention tardive':' · sur place'))
 }
 function advance(s,dt){
  const v=s.sanitas
  if(!v.units.length)return
  for(const u of v.units){
   let left=dt
   while(u.path.length&&left>0){
    const q=u.path[0],d=distance(u,q)
    const rate=speed(s,u,q)
    const step=Math.min(d,left*rate,5)
    u.elapsed+=step/rate;left-=step/rate
    if(step>=d){u.x=q.x;u.y=q.y;u.path.shift()}
    else{u.x+=(q.x-u.x)*step/d;u.y+=(q.y-u.y)*step/d;if(step<5)break}
   }
   if(!u.path.length)finish(s,u)
  }
  v.units=v.units.filter(u=>u.path.length)
 }
 function penalize(s,id){
  for(const p of s.people)if(!p.voyaging&&p.home===id)p.joy=Math.max(0,p.joy-3)
  log(s,'Vol non résolu · −3 bonheur dans le foyer')
 }
 function daily(s,env,deaths=0){
  const v=s.sanitas,d=day(s)
  if(v.history.at(-1)?.day===d)return
  const people=residents(s),homes=new Map(sites(s,'Maison').map(h=>[h.id,h]))
  const row={day:d,deaths,pop:people.length,sick:0,treated:0,waiting:0,beds:0,staff:0,elderly:0,crime:0,solved:0,calls:0,late:0,seconds:0}
  v.history.push(row);if(v.history.length>30)v.history.shift()
  const nearest=(type,target)=>sites(s,type).sort((a,b)=>distance(a,target)-distance(b,target))[0]
  const fire=s.natura.event
  if(fire?.name==='Incendie'&&!fire.contained){
   const tree=s.objects.find(o=>o.type==='Forêt'&&o.x===fire.x&&o.y===fire.y)
   if(tree&&dispatch(s,'fire',nearest(service.fire,tree),tree,env))log(s,'Incendie · camion en route')
  }
  if(s.aetas.age<3)return
  const occupied=[...new Set(people.map(p=>p.home))].map(id=>homes.get(id)).filter(Boolean)
  const incident=occupied.length&&justice.report(s,occupied,people,env)
  if(incident){
   const {target,id}=incident
   row.crime++
   if(!dispatch(s,'police',nearest(service.police,target),target,env,{file:id})){
    justice.investigate(s,id,Infinity);penalize(s,target.id)
   }
  }
  for(const p of people){
   delete p.onCall;delete p.retiredCare
   if(p.ill&&!--p.ill)delete p.ill
  }
  // Événement de jeu fictif, tiré par quartier.
  if(occupied.length&&d%5===0){
   const outbreak=d%15===0,spot=occupied[(d*17+3)%occupied.length]
   const affected=people.filter(p=>homes.has(p.home)&&(outbreak?distance(homes.get(p.home),spot)<=65:p.home===spot.id))
   for(const p of affected.slice(0,outbreak?24:4))p.ill=3
   log(s,(outbreak?'Épidémie':'Brumite')+' · '+Math.min(affected.length,outbreak?24:4)+' malades')
  }
  for(const p of people)if(p.ill)p.health=Math.max(0,p.health-12)
  const seniors=people.filter(p=>p.age>=60&&homes.has(p.home)).sort((a,b)=>b.age-a.age)
  for(const o of sites(s,types[3])){
   for(const p of seniors.filter(p=>!p.retiredCare&&distance(homes.get(p.home),o)<=110).slice(0,12)){
    p.retiredCare=o.id;p.longevity=Math.max(p.longevity||80,84)
    p.health=Math.min(100,p.health+4);p.joy=Math.min(100,p.joy+2);row.elderly++
   }
  }
  for(const o of sites(s,types[2]))v.stock=Math.min(120,v.stock+(online(s,o)?6:2))
  const list=hospitals(s,env.controlled)
  for(const h of list){
   row.staff+=h.team.length;row.beds+=h.beds
   for(const id of h.team)people.find(p=>p.uid===id).onCall=h.o.id
  }
  const patients=people.filter(p=>(p.health<100||p.ill)&&homes.has(p.home)).sort((a,b)=>a.health-b.health||a.uid-b.uid)
  for(const p of patients){
   const target=homes.get(p.home),urgent=p.health<65
   const h=list.filter(h=>h.used<h.beds&&distance(h.o,target)<=(urgent&&!h.sent?190:135))
    .sort((a,b)=>distance(a.o,target)-distance(b.o,target))[0]
   if(!h){row.waiting++;continue}
   if(urgent&&!h.sent&&dispatch(s,'medic',h.o,target,env,{patient:p.uid,reserved:v.stock>0})){if(v.stock)v.stock--;h.sent=true;h.used++;continue}
   if(distance(h.o,target)>135){row.waiting++;continue}
   h.used++;care(s,p);row.treated++
  }
  row.sick=people.filter(p=>p.ill).length
 }
 function stats(s){
  const v=s.sanitas,rows=v.history,total=k=>rows.reduce((n,r)=>n+r[k],0)
  const days=total('pop'),calls=total('calls')
  return {mean:v.deaths?v.years/v.deaths:null,mortality:days?1000*total('deaths')/days:0,calls,delay:calls?total('seconds')/calls:null,late:total('late'),crime:total('crime'),solved:total('solved')}
 }
 return {init,plans,kinds,types,reach,service,plan,build,hospitals,coverage,daily,advance,stats}
})()
if(typeof module!=='undefined')module.exports=Sanitas
