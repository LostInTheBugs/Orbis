const Mercatura=(()=>{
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
 function wage(s,p){
  const demand=p.job==='Mineur'?s.stone<12:p.job==='Bûcheron'||p.job==='Forestier'?s.wood<24:
   p.job==='Artisan'?s.tools<4:s.food<2*s.people.length
  return 3+Number(demand)+Math.min(3,Math.floor(p.skill/10))+Number(!!p.service)
 }
 function inherit(s,p){
  const m=s.market
  const children=s.people.filter(v=>v!==p&&s.family[v.uid]?.parents.includes(p.uid))
  const heirs=children.length?children:s.people.filter(v=>v.uid===p.partner)
  if(heirs.length){
   const share=Math.floor(p.coins/heirs.length)
   heirs.forEach((v,i)=>{v.coins+=share+Number(i<p.coins%heirs.length)})
   if(p.coins)note(s,p.name+' transmet '+p.coins+' pièces à '+heirs.length+' héritier(s).')
  }else s.civitas.treasury+=p.coins
  for(const [house,owner] of Object.entries(m.owners))if(owner===p.uid){
   if(heirs.length)m.owners[house]=heirs[0].uid
   else delete m.owners[house]
  }
 }
 function price(base,demand,supply){
  return Math.max(1,Math.min(base*4,Math.round(base*(demand+3)/(supply+3))))
 }
 function trade(s,key,qty,incoming){
  if(!s.market||!goods.includes(key))return
  const m=s.market
  m[incoming?'imports':'exports']+=qty
  if(!incoming&&has(s,'Comptoir'))m.till+=Math.ceil(qty*m.prices[key]/5)
 }
 function daily(s,day,controlled=()=>false){
  const m=s.market,n=s.people.length,adults=s.people.filter(p=>!p.voyaging&&p.age>=18)
  const built=new Set(s.objects.map(o=>o.type)),b=k=>built.has(k)
  const old=m.prices,bank=b('Banque'),warehouse=b('Entrepôt'),market=b('Marché')
  const shops=['Boulangerie','Boutique','Taverne','Auberge','Banque','Comptoir','Marché'].filter(b)
  const staff=[]
  for(const p of s.people)delete p.service
  for(const type of shops){
   const p=adults.find(p=>!p.service&&p.job==='Artisan')||adults.find(p=>!p.service)
   if(p){p.service=type;staff.push(p)}
  }
  m.turnover=0;m.sold=0;m.shortage=0
  m.visitors=b('Auberge')?Math.min(10,Math.floor(m.imports/3)+Number(b('Port'))):0
  if(m.visitors){m.till+=m.visitors*3;m.turnover+=m.visitors*3}
  m.visitors+=m.guests||0;m.guests=0
  const capacity=warehouse?2*n:Math.ceil(n/2)
  if(!warehouse){m.bread=Math.floor(m.bread*.75);m.cloth=Math.floor(m.cloth*.95)}
  if(b('Boulangerie')){
   const batch=Math.max(0,Math.min(s.food-2*n,Math.ceil(n/4),Math.floor((capacity-m.bread)/2)))
   s.food-=batch;m.bread+=2*batch
  }
  if(b('Boutique')){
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
  for(let i=0;i<adults.length;i++){
   const p=adults[(i+day)%adults.length]
   if(controlled(p.uid))continue
   if(market&&b('Boulangerie')&&((day+p.uid)%2===0||p.hunger>=95)&&buy(p,'bread')){
    p.energy=Math.min(100,p.energy+6);p.lastBread=day
   }
   if(market&&b('Boutique')&&!(p.clothedUntil>day)&&buy(p,'cloth'))p.clothedUntil=day+6
   if(p.clothedUntil>day)p.joy=Math.min(100,p.joy+2)
   if(b('Taverne')&&p.coins>=4&&(day+p.uid)%3===0){
    p.coins-=2;m.till+=2;m.turnover+=2;p.joy=Math.min(100,p.joy+4);p.tavern=day
   }
   if(market&&p.coins>=45&&p.home&&!m.owners[p.home]&&!s.people.some(v=>v.lease?.house===p.home&&v.lease.until>day)&&!Object.values(m.owners).includes(p.uid)){
    m.owners[p.home]=p.uid;p.coins-=40;s.civitas.treasury+=40
    note(s,p.name+' achète son foyer pour 40 pièces.')
   }
  }
  if(staff.length){
   const bonus=Math.min(5,Math.floor(m.till/staff.length))
   for(const p of staff){p.coins+=bonus;m.till-=bonus}
  }
  for(const p of adults){
   p.savings=bank?Math.floor(Math.max(0,p.coins-6)*.6):0
   if(p.savings>=10&&m.till>0){m.till--;p.coins++;p.savings++}
  }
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
  return type&&s.objects.find(o=>o.type===type)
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
 return {init,daily,wage,trade,inherit,destination,metrics,price}
})()
if(typeof module!=='undefined')module.exports=Mercatura
