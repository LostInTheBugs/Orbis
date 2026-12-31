const Energia=(()=>{
 const grid=typeof module==='undefined'?Aqua:require('./aqua.js')
 const terrain=typeof module==='undefined'?Terra:require('./terra.js')
 // Nom, âge, bois, pierre, capacité, portée
 const plans={
  biomass:['Centrale au bois',3,12,5,85,65],
  relay:['Transformateur',3,5,3,0,85],
  mine:['Mine de charbon',4,12,6,0,0],
  coal:['Centrale au charbon',4,16,8,180,65],
  dam:['Barrage',4,20,12,145,65],
  wind:['Éolienne',4,10,5,90,65],
  solar:['Panneaux solaires',5,8,6,80,65],
  battery:['Batterie',5,8,8,120,40]
 }
 const kinds=Object.fromEntries(Object.entries(plans).map(([k,p])=>[p[0],k]))
 const types=Object.keys(kinds)
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
 const day=s=>1+Math.floor(s.time/50)
 const remaining=s=>Math.max(0,12+(s.energy.start??day(s))-day(s))
 function init(s){
  s.energy??={start:null,lines:[],history:[],storage:{},coal:0,priority:'homes',outages:[],off:[]}
  if(s.aetas.age>=3)s.energy.start??=day(s)
 }
 function plan(s,a,env){
  const {kind,x,y}=a
  if(s.aetas.age<3)return {error:'Électricité à partir de la Cité.'}
  if(kind==='line'||kind==='remove'){
   const v=grid.plan({...s,aqua:{pipes:s.energy.lines}},{...a,kind:kind==='line'?'pipe':'cut'},env)
   if(v.error)return {error:v.error.replace('canalisation','ligne électrique')}
   return v
  }
  if(typeof kind!=='string'||!Object.hasOwn(plans,kind)||!Number.isInteger(x)||!Number.isInteger(y))return {error:'Plan électrique inconnu.'}
  const [name,age,wood,stone]=plans[kind]
  if(age>s.aetas.age||s.wood<wood||s.stone<stone)return {error:'Âge ou réserves insuffisants.'}
  const shore=kind==='dam'
  if(x<16||x>623||y<21||y>349||env.elevation(x,y)<(shore?2:14)||!env.reachable({x,y})||env.soil(x,y).type===6||s.objects.some(o=>Math.abs(o.x-x)<30&&Math.abs(o.y-y)<22))return {error:'Choisis un terrain accessible et dégagé.'}
  if(shore&&![[18,0],[-18,0],[0,18],[0,-18]].some(([u,v])=>env.elevation(x+u,y+v)<0))return {error:'Le barrage doit longer l’eau.'}
  return {name,wood,stone}
 }
 function build(s,a,env){
  const e=s.energy
  if(a.kind==='priority'&&s.aetas.age>=3&&['homes','industry'].includes(a.value)){e.priority=a.value;return}
  if(a.kind==='pack'||a.kind==='unpack'){
   const pack=a.kind==='pack',cells=s.objects.filter(o=>o.type===plans.battery[0])
   const available=o=>pack?(e.storage[o.id]||0):120-(e.storage[o.id]||0)
   if(s.aetas.age<5||(!pack&&s.charge<30)||cells.reduce((v,o)=>v+available(o),0)<30)return 'Il faut 30 unités disponibles et une batterie adaptée.'
   let left=30
   for(const o of cells){
    const qty=Math.min(available(o),left)
    e.storage[o.id]=(e.storage[o.id]||0)+(pack?-qty:qty);left-=qty
   }
   s.charge+=pack?30:-30
   return
  }
  const p=plan(s,a,env)
  if(p.error)return p.error
  s.wood-=p.wood;s.stone-=p.stone
  if(p.pipe)e.lines.push(p.pipe)
  else if(p.name)env.add(p.name,a.x,a.y)
  else e.lines.splice(p.index,1)
  env.record(p.name||(p.pipe?'Ligne électrique posée':'Ligne électrique retirée'))
 }
 function analyse(s){
  const e=s.energy,weather=terrain.sky(s).weather
  const lines=e.lines.map(pair=>({pair,points:grid.samples(...pair)}))
  const {root,join}=grid.junctions(lines)
  const nodes=s.objects.filter(o=>types.includes(o.type)).map(o=>{
   const kind=kinds[o.type],spec=plans[kind]
   return {o,kind,radius:spec[5],output:0}
  })
  const stations=nodes.filter(n=>n.radius)
  for(const n of stations){
   for(const l of lines)if(l.points.some(p=>dist(p,n.o)<=20))join(n,l)
   for(const m of stations)if(m!==n&&dist(n.o,m.o)<=40)join(n,m)
  }
  const networks=new Set()
  const network=n=>root(n).net
  for(const v of [...lines,...stations]){
   root(v).net??={supply:0,stored:0,loads:[],cells:[]}
   networks.add(network(v))
  }
  let coal=Math.min(60,e.coal+nodes.filter(n=>n.kind==='mine').length*3),wood=0
  for(const n of stations){
   const net=network(n),k=n.kind
   if(k==='battery'){net.stored+=e.storage[n.o.id]||0;net.cells.push(n.o);continue}
   let out=plans[k][4]
   if(k==='biomass'){if(s.wood-wood>=16)wood+=4;else out=0}
   if(k==='coal'){if(coal>=2)coal-=2;else out=0}
   if(k==='dam'&&s.natura.event?.name==='Sécheresse')out=45
   if(k==='solar'&&weather!=='Soleil')out=weather==='Brume'?45:25
   if(k==='wind')out=s.natura.event?.name==='Tempête'?0:weather==='Pluie'?90:35+day(s)*17%46
   net.supply+=n.output=out
  }
  const counts={},loads=[],lots={},off=[],outages=[],storage={}
  for(const p of s.people)if(!p.voyaging)counts[p.home]=(counts[p.home]||0)+1
  function load(o,need,industrial,firm){
   const item={o,need,industrial,firm,ok:false}
   loads.push(item)
   let nearest=Infinity,target
   function offer(n,d,limit){
    const net=network(n)
    if(d<=limit&&d<nearest&&net.supply+net.stored){nearest=d;target=net}
   }
   for(const n of stations)offer(n,dist(n.o,o),n.radius)
   for(const line of lines)for(const p of line.points)offer(line,dist(o,p),24)
   if(target)target.loads.push(item)
   else item.isolated=true
  }
  for(const o of s.objects){
   if(o.type==='Maison'){
    const industrial=s.urban.zones[o.id]==='industrial'
    load(o,(counts[o.id]||0)*(industrial?2:1),industrial)
   }else if(o.type==='Réverbère')load(o,1,false)
   else if(['Restaurant','Théâtre','Musée','Stade','Hôtel'].includes(o.type))load(o,4,false)
   else if(o.type==='Laboratoire')load(o,8,false)
   else if(o.type==='Tribunal'||o.type==='Prison')load(o,5,false)
   else if(o.type==='Hôpital'||o.type==='Pharmacie')load(o,o.type==='Hôpital'?12:4,false)
  }
  for(const i of Object.keys(s.industry.firms)){
   const site=s.objects.find(o=>o.type===['Boulangerie','Menuiserie','Forge','Boutique'][i])
   if(site)load(site,24,true,+i)
  }
  let produced=0,stored=0,capacity=0,spill=0,reserve=0
  for(const net of networks){
   produced+=net.supply;reserve+=net.stored
   let left=net.supply+net.stored
   const rank=v=>Number(v.industrial===(e.priority==='industry'))
   net.loads.sort((a,b)=>rank(b)-rank(a)||a.o.id-b.o.id)
   for(const item of net.loads)if(left>=item.need){item.ok=true;left-=item.need}
   for(const o of net.cells){
    const qty=Math.min(120,left)
    capacity+=120;stored+=qty;storage[o.id]=qty;left-=qty
   }
   spill+=left
  }
  let demand=0,served=0,isolated=0
  for(const v of loads){
   if(v.isolated)isolated+=v.need
   demand+=v.need
   if(v.ok)served+=v.need
   else if(v.need){
    if(v.firm!=null)outages.push(v.firm)
    else off.push(v.o.id)
   }
   if(v.o.type==='Maison')lots[v.o.id]=v.ok?100:0
  }
  for(const n of [...lines,...stations])n.live=network(n).supply+network(n).stored>0
  return {isolated,nodes,lines,lots,off,outages,storage,stored,capacity,reserve,produced,demand,served,spill,wood,coal,weather,grace:remaining(s)}
 }
 function daily(s){
  init(s)
  const e=s.energy,d=day(s)
  if(s.aetas.age<3||e.history.at(-1)?.day===d)return
  const v=analyse(s)
  s.wood-=v.wood;e.coal=v.coal;e.storage=v.storage
  e.off=v.grace?[]:v.off;e.outages=v.grace?[]:v.outages
  for(const p of s.people)if(!p.voyaging&&e.off.includes(p.home))p.joy=Math.max(0,p.joy-1)
  e.history.push({day:d,produced:v.produced,demand:v.demand,served:v.served,stored:v.stored})
  if(e.history.length>30)e.history.shift()
 }
 return {init,plans,types,kinds,plan,build,analyse,daily}
})()
if(typeof module!=='undefined')module.exports=Energia
