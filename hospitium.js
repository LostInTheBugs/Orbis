const Hospitium=(()=>{
 const E=typeof module==='undefined'?Emporium:require('./emporium.js')
 const C=typeof module==='undefined'?Culina:require('./culina.js')
 const O=typeof module==='undefined'?Officina:require('./officina.js')
 const all=s=>Object.values(s.inns||{})
 const mine=(s,p)=>all(s).find(b=>b.owner===p?.uid)
 const person=(s,id)=>s.people.find(p=>p.uid===id)
 const venue=(s,id)=>s.objects.find(o=>o.id===id)
 const sites=s=>s.objects.filter(o=>['Auberge','Hôtel'].includes(o.type)&&!s.inns?.[o.id])
 const roomOf=(b,p)=>b?.rooms.find(r=>r.stay&&r.stay.uid===p.uid)
 const comfort=r=>Object.keys(r.items).length-1
 const rating=b=>b.ratings?Math.round(b.stars*10/b.ratings)/10:0
 const names=['Jade','Lucien','Cléo','Émile','Maïa','Oscar','Léonie','Sacha','Nora','Basile']
 function staff(s,controlled){
  if(!s.inns)return
  for(const b of all(s)){
   const active=role=>{
    const j=b[role],v=j&&person(s,j.uid)
    if(!v||j.until<=E.day(s)){delete b[role];return false}
    return !v.custody&&!v.voyaging&&!controlled(v.uid)
   }
   const owner=person(s,b.owner),reception=active('desk')
   b.open=!!(owner&&(reception||controlled(owner.uid)&&!owner.custody&&!owner.voyaging)&&!s.energy?.off.includes(b.site))
   b.cleaner=active('maid')
  }
 }
 function close(s,b){
  const p=person(s,b.owner)
  for(const x of p?.workshop?.stock||[])if(x.display===-b.site)delete x.display
  delete s.inns[b.site]
  if(!all(s).length)s.inns=null
 }
 function review(b,name,stars,text){
  b.stars+=stars;b.ratings++;b.reviews.unshift({name,stars,text})
  b.reviews.length=Math.min(10,b.reviews.length)
 }
 function reserve(s,b,r,p,nights,origin){
  const d=E.day(s),cost=r.rate*nights,owner=person(s,b.owner)
  if(!owner||!b.open||r.stay||r.dirty||p===owner||!Number.isInteger(nights)||nights<1||nights>5||p.coins<cost)return false
  p.coins-=cost;p.savings=Math.min(p.savings||0,p.coins);owner.coins+=cost
  r.stay={uid:p.uid,name:p.name,from:d,until:d+nights,origin,meals:0}
  b.bookings++;E.ledger(s,b,cost);s.market.turnover+=cost
  return true
 }
 function daily(s,controlled,record,direct){
  if(!s.inns)return
  const d=E.day(s)
  for(const b of all(s)){
   if(b.lastDay===d)continue
   b.lastDay=d
   const occupied=b.rooms.filter(r=>r.stay).length
   b.nights+=occupied
   const prev=b.history[0]
   if(prev)prev.occupied=occupied
   E.ledger(s,b)
   for(const r of b.rooms){
    const t=r.stay
    if(!t)continue
    const v=t.origin?s.travellers?.find(v=>v.uid===t.uid):person(s,t.uid)
    if(v&&!v.voyaging&&!v.custody){
     v.energy=Math.min(100,v.energy+12+comfort(r)*3)
     v.joy=Math.min(100,v.joy+comfort(r))
     const dish=b.food[0]
     if(dish){
      v.hunger=Math.max(0,v.hunger-16)
      v.health=Math.min(100,v.health+1+dish.grade)
      v.joy=Math.min(100,v.joy+2+dish.grade+2*Number(C.taste(v)===C.recipes[dish.recipe][3]))
      t.meals++;b.served++
      if(!--dish.left)b.food.shift()
     }
    }
    if(t.until>d&&v)continue
    if(t.origin){
     const score=Math.max(1,Math.min(5,2+Math.min(2,comfort(r))+Number(!!t.meals)+Number(b.cleaner)-Number(r.rate>7)))
     review(b,t.name,score,t.meals?'Petit-déjeuner servi · '+t.origin:'Séjour à '+r.name+' · '+t.origin)
     if(v){
      const port=s.objects.find(o=>o.type==='Port')
      v.hidden=false;v.stops=[];v.leaving=true;v.wait=0;v.path=port?direct(v,port):[]
     }
    }else if(v)v.lastStay={inn:b.id,site:b.site,name:b.name,room:r.name}
    delete r.stay;r.dirty=!b.cleaner
   }
   if(!person(s,b.owner)&&!b.rooms.some(r=>r.stay)){close(s,b);record('Fermeture de '+b.name+'.')}
  }
  staff(s,controlled)
 }
 function welcome(s,partners,direct){
  if(!s.inns)return
  const port=s.objects.find(o=>o.type==='Port'),d=E.day(s)
  if(!port||s.arrivalsDay===d||!s.inns)return
  s.arrivalsDay=d
  const choices=all(s).filter(b=>b.open).flatMap(b=>b.rooms.filter(r=>!r.stay&&!r.dirty).map(r=>({b,r,value:rating(b)+comfort(r)-r.rate/2}))).sort((a,b)=>b.value-a.value)
  let count=0
  for(const partner of partners){
   if(!choices.length||count>=3)break
   if(partner.state===s||!partner.state.objects.some(o=>o.type==='Port'))continue
   const {b,r}=choices.shift(),site=venue(s,b.site)
   if(!site)continue
   const path=direct(port,site)
   if(!path.length)continue
   const id=(s.travellerSerial||0)+1,nights=1+(id+d)%3
   const v={uid:1000000000+id,id,name:names[(id+d)%names.length],origin:partner.name,coins:32,health:85,joy:65,energy:65,hunger:45,x:port.x,y:port.y,path,wait:0,site:b.site,stops:[]}
   if(!reserve(s,b,r,v,nights,partner.name))continue
   s.travellerSerial=id
   const shop=E.all(s).find(x=>x.lots.length),meal=C.all(s).find(x=>x.menu.length)
   const sight=s.objects.find(o=>['Musée','Théâtre','Monument','Marché','Moulin'].includes(o.type))
   v.stops=[sight?.id,shop?.site,meal?.site,b.site].filter(Boolean)
   ;(s.travellers??=[]).push(v)
   const row=s.culture.history.at(-1)
   if(row?.day===d){row.tourists++;row.origins.push({name:partner.name,n:1})}
   s.market.visitors++;count++
  }
 }
 function move(s,dt,direct){
  if(!s.travellers?.length)return
  for(const v of s.travellers){
   if(v.wait>0){v.wait-=dt;continue}
   const pt=v.path[0]
   if(pt){
    const dx=pt.x-v.x,dy=pt.y-v.y,len=Math.hypot(dx,dy),step=dt*14
    if(len<=step){v.x=pt.x;v.y=pt.y;v.path.shift()}
    else{v.x+=step*dx/len;v.y+=step*dy/len}
    continue
   }
   if(v.leaving){v.gone=true;continue}
   if(v.hidden)continue
   const shop=s.shops?.[v.at],meal=s.dining?.[v.at]
   if(shop&&E.open(s,shop)){
    const lot=shop.lots.find(x=>x.price+10<=v.coins)
    if(lot)E.sale(s,shop,lot,v,true)
   }
   if(meal&&C.active(s,meal)&&meal.menu.length)C.sale(s,meal,meal.menu[0],v,true)
   if(!v.stops.length){v.hidden=true;continue}
   v.at=v.stops.shift()
   const dest=venue(s,v.at)
   v.path=dest?direct(v,dest):[]
   if(!v.path.length)delete v.at
   v.wait=1.5
  }
  if(s.travellers.some(v=>v.gone))s.travellers=s.travellers.filter(v=>!v.gone)
 }
 function act(s,p,h,a,{controlled,residents,record}){
  if(p.voyaging||p.custody||!Number.isInteger(a.site))return 'Établissement indisponible.'
  const d=E.day(s),b=s.inns?.[a.site]
  const pay=(n,to)=>{p.coins-=n;p.savings=Math.min(p.savings||0,p.coins);if(to)to.coins+=n;else s.civitas.treasury+=n}
  if(a.kind==='open'){
   const o=sites(s).find(o=>o.id===a.site)
   if(!o||mine(s,p)||p.coins<18)return 'Local libre et 18 pièces nécessaires.'
   const inn={id:s.innSerial=(s.innSerial||0)+1,site:o.id,name:o.type+' de '+p.name,owner:p.uid,open:true,food:[],served:0,history:[],income:0,cost:0,nights:0,bookings:0,stars:0,ratings:0,reviews:[],since:d,
    rooms:Array.from({length:o.type==='Hôtel'?4:2},(_,i)=>({name:['Les Pins','Le Rivage','La Roseraie','Les Étoiles'][i],rate:4,colors:[i,0],items:{bed:0}}))}
   pay(18);E.ledger(s,inn,0,18);(s.inns??={})[o.id]=inn
   record('Ouverture · '+inn.name,'people');h.notice='Accueil ouvert.';return
  }
  if(!b||a.inn!==b.id)return 'Établissement indisponible.'
  staff(s,controlled)
  const r=Number.isInteger(a.room)&&b.rooms[a.room]
  if(a.kind==='review'){
   if(p.lastStay?.inn!==b.id||!Number.isInteger(a.stars)||a.stars<1||a.stars>5)return 'Un avis par séjour terminé.'
   review(b,p.name,a.stars,p.lastStay.room);delete p.lastStay;h.notice='Avis enregistré.';return
  }
  if(a.kind==='book'){
   if(!r||a.rate!==r.rate||all(s).some(v=>roomOf(v,p))||!reserve(s,b,r,p,a.nights))return 'Réservation impossible. Vérifie le prix, les places et tes pièces.'
   h.notice='Chambre réservée jusqu’au jour '+r.stay.until+' exclu.';return
  }
  if(p.uid!==b.owner)return 'Gestion réservée au propriétaire.'
  if(a.kind==='hire'){
   const v=person(s,a.target),role=a.role
   if(!['desk','maid'].includes(role)||b[role]||!v||!E.eligible(s,v)||residents.has(v.uid)||controlled(v.uid)||p.coins<6)return 'Poste ou employé indisponible.'
   pay(6,v);E.ledger(s,b,0,6);b[role]={uid:v.uid,until:d+3}
   if(role==='maid')for(const q of b.rooms)q.dirty=false
   staff(s,controlled);h.notice=v.name+' rejoint l’équipe.';return
  }
  if(a.kind==='food'){
   const i=p.kitchen?.dishes.findIndex(x=>x.id===a.dish)
   if(!(i>=0)||b.food.length>=8)return 'Sélectionne un plat disponible. Huit plats maximum.'
   b.food.push({...p.kitchen.dishes.splice(i,1)[0],left:3});h.notice='Trois petits-déjeuners ajoutés.';return
  }
  if(a.kind==='close'){
   if(b.rooms.some(q=>q.stay))return 'Des séjours sont encore en cours.'
   close(s,b);h.notice='Établissement rendu au village.';return
  }
  if(!r||r.stay)return 'Chambre occupée ou indisponible.'
  if(a.kind==='clean'){
   if(!r.dirty||p.energy<4)return 'Chambre déjà prête ou énergie insuffisante.'
   p.energy-=4;r.dirty=false;h.notice='Chambre prête.'
  }else if(a.kind==='edit'){
   if(typeof a.name!=='string'||!/^[\p{L}\p{N} ’'&-]{2,24}$/u.test(a.name.trim())||!Number.isInteger(a.rate)||a.rate<2||a.rate>12||!Number.isInteger(a.color)||a.color<0||a.color>3)return 'Nom de 2 à 24 caractères et tarif de 2 à 12 pièces.'
   r.name=a.name.trim();r.rate=a.rate;r.colors[0]=a.color;h.notice='Chambre mise à jour.'
  }else if(a.kind==='place'){
   const x=E.available(s,p).find(v=>v.id===a.stock)
   if(!x||Object.hasOwn(r.items,x.item)||!Number.isInteger(a.slot)||a.slot<1||a.slot>5||Object.values(r.items).includes(a.slot))return 'Choisis un meuble et une place libre.'
   x.display=-b.site;r.items[x.item]=a.slot;(r.stock??={})[x.item]=x.id;h.notice=O.name(x.item)+' installé.'
  }else if(a.kind==='remove'){
   if(typeof a.item!=='string'||!r.stock||!Object.hasOwn(r.stock,a.item))return 'Meuble absent.'
   const x=p.workshop.stock.find(x=>x.id===r.stock[a.item]&&x.display===-b.site)
   if(!x)return 'Meuble indisponible.'
   delete x.display;delete r.stock[a.item];delete r.items[a.item];h.notice='Meuble libéré.'
  }else return 'Action inconnue.'
 }
 return {all,mine,sites,roomOf,comfort,rating,staff,daily,welcome,move,act}
})()
if(typeof module!=='undefined')module.exports=Hospitium
