const Nundinae=(()=>{
 const O=typeof module==='undefined'?Officina:require('./officina.js')
 const defaults={every:7,first:2,guests:true}
 const colors=['Garance','Lagune','Safran','Prune']
 const valid=r=>r&&[0,3,7,14,30].includes(r.every)&&Number.isInteger(r.first)&&r.first>=1&&r.first<=365&&typeof r.guests==='boolean'
 function next(s,d){
  const {every,first}=s.fairRules||defaults
  return every?first+Math.max(0,Math.ceil((d-first)/every))*every:null
 }
 const score=l=>1+3*l.grade+Number(!!l.sold)*2+l.votes
 const rep=p=>(p.workshop?.sales||0)+(p.fairSales||0)+3*(p.ribbons||0)
 const fee=(lot,margin)=>O.price(lot.item,lot.grade)+margin
 function close(s,record){
  const f=s.fair
  if(!f)return
  const winner=f.stalls.filter(l=>l.uid&&s.people.some(p=>p.uid===l.uid)).sort((a,b)=>score(b)-score(a)||b.grade-a.grade||a.uid-b.uid)[0]
  if(winner){
   const p=s.people.find(v=>v.uid===winner.uid)
   p.ribbons=(p.ribbons||0)+1;p.joy=Math.min(100,p.joy+6)
   if(p.adventure)p.adventure.rep+=3
  }
  const row={day:f.day,visits:f.visits,sales:f.sales,total:f.total,winner:winner?.name,model:winner?.item,points:winner&&score(winner)}
  if(f.courses)(typeof module==='undefined'?Culina:require('./culina.js')).awards(s,f,row,record)
  ;(s.fairHistory??=[]).unshift(row);s.fairHistory.length=Math.min(8,s.fairHistory.length)
  record('Foire · '+f.sales+' ventes'+(winner?' · ruban d’or pour '+winner.name:''),'people')
  s.fair=null
  for(const p of s.people){delete p.fairTrip;delete p.parcel}
 }
 function open(s,d,{walk,reachable,controlled,residents,record}){
  if(s.fair&&s.fair.day!==d)close(s,record)
  if(s.fair||next(s,d)!==d||s.fairHistory?.[0]?.day===d)return
  const place=['Marché','Moulin','Maison'].map(type=>s.objects.find(o=>o.type===type&&reachable(o))).find(Boolean)
  if(!place)return
  const points=[]
  outer:for(const dy of [29,0,-29,51,-51])for(const dx of [0,-34,34,-66,66]){
   const x=place.x+dx,y=place.y+dy
   if(x<20||y<36||x>620||y>342||!walk(x,y)||!walk(x-12,y)||!walk(x+12,y)||!reachable({x,y}))continue
   if(s.objects.some(o=>Math.abs(o.x-x)<25&&Math.abs(o.y-y)<21))continue
   points.push({x,y})
   if(points.length>=5)break outer
  }
  if(!points.length)points.push({x:place.x,y:place.y})
  const f=s.fair={day:d,venue:place.type,points:points.slice(0,5),stalls:[],visits:0,sales:0,total:0,version:0,serial:0}
  const artisans=s.people.filter(p=>p.job==='Artisan'&&p.age>=18&&!p.custody&&!p.voyaging&&!p.adventure&&!p.heirOf&&!controlled(p.uid)&&!residents.has(p.uid))
  for(let i=0;i<Math.min(3,artisans.length);i++){
   const p=artisans[(d+i)%artisans.length]
   const item=O.items.map((_,j)=>O.items[(p.uid+d+j)%O.items.length]).find(k=>{
    const [,wood,stone]=O.recipes[k]
    return s.wood>=wood+16&&(!stone||s.stone>=stone+3)
   })
   if(!item||p.energy<10)continue
   const [,wood,stone]=O.recipes[item]
   s.wood-=wood;s.stone-=stone;p.energy-=5
   const grade=Math.min(2,Math.floor(p.skill/10))
   p.skill++
   f.stalls.push({id:++f.serial,uid:p.uid,name:p.name,item,grade,color:(p.uid+d)%4,votes:0,price:O.price(item,grade)})
  }
  record('Jour de foire · rendez-vous au '+place.type.toLowerCase()+' !')
 }
 function sale(s,l,buyer){
  const f=s.fair,p=s.people.find(v=>v.uid===l.uid)
  if(l.sold||l.uid&&!p)return false
  if(l.stockId){
   const w=p.workshop,i=w.stock.findIndex(x=>x.id===l.stockId)
   if(i<0)return false
   w.stock.splice(i,1);w.sales++;p.adventure.rep++
  }else if(p)p.fairSales=(p.fairSales||0)+1
  if(p)p.coins+=l.price
  else s.market.till+=l.price
  s.market.turnover+=l.price;f.sales++;f.total+=l.price;f.version++;l.sold=buyer
  return true
 }
 // Les deux marchés règlent les échanges à l’arrivée, sans dette entre sauvegardes.
 function welcome(s,other,name){
  const f=s.fair
  if(!f||f.guest||!(s.fairRules||defaults).guests)return
  f.guest=name;f.visits++;f.version++
  const lot=f.stalls.find(l=>!l.sold&&!l.stockId&&other.market.till>=l.price+20)
  if(lot&&sale(s,lot,name)){other.market.till-=lot.price;other.market.imports++;s.market.exports++}
  const item=O.items[(f.day+name.length)%8],price=O.price(item,1)
  const [,wood,stone]=O.recipes[item]
  if(s.market.till<price+20||other.wood<wood+24||other.stone<stone+8)return
  other.wood-=wood;other.stone-=stone
  s.market.till-=price;other.market.till+=price;s.market.imports++;other.market.exports++
  f.stalls.push({id:++f.serial,name,item,grade:1,price:price+2,color:3,votes:0})
 }
 function visit(s,p,route,hour){
  const f=s.fair
  if(!f||p.shopTrip||p.fairDay===f.day||hour<8||hour>=21||p.hunger>=90||p.summons||p.haul||p.builder||p.prayer||p.outing||f.visits>=32)return false
  const own=f.stalls.findIndex(l=>l.uid===p.uid)
  if(own<0&&s.people.length>30&&(p.uid+f.day)%Math.ceil(s.people.length/24)!==0)return false
  const point=f.points[(own<0?p.uid:own)%f.points.length]
  const path=route(p,point)
  if(!path.length)return false
  p.fairDay=f.day;p.path=path;p.task=own<0?'Va à la foire':'Rejoint son étal'
  p.fairTrip={day:f.day,x:point.x,y:point.y}
  return true
 }
 function arrive(s,p,residents,route){
  const f=s.fair,t=p.fairTrip
  if(!t)return
  delete p.fairTrip
  if(!f||t.day!==f.day||Math.hypot(p.x-t.x,p.y-t.y)>5)return
  f.visits++;f.version++;p.joy=Math.min(100,p.joy+2)
  p.task='Discute à la foire';p.wait=2+p.uid%3
  const friend=s.people.find(v=>v!==p&&!v.voyaging&&!v.custody&&v.fairDay===f.day&&Math.hypot(v.x-p.x,v.y-p.y)<15)
  if(friend){
   p.bonds[friend.uid]=Math.min(100,(p.bonds[friend.uid]||0)+1)
   friend.bonds[p.uid]=Math.min(100,(friend.bonds[p.uid]||0)+1)
  }
  const own=f.stalls.find(l=>l.uid===p.uid)
  if(own){p.task='Présente ses créations';p.wait=6;return}
  if(!p.adventure&&!residents.has(p.uid)&&p.age>=18&&!p.heirOf&&p.purchaseDay!==f.day){
   const lots=f.stalls.filter(l=>!l.sold&&p.coins>=l.price+10)
   const l=lots[(p.uid+f.day)%lots.length]
   if(l&&sale(s,l,p.name)){
    p.coins-=l.price;p.savings=Math.min(p.savings||0,p.coins)
    p.purchaseDay=f.day;p.joy=Math.min(100,p.joy+4+l.grade)
    p.task='Rapporte ses achats';p.parcel=f.day
   }
  }
  const home=s.objects.find(o=>o.id===p.home)
  if(home)p.path=route(p,home)
 }
 function act(s,p,h,a){
  const f=s.fair
  if(!f||f.day!==a.day||p.custody||p.voyaging)return 'La foire est terminée.'
  const w=O.read(p),mine=f.stalls.find(l=>l.uid===p.uid),l=f.stalls.find(l=>l.id===a.id)
  if(a.kind==='list'){
   const x=w.stock.find(x=>!x.display&&x.id===a.stockId)
   if(mine||!x||!Number.isInteger(a.color)||!colors[a.color]||![-1,0,2].includes(a.margin))return 'Choisis un objet, une toile et un prix. Un étal par personne.'
   f.stalls.push({id:++f.serial,uid:p.uid,name:p.name,item:x.item,grade:x.grade,maker:x.maker,stockId:x.id,color:a.color,price:fee(x,a.margin),votes:0})
   h.notice='Étal ouvert · inscription au concours.'
  }else if(a.kind==='withdraw'){
   if(!mine||l!==mine||l.sold||!l.stockId)return 'Retrait impossible.'
   f.stalls.splice(f.stalls.indexOf(l),1);h.notice='Objet retiré de la foire.'
  }else if(a.kind==='vote'){
   if(!l?.uid||l.uid===p.uid||p.fairVote===f.day)return 'Un vote par personnage, pour un autre artisan.'
   p.fairVote=f.day;l.votes++;h.notice='Vote enregistré.'
  }else if(a.kind==='buy'){
   if(!l||l.uid===p.uid||l.sold||p.coins<l.price||w.stock.length+Number(!!w.order)>=12||!sale(s,l,p.name))return 'Vente impossible. Vérifie le stock et les pièces.'
   p.coins-=l.price;p.savings=Math.min(p.savings||0,p.coins)
   w.stock.push({id:++w.serial,item:l.item,grade:l.grade,maker:l.maker||l.name});p.workshop=w;h.notice='Achat ajouté au stock de l’atelier.'
  }else return 'Action inconnue.'
  f.version++
 }
 return {defaults,valid,colors,next,score,rep,fee,open,close,welcome,visit,arrive,act}
})()
if(typeof module!=='undefined')module.exports=Nundinae
