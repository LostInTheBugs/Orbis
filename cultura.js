const Cultura=(()=>{
 const venues={
  Restaurant:{age:2,wood:12,stone:3,role:'Chef de cuisine',theme:'Saveurs',capacity:16},
  Théâtre:{age:3,wood:18,stone:6,role:'Comédien',theme:'Arts',capacity:36},
  Monument:{age:3,wood:6,stone:12,theme:'Patrimoine',capacity:20},
  Musée:{age:4,wood:15,stone:10,role:'Peintre',theme:'Patrimoine',capacity:28},
  Stade:{age:4,wood:22,stone:12,role:'Entraîneur',theme:'Sport',capacity:60},
  Hôtel:{age:4,wood:20,stone:8,role:'Hôtelier',capacity:12}
 }
 const programs={
  feast:['Fête des lanternes',null,8,'Saveurs'],
  festival:['Festival des masques','Théâtre',14,'Arts'],
  cup:['Coupe des îles','Stade',16,'Sport'],
  exhibit:['Nuit des musées','Musée',12,'Patrimoine']
 }
 const day=s=>1+Math.floor(s.time/50)
 const open=(s,o)=>!s.energy?.off.includes(o.id)
 const sites=s=>s.objects.filter(o=>Object.hasOwn(venues,o.type)&&open(s,o))
 function init(s){
  s.culture??={history:[],scores:{Arts:0,Sport:0,Patrimoine:0,Saveurs:0}}
 }
 function today(s){
  const h=s.culture.history,d=day(s)
  if(h.at(-1)?.day!==d){
   h.push({day:d,visits:0,entries:{},tourists:0,revenue:0,origins:[]})
   if(h.length>30)h.shift()
  }
  return h.at(-1)
 }
 function plan(s,{kind,x,y},{reachable,elevation,soil}){
  if(typeof kind!=='string'||!Object.hasOwn(venues,kind)||!Number.isInteger(x)||!Number.isInteger(y))return {error:'Projet inconnu.'}
  const {age,wood,stone}=venues[kind]
  if(s.aetas.age<age)return {error:'Âge insuffisant.'}
  if(s.objects.filter(o=>o.type===kind).length>=4)return {error:'Quatre établissements de ce type au maximum.'}
  if(s.wood<wood||s.stone<stone)return {error:'Matériaux insuffisants.'}
  if(x<16||x>623||y<20||y>349||elevation(x,y)<14||!reachable({x,y})||soil(x,y).type===6||s.objects.some(o=>Math.abs(x-o.x)<32&&Math.abs(y-o.y)<23))return {error:'Choisis une clairière accessible.'}
  return {name:kind,wood,stone}
 }
 function reason(s,key){
  if(typeof key!=='string'||!Object.hasOwn(programs,key))return 'Programme inconnu.'
  const [,type,cost]=programs[key]
  if(s.aetas.age<2)return 'Bourg requis.'
  if(s.culture.history.at(-1)?.day===day(s)&&s.culture.history.at(-1).event)return 'Un événement par jour.'
  if(type&&!sites(s).some(o=>o.type===type))return type+' en service requis.'
  if(s.civitas.treasury<cost)return 'Trésor insuffisant.'
 }
 function build(s,a,env){
  if(a.kind==='event'){
   const error=reason(s,a.value)
   if(error)return error
   const [name,type,cost,theme]=programs[a.value],row=today(s)
   const site=type?sites(s).find(o=>o.type===type):s.objects.find(o=>o.type==='Maison')
   if(!site)return 'Aucun lieu disponible.'
   s.civitas.treasury-=cost
   row.event=name;row.host=site.id
   if(a.value==='cup'){
    const score=i=>s.people.filter(p=>!p.voyaging&&p.uid%2===i).reduce((n,p)=>n+Math.floor(p.skill||0)+p.uid,day(s)*(i+1))%6
    const a=score(0),b=score(1)
    row.event+=' · Aigles '+a+' – '+b+' Dauphins · '+(a===b?'égalité':a>b?'victoire des Aigles':'victoire des Dauphins')
   }
   s.culture.scores[theme]+=12
   for(const p of s.people)if(!p.voyaging)p.joy=Math.min(100,p.joy+2)
   env.record(row.event)
   return
  }
  const v=plan(s,a,env)
  if(v.error)return v.error
  s.wood-=v.wood;s.stone-=v.stone
  env.add(v.name,a.x,a.y);env.record('Inauguration · '+v.name)
 }
 function daily(s,controlled=()=>false){
  const row=today(s)
  if(row.staffed)return
  row.staffed=true
  for(const p of s.people){delete p.artist;delete p.venue;delete p.outing}
  const pool=s.people.filter(p=>p.age>=18&&p.age<65&&!p.voyaging&&!p.legal&&!p.custody&&p.health>=50&&!p.post&&!p.campus&&!p.guard&&!p.builder&&p.factory==null&&!controlled(p.uid))
  for(const o of sites(s)){
   const v=venues[o.type]
   if(v.theme)s.culture.scores[v.theme]+=o.type==='Monument'?1+Math.min(4,Math.floor((s.time-o.born)/500)):1
   if(!v.role||!pool.length||s.dining?.[o.id]||s.inns?.[o.id])continue
   const p=pool.shift()
   p.artist=v.role;p.venue=o.id
  }
 }
 function visit(s,p,phase,route){
  if(phase!=='leisure'||p.outingDay===day(s)||p.voyaging)return false
  const row=today(s)
  if(row.empty&&row.uid===s.uid&&!row.event)return false
  const available=sites(s);row.empty=!available.length;row.uid=s.uid
  const choices=available.filter(o=>!s.dining?.[o.id]&&venues[o.type].theme&&(row.entries[o.id]||0)<venues[o.type].capacity&&(o.type!=='Restaurant'||s.food>s.people.length))
  const host=s.objects.find(o=>o.id===row.host)
  if(host?.type==='Maison')choices.unshift(host)
  if(!choices.length)return false
  const traits=s.anima?.[p.uid]?.traits||[]
  const taste=traits.includes('Curiosité')?'Patrimoine':traits.includes('Courage')?'Sport':traits.includes('Sociabilité')?'Arts':'Saveurs'
  const o=choices.find(o=>o===host)||choices.find(o=>venues[o.type]?.theme===taste)||choices[(p.uid+day(s))%choices.length]
  const path=route(p,o)
  if(!path.length)return false
  p.outingDay=day(s);p.outing=o.id;p.path=path
  p.task='En route · '+(o===host?row.event:o.type)
  return true
 }
 function arrive(s,p,remember=()=>{}){
  const o=s.objects.find(o=>o.id===p.outing)
  delete p.outing
  if(!o||p.outingDay!==day(s)||Math.hypot(o.x-p.x,o.y-p.y)>5||!open(s,o))return
  const v=venues[o.type],row=today(s),n=row.entries[o.id]||0
  if(v&&n>=v.capacity||!v&&row.host!==o.id)return
  if(o.type==='Restaurant'){
   if(s.dining?.[o.id]||s.food<=s.people.length)return
   s.food--;p.hunger=Math.max(0,p.hunger-15)
  }
  row.entries[o.id]=n+1;row.visits++
  p.joy=Math.min(100,p.joy+(row.host===o.id?8:4))
  s.culture.scores[v?.theme||'Saveurs']++
  if(row.host===o.id)remember(p,'celebration',row.event)
  p.task=row.host===o.id?row.event:o.type==='Théâtre'?'Assiste au spectacle':o.type==='Restaurant'?'Dîne en ville':'Sortie · '+o.type
 }
 function tourism(s,partners){
  const row=today(s)
  if(row.toured||!s.objects.some(o=>o.type==='Port'))return
  row.toured=true
  const places=sites(s)
  let beds=places.filter(o=>o.type==='Hôtel'&&!s.inns?.[o.id]&&s.people.some(p=>p.venue===o.id)).length*venues.Hôtel.capacity
  const appeal=places.filter(o=>venues[o.type].theme).length+Number(!!row.event)*3
  for(const {name,state} of partners){
   if(!beds||!appeal)break
   if(state===s||!state.objects.some(o=>o.type==='Port'))continue
   const n=Math.min(beds,appeal,Math.floor(state.people.filter(p=>!p.voyaging).length/5))
   if(n){row.origins.push({name,n});beds-=n;row.tourists+=n}
  }
  row.revenue=row.tourists*3
  s.market.visitors+=row.tourists;s.civitas.treasury+=row.revenue
 }
 return {venues,programs,init,plan,build,reason,daily,visit,arrive,tourism,sites}
})()
if(typeof module!=='undefined')module.exports=Cultura
