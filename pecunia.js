const Pecunia=(()=>{
 const Water=typeof module==='undefined'?Aqua:require('./aqua.js')
 const factory=typeof module==='undefined'?Industria:require('./industria.js')
 const has=(s,type)=>s.objects.some(o=>o.type===type)
 const day=s=>1+Math.floor(s.time/50)
 const active=s=>has(s,'Banque')
 const firms=s=>Object.values(s.industry.firms)
 function init(s){
  s.bank??={base:6,saving:2,enabled:true,cash:0,issued:false,defaults:0,loss:0,history:[],events:[]}
  if(!s.bank.issued&&active(s)){
   s.bank.issued=true;s.bank.cash=180
   event(s,'Dotation initiale de la banque · 180 pièces')
  }
 }
 function event(s,text){
  const events=s.bank.events
  events.unshift([day(s),text]);events.length=Math.min(16,events.length)
 }
 function policy(s,a){
  if(!Number.isInteger(a.base)||a.base<0||a.base>20||!Number.isInteger(a.saving)||a.saving<0||a.saving>5||a.saving>a.base||typeof a.enabled!=='boolean')return 'Taux directeur de 0 à 20 %, livret de 0 à 5 % sans dépasser le taux directeur.'
  Object.assign(s.bank,{base:a.base,saving:a.saving,enabled:a.enabled})
  event(s,'Politique monétaire · '+a.base+' % · épargne '+a.saving+' % · crédit '+(a.enabled?'ouvert':'suspendu'))
 }
 const rate=(s,cash=s.bank.cash)=>s.bank.base+(cash<45?4:cash<90?2:0)
 const free=(p,controlled)=>p.age>=18&&!p.voyaging&&!controlled(p.uid)&&!p.loan&&!p.unemployed
 function quote(s,chain,controlled=()=>false){
  if(!active(s)||!s.bank.enabled)return
  const housing=chain===-1
  if(housing){
   if(!has(s,'Marché'))return
  }else if(!Number.isInteger(chain)||!factory.chains[chain]||s.industry.firms[chain]||s.aetas.age<2||factory.inspect(s,chain,controlled).missing.length)return
  const cost=p=>housing?Water.price(s,p.home):factory.capital
  const owners=new Set(Object.values(s.market.owners))
  const leased=new Set(s.people.filter(p=>p.lease?.until>day(s)).map(p=>p.lease.house))
  const candidates=s.people.filter(p=>free(p,controlled)&&p.coins>=(housing?cost(p)-24:12)&&p.coins<cost(p)+6&&
   (housing?p.home&&!s.market.owners[p.home]&&!owners.has(p.uid)&&!leased.has(p.home):!factory.owner(s,p.uid)))
  const ranked=candidates.sort((a,b)=>b.coins-a.coins||b.skill-a.skill||a.uid-b.uid)
  const p=ranked[(chain+1)%Math.max(1,ranked.length)]
  if(!p)return
  const amount=30
  if(amount>s.bank.cash)return
  return {chain,uid:p.uid,asset:housing?p.home:chain,amount,down:cost(p)-amount,rate:rate(s,s.bank.cash-amount)}
 }
 function investor(s,i,controlled=()=>false){
  const f=s.industry.firms[i]
  if(!active(s)||!f||f.partner)return
  return s.people.filter(p=>p.uid!==f.owner&&free(p,controlled)&&p.coins>=18).sort((a,b)=>b.coins-a.coins||a.uid-b.uid)[0]
 }
 function order(s,a,controlled=()=>false){
  const i=a.chain
  if(!Number.isInteger(i)||i< -1||i>=factory.chains.length)return 'Dossier inconnu.'
  if(a.op==='invest'){
   const f=s.industry.firms[i],p=investor(s,i,controlled)
   if(!p||p.uid!==a.uid||f.owner!==a.owner)return 'Participation indisponible.'
   p.coins-=12;p.savings=Math.min(p.savings||0,p.coins)
   f.partner=p.uid;f.cash+=12;f.shareRemainder=0
   event(s,p.name+' investit 12 pièces · '+factory.chains[i].name)
   return
  }
  if(a.op!=='loan')return 'Décision inconnue.'
  const q=quote(s,i,controlled)
  if(!q||['uid','asset','amount','down','rate'].some(k=>a[k]!==q[k]))return 'Offre expirée ou crédit indisponible.'
  const p=s.people.find(v=>v.uid===q.uid)
  if(i===-1){
   s.market.owners[p.home]=p.uid;s.civitas.treasury+=q.down+q.amount
   p.coins-=q.down;p.deed=p.home
  }else{
   p.coins+=q.amount
   const error=factory.order(s,{op:'open',chain:i,owner:p.uid},v=>v!==p.uid)
   if(error){p.coins-=q.amount;return error}
  }
  p.savings=Math.min(p.savings||0,p.coins)
  s.bank.cash-=q.amount
  p.loan={chain:i,asset:q.asset,principal:q.amount,due:q.amount,carry:0,late:0,start:day(s)}
  event(s,p.name+' emprunte '+q.amount+' pièces · '+label(i))
 }
 const label=i=>i===-1?'Logement':factory.chains[i].name
 function settle(s,p,estate=false){
  const l=p.loan
  if(!l)return
  const pay=Math.min(l.due,Math.max(0,p.coins-(estate?0:6)))
  p.coins-=pay;s.bank.cash+=pay;l.due-=pay
  p.savings=Math.min(p.savings||0,p.coins)
  if(l.due){
   s.bank.loss+=l.due;s.bank.defaults++
   if(l.chain===-1&&s.market.owners[l.asset]===p.uid){delete s.market.owners[l.asset];delete p.deed}
   event(s,p.name+' · défaut de '+l.due+' pièces · '+label(l.chain))
  }else event(s,p.name+' a soldé son crédit · '+label(l.chain))
  delete p.loan
 }
 function succession(s,p){
  settle(s,p,true)
  for(const f of firms(s))if(f.partner===p.uid){
   const heir=s.people.find(v=>v.uid!==f.owner&&s.family[v.uid]?.parents.includes(p.uid))||s.people.find(v=>v.uid===p.partner&&v.uid!==f.owner)
   if(heir)f.partner=heir.uid
   else delete f.partner
  }
 }
 function collect(s){
  const current=rate(s)
  for(const p of s.people){
   const l=p.loan
   if(!l||l.start>=day(s))continue
   if(l.chain>=0&&s.industry.firms[l.chain]?.owner!==p.uid){settle(s,p);continue}
   l.carry+=l.due*current
   l.due+=Math.floor(l.carry/1000);l.carry%=1000
   const need=Math.min(2,l.due),paid=Math.min(need,Math.max(0,p.coins-6))
   p.coins-=paid;s.bank.cash+=paid;l.due-=paid
   p.savings=Math.min(p.savings||0,p.coins)
   l.late=paid<need?l.late+1:0
   if(l.late===1)event(s,p.name+' · échéance incomplète')
   if(l.late>=5&&l.chain>=0&&s.industry.firms[l.chain]?.owner===p.uid)factory.close(s,l.chain,'liquidation pour impayés')
   if(!l.due||l.late>=5)settle(s,p)
  }
 }
 function interest(s,p){
  if(!s.bank.saving||!p.savings)return 0
  p.yieldCarry=(p.yieldCarry||0)+p.savings*s.bank.saving
  const earned=Math.min(Math.floor(p.yieldCarry/1000),s.market.till)
  p.yieldCarry-=earned*1000
  s.market.till-=earned;p.coins+=earned;p.savings+=earned
  return earned
 }
 function metrics(s){
  const balances=s.people.map(p=>p.coins).sort((a,b)=>a-b),n=balances.length
  const wallets=balances.reduce((a,b)=>a+b,0)
  const gini=wallets?Math.round(1000*balances.reduce((a,v,i)=>a+(2*i+1-n)*v,0)/(n*wallets))/1000:0
  const companies=firms(s),loans=s.people.filter(p=>p.loan)
  const guilds=(s.society?.guilds||[]).reduce((n,g)=>n+g.coins,0)
  const escrow=(s.society?.jobs||[]).reduce((n,j)=>n+j.price,0)
  return {day:day(s),gini,money:wallets+guilds+escrow+s.bank.cash+s.market.till+s.civitas.treasury+companies.reduce((n,f)=>n+f.cash,0),
   gdp:s.people.reduce((a,p)=>a+(p.salary||0),0)+companies.reduce((a,f)=>a+f.profit,0),
   deposits:s.people.reduce((a,p)=>a+(p.savings||0),0),debt:loans.reduce((a,p)=>a+p.loan.due,0),late:loans.filter(p=>p.loan.late).length,
   rate:rate(s),count:loans.length}
 }
 function report(s){
  const rows=s.bank.history
  rows.unshift(metrics(s));rows.length=Math.min(30,rows.length)
 }
 return {init,active,rate,quote,investor,order,policy,collect,settle,succession,interest,report,metrics,label}
})()
if(typeof module!=='undefined')module.exports=Pecunia
