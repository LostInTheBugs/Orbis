const Urbanus=(()=>{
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
   return {id:h.id,zone:s.urban.zones[h.id]||'residential',x:h.x,y:h.y,people,wealth,tier,cover,health:mean(people,p=>p.health),
    joy:mean(people,p=>p.joy),education:mean(people,p=>p.education||0),
    density:houses.reduce((n,o)=>n+(near(o,h,60)?groups.get(o.id)?.length||0:0),0)}
  })
 }
 function daily(s){
  const u=s.urban
  u.treated=0;u.students=0
  const care=s.aetas.known.includes('Médecine')?15:9,bonus=s.aetas.known.includes('Instruction publique')?3:0
  const advanced=s.objects.some(o=>o.type==='Université')
  for(const {people,cover,zone} of survey(s)){
   const staffed=people.some(p=>!p.voyaging&&p.age>=16)
   if(staffed&&zone==='industrial')s.stone++
   if(staffed&&zone==='commercial'&&s.objects.some(o=>o.type==='Marché'))s.civitas.treasury++
   const [school,hospital,,park,fountain]=cover
   for(const p of people){
    p.education??=0
    if(p.voyaging)continue
    if(zone==='industrial')p.joy=Math.max(0,p.joy-3)
    if(hospital&&p.health<100){p.health=Math.min(100,p.health+care);u.treated++}
    if(park||fountain)p.joy=Math.min(100,p.joy+4*park+2*fountain)
    if(school&&p.education<100){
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
  if(!s.urban.auto||s.aetas.age<2||day%3||s.people.length>=(s.populationLimit||360)||s.people.length<.85*capacity||s.wood<cost+16||s.stone<4)return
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
 return {zones,census,services,radius,names,rank,near,survey,init,daily,order,paving,expand}
})()
if(typeof module!=='undefined')module.exports=Urbanus
