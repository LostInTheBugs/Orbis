const Urbanus=(()=>{
 const services=['École','Hôpital','Poste de secours','Parc','Fontaine']
 const radius=[130,135,150,84,66]
 const names=['Chaumière','Maison de ville','Hôtel particulier','Immeuble']
 const rank=n=>n>=250?'Métropole':n>=120?'Grande ville':n>=60?'Ville':n>=30?'Bourg':'Village'
 const near=(a,b,r)=>(a.x-b.x)**2+(a.y-b.y)**2<=r*r
 const mean=(rows,f)=>rows.length?Math.round(rows.reduce((n,x)=>n+f(x),0)/rows.length):0
 function init(s){
  s.urban??={auto:false,districts:0,rescues:0,treated:0,students:0}
  for(const p of s.people)p.education??=0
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
   return {id:h.id,x:h.x,y:h.y,people,wealth,tier,cover,health:mean(people,p=>p.health),
    joy:mean(people,p=>p.joy),education:mean(people,p=>p.education||0),
    density:houses.reduce((n,o)=>n+(near(o,h,60)?groups.get(o.id)?.length||0:0),0)}
  })
 }
 function daily(s){
  const u=s.urban
  u.treated=0;u.students=0
  const advanced=s.objects.some(o=>o.type==='Université')
  for(const {people,cover} of survey(s)){
   const [school,hospital,,park,fountain]=cover
   for(const p of people){
    p.education??=0
    if(p.voyaging)continue
    if(hospital&&p.health<100){p.health=Math.min(100,p.health+9);u.treated++}
    if(park||fountain)p.joy=Math.min(100,p.joy+4*park+2*fountain)
    if(school&&p.education<100){
     const old=p.education
     p.education=Math.min(100,old+(p.age<16?8:3)+(advanced?2:0));u.students++
     if(p.age>=16&&Math.floor(old/25)<Math.floor(p.education/25))p.skill++
    }
   }
  }
 }
 function paving(s){
  const count=s.roads.filter(r=>!r.paved).length
  return {count,stone:Math.ceil(count/30)}
 }
 function order(s,a,record){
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
  if(!s.urban.auto||s.aetas.age<2||day%3||s.people.length>=360||s.people.length<.85*capacity||s.wood<40||s.stone<4)return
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
   s.wood-=24;s.stone-=4
   for(const dx of [-20,20])add('Maison',x+dx,y)
   s.roads.push(...road)
   s.urban.districts++
   record('Nouveau quartier · deux maisons et une rue pavée')
   return true
  }
 }
 return {services,radius,names,rank,near,survey,init,daily,order,paving,expand}
})()
if(typeof module!=='undefined')module.exports=Urbanus
