const Aqua=(()=>{
 const Transit=typeof module==='undefined'?Mobilitas:require('./mobilitas.js')
 // Nom, âge, bois, pierre, service, capacité, rayon
 const plans={
  tank:['Château d’eau',2,10,6,'water',160,96],
  plant:['Station d’épuration',3,14,8,'sewer',260,84],
  depot:['Déchèterie',3,10,4,'waste',200,115]
 }
 const sources={Puits:['Puits',1,0,0,'water',140,72],Aqueduc:['Aqueduc',5,0,0,'water',360,112]}
 const types=Object.values(plans).map(p=>p[0])
 const day=s=>1+Math.floor(s.time/50)
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
 const price=(s,id)=>40+(s.aqua?.rating[id]||0)
 function init(s){
  s.aqua??={start:null,pipes:[],history:[],rating:{}}
  if(s.aetas.age>=2)s.aqua.start??=day(s)
 }
 function samples(a,b){
  const n=Math.max(1,Math.ceil(dist(a,b)/4))
  return Array.from({length:n+1},(_,i)=>({x:a.x+(b.x-a.x)*i/n,y:a.y+(b.y-a.y)*i/n}))
 }
 function plan(s,a,env){
  const {kind,x,y}=a
  const valid=(x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&x<640&&y>=0&&y<360
  if(!valid(x,y)||typeof kind!=='string'||s.aetas.age<2)return {error:'Réseaux disponibles au Bourg sur la terre ferme.'}
  const pipes=s.aqua.pipes
  if(kind==='cut'){
   const index=pipes.findIndex(v=>samples(...v).some(p=>dist(p,a)<=7))
   return index<0?{error:'Vise une canalisation.'}:{index,stone:0,wood:0}
  }
  if(kind==='pipe'){
   const b={x:a.x2,y:a.y2},length=dist(a,b)
   if(!valid(b.x,b.y)||length<6||length>120||pipes.length>=128)return {error:'De 6 à 120 unités par tronçon, 128 tronçons maximum.'}
   if(pipes.some(([u,v])=>dist(u,a)+dist(v,b)<3||dist(v,a)+dist(u,b)<3))return {error:'Tronçon déjà posé.'}
   const stone=Math.ceil(length/20)
   if(s.stone<stone)return {error:'Pierres insuffisantes.'}
   if(samples(a,b).some(p=>env.elevation(Math.round(p.x),Math.round(p.y))<2||!env.reachable(p)))return {error:'Le tracé doit rester sur la terre ferme accessible.'}
   return {pipe:[{x,y},b],stone,wood:0}
  }
  if(!Object.hasOwn(plans,kind))return {error:'Équipement inconnu.'}
  const [name,age,wood,stone]=plans[kind]
  if(s.aetas.age<age||s.wood<wood||s.stone<stone)return {error:'Âge ou réserves insuffisants.'}
  if(x<16||x>623||y<20||y>349||env.elevation(x,y)<14||!env.reachable(a)||env.soil(x,y).type===6||s.objects.some(o=>Math.abs(x-o.x)<32&&Math.abs(y-o.y)<23))return {error:'Choisis une clairière accessible.'}
  return {name,stone,wood}
 }
 function build(s,a,env){
  const p=plan(s,a,env)
  if(p.error)return p.error
  s.stone-=p.stone;s.wood-=p.wood
  if(p.pipe)s.aqua.pipes.push(p.pipe)
  else if(p.name)env.add(p.name,a.x,a.y)
  else s.aqua.pipes.splice(p.index,1)
  env.record(p.name|| (p.pipe?'Canalisation posée':'Canalisation retirée'))
 }
 function junctions(pipes){
  const root=v=>v.parent?(v.parent=root(v.parent)):v
  const join=(a,b)=>{if(root(a)!==root(b))root(a).parent=root(b)}
  const grid=new Map()
  for(const pipe of pipes)for(const p of pipe.points){
   const k=Math.floor(p.x/6)+128*Math.floor(p.y/6)
   for(const offset of [-129,-128,-127,-1,0,1,127,128,129])
    for(const v of grid.get(k+offset)||[])if(v.pipe!==pipe&&dist(v.p,p)<=6)join(pipe,v.pipe)
   if(!grid.has(k))grid.set(k,[])
   grid.get(k).push({p,pipe})
  }
  return {root,join}
 }
 function analyse(s){
  const age=s.aetas.age,services=age>=3?['water','sewer','waste']:age>=2?['water']:[]
  const grace=Math.max(0,12-day(s)+(s.aqua.start??day(s)))
  const pipes=s.aqua.pipes.map(pair=>({pair,points:samples(...pair)}))
  const nodes=[],homes=[],air=[],counts={}
  for(const p of s.people)if(!p.voyaging)counts[p.home]=(counts[p.home]||0)+1
  for(const o of s.objects){
   const spec=sources[o.type]||Object.values(plans).find(v=>v[0]===o.type)
   if(spec)nodes.push({o,spec})
   const industrial=o.type==='Maison'&&s.urban.zones[o.id]==='industrial'
   if(o.type==='Maison')homes.push({o,count:counts[o.id]||0,industrial})
   const power=industrial?34:({'Centrale au bois':25,'Centrale au charbon':58,'Mine de charbon':32,Forge:38,'Mine de fer':46,'Déchèterie':26,Parc:-32,Jardin:-15,'Forêt':-3})[o.type]
   if(power)air.push({o,power})
  }
  // Les deux conduites suivent la même tranchée. Les croisements font jonction.
  const groups=[...pipes,...nodes]
  const {root,join}=junctions(pipes)
  for(const n of nodes)if(n.spec[4]!=='waste'){
   for(const p of pipes)if(p.points.some(v=>dist(n.o,v)<=20))join(n,p)
   for(const m of nodes)if(sources[m.o.type]&&n.spec[0]===types[0]&&dist(m.o,n.o)<=m.spec[6])join(n,m)
  }
  for(const v of groups)root(v).net??={water:0,sewer:0,waste:0,load:{water:0,sewer:0,waste:0}}
  for(const n of nodes)if(sources[n.o.type])root(n).net.source=true
  let cost=age<2?0:Math.ceil(pipes.length/6)
  for(const n of nodes){
   const net=root(n).net
   n.active=!!(n.spec[0]!==types[0]||net.source)
   if(n.active)net[n.spec[4]]+=n.spec[5]
   if(types.includes(n.o.type))cost+=n.spec[4]==='sewer'?2:1
  }
  const paid=grace?0:Math.min(cost,s.civitas.treasury),factor=grace||!cost?1:.75+.25*paid/cost
  const stats={},lots={}
  for(const k of services){
   const nets=new Set(groups.map(v=>root(v).net))
   let capacity=0,demand=0,served=0
   for(const net of nets)capacity+=net[k]=Math.floor(net[k]*factor)
   for(const p of pipes)p[k]=k!=='waste'&&root(p).net[k]>0
   for(const h of homes){
    let best=Infinity
    function offer(v,d,r){
     const net=root(v).net
     if(net[k]&&d<=r&&d<best){best=d;h[k]=net}
    }
    for(const n of nodes)if(n.spec[4]===k)offer(n,dist(n.o,h.o),n.spec[6])
    if(k!=='waste')for(const p of pipes)if(p[k])for(const point of p.points)offer(p,dist(point,h.o),30)
    const need=h.count*(h.industrial&&k!=='waste'?2:1)
    demand+=need
    if(h[k])h[k].load[k]+=need
   }
   for(const net of nets)served+=Math.min(net[k],net.load[k])
   stats[k]={capacity,demand,served}
  }
  let total=0,quality=0
  for(const h of homes){
   const lot=lots[h.o.id]={}
   for(const k of services)lot[k]=h[k]?Math.min(100,Math.round(100*h[k][k]/Math.max(1,h[k].load[k]))):0
   const pollution=Transit.air(s,h.o)+air.reduce((sum,v)=>sum+v.power*Math.max(0,1-dist(h.o,v.o)/85),0)
   lot.air=Math.max(0,Math.min(100,Math.round(100-pollution-(100-(lot.waste??100))*.15)))
   total+=h.count;quality+=h.count*lot.air
  }
  return {grace,cost,paid,stats,lots,nodes,pipes,quality:total?Math.round(quality/total):100}
 }
 function daily(s){
  init(s)
  if(s.aetas.age<2)return
  const a=s.aqua,d=day(s)
  if(a.history.at(-1)?.day===d)return
  const {stats,lots,grace,paid,quality}=analyse(s)
  s.civitas.treasury-=paid;s.civitas.spent+=paid
  const entry={day:d,paid,air:quality}
  for(const [k,v] of Object.entries(stats))entry[k]=v.demand?Math.round(100*v.served/v.demand):100
  a.history.push(entry)
  if(a.history.length>30)a.history.shift()
  a.rating={}
  if(grace)return
  for(const [id,v] of Object.entries(lots)){
   const score=s.aetas.age<3?v.water:(v.water+v.sewer+v.waste+v.air)/4
   a.rating[id]=Math.round((score-50)/10)
  }
  for(const p of s.people)if(!p.voyaging&&lots[p.home]){
   const v=lots[p.home],bonus=a.rating[p.home]
   p.joy=Math.max(0,Math.min(100,p.joy+Math.sign(bonus)))
   const bad=v.water<50||v.sewer<50||v.air<55||v.waste<50
   p.health=Math.max(0,Math.min(100,p.health+(bad?-1:bonus>=3?1:0)))
  }
 }
 return {samples,junctions,init,plans,types,analyse,plan,build,daily,price}
})()
if(typeof module!=='undefined')module.exports=Aqua
