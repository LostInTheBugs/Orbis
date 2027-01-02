const Emporium=(()=>{
 const O=typeof module==='undefined'?Officina:require('./officina.js')
 const tones=['Émeraude','Grenat','Indigo','Ambre']
 const colors=['#187064','#ac4141','#47558c','#be711e']
 const all=s=>Object.values(s.shops||{})
 const mine=(s,p)=>all(s).find(b=>b.owner===p?.uid)
 const employee=(s,v)=>all(s).some(b=>b.clerk===v.uid)
 const day=s=>1+Math.floor(s.time/50)
 const hour=s=>Math.floor(s.realHour??((8+24*s.time/50)%24))
 const person=(s,id)=>s.people.find(p=>p.uid===id)
 const open=(s,b)=>!!b.staffed&&hour(s)>=b.start&&hour(s)<b.end&&(!b.until||b.until>day(s))
 const base=x=>O.price(x.item,x.grade)
 const exposed=(s,p,id)=>s.fair?.stalls.some(l=>l.uid===p.uid&&!l.sold&&l.stockId===id)
 const available=(s,p)=>O.read(p).stock.filter(x=>!x.display&&!exposed(s,p,x.id))
 const eligible=(s,v)=>v.age>=18&&!v.voyaging&&!v.custody&&!v.adventure&&!v.heirOf&&!v.guard&&!v.legal&&!v.builder&&!v.haul&&v.factory==null&&!employee(s,v)&&!Object.values(s.inns||{}).some(b=>b.desk?.uid===v.uid||b.guide?.uid===v.uid||b.maid?.uid===v.uid)&&!Object.values(s.dining||{}).some(b=>b.chef?.uid===v.uid||b.waiter?.uid===v.uid)
 const sites=(s,p)=>s.objects.filter(o=>!s.shops?.[o.id]&&(o.type==='Boutique'||o.type==='Maison'&&p.home===o.id&&(!s.market.owners[o.id]||s.market.owners[o.id]===p.uid)))
 function ledger(s,b,income=0,cost=0){
  if(b.history[0]?.day!==day(s))b.history.unshift({day:day(s),income:0,cost:0})
  b.history.length=Math.min(30,b.history.length)
  b.history[0].income+=income;b.history[0].cost+=cost;b.income+=income;b.cost+=cost
 }
 function close(s,b){
  const owner=person(s,b.owner)
  for(const x of owner?.workshop?.stock||[])if(x.display===b.site)delete x.display
  if(owner)owner.lastShop={name:b.name,day:day(s),income:b.income,cost:b.cost,sales:b.sales,history:b.history}
  delete s.shops[b.site]
  if(!all(s).length)s.shops=null
 }
 function staff(s,controlled){
  if(!s.shops)return
  for(const b of all(s)){
   const v=person(s,b.clerk),p=person(s,b.owner)
   if(b.clerk&&(!v||b.contract<=day(s))){delete b.clerk;delete b.contract}
   b.staffed=!!(p&&!p.custody&&!p.voyaging&&controlled(b.owner)||b.clerk&&!controlled(v.uid)&&!v.custody&&!v.voyaging)
  }
 }
 function daily(s,controlled,record){
  for(const b of all(s)){
   if(!person(s,b.owner)||b.until&&b.until<=day(s)||!s.objects.some(o=>o.id===b.site)){
    close(s,b);record('Fermeture de la boutique '+b.name+'.');continue
   }
   ledger(s,b)
  }
  staff(s,controlled)
 }
 function sale(s,b,l,v,npc){
  const p=person(s,b.owner),w=p?.workshop,x=w?.stock.find(x=>x.id===l.stock&&x.display===b.site)
  if(!x||!open(s,b)||v===p||v.coins<l.price||!b.lots.includes(l))return false
  const pack=O.read(v)
  if(!npc&&pack.stock.length+Number(!!pack.order)>=12)return false
  if(npc){
   if(v.purchaseDay===day(s)||v.coins<l.price+10)return false
   v.purchaseDay=day(s);v.joy=Math.min(100,v.joy+4+x.grade);v.parcel=day(s)
  }else pack.stock.push({id:++pack.serial,item:x.item,grade:x.grade,maker:x.maker})
  if(!npc)v.workshop=pack
  w.stock.splice(w.stock.indexOf(x),1);b.lots.splice(b.lots.indexOf(l),1)
  v.coins-=l.price;v.savings=Math.min(v.savings||0,v.coins);p.coins+=l.price
  p.adventure.rep++;w.sales++;s.market.turnover+=l.price;s.market.sold++
  ledger(s,b,l.price);b.sales++
  v.patron={shop:b.id,count:v.patron?.shop===b.id?v.patron.count+1:1}
  if(v.patron.count>1)b.repeat++
  b.receipts.unshift({day:day(s),name:v.name,item:x.item,price:l.price,count:v.patron.count})
  b.receipts.length=Math.min(b.receipts.length,8)
  return true
 }
 function act(s,p,h,a,{controlled,residents,record}){
  if(p.custody||p.voyaging)return 'Personnage indisponible.'
  if(!Number.isInteger(a.site))return 'Local invalide.'
  const b=s.shops?.[a.site],d=day(s)
  const spend=(n,shop,v)=>{
   p.coins-=n;p.savings=Math.min(p.savings||0,p.coins)
   if(v)v.coins+=n
   else s.civitas.treasury+=n
   ledger(s,shop,0,n)
  }
  if(a.kind==='rent'||a.kind==='own'){
   const site=sites(s,p).find(o=>o.id===a.site),rent=a.kind==='rent',cost=rent?5:30
   if(mine(s,p)||!site||p.coins<cost)return 'Local ou fonds indisponibles.'
   s.shopSerial=(s.shopSerial||0)+1
   const shop={id:s.shopSerial,site:site.id,owner:p.uid,name:'Chez '+p.name,color:0,start:8,end:20,until:rent?d+7:null,
    staffed:true,lots:[],serial:0,sales:0,repeat:0,income:0,cost:0,history:[],receipts:[]}
   spend(cost,shop);(s.shops??={})[site.id]=shop
   record(p.name+' ouvre une boutique.','people');h.notice='Boutique ouverte.';return
  }
  if(!b||a.shop!==b.id)return 'Boutique indisponible.'
  staff(s,controlled)
  const l=b.lots.find(x=>x.id===a.lot)
  if(a.kind==='buy'){
   if(!l||a.price!==l.price||!sale(s,b,l,p,false))return 'Achat impossible. Vérifie le prix, les horaires et ton stock.'
   h.notice='Achat ajouté à ton stock Officina.';return
  }
  if(b.owner!==p.uid)return 'Gestion réservée au propriétaire.'
  if(a.kind==='settings'){
   if(typeof a.name!=='string'||!/^[\p{L}\p{N} ’'&-]{2,26}$/u.test(a.name.trim())||!Number.isInteger(a.color)||!tones[a.color]||
    !Number.isInteger(a.start)||!Number.isInteger(a.end)||a.start<0||a.end>24||a.start>=a.end)return 'Nom de 2 à 26 caractères et horaires dans la même journée.'
   Object.assign(b,{name:a.name.trim(),color:a.color,start:a.start,end:a.end})
   h.notice='Devanture et horaires enregistrés.'
  }else if(a.kind==='list'||a.kind==='price'){
   const x=a.kind==='list'?available(s,p).find(v=>v.id===a.stock):p.workshop?.stock.find(v=>v.id===l?.stock)
   if(!x||!Number.isInteger(a.price)||a.price<base(x)-1||a.price>base(x)+4)return 'Objet ou tarif indisponible.'
   if(a.kind==='list'){
    if(b.lots.length>=4)return 'Quatre places en vitrine.'
    x.display=b.site
    b.lots.push({id:++b.serial,stock:x.id,item:x.item,grade:x.grade,price:a.price})
   }else l.price=a.price
   h.notice='Vitrine mise à jour.'
  }else if(a.kind==='remove'){
   if(!l)return 'Objet déjà retiré.'
   const x=p.workshop.stock.find(v=>v.id===l.stock)
   if(x)delete x.display
   b.lots.splice(b.lots.indexOf(l),1);h.notice='Objet retiré de la vitrine.'
  }else if(a.kind==='hire'){
   const v=person(s,a.target)
   if(!v||!eligible(s,v)||residents.has(v.uid)||controlled(v.uid)||b.clerk||p.coins<6||b.until&&b.until<d+3)return 'Vendeur indisponible ou moins de trois jours de bail restants.'
   b.clerk=v.uid;b.contract=d+3;spend(6,b,v);b.staffed=true
   h.notice=v.name+' tient la boutique jusqu’au jour '+b.contract+' exclu.'
  }else if(a.kind==='extend'||a.kind==='purchase'){
   const cost=a.kind==='extend'?5:30
   if(!b.until||b.until!==a.until||p.coins<cost)return 'Bail ou fonds indisponibles.'
   spend(cost,b);b.until=cost===5?b.until+7:null;h.notice='Contrat mis à jour.'
  }else if(a.kind==='close'){
   close(s,b);h.notice='Boutique fermée. Les invendus sont libérés.'
  }else return 'Action inconnue.'
 }
 function choose(s,v){
  let best=null,high=-Infinity
  const favorite=v.uid%O.trades.length
  for(const b of all(s)){
   if(!open(s,b)||b.owner===v.uid||b.clerk===v.uid)continue
   for(const l of b.lots){
    if(v.coins<l.price+10)continue
    const loyalty=v.patron?.shop===b.id?Math.min(4,v.patron.count*2):0
    const value=(O.recipes[l.item][0]===favorite?6:0)+l.grade*3+loyalty-l.price
    if(value>high){high=value;best={shop:b.id,site:b.site,lot:l.id,price:l.price}}
   }
  }
  return best
 }
 function visit(s,v,route,residents){
  if(!s.shops||v.voyaging||v.custody||v.haul||v.builder||v.prayer||v.outing||v.summons||v.fairTrip||v.adventure&&!employee(s,v)||residents.has(v.uid)||v.heirOf||v.age<18)return false
  const d=day(s),shift=d*24+hour(s)
  if(v.shopCheck===shift)return false
  v.shopCheck=shift
  const clerk=all(s).find(b=>b.clerk===v.uid)
  if(!clerk&&(v.coins<13||v.purchaseDay===d||v.shopVisit===d))return false
  const trip=clerk?(open(s,clerk)&&v.shopVisit!==d?{site:clerk.site,shop:clerk.id,work:true}:null):choose(s,v)
  if(!trip)return false
  const dest=s.objects.find(o=>o.id===trip.site)
  if(!dest)return false
  const path=route(v,dest)
  if(!path.length)return false
  v.shopTrip=trip;v.shopVisit=d;v.path=path;v.task=clerk?'Va tenir la boutique':'Compare les vitrines'
  return true
 }
 function arrive(s,v,route,residents){
  const t=v.shopTrip,b=s.shops?.[t.site],dest=s.objects.find(o=>o.id===t.site)
  delete v.shopTrip
  if(!dest||t.shop!==b?.id||!open(s,b)||Math.hypot(v.x-dest.x,v.y-dest.y)>5)return
  if(t.work&&b.clerk===v.uid){v.task='Tient la boutique';v.wait=5;return}
  const l=b.lots.find(x=>x.id===t.lot)
  if(!l||t.price!==l.price||v.adventure||v.heirOf||residents.has(v.uid)||!sale(s,b,l,v,true))return
  v.task='Rapporte ses achats'
  const home=s.objects.find(o=>o.id===v.home)
  if(home)v.path=route(v,home)
 }
 return {sale,ledger,all,mine,employee,day,hour,open,eligible,sites,available,base,tones,colors,act,daily,staff,visit,arrive,choose}
})()
if(typeof module!=='undefined')module.exports=Emporium
