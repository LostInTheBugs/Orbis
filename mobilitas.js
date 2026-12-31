const Mobilitas=(()=>{
 const plans={
  signal:['Feu de circulation',3,2,1],
  bus:['Bus',4,10,3,12,48],
  rail:['Train',5,18,6,36,82],
  remove:['Retirer une ligne',4,0,0]
 }
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
 const cell=o=>Math.floor(o.x/20)+32*Math.floor(o.y/20)
 const center=k=>({x:(k%32)*20+10,y:Math.floor(k/32)*20+10})
 const counters=()=>({bus:0,rail:0,road:0,slow:0,freight:0})
 function init(s){
  s.mobility??={serial:0,lines:[],traffic:{},history:[],today:counters(),policy:'mixed'}
 }
 function plan(s,a,{walk,reachable,roadAt}){
  const {kind,x,y}=a,m=s.mobility
  const valid=p=>Number.isInteger(p.x)&&Number.isInteger(p.y)&&p.x>=5&&p.x<635&&p.y>=8&&p.y<354
  if(typeof kind!=='string'||!Object.hasOwn(plans,kind)||!valid(a))return {error:'Emplacement ou transport inconnu.'}
  const [name,age,wood,base]=plans[kind]
  if(s.aetas.age<age)return {error:'Âge insuffisant.'}
  if(kind==='remove'){
   const line=m.lines.find(l=>l.ends.some(p=>dist(p,a)<12))
   return line?{line,wood:0,stone:0}:{error:'Vise un arrêt ou une gare.'}
  }
  if(s.wood<wood||s.stone<base)return {error:'Réserves insuffisantes.'}
  if(kind==='signal'){
   if(!roadAt(a)||s.objects.some(o=>dist(o,a)<9))return {error:'Choisis un point libre sur une route.'}
   return {name,wood,stone:base}
  }
  const b={x:a.x2,y:a.y2}
  if(!valid(b)||m.lines.length>=16)return {error:'Choisis deux arrêts sur l’île. Limite de 16 lignes.'}
  const length=dist(a,b)
  if(length<40||length>240)return {error:'Distance entre les arrêts de 40 à 240 unités.'}
  const stone=base+Math.ceil(length/30)
  if(s.stone<stone)return {error:'Il faut '+stone+' pierres.'}
  const ends=[{x,y},b]
  if(ends.some(p=>m.lines.some(l=>l.ends.some(o=>dist(o,p)<12))))return {error:'Arrêt déjà occupé.'}
  const n=Math.ceil(length/3),path=[]
  for(let i=0;i<=n;i++){
   const p={x:Math.round(x+(b.x-x)*i/n),y:Math.round(y+(b.y-y)*i/n)}
   if(!walk(p.x,p.y)||!reachable(p)||s.objects.some(o=>o.type!==plans.signal[0]&&dist(p,o)<(i===0||i===n?10:6)))return {error:'Laisse un passage libre entre les arrêts sur la terre ferme.'}
   path.push(p)
  }
  return {ends,path,name,wood,stone}
 }
 function build(s,a,env){
  const m=s.mobility
  if(a.kind==='policy'){
   if(s.aetas.age<4||!['mixed','public'].includes(a.value))return 'Politique de circulation invalide.'
   m.policy=a.value;return
  }
  const v=plan(s,a,env)
  if(v.error)return v.error
  s.wood-=v.wood;s.stone-=v.stone
  if(v.line){
   m.lines.splice(m.lines.indexOf(v.line),1)
   for(const p of s.people)if(p.path.some(q=>q.via===v.line.id)){
    p.path=env.direct(p,p.path.at(-1));delete p.transit
    if(!p.path.length)p.target=null
   }
   env.record('Ligne retirée')
  }else if(v.ends){
   if(a.kind==='bus')for(const p of v.path){
    const road=s.roads.find(o=>dist(p,o)<2)
    if(road)road.paved=true
    else s.roads.push({...p,paved:true})
   }
   m.lines.push({id:++m.serial,kind:a.kind,ends:v.ends,at:0,progress:0,dwell:.65,passengers:0,trips:0})
   env.record(v.name+' · ligne ouverte')
  }else{env.add(v.name,a.x,a.y);env.record(v.name)}
 }
 // Le graphe suit les points de voirie, sans conserver de références dans la sauvegarde.
 const cache=new WeakMap()
 function byRoad(s,p,b,direct,walk){
  const fallback=()=>direct(p,b)
  if(!walk||s.aetas.age<2||p.age<16||dist(p,b)<32||(!p.haul&&p.uid%4!==0&&(s.aetas.age<4||s.mobility.policy==='public'||p.uid%3===0)))return fallback()
  let graph=cache.get(s.roads)
  if(!graph||graph.size!==s.roads.length){
   const bins=new Map(),edges=new Map()
   const key=p=>Math.floor(p.x/8)+100*Math.floor(p.y/8)
   for(const a of s.roads){
    const id=key(a)
    edges.set(a,[])
    for(const delta of [-101,-100,-99,-1,0,1,99,100,101])for(const v of bins.get(id+delta)||[]){
     if(dist(a,v)>6||!walk((a.x+v.x)/2,(a.y+v.y)/2))continue
     edges.get(a).push(v);edges.get(v).push(a)
    }
    if(!bins.has(id))bins.set(id,[])
    bins.get(id).push(a)
   }
   function nearest(q){
    const id=key(q)
    let best,d=19
    for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)for(const a of bins.get(id+i+j*100)||[]){
     const r=dist(a,q)
     if(r<d){best=a;d=r}
    }
    return best
   }
   graph={edges,nearest,size:s.roads.length,paths:new Map()};cache.set(s.roads,graph)
  }
  const start=graph.nearest(p),end=graph.nearest(b)
  if(!start||!end||dist(start,end)<20)return fallback()
  let paths=graph.paths.get(end)
  if(!paths){
   paths=new Map([[end,null]])
   const q=[end]
   for(let i=0;i<q.length;i++)for(const a of graph.edges.get(q[i]))if(!paths.has(a)){
    paths.set(a,q[i]);q.push(a)
   }
   if(graph.paths.size>=32)graph.paths.delete(graph.paths.keys().next().value)
   graph.paths.set(end,paths)
  }
  if(!paths.has(start))return fallback()
  const run=[]
  let cost=dist(p,start)+dist(end,b)
  for(let a=start;a!==end;a=paths.get(a)){
   const v=paths.get(a)
   cost+=dist(a,v)*(v.paved?.34:.56)
   run.push({x:v.x,y:v.y,lane:true})
  }
  if(cost>=dist(p,b))return fallback()
  const first=direct(p,start),last=direct(end,b)
  return first.length&&last.length?[...first,...run,...last]:fallback()
 }
 function route(s,p,b,direct,walk){
  if(!s.mobility.lines.length||p.haul||dist(p,b)<32)return byRoad(s,p,b,direct,walk)
  let best=dist(p,b),choice
  for(const l of s.mobility.lines)for(const from of [0,1]){
   const u=l.ends[from],v=l.ends[1-from],access=dist(p,u),exit=dist(v,b)
   if(access>55||exit>55)continue
   const score=access+exit+dist(u,v)*(l.kind==='rail'?.15:.26)+8
   if(score<best){best=score;choice={l,from,u,v}}
  }
  if(!choice)return byRoad(s,p,b,direct,walk)
  const {l,from,u,v}=choice,first=direct(p,u),last=direct(v,b)
  if(!first.length||!last.length)return direct(p,b)
  return [...first,{...v,via:l.id,from},...last]
 }
 function onBusRoute(s,p){
  return s.mobility.lines.some(l=>{
   if(l.kind!=='bus')return false
   const [a,b]=l.ends,x=b.x-a.x,y=b.y-a.y
   const t=Math.max(0,Math.min(1,((p.x-a.x)*x+(p.y-a.y)*y)/(x*x+y*y)))
   return dist(p,{x:a.x+x*t,y:a.y+y*t})<11
  })
 }
 function position(l){
  const u=l.ends[l.at],v=l.ends[1-l.at]
  return {x:u.x+(v.x-u.x)*l.progress,y:u.y+(v.y-u.y)*l.progress}
 }
 function intensity(s,k){
  const t=s.mobility.traffic[k]
  return t?Math.min(100,Math.round(t.peak*12)):0
 }
 function air(s,p){
  let sum=0
  for(const [k,v] of Object.entries(s.mobility?.traffic||{})){
   if(v.smoke)sum+=Math.min(12,v.smoke*.5)*Math.max(0,1-dist(center(+k),p)/44)
  }
  return Math.min(24,sum)
 }
 function advance(s,dt,roadAt){
  const m=s.mobility,counts={},signals=new Set(),routes=new Map()
  for(const o of s.objects)if(o.type===plans.signal[0])signals.add(cell(o))
  for(const p of s.people){
   delete p.transit
   if(p.voyaging||!p.path.length||p.wait>0)continue
   const q=p.path[0]
   if(q.via){
    if(q.boarded)routes.set(q.via,(routes.get(q.via)||0)+1)
    continue
   }
   if(!roadAt(p))continue
   const k=cell(p)
   counts[k]=(counts[k]||0)+1
  }
  function pressure(k){return Math.max(0,(counts[k]||0)-(signals.has(k)?8:4))}
  function track(k,smoke){
   const t=m.traffic[k]??={peak:0,smoke:0}
   t.peak=Math.max(t.peak,counts[k]||1)
   if(smoke)t.smoke=Math.min(24,t.smoke+1)
  }
  for(const l of m.lines){
   l.passengers=routes.get(l.id)||0
   if(l.dwell>0){l.dwell-=dt;continue}
   const k=cell(position(l)),bus=l.kind==='bus'
   const speed=plans[l.kind][5]/(bus?1+pressure(k)*.07:1)
   if(bus&&k!==l.last){track(k,true);l.last=k}
   l.progress+=dt*speed/dist(...l.ends)
   if(l.progress>=1){l.at=1-l.at;l.progress=0;l.dwell=.65;l.passengers=0}
  }
  function ride(p){
   const q=p.path[0],l=m.lines.find(v=>v.id===q.via)
   if(!l)return false
   if(!q.boarded&&l.at===q.from&&l.progress===0&&l.passengers<plans[l.kind][4]){
    q.boarded=true;l.passengers++;l.trips++;m.today[l.kind]++
   }
   if(!q.boarded){p.transit='wait';return true}
   Object.assign(p,position(l));p.transit=l.kind
   if(l.at!==q.from){p.path.shift();delete p.transit}
   return true
  }
  function speed(p,lane){
   if(!lane){delete p.roadCell;return 1}
   const k=cell(p),jam=pressure(k),adult=p.age>=16&&p.path[0]?.lane
   const car=adult&&lane.paved&&s.aetas.age>=4&&(p.haul||m.policy==='mixed'&&p.uid%3!==0)
   if(car)p.transit=p.haul?'truck':'car'
   else if(adult&&s.aetas.age>=2&&(p.haul||p.uid%4===0))p.transit=p.haul?'cart':'horse'
   if(k!==p.roadCell){
    track(k,car);m.today.road++;if(jam)m.today.slow++
    p.roadCell=k
   }
   return (car?1.85:p.transit?1.35:1)/Math.min(2.6,1+jam*(p.transit?.16:.04))
  }
  return {ride,speed}
 }
 function daily(s){
  const m=s.mobility
  m.history.push({day:Math.floor(s.time/50),...m.today})
  if(m.history.length>30)m.history.shift()
  m.today=counters()
  for(const [k,t] of Object.entries(m.traffic)){
   t.peak=Math.floor(t.peak/2);t.smoke=Math.floor(t.smoke/2)
   if(!t.peak&&!t.smoke)delete m.traffic[k]
  }
 }
 return {byRoad,init,plans,plan,build,onBusRoute,route,position,advance,cell,intensity,air,daily}
})()
if(typeof module!=='undefined')module.exports=Mobilitas
