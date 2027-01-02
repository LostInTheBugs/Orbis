const Culina=(()=>{
 const E=typeof module==='undefined'?Emporium:require('./emporium.js')
 const H=typeof module==='undefined'?Domus:require('./domus.js')
 const T=typeof module==='undefined'?Terra:require('./terra.js')
 // Nom, vivres, expérience, goût, satiété, santé.
 const recipes=[
  ['Soupe du potager',2,0,0,28,3],['Galette au miel',2,0,1,25,1],
  ['Chaudrée du port',3,2,2,38,3],['Tourte forestière',3,4,0,40,4],
  ['Tarte aux fruits',3,6,1,32,2],['Marmite des îles',4,8,2,48,5]
 ]
 const tastes=['Jardin','Douceurs','Mer'],grades=['Maison','Savoureux','Signature']
 const local=s=>T.hash(String(s.terra?.seed??'Belle-Rive'))%recipes.length
 const taste=p=>p.uid%3
 const read=p=>p.kitchen||{xp:0,levels:[0,0,0,0,0,0],dishes:[],serial:0,prizes:0}
 const valid=k=>Number.isInteger(k)&&!!recipes[k]
 const known=(s,p,k)=>valid(k)&&(local(s)===k||read(p).xp>=recipes[k][2])
 const quality=(p,k)=>Math.min(2,Math.floor(read(p).levels[k]/2))
 const all=s=>Object.values(s.dining||{})
 const mine=(s,p)=>all(s).find(b=>b.owner===p?.uid)
 const venues=s=>s.objects.filter(o=>['Restaurant','Taverne'].includes(o.type)&&!s.dining?.[o.id])
 const person=(s,id)=>s.people.find(p=>p.uid===id)
 const active=(s,b)=>b.staffed&&!s.energy?.off.includes(b.site)&&E.hour(s)>=b.start&&E.hour(s)<b.end
 const price=x=>recipes[x.recipe][1]+x.grade+1
 const favorite=(p,x)=>taste(p)===recipes[x.recipe][3]
 function eat(s,p,x){
  const r=recipes[x.recipe],bonus=favorite(p,x)?4:0
  p.hunger=Math.max(0,p.hunger-r[4]-x.grade*4)
  p.joy=Math.min(100,p.joy+3+bonus+x.grade*2+Number(local(s)===x.recipe))
  p.health=Math.min(100,p.health+r[5]+x.grade)
  p.energy=Math.min(100,p.energy+6+x.grade*2)
  p.dined=E.day(s)
 }
 function spend(v,n){v.coins-=n;v.savings=Math.min(v.savings||0,v.coins)}
 function score(s,x){return 1+x.grade*3+2*Number(x.recipe===local(s))+x.votes}
 function awards(s,f,row,record){
  if(!f.courses?.length)return
  const best=f.courses.filter(x=>person(s,x.uid)).sort((a,b)=>score(s,b)-score(s,a)||b.grade-a.grade||a.uid-b.uid)[0]
  if(!best)return
  const p=person(s,best.uid)
  if(p.kitchen)p.kitchen.prizes++
  if(p.adventure)p.adventure.rep+=3
  p.joy=Math.min(100,p.joy+6)
  row.cuisine={name:p.name,recipe:best.recipe,score:score(s,best)}
  record('Cuillère d’or · '+p.name+' remporte le concours avec '+recipes[best.recipe][0]+'.','people')
 }
 function service(s,controlled,produce=false){
  if(!s.dining)return
  const d=E.day(s)
  for(const b of all(s)){
   const owner=person(s,b.owner)
   const working=role=>{
    const job=b[role],v=job&&person(s,job.uid)
    if(!v||job.until<=d){delete b[role];return false}
    return !v.voyaging&&!v.custody&&!controlled(v.uid)
   }
   const waiter=working('waiter'),chef=working('chef')
   b.staffed=!!(waiter||owner&&controlled(owner.uid)&&!owner.custody&&!owner.voyaging)
   if(!produce||!chef||!owner||!active(s,b)||b.menu.length>=4||b.cooked===d)continue
   const k=b.special,cost=recipes[k][1]
   if(b.food<cost)continue
   b.food-=cost;b.cooked=d
   const x={id:++b.serial,recipe:k,grade:quality(owner,k),left:3}
   x.price=price(x);b.menu.push(x)
  }
 }
 function daily(s,controlled){
  if(!s.dining)return
  for(const b of all(s)){
   if(!person(s,b.owner)||!s.objects.some(o=>o.id===b.site)){s.food+=b.food;delete s.dining[b.site];continue}
   E.ledger(s,b)
  }
  if(!all(s).length)s.dining=null
  service(s,controlled)
 }
 function sale(s,b,x,v,npc){
  const owner=person(s,b.owner)
  if(!x||!owner||v===owner||!active(s,b)||v.dined===E.day(s)||v.coins<x.price+(npc?8:0))return false
  spend(v,x.price);owner.coins+=x.price;eat(s,v,x)
  b.sales++;E.ledger(s,b,x.price);s.market.turnover+=x.price;s.market.sold++
  b.last={name:v.name,recipe:x.recipe,day:E.day(s)}
  if(!--x.left)b.menu.splice(b.menu.indexOf(x),1)
  return true
 }
 function act(s,p,h,a,{pilots,rooms,controlled,residents,record}){
  if(p.voyaging||p.custody)return 'Personnage indisponible.'
  const d=E.day(s),w=read(p),k=a.recipe,home=p.home&&h.inside===p.home,f=s.fair
  const x=w.dishes.find(v=>v.id===a.dish)
  const use=()=>w.dishes.splice(w.dishes.indexOf(x),1)
  if(a.kind==='cook'){
   if(!home||!known(s,p,k))return 'Rentre chez toi et choisis une recette connue.'
   if(w.dishes.length>=6||p.bag.food<recipes[k][1]||p.energy<5)return 'Vérifie tes vivres, ton énergie et les six places en cuisine.'
   p.bag.food-=recipes[k][1];p.energy-=5
   w.dishes.push({id:++w.serial,recipe:k,grade:quality(p,k)})
   w.levels[k]++;w.xp++;p.kitchen=w;h.notice=recipes[k][0]+' · prêt à servir.';return
  }
  if(a.kind==='invite'||a.kind==='share'){
   const room=H.room(s,p.home)
   if(!home||!x||!H.placed(room,'table')||room.meal===d||p.dined===d)return 'Une table et un plat sont nécessaires. Un repas par jour.'
   if(a.kind==='invite')return rooms.act(p,h,{kind:'invite',target:a.target,house:p.home,dinner:x.id})
   if([...pilots.values()].some(v=>v.visit?.from===p.uid&&v.visit.dinner===x.id&&v.inside!==p.home))return 'Ton invité est en route.'
   const group=s.people.filter(v=>!v.voyaging&&!v.custody&&v.dined!==d&&(pilots.has(v.uid)?pilots.get(v.uid).inside===p.home:v.home===p.home))
   for(const v of group){
    eat(s,v,x)
    if(v!==p){p.bonds[v.uid]=Math.min(100,(p.bonds[v.uid]||0)+2);v.bonds[p.uid]=Math.min(100,(v.bonds[p.uid]||0)+2)}
    const seat=pilots.get(v.uid)
    if(seat)seat.notice='Dîner chez '+p.name+' · '+recipes[x.recipe][0]
   }
   use();room.meal=d;room.version++;room.last={title:recipes[x.recipe][0],day:d,count:group.length}
   ;(s.domus??={})[p.home]=room;h.notice='Repas servi · '+group.length+' convives.';return
  }
  if(a.kind==='enter'||a.kind==='vote'){
   if(!f||f.day!==a.day)return 'La foire est terminée.'
   if(a.kind==='vote'){
    const entry=f.courses?.find(v=>v.uid===a.target)
    if(!entry||entry.uid===p.uid||p.foodVote===d)return 'Un vote pour un autre cuisinier par foire.'
    p.foodVote=d;entry.votes++;f.version++;h.notice='Vote culinaire enregistré.';return
   }
   if(!x||f.courses?.some(v=>v.uid===p.uid))return 'Un seul plat par participant.'
   if(!f.courses){
    f.courses=s.people.filter(v=>v.uid!==p.uid&&v.age>=18&&!v.voyaging&&!v.custody&&!v.adventure&&!residents.has(v.uid)&&!controlled(v.uid)).slice(0,2)
     .map(v=>({uid:v.uid,name:v.name,recipe:(d+v.uid)%6,grade:Math.min(2,Math.floor(v.skill/10)),votes:0}))
   }
   f.courses.push({name:p.name,uid:p.uid,recipe:x.recipe,grade:x.grade,votes:0})
   use();f.version++;h.notice='Plat inscrit au concours.';return
  }
  if(!Number.isInteger(a.site))return 'Établissement invalide.'
  if(a.kind==='open'){
   const site=venues(s).find(o=>o.id===a.site)
   if(!site||mine(s,p)||p.coins<12)return 'Un local libre et 12 pièces sont nécessaires.'
   const b={id:s.diningSerial=(s.diningSerial||0)+1,site:site.id,owner:p.uid,name:site.type+' de '+p.name,
    start:site.type==='Taverne'?16:10,end:site.type==='Taverne'?24:22,menu:[],special:local(s),food:0,serial:0,sales:0,history:[],income:0,cost:0,staffed:true}
   spend(p,12);s.civitas.treasury+=12;E.ledger(s,b,0,12);(s.dining??={})[site.id]=b
   record('Ouverture · '+b.name,'people');h.notice='Établissement ouvert.';return
  }
  const b=s.dining?.[a.site]
  if(!b||a.restaurant!==b.id)return 'Établissement indisponible.'
  service(s,controlled)
  if(a.kind==='order'){
   const plate=b.menu.find(v=>v.id===a.lot)
   if(!plate||plate.price!==a.price||!sale(s,b,plate,p,false))return 'Vérifie le service, le tarif et ton dernier repas.'
   h.notice='À table · '+recipes[plate.recipe][0];return
  }
  if(b.owner!==p.uid)return 'Gestion réservée au propriétaire.'
  if(a.kind==='menu'){
   if(!x||b.menu.length>=4||!Number.isInteger(a.price)||a.price<price(x)||a.price>price(x)+3)return 'Plat ou tarif indisponible.'
   b.menu.push({...x,id:++b.serial,price:a.price,left:3});use();h.notice='Trois portions ajoutées à la carte.'
  }else if(a.kind==='reprice'){
   const plate=b.menu.find(x=>x.id===a.lot)
   if(!plate||!Number.isInteger(a.price)||a.price<price(plate)||a.price>price(plate)+3)return 'Tarif invalide.'
   plate.price=a.price;h.notice='Prix mis à jour.'
  }else if(a.kind==='hire'){
   const v=person(s,a.target),role=a.role
   if(!['chef','waiter'].includes(role)||b[role]||!v||!E.eligible(s,v)||residents.has(v.uid)||controlled(v.uid)||p.coins<6)return 'Poste ou employé indisponible.'
   spend(p,6);v.coins+=6;E.ledger(s,b,0,6);b[role]={uid:v.uid,until:d+3};h.notice=v.name+' rejoint le service.'
  }else if(a.kind==='supply'){
   if(!known(s,p,k)||!Number.isInteger(a.food)||a.food<0||a.food>p.bag.food||b.food+a.food>24)return 'Vérifie la recette et les vivres de ton sac.'
   b.special=k;b.food+=a.food;p.bag.food-=a.food;h.notice='Réserve du chef mise à jour.'
  }else if(a.kind==='close'){
   s.food+=b.food;delete s.dining[b.site];if(!all(s).length)s.dining=null
   h.notice='Service terminé. Réserve remise au village.'
  }else return 'Action inconnue.'
 }
 function visit(s,v,route,residents){
  if(!s.dining||v.age<18||v.voyaging||v.custody||v.haul||v.builder||v.summons||v.outing||v.prayer||v.shopTrip||v.fairTrip||residents.has(v.uid))return false
  const d=E.day(s),time=d*24+E.hour(s)
  if(v.dinnerCheck===time||v.dinnerVisit===d)return false
  v.dinnerCheck=time
  let best,score=-Infinity
  for(const b of all(s)){
   if(!active(s,b)||b.owner===v.uid)continue
   if(b.chef?.uid===v.uid||b.waiter?.uid===v.uid){best={site:b.site,id:b.id,job:b.chef?.uid===v.uid?'Prépare le service':'Sert les tables'};break}
   if(v.adventure||v.heirOf||v.hunger<16||v.dined===d)continue
   for(const x of b.menu){
    const value=Number(favorite(v,x))*6+3*x.grade-x.price
    if(v.coins>=x.price+8&&value>score){best={site:b.site,id:b.id,lot:x.id,price:x.price};score=value}
   }
  }
  if(!best)return false
  const o=s.objects.find(o=>o.id===best.site)
  if(!o)return false
  const path=route(v,o)
  if(!path.length)return false
  v.dinnerVisit=d;v.dinnerTrip=best;v.path=path;v.task=best.job?'Va au service':'Va dîner';return true
 }
 function arrive(s,v,residents){
  const t=v.dinnerTrip,b=s.dining?.[t.site],o=s.objects.find(o=>o.id===t.site)
  delete v.dinnerTrip
  if(!o||t.id!==b?.id||!active(s,b)||Math.hypot(v.x-o.x,v.y-o.y)>5)return
  if(t.job){v.task=t.job;v.wait=6;return}
  if(!v.adventure&&!v.heirOf&&!residents.has(v.uid)&&sale(s,b,b.menu.find(x=>x.id===t.lot&&x.price===t.price),v,true)){
   v.task='Dîne en ville';v.wait=4
  }
 }
 return {sale,recipes,tastes,grades,local,taste,read,known,quality,all,mine,venues,active,price,score,awards,service,daily,act,visit,arrive}
})()
if(typeof module!=='undefined')module.exports=Culina
