const Urbanus=(()=>{
 const designs={
  home:['Maison',12,0,18],street:['Rue pavée',24,4,18],square:['Place',3,5,16],
  garden:['Jardin',4,0,12],bench:['Banc',2,0,6],lamp:['Réverbère',1,1,5]
 }
 const furniture=Object.values(designs).slice(2).map(d=>d[0])
 function plan(s,a,{elevation,reachable,soil}){
  const {kind,x,y}=a
  if(typeof kind!=='string'||!Object.hasOwn(designs,kind)||!Number.isInteger(x)||!Number.isInteger(y))return {error:'Plan inconnu.'}
  const [name,price,stone,radius]=designs[kind]
  const street=kind==='street',wood=street&&s.aetas.known.includes('Préfabrication')?18:price
  if(street&&s.aetas.age<2)return {error:'Rue pavée disponible dès le Bourg.'}
  if(s.wood<wood||s.stone<stone)return {error:'Réserves insuffisantes.'}
  const plots=street?[{x:x-21,y},{x:x+21,y}]:[{x,y}]
  for(const p of plots){
   if(p.x<radius||p.x>=640-radius||p.y<radius||p.y>=350||elevation(p.x,p.y)<14||!reachable(p)||soil(p.x,p.y).type===6)return {error:'Choisis une parcelle accessible sur la terre ferme.'}
   for(const o of s.objects){
    const w=designs[o.design]?.[3]||(o.type==='Forêt'?9:16)
    if(Math.abs(o.x-p.x)<radius+w&&Math.abs(o.y-p.y)<Math.ceil((radius+w)*.72))return {error:'Parcelle occupée.'}
   }
  }
  const road=[]
  if(street)for(let j=-39;j<=39;j+=3){
   const p={x:x+j,y:y+11,paved:true}
   if(p.x<5||p.x>635||p.y>354||elevation(p.x,p.y)<2||!reachable(p)||s.objects.some(o=>near(o,p,7)))return {error:'Laisse un passage libre devant la rue.'}
   road.push(p)
  }
  return {plots,road,wood,stone,name,radius}
 }
 function build(s,a,env){
  const layout=plan(s,a,env)
  if(layout.error)return layout.error
  const {plots,road,wood,stone,name}=layout
  s.wood-=wood;s.stone-=stone
  for(const p of road){
   const old=s.roads.find(o=>near(p,o,2))
   if(old)old.paved=true
   else s.roads.push(p)
  }
  for(const p of plots){
   const site=['home','street'].includes(a.kind)
   const o=env.add(site?'Chantier':name,p.x,p.y)
   o.design=a.kind
   if(site)s.urban.sites[o.id]={progress:0,worker:null}
  }
  env.record(name+(road.length?' · deux chantiers ouverts':' · emplacement aménagé'))
 }
 function advance(s,dt,controlled){
  if(!Object.keys(s.urban.sites).length)return
  const assigned=new Set()
  const locations=new Map(s.objects.filter(o=>o.type==='Chantier').map(o=>[o.id,o]))
  const residents=new Map(s.people.map(p=>[p.uid,p]))
  for(const [id,job] of Object.entries(s.urban.sites)){
   const site=locations.get(+id)
   if(!site){delete s.urban.sites[id];continue}
   const eligible=p=>!p.voyaging&&!controlled(p.uid)&&p.age>=18&&p.factory==null&&!assigned.has(p.uid)
   let worker=residents.get(job.worker)
   if(!worker||!eligible(worker)){
    worker=null
    let best=Infinity
    for(const p of s.people)if(eligible(p)){
     const d=(p.x-site.x)**2+(p.y-site.y)**2
     if(d<best){best=d;worker=p}
    }
    job.worker=worker?.uid||null
    if(worker){worker.path=[];worker.target=null;worker.wait=0}
   }
   if(!worker)continue
   assigned.add(worker.uid)
   worker.builder=+id
   if((s.realHour==null||worker.phase==='work')&&near(worker,site,7)&&worker.task==='Travaille sur le chantier')job.progress=Math.min(1,job.progress+dt/14)
   if(job.progress>=1){
    site.type='Maison';site.born=s.time;s.uid++
    delete s.urban.sites[id];delete worker.builder
    worker.task='Maison terminée';worker.wait=1
   }
  }
  for(const v of s.people)if(v.builder&&!assigned.has(v.uid))delete v.builder
 }
 function construct(s,p,route){
  if(!p.builder)return false
  const site=s.objects.find(o=>o.id===p.builder)
  if(!site||site.type!=='Chantier'){delete p.builder;return false}
  if(near(p,site,7)){p.task='Travaille sur le chantier';p.wait=1;return true}
  p.path=route(p,site)
  p.task='Rejoint le chantier'
  return !!p.path.length
 }
 const services=['École','Hôpital','Poste de secours','Parc','Fontaine']
 const radius=[130,135,150,84,66]
 const names=['Chaumière','Maison de ville','Hôtel particulier','Immeuble']
 const zones={residential:'Résidentiel',commercial:'Commercial',industrial:'Industriel'}
 const rank=n=>n>=750?'Mégalopole':n>=250?'Métropole':n>=120?'Grande ville':n>=60?'Ville':n>=30?'Bourg':'Village'
 const near=(a,b,r)=>(a.x-b.x)**2+(a.y-b.y)**2<=r*r
 const mean=(rows,f)=>rows.length?Math.round(rows.reduce((n,x)=>n+f(x),0)/rows.length):0
 function init(s){
  s.urban??={auto:false,districts:0,rescues:0,treated:0,students:0}
  s.urban.zones??={}
  s.urban.census??=[]
  s.urban.sites??={}
  s.urban.vacant??={}
  for(const p of s.people)p.education??=0
 }
 function census(s,day){
  const rows=s.urban.census
  if(rows.at(-1)?.day===day)return
  const children=s.people.filter(p=>p.age<16).length,elders=s.people.filter(p=>p.age>=60).length
  rows.push({day,total:s.people.length,children,elders})
  if(rows.length>180)rows.shift()
 }
 function survey(s){
  const groups=new Map(),sites=services.map(k=>s.objects.filter(o=>o.type===k))
  for(const p of s.people){
   if(!groups.has(p.home))groups.set(p.home,[])
   groups.get(p.home).push(p)
  }
  const houses=s.objects.filter(o=>o.type==='Maison')
  return houses.map(h=>{
   const people=groups.get(h.id)||[],wealth=mean(people,p=>p.coins||0)
   const cover=sites.map((list,i)=>list.some(o=>near(h,o,radius[i])))
   const tier=!people.length?0:people.length>=14&&s.people.length>=120?3:wealth>=24?2:wealth>=8||people.length>=6?1:0
   return {id:h.id,ageDays:Math.max(0,Math.floor((s.time-(h.born||0))/50)),empty:people.length?0:(s.urban.vacant[h.id]||0),zone:s.urban.zones[h.id]||'residential',x:h.x,y:h.y,people,wealth,tier,cover,health:mean(people,p=>p.health),
    joy:mean(people,p=>p.joy),education:mean(people,p=>p.education||0),
    density:houses.reduce((n,o)=>n+(near(o,h,60)?groups.get(o.id)?.length||0:0),0)}
  })
 }
 function daily(s,managedCare=false,managedSchool=false){
  const u=s.urban
  u.treated=0;u.students=managedSchool?s.people.filter(p=>p.campus&&!p.voyaging).length:0
  const care=s.aetas.known.includes('Médecine')?15:9,bonus=s.aetas.known.includes('Instruction publique')?3:0
  const advanced=s.objects.some(o=>o.type==='Université')
  for(const {id,people,cover,zone} of survey(s)){
   if(people.length)delete u.vacant[id]
   else u.vacant[id]=(u.vacant[id]||0)+1
   const staffed=people.some(p=>!p.voyaging&&p.age>=16)
   if(staffed&&zone==='industrial')s.stone++
   if(staffed&&zone==='commercial'&&s.objects.some(o=>o.type==='Marché'))s.civitas.treasury++
   const [school,hospital,,park,fountain]=cover
   for(const p of people){
    p.education??=0
    if(p.voyaging)continue
    if(zone==='industrial')p.joy=Math.max(0,p.joy-3)
    if(!managedCare&&hospital&&p.health<100){p.health=Math.min(100,p.health+care);u.treated++}
    if(park||fountain)p.joy=Math.min(100,p.joy+4*park+2*fountain)
    if(!managedSchool&&school&&p.education<100){
     const old=p.education
     p.education=Math.min(100,old+bonus+(p.age<16?8:3)+(advanced?2:0));u.students++
     if(p.age>=16&&Math.floor(old/25)<Math.floor(p.education/25))p.skill++
    }
   }
  }
 }
 function paving(s){
  const count=s.roads.filter(r=>!r.paved).length
  return {count,stone:Math.ceil(count/(s.aetas.known.includes('Taille de pierre')?45:30))}
 }
 function order(s,a,record){
  if(a.op==='zone'){
   if(s.aetas.age<2||typeof a.value!=='string'||!Object.hasOwn(zones,a.value)||!s.objects.some(o=>o.type==='Maison'&&o.id===a.id))return 'Quartier indisponible.'
   if((s.urban.zones[a.id]||'residential')===a.value)return 'Cette affectation est déjà en place.'
   if(s.wood<4)return 'Il faut quatre bois.'
   s.wood-=4;s.urban.zones[a.id]=a.value
   record('Nouveau quartier · '+zones[a.value])
   return
  }
  if(a.op==='auto'&&typeof a.enabled==='boolean'){
   s.urban.auto=a.enabled
   record('Extension des quartiers '+(a.enabled?'activée':'suspendue'))
   return
  }
  if(a.op!=='pave')return 'Décision inconnue.'
  const {count,stone}=paving(s)
  if(s.aetas.age<2)return 'Le pavage nécessite un bourg.'
  if(!count)return 'Aucun chemin à paver.'
  if(a.price!==stone||s.stone<stone)return 'Vérifie le prix et les réserves de pierre.'
  s.stone-=stone
  for(const p of s.roads)p.paved=true
  record('Les chemins sont pavés · '+stone+' pierres')
 }
 function expand(s,{day,capacity,elevation,reachable,soil,add,record}){
  const cost=s.aetas.known.includes('Préfabrication')?18:24
  if(!s.urban.auto||s.aetas.age<2||day%3||s.people.length>=Math.min(s.populationLimit||360,s.aetas.caps?.population??1000)||s.people.length<.85*capacity||s.wood<cost+16||s.stone<4)return
  const free=(x,y)=>x>=35&&x<=605&&y>=48&&y<=324&&elevation(x,y)>=14&&soil(x,y).type!==6&&reachable({x,y})&&
   !s.objects.some(o=>Math.abs(o.x-x)<(o.type==='Forêt'?27:36)&&Math.abs(o.y-y)<25)
  const anchors=s.roads.length?s.roads.filter((p,i)=>i%4===0):s.objects.filter(o=>o.type==='Maison')
  for(const a of anchors)for(const d of [1,-1])for(const offset of [28,42,56,70]){
   const x=Math.round(a.x),y=Math.round(a.y+d*offset)
   if(!free(x-20,y)||!free(x+20,y))continue
   const road=[]
   for(let j=3;j<=offset+9;j+=3)road.push({x,y:Math.round(a.y)+j*d,paved:true})
   for(let j=-18;j<=18;j+=3)if(j)road.push({x:x+j,y:y+9*d,paved:true})
   if(road.some(p=>elevation(p.x,p.y)<1||s.objects.some(o=>o.type!=='Forêt'&&near(p,o,7))))continue
   s.wood-=cost;s.stone-=4
   for(const dx of [-20,20])add('Maison',x+dx,y)
   s.roads.push(...road)
   s.urban.districts++
   record('Nouveau quartier · deux maisons et une rue pavée')
   return true
  }
 }
 return {designs,furniture,plan,build,advance,construct,zones,census,services,radius,names,rank,near,survey,init,daily,order,paving,expand}
})()
if(typeof module!=='undefined')module.exports=Urbanus
