const Industria=(()=>{
 const chains=[
  {name:'Minoterie',sites:['Champ','Moulin','Boulangerie'],raw:'wheat',mid:'flour',out:'loaves',price:2,batch:6},
  {name:'Ébénisterie',sites:['Forêt','Scierie','Menuiserie'],raw:'wood',mid:'boards',out:'furniture',price:6,batch:2},
  {name:'Métallurgie',sites:['Mine de fer','Forge'],raw:'ore',mid:'iron',out:'hardware',price:5,batch:3},
  {name:'Draperie',sites:['Bergerie','Filature','Boutique'],raw:'wool',mid:'yarn',out:'garments',price:4,batch:4}
 ]
 const capital=36
 const keys=chains.flatMap(r=>[r.raw,r.mid,r.out]).filter(k=>k!=='wood')
 function init(s){
  s.industry??={specialty:(s.terra?Array.from(s.terra.seed||"").reduce((v,c)=>(v*31+c.codePointAt(0))>>>0,7):s.seed>>>0)%4,firms:{},events:[]}
  for(const k of keys)s[k]??=0
 }
 const day=s=>1+Math.floor(s.time/50)
 function event(s,text){
  const events=s.industry.events
  events.unshift([day(s),text]);events.length=Math.min(16,events.length)
 }
 const owner=(s,id)=>Object.values(s.industry?.firms||{}).some(f=>f.owner===id)
 const eligible=(s,p,controlled)=>p.age>=18&&!p.voyaging&&!p.custody&&!p.legal&&!controlled(p.uid)&&p.coins>=capital+6&&!owner(s,p.uid)
 function inspect(s,i,controlled=()=>false){
  const r=chains[i],built=new Set(s.objects.map(o=>o.type))
  const missing=['Marché',...r.sites.filter(k=>k!=='Forêt')].filter(k=>!built.has(k))
  const candidate=s.people.filter(p=>eligible(s,p,controlled)).sort((a,b)=>b.skill-a.skill||b.coins-a.coins||a.uid-b.uid)[0]
  const error=s.aetas.age<2?'Accessible au Bourg':missing.length?'À construire · '+missing.join(', '):!candidate?'Un adulte doit posséder 42 pièces':null
  return {missing,candidate,error}
 }
 function close(s,i,why){
  const f=s.industry.firms[i],r=chains[i],p=s.people.find(v=>v.uid===f.owner)
  const investor=s.people.find(v=>v.uid===f.partner)
  if(investor){
   const share=Math.floor(f.cash/4)
   investor.coins+=share;f.cash-=share
  }
  if(p)p.coins+=f.cash
  else s.civitas.treasury+=f.cash
  s[r.out]+=f.cargo;s[r.raw]+=(f.picked||0)+(f.input||0)
  for(const v of s.people)if(v.factory===i){delete v.factory;delete v.haul}
  event(s,r.name+' · '+why)
  delete s.industry.firms[i]
 }
 function order(s,a,controlled=()=>false){
  const i=a.chain
  if(!Number.isInteger(i)||!chains[i])return 'Filière inconnue.'
  const f=s.industry.firms[i]
  if(a.op==='reserve'&&f&&f.owner===a.owner&&typeof a.enabled==='boolean'){f.reserve=a.enabled;return}
  if(a.op==='close'&&f&&f.owner===a.owner&&s.people.some(p=>p.uid===f.owner&&p.loan?.chain===i))return 'Rembourse le prêt professionnel avant la liquidation.'
  if(a.op==='close'&&f&&f.owner===a.owner){close(s,i,'liquidation volontaire');return}
  if(a.op!=='open'||f)return 'Opération indisponible.'
  const {error,candidate:p}=inspect(s,i,controlled)
  if(error)return error
  if(p.uid!==a.owner)return 'Le candidat a changé. Vérifie le nouvel investisseur.'
  p.coins-=capital;p.savings=Math.min(p.savings||0,p.coins)
  s.industry.firms[i]={owner:p.uid,cash:capital,cargo:0,opened:day(s),sales:0,cost:0,profit:0,delivered:0,status:'Recrutement demain'}
  event(s,p.name+' fonde une entreprise · '+chains[i].name)
 }
 function inherit(s,p){
  for(const [i,r] of chains.entries()){
   const f=s.industry.firms[i]
   if(f?.owner!==p.uid)continue
   const heir=s.people.find(v=>v!==p&&!v.voyaging&&s.family[v.uid]?.parents.includes(p.uid))||s.people.find(v=>v.uid===p.partner)
   if(heir){f.owner=heir.uid;if(f.partner===f.owner)delete f.partner;event(s,heir.name+' hérite de '+r.name+' de '+p.name)}
   else close(s,i,'succession sans héritier')
  }
 }
 function prepare(s,controlled=()=>false){
  for(const p of s.people){delete p.factory;delete p.haul}
  if(!Object.keys(s.industry.firms).length)return
  const owners=new Set(Object.values(s.industry.firms).map(f=>f.owner))
  const workers=s.people.filter(v=>v.age>=18&&!v.voyaging&&!v.legal&&!v.custody&&!controlled(v.uid)&&!owners.has(v.uid))
   .sort((a,b)=>(b.unemployed||0)-(a.unemployed||0)||b.skill-a.skill||a.uid-b.uid)
  for(const [i,r] of chains.entries()){
   const f=s.industry.firms[i]
   if(!f)continue
   if(f.cash<7){close(s,i,'faillite faute de trésorerie');continue}
   f.sales=0;f.cost=1;f.cash--;s.civitas.treasury++
   const previous=f.staff||[]
   f.staff=[];f.profit=-1
   if(workers.length<2){f.status='Personnel insuffisant';continue}
   for(const haul of [false,true]){
    const same=workers.findIndex(v=>v.uid===previous[Number(haul)])
    const p=workers.splice(Math.max(0,same),1)[0]
    if(haul&&p.uid!==previous[1])f.loaded=false
    p.factory=i;p.haul=haul;f.staff.push(p.uid)
    f.cash-=3;f.cost+=3
   }
   f.profit=-f.cost
   if(f.cargo){f.status='Livraison en attente';continue}
   if(s[r.out]>=r.batch*4){f.status='Stock suffisant';continue}
   if(r.raw!=='wood'&&s[r.raw]<24&&s.objects.some(o=>o.type===r.sites[0]))s[r.raw]+=3
   if(f.picked){f.status='Approvisionnement en cours';continue}
   if(f.input&&s[r.mid]<24){f.input=0;s[r.mid]+=3}
   else if(s[r.raw]>=2+(r.raw==='wood'?18:0)&&s[r.mid]<24){
    s[r.raw]-=2;s[r.mid]+=3
   }
   if(s[r.mid]<2){f.status='Matières insuffisantes';continue}
   s[r.mid]-=2
   const outage=s.energy?.outages?.includes(i)
   f.cargo=Math.ceil((r.batch+Number(s.industry.specialty===i))/(outage?2:1))
   f.loaded=false;f.status=outage?'Délestage · demi-production':'À charger'
  }
 }
 function dispatch(s,p,route){
  if(p.factory==null)return false
  const i=p.factory,f=s.industry.firms[i],r=chains[i]
  if(f&&!f.cargo&&p.haul&&!f.input){
   const reserve=r.raw==='wood'?18:0
   if(!f.picked&&s[r.raw]<2+reserve)return false
   const dest=s.objects.find(o=>o.type===(f.picked?r.sites.at(-1):r.sites[0]))
   if(!dest)return false
   if(Math.hypot(p.x-dest.x,p.y-dest.y)>3){
    p.path=route(p,dest)
    p.task=f.picked?'Approvisionne l’atelier':'Va chercher les matières premières'
    return !!p.path.length
   }
   if(f.picked){
    f.input=f.picked;f.picked=0
    if(s.mobility)s.mobility.today.freight+=f.input
    f.status='Atelier approvisionné';p.task='Décharge à l’atelier'
   }else{
    s[r.raw]-=2;f.picked=2;f.status='Approvisionnement en cours';p.task='Charge les matières premières'
   }
   p.wait=1;return true
  }
  if(!f||!f.cargo)return false
  const dest=s.objects.find(o=>o.type===(p.haul&&f.loaded?'Marché':r.sites.at(-1)))
  if(!dest)return false
  if(Math.hypot(p.x-dest.x,p.y-dest.y)>3){
   p.path=route(p,dest)
   p.task=!p.haul?'Rejoint son atelier':f.loaded?'Livre le marché':'Va charger la marchandise'
   return p.path.length>0
  }
  if(!p.haul){p.task='Travaille à l’atelier';p.wait=4;return true}
  if(!f.loaded){f.loaded=true;f.status='En route vers le marché';p.task='Charge la marchandise';p.wait=1;return true}
  if(s.mobility)s.mobility.today.freight+=f.cargo
  s[r.out]+=f.cargo;f.delivered+=f.cargo;f.status=f.cargo+' unités livrées';f.cargo=0;f.loaded=false
  p.task='Décharge au marché';p.wait=2;return true
 }
 function sell(s,adults,controlled){
  if(!s.objects.some(o=>o.type==='Marché'))return
  for(const [i,r] of chains.entries()){
   const f=s.industry.firms[i]
   const reserve=f?.reserve?r.batch:0
   for(let j=0;s[r.out]>reserve&&j<adults.length;j++){
    const p=adults[(j+day(s)*7)%adults.length]
    if(controlled(p.uid)||p.coins<r.price+6||p.uid===f?.owner)continue
    if(i===0&&p.lastBread===day(s)||i===3&&p.clothedUntil>day(s)||i===1&&p.furnished>day(s)||i===2&&p.equipped>day(s))continue
    p.coins-=r.price;s[r.out]--;s.market.turnover+=r.price;s.market.sold++
    if(f){f.cash+=r.price;f.sales+=r.price}
    else s.market.till+=r.price
    if(i===0){p.energy=Math.min(100,p.energy+6);p.lastBread=day(s)}
    if(i===1){p.joy=Math.min(100,p.joy+8);p.furnished=day(s)+15}
    if(i===2){p.skill++;p.equipped=day(s)+10}
    if(i===3)p.clothedUntil=day(s)+6
   }
   if(f){
    f.profit=f.sales-f.cost
    const p=s.people.find(v=>v.uid===f.owner)
    const investor=s.people.find(v=>v.uid===f.partner)
    const dividend=p?Math.max(0,f.cash-capital-(investor?12:0)):0
    f.cash-=dividend
    if(p)p.coins+=dividend
    if(investor&&dividend){
     const total=dividend+(f.shareRemainder||0),share=Math.floor(total/4)
     f.shareRemainder=total%4
     p.coins-=share;investor.coins+=share
    }
   }
  }
 }
 return {chains,keys,capital,init,close,inspect,order,owner,inherit,prepare,dispatch,sell}
})()
if(typeof module!=='undefined')module.exports=Industria
