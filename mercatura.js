const Mercatura=(()=>{
 const Water=typeof module==='undefined'?Aqua:require('./aqua.js')
 const banking=typeof module==='undefined'?Pecunia:require('./pecunia.js')
 const factory=typeof module==='undefined'?Industria:require('./industria.js')
 const goods=['food','wood','stone']
 const has=(s,type)=>s.objects.some(o=>o.type===type)
 function init(s){
  s.market??={prices:{bread:2,cloth:5,food:2,wood:3,stone:5},bread:0,cloth:0,owners:{},till:0,
   turnover:0,sold:0,visitors:0,imports:0,exports:0,history:[],inflation:0,shortage:0,events:[]}
 }
 function note(s,text){
  const events=s.market.events
  events.unshift([1+Math.floor(s.time/50),text])
  events.length=Math.min(14,events.length)
 }
 const classes=['Précaire','Modeste','À l’aise','Fortuné']
 const standing=p=>p.coins<6?0:p.coins<25?1:p.coins<75?2:3
 const posts={'Champ':3,'Ferme':6,'Moulin':3,'Forge':4,'Marché':6,'École':3,'Hôpital':5,'Port':6,'Chantier naval':5,'Banque':4,'Boutique':3,'Taverne':3,'Auberge':3,'Boulangerie':3,'Comptoir':4,'Pépinière':3,'Bergerie':3,'Université':6,'Laboratoire':2,Restaurant:1,Théâtre:1,Musée:1,Stade:1,Hôtel:1,Tribunal:2,Temple:1}
 function positions(s,count){
  if(s.aetas.age<2)return count
  let jobs=Math.ceil(count*.6)+2*Object.keys(s.industry.firms).length
  for(const o of s.objects)jobs+=posts[o.type]||0
  for(const zone of Object.values(s.urban.zones))jobs+=zone==='industrial'?6:zone==='commercial'?4:0
  return jobs
 }
 function employ(s,day){
  const adults=s.people.filter(p=>p.age>=18&&!p.voyaging&&!p.custody)
  const open=s.aetas.age>=2
  const built=new Set(s.objects.map(o=>o.type))
  for(const p of s.people){
   delete p.service
   if(p.spiritual)p.service=p.spiritual==='Prêtre'?'Temple':'École'
   else if(p.legal)p.service='Tribunal'
   else if(p.artist)p.service=s.objects.find(o=>o.id===p.venue)?.type
   if(p.age<18||p.voyaging||p.custody){delete p.unemployed;p.tax=p.salary=0}
  }
  for(const type of ['Boulangerie','Boutique','Taverne','Auberge','Banque','Comptoir','Marché'].filter(k=>built.has(k))){
   const p=adults.find(p=>p.factory==null&&!p.post&&!p.service&&p.job==='Artisan')||adults.find(p=>p.factory==null&&!p.post&&!p.service)
   if(p)p.service=type
  }
  const jobs=positions(s,adults.length)
  // Les postes de service passent en premier, puis la durée du chômage et le savoir-faire.
  const priority=p=>Number(p.factory!=null||!!p.post)*20000+Number(!!p.degree)*25+Number(!!p.service)*10000+(p.unemployed||0)*100+Math.min(10,Math.floor(p.skill/5))+(p.uid*37+day*19)%53
  adults.sort((a,b)=>priority(b)-priority(a)||a.uid-b.uid)
  adults.forEach((p,i)=>{
   p.unemployed=open&&i>=jobs?(p.unemployed||0)+1:0
   if(p.unemployed)p.joy=Math.max(0,p.joy-2)
  })
  return open?jobs:adults.length
 }
 function housing(s,day,beds,controlled){
  const adults=s.people.filter(p=>p.age>=18&&!p.voyaging)
  const byId=new Map(s.people.map(p=>[p.uid,p]))
  const city=typeof module==='undefined'?Urbanus:require('./urbanus.js')
  const homes=new Map(city.survey(s).map(o=>[o.id,{id:o.id,count:0,owner:byId.get(s.market.owners[o.id]),
   services:o.cover.filter(Boolean).length,
   factory:s.urban.zones[o.id]==='industrial'}]))
  const parents=new Set()
  for(const p of s.people){
   p.rent=0;p.received=0
   const h=homes.get(p.home)
   if(h)h.count++
   if(p.age<18)for(const id of s.family[p.uid]?.parents||[])parents.add(id)
  }
  let rents=0,moves=0
  const active=p=>p.lease?.until>day||controlled(p.uid)
  const price=h=>h.owner?1+Number(h.services>=2):0
  if(s.aetas.age>=2){
   for(const p of adults){
    const h=homes.get(p.home),owner=h?.owner
    if(!owner||owner===p||active(p)||p.unemployed)continue
    p.rent=Math.min(price(h),Math.max(0,p.coins-6))
    p.coins-=p.rent;owner.coins+=p.rent;owner.received+=p.rent;rents+=p.rent
   }
   const mobile=p=>p&&p.age>=18&&!p.voyaging&&!active(p)&&!parents.has(p.uid)&&!s.hamlets[p.home]&&
    p.deed!==p.home&&homes.has(p.home)&&homes.get(p.home).owner!==p&&(p.moved==null||p.moved+7<=day)
   for(const p of adults){
    if(moves>=Math.ceil(adults.length/50))break
    if(!mobile(p))continue
    const family=[p]
    if(p.partner){
     const mate=byId.get(p.partner)
     if(!mobile(mate)||mate.home!==p.home||mate.uid<p.uid)continue
     family.push(mate)
    }
    const current=homes.get(p.home)
    const budget=family.some(v=>v.unemployed||v.coins<12)
    const score=h=>(Water.price(s,h.id)-40)*.6+Math.min(4,h.services)*2-(h.factory?3:0)-price(h)*(budget?4:1)
    let best=current
    for(const h of homes.values()){
     if(h.count+family.length>beds+(s.domus?.[h.id]?.expanded?2:0)||s.hamlets[h.id])continue
     if(score(h)>score(best))best=h
    }
    if(score(best)-score(current)<3)continue
    best.count+=family.length;current.count-=family.length
    for(const v of family){v.home=best.id;v.moved=day;v.joy=Math.min(100,v.joy+3)}
    moves++
    if(moves<=2)note(s,family.map(v=>v.name).join(' et ')+' déménage'+(family.length>1?'nt':'')+' · '+(price(best)<price(current)?'loyer réduit':current.factory&&!best.factory?'quartier plus calme':'services de proximité'))
   }
  }
  return {rents,moves}
 }
 function report(s,day,jobs,housing){
  const adults=s.people.filter(p=>p.age>=18&&!p.voyaging)
  const groups=[0,0,0,0]
  let wages=0,idle=0
  for(const p of adults){groups[standing(p)]++;wages+=p.salary||0;if(p.unemployed)idle++}
  const workers=adults.length-idle
  const rows=s.market.labour??=[]
  rows.unshift({day,jobs,workers,idle,groups,mean:workers?Math.round(wages*10/workers)/10:0,...housing})
  rows.length=Math.min(30,rows.length)
 }
 function wage(s,p){
  if(p.factory!=null)return 3
  if(p.unemployed||p.custody||p.voyaging)return 0
  const demand=p.job==='Mineur'?s.stone<12:p.job==='Bûcheron'||p.job==='Forestier'?s.wood<24:
   p.job==='Artisan'?s.tools<4:s.food<2*s.people.length
  return 3+(p.degree?2:p.education>=60?1:0)+(p.post&&p.post!=='tutor'?2:0)+Number(demand)+Math.min(3,Math.floor(p.skill/10))+Number(!!p.service)
 }
 function inherit(s,p){
  const m=s.market
  const children=s.people.filter(v=>v!==p&&s.family[v.uid]?.parents.includes(p.uid))
  const heirs=children.length?children:s.people.filter(v=>v.uid===p.partner)
  if(heirs.length){
   const share=Math.floor(p.coins/heirs.length)
   heirs.forEach((v,i)=>{
    const amount=share+Number(i<p.coins%heirs.length)
    v.coins+=amount
    if(amount){
     const rows=v.legacies??=[]
     rows.unshift({from:p.uid,coins:amount,day:1+Math.floor(s.time/50)})
     rows.length=Math.min(8,rows.length)
    }
   })
   if(p.coins)note(s,p.name+' transmet '+p.coins+' pièces à '+heirs.length+' héritier(s).')
  }else s.civitas.treasury+=p.coins
  for(const [house,owner] of Object.entries(m.owners))if(owner===p.uid){
   if(heirs.length){
    m.owners[house]=heirs[0].uid
    if(heirs[0].home===+house)heirs[0].deed=+house
   }
   else delete m.owners[house]
  }
 }
 function price(base,demand,supply){
  return Math.max(1,Math.min(base*4,Math.round(base*(demand+3)/(supply+3))))
 }
 function trade(s,key,qty,incoming){
  if(!s.market||!goods.includes(key)&&!factory.keys.includes(key))return
  const m=s.market
  m[incoming?'imports':'exports']+=qty
  if(!incoming&&has(s,'Comptoir'))m.till+=Math.ceil(qty*(m.prices[key]||3)/5)
 }
 function daily(s,day,controlled=()=>false,jobs,beds=4){
  jobs??=employ(s,day)
  const m=s.market,n=s.people.length,adults=s.people.filter(p=>!p.voyaging&&p.age>=18)
  const built=new Set(s.objects.map(o=>o.type)),b=k=>built.has(k)
  const old=m.prices,bank=b('Banque'),warehouse=b('Entrepôt'),market=b('Marché')
  const staff=adults.filter(p=>p.service)
  m.turnover=0;m.sold=0;m.shortage=0
  m.visitors=b('Auberge')?Math.min(10,Math.floor(m.imports/3)+Number(b('Port'))):0
  if(m.visitors){m.till+=m.visitors*3;m.turnover+=m.visitors*3}
  m.visitors+=m.guests||0;m.guests=0
  const capacity=warehouse?2*n:Math.ceil(n/2)
  if(!warehouse){m.bread=Math.floor(m.bread*.75);m.cloth=Math.floor(m.cloth*.95)}
  if(b('Boulangerie')&&!s.industry.firms[0]){
   const batch=Math.max(0,Math.min(s.food-2*n,Math.ceil(n/4),Math.floor((capacity-m.bread)/2)))
   s.food-=batch;m.bread+=2*batch
  }
  if(b('Boutique')&&!s.industry.firms[3]){
   const batch=Math.max(0,Math.min(s.wood-18,Math.ceil(n/12),Math.floor((capacity-m.cloth)/2)))
   s.wood-=batch;m.cloth+=2*batch
  }
  const wants=adults.filter(p=>!(p.clothedUntil>day)).length
  const demand=Math.ceil(adults.length/2)
  m.prices={bread:price(2,demand,m.bread),cloth:price(5,Math.ceil(wants/5),m.cloth),
   food:price(2,2*n,s.food),wood:price(3,Math.ceil(n/3),s.wood),stone:price(5,Math.ceil(n/5),s.stone)}
  const basket=p=>p.food*2+p.wood+p.stone+(b('Boulangerie')?p.bread:0)+(b('Boutique')?p.cloth:0)
  m.inflation=m.history.length?Math.round((basket(m.prices)/basket(old)-1)*100):0
  const ids=new Set(s.people.map(p=>p.uid))
  for(const [key,owner] of Object.entries(m.owners))if(!ids.has(owner)||!s.objects.some(o=>o.id===+key&&o.type==='Maison'))delete m.owners[key]
  function buy(p,key){
   const cost=m.prices[key]
   if(!m[key]){m.shortage++;return false}
   if(p.coins<cost)return false
   p.coins-=cost;m.till+=cost;m.turnover+=cost;m.sold++;m[key]--
   return true
  }
  factory.sell(s,adults,controlled)
  const publicTavern=b('Taverne')&&(!s.dining||s.objects.some(o=>o.type==='Taverne'&&!s.dining[o.id]))
  for(let i=0;i<adults.length;i++){
   const p=adults[(i+day)%adults.length]
   if(controlled(p.uid))continue
   if(p.lastBread!==day&&market&&b('Boulangerie')&&((day+p.uid)%2===0||p.hunger>=95)&&buy(p,'bread')){
    p.energy=Math.min(100,p.energy+6);p.lastBread=day
   }
   if(market&&b('Boutique')&&!(p.clothedUntil>day)&&buy(p,'cloth'))p.clothedUntil=day+6
   if(p.clothedUntil>day)p.joy=Math.min(100,p.joy+2)
   if(publicTavern&&p.coins>=4&&(day+p.uid)%3===0){
    p.coins-=2;m.till+=2;m.turnover+=2;p.joy=Math.min(100,p.joy+4);p.tavern=day
   }
   if(market&&!p.loan&&p.coins>=Water.price(s,p.home)+5&&p.home&&!m.owners[p.home]&&!s.people.some(v=>v.lease?.house===p.home&&v.lease.until>day)&&!Object.values(m.owners).includes(p.uid)){
    m.owners[p.home]=p.uid;const cost=Water.price(s,p.home);p.coins-=cost;s.civitas.treasury+=cost
    note(s,p.name+' achète son foyer pour '+cost+' pièces.')
   }
  }
  if(staff.length){
   const bonus=Math.min(5,Math.floor(m.till/staff.length))
   for(const p of staff){p.coins+=bonus;m.till-=bonus}
  }
  const balance=housing(s,day,beds,controlled)
  for(const p of adults){
   p.savings=bank?Math.floor(Math.max(0,p.coins-6)*((p.adventure?.percent??60)/100)):0
   if(bank)banking.interest(s,p)
  }
  report(s,day,jobs,balance)
  if(m.shortage)note(s,m.shortage+' demandes sans stock au marché.')
  const row={day,price:m.prices.bread,turnover:m.turnover,inflation:m.inflation,imports:m.imports,exports:m.exports,
   savings:adults.reduce((a,p)=>a+p.savings,0),poor:adults.filter(p=>p.coins<3).length}
  m.history.unshift(row);m.history.length=Math.min(30,m.history.length)
  m.imports=0;m.exports=0
 }
 function destination(s,p,day,phase){
  if(p.age<18)return
  const type=phase==='work'?p.service:phase==='leisure'&&p.tavern===day?'Taverne':
   phase==='leisure'&&(p.lastBread===day||p.clothedUntil===day+6)?'Marché':null
  if(phase==='work'&&p.spiritual)return s.objects.find(o=>o.id===p.shrine)
  if(phase==='work'&&p.legal)return s.objects.find(o=>o.id===p.court)
  return type&&s.objects.find(o=>o.type===type&&(phase!=='work'||!p.artist||o.id===p.venue))
 }
 function metrics(islands){
  let coins=0,savings=0,turnover=0,poor=0,price=0,inflation=0,imports=0,exports=0
  for(const t of islands){
   const s=t.game.state,m=s.market
   for(const p of s.people){coins+=p.coins;savings+=p.savings||0;if(p.age>=18&&p.coins<3)poor++}
   price+=m.prices.bread;inflation+=m.inflation;turnover+=m.turnover
   imports+=m.history[0]?.imports||0;exports+=m.history[0]?.exports||0
  }
  return {coins,savings,turnover,poor,breadPrice:Math.round(price*100/islands.length)/100,inflation:Math.round(inflation/islands.length),imports,exports}
 }
 return {classes,standing,positions,employ,housing,init,daily,wage,trade,inherit,destination,metrics,price}
})()
if(typeof module!=='undefined')module.exports=Mercatura
