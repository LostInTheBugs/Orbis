const Officina=(()=>{
 const homes=typeof module==='undefined'?Domus:require('./domus.js')
 const trades=['Menuiserie','Forge','Poterie','Couture']
 // Spécialité, bois (y compris les fibres), pierre
 const recipes={shelf:[0,4,0],desk:[0,3,1],lamp:[1,1,1],clock:[1,2,2],fern:[2,1,1],globe:[2,1,2],sofa:[3,3,1],cradle:[3,2,0]}
 const items=Object.keys(recipes),grades=['Simple','Soigné','Exceptionnel']
 const name=k=>k==='fern'?'Fougère en pot':homes.catalog[k][0]
 const read=p=>p.workshop||{xp:[0,0,0,0],stock:[],serial:0,sales:0}
 const price=(k,q)=>homes.catalog[k][1]+2+q*3
 const quality=(w,k)=>Math.min(2,Math.floor(readXP(w,k)/4))
 const readXP=(w,k)=>w.xp[recipes[k][0]]+(w.pro?2:0)
 const valid=k=>typeof k==='string'&&Object.hasOwn(recipes,k)
 function refund(p){
  const w=p.workshop
  if(w?.order){p.coins+=w.order.fee;delete w.order}
 }
 function daily(s,day){
  for(const p of s.people)if(p.workshop?.order?.until<=day)refund(p)
 }
 function clients(s,p,day,reserved){
  const list=s.people.filter(v=>v!==p&&!v.adventure&&!v.voyaging&&!v.custody&&v.age>=18&&!reserved.has(v.uid)&&v.purchaseDay!==day)
  return list.map(v=>{
   const item=items[(day+v.uid)%items.length]
   return {uid:v.uid,name:v.name,item,fee:price(item,0)}
  }).filter((o,i)=>list[i].coins>=o.fee+10).slice(0,4)
 }
 function act(s,p,h,a,{day,controlled,residents,record}){
  if(p.custody||p.voyaging)return 'Personnage indisponible.'
  const w=read(p),k=a.item,home=p.home&&h.inside===p.home
  const site=s.objects.find(o=>o.id===h.inside)?.type
  const shop=site==='Marché'||site==='Boutique'
  const give=n=>{p.coins-=n;p.savings=Math.min(p.savings||0,p.coins)}
  const finish=text=>{p.workshop=w;h.notice=text}
  if(a.kind==='cancel'){
   if(!w.order||w.order.id!==a.id)return 'Commande terminée.'
   refund(p);return finish('Commande retirée et montant remboursé.')
  }
  if(a.kind==='post'){
   if(!valid(k)||!Number.isInteger(a.grade)||!grades[a.grade])return 'Modèle ou qualité invalide.'
   const fee=price(k,a.grade)+2
   if(w.order||w.stock.length>=12||p.coins<fee)return 'Une commande à la fois. Vérifie ton stock et tes pièces.'
   give(fee);w.order={id:++w.serial,item:k,grade:a.grade,fee,until:day+3}
   return finish('Commande publiée · '+fee+' pièces réservées.')
  }
  if(a.kind==='upgrade'){
   if(!home||w.pro||p.coins<15)return 'Amélioration à domicile · 15 pièces.'
   give(15);s.market.till+=15;s.market.turnover+=15;w.pro=true
   record(p.name+' ouvre un atelier professionnel.','trade')
   return finish('Atelier professionnel · +2 de maîtrise dans chaque spécialité.')
  }
  if(a.kind==='make'){
   if(!valid(k)||!home)return 'Rentre chez toi et choisis un modèle.'
   const [trade,wood,stone]=recipes[k],cost=w.pro?4:7
   if(p.energy<cost||p.bag.wood<wood||p.bag.stone<stone)return 'Énergie ou matériaux insuffisants.'
   if(w.stock.length+(w.order?1:0)>=12)return 'Réserve pleine.'
   p.bag.wood-=wood;p.bag.stone-=stone;p.energy-=cost
   const grade=quality(w,k)
   w.stock.push({id:++w.serial,item:k,grade,maker:p.name})
   w.xp[trade]=Math.min(10,w.xp[trade]+1)
   return finish(name(k)+' · '+grades[grade]+' · '+trades[trade]+' '+w.xp[trade]+'/10')
  }
  if(a.kind==='teach'){
   const v=s.people.find(v=>v.uid===a.target),t=a.trade
   if(!home||!v||v.age>=16||v.voyaging||v.custody||!s.family[v.uid]?.parents.includes(p.uid)||!Number.isInteger(t)||!trades[t])return 'Choisis ton enfant et une spécialité.'
   const child=read(v)
   if(child.xp[t]>=w.xp[t]||p.energy<5||v.taught===day)return 'Une leçon par jour. Il faut 5 points d’énergie et une maîtrise supérieure.'
   p.energy-=5;v.taught=day;child.xp[t]++;v.workshop=child
   v.education=Math.min(100,(v.education||0)+3)
   return finish(v.name+' progresse en '+trades[t].toLowerCase()+'.')
  }
  const i=w.stock.findIndex(x=>x.id===a.id),x=w.stock[i]
  if(!x)return 'Objet indisponible.'
  if(x.display)return x.display<0?'Retire ce meuble de la chambre.':'Retire d’abord cet objet de la vitrine.'
  if(s.fair?.stalls.some(l=>l.uid===p.uid&&!l.sold&&l.stockId===x.id))return 'Retire d’abord cet objet de la foire.'
  if(a.kind==='install'){
   if(!home)return 'Rentre chez toi.'
   const d=homes.room(s,p.home)
   if(Object.hasOwn(d.items,x.item))return 'Ce modèle est déjà dans la maison.'
   d.items[x.item]=-1;d.version++;(s.domus??={})[p.home]=d
   w.stock.splice(i,1);return finish('Meuble rangé · ouvre Domus pour le placer.')
  }
  let fee=price(x.item,x.grade)
  if(a.kind==='sell'){
   if(!shop||s.market.till<fee)return 'Rejoins un marché ou une boutique avec une caisse suffisante.'
   s.market.till-=fee
  }else if(a.kind==='deliver'){
   const buyer=s.people.find(v=>v.uid===a.target),o=buyer?.workshop?.order
   if(!buyer||buyer===p||!o||o.id!==a.order||o.until<=day||o.item!==x.item||o.grade>x.grade||buyer.workshop.stock.length>=12)return 'Commande indisponible ou qualité insuffisante.'
   fee=o.fee
   buyer.workshop.stock.push({...x,id:++buyer.workshop.serial})
   delete buyer.workshop.order
  }else if(a.kind==='local'){
   const offer=clients(s,p,day,residents).find(o=>o.uid===a.target&&o.item===x.item)
   if(!offer||controlled(a.target)||a.day!==day)return 'La demande a changé.'
   const v=s.people.find(v=>v.uid===a.target)
   fee=offer.fee;v.coins-=fee;v.savings=Math.min(v.savings||0,v.coins)
   v.purchaseDay=day;v.joy=Math.min(100,v.joy+4+x.grade*2)
  }else return 'Action inconnue.'
  w.stock.splice(i,1);w.sales++;p.coins+=fee;p.adventure.rep++
  s.market.turnover+=fee
  return finish(name(x.item)+' livré · +'+fee+' pièces · +1 réputation')
 }
 return {trades,recipes,items,grades,name,read,price,quality,act,daily,refund,clients}
})()
if(typeof module!=='undefined')module.exports=Officina
