const {randomUUID}=require('node:crypto')
const {hash}=require('./terra.js')
const missions=[
 {name:'Bois des contrebandiers',good:'wood',qty:6,strength:2},
 {name:'Carrière assiégée',good:'stone',qty:3,strength:5},
 {name:'Blocus des vivres',good:'food',qty:12,strength:8}
]
const validPlan=p=>Array.isArray(p)&&p.length===3&&p.every(n=>Number.isInteger(n)&&n>=0&&n<=2)
const rank=p=>p.drill||0
const available=(t,p)=>!p.voyaging&&!p.custody&&!t.game.controlled(p.uid)&&p.age>=18&&p.age<65
function force(t,guards){
 const unit=[0,0,0]
 for(const p of guards(t))if(available(t,p))unit[p.corps||0]+=1+rank(p)
 return unit
}
// Boucliers > flèches > charge > boucliers. Trois manches, égalités possibles.
function battle(left,right,a,b,bonus=0){
 const score=(units,move,enemy)=>units[move]+Math.floor(units.reduce((v,n)=>v+n,0)/3)+((enemy-move+3)%3===1?4:0)
 const rounds=a.map((move,i)=>({move,opponent:b[i],us:score(left,move,b[i])+bonus,them:score(right,b[i],move)}))
 const balance=rounds.reduce((n,r)=>n+Math.sign(r.us-r.them),0)
 return {rounds,result:Math.sign(balance)}
}
function reverse({rounds,result}){
 return {result:-result,rounds:rounds.map(r=>({move:r.opponent,opponent:r.move,us:r.them,them:r.us}))}
}
function connect(state,{find,guards,has,culture,log,support=()=>false}){
 const db=state.militia??={options:{missions:true,duels:false},books:{},offers:[]}
 const rules=state.rules
 const book=t=>db.books[t.id]??={entries:[],done:[],wins:0}
 const active=t=>!!(t&&t.rate&&t.id!=='port'&&guards(t).some(p=>available(t,p)))
 const ready=(a,b)=>a!==b&&active(a)&&active(b)&&!culture(a)&&!culture(b)
 function configure(options){
  if(options)db.options={missions:options.missions,duels:options.duels}
  if(!db.options.duels||!rules.defense)db.offers=[]
 }
 function expire(){
  db.offers=db.offers.filter(o=>{
   const t=find(o.from)
   return t&&find(o.to)&&t.game.day()<o.until
  })
 }
 function record(t,title,outcome,reward){
  const k=book(t)
  k.entries.unshift({day:t.game.day(),title,...outcome,reward})
  k.entries.length=Math.min(8,k.entries.length)
  if(outcome.result>0)k.wins++
 }
 function enemy(t,i){
  const seed=hash(t.id+'/'+t.game.day()+'/'+i)
  return [seed%3,Math.floor(seed/3)%3,Math.floor(seed/9)%3]
 }
 function mission(t,a){
  const i=a.index,m=missions[i],day=t.game.day(),s=t.game.state
  if(!Number.isInteger(i)||!m||!db.options.missions||!active(t)||!validPlan(a.plan))return 'Mission indisponible.'
  const k=book(t)
  if(k.done[i]===day||a.day!==day)return 'Actualise les missions du jour.'
  if(s.food<3+s.people.length*2)return 'Prévois 3 vivres en plus de deux jours de réserve.'
  const plan=enemy(t,i),opponent=Array(3).fill(Math.floor(m.strength/3))
  for(let n=0;n<m.strength%3;n++)opponent[plan[n]]++
  const bonus=Number(support(t))+Number(!!has(t,'Fortifications'))+Number(i===2&&!!has(t,'Port'))
  const outcome=battle(force(t,guards),opponent,a.plan,plan,bonus)
  k.done[i]=day;s.food-=3
  if(outcome.result>0)s[m.good]+=m.qty
  record(t,m.name,outcome,outcome.result>0?{good:m.good,qty:m.qty}:null)
  log(t,null,'Militia · '+m.name+' · '+['repli','égalité','victoire'][outcome.result+1])
 }
 function order(t,a){
  if(!rules.defense)return 'Défense suspendue.'
  const s=t.game.state
  if(a.kind==='drill'||a.kind==='unit'){
   const p=guards(t).find(v=>v.uid===a.uid)
   if(!p||!available(t,p))return 'Garde indisponible.'
   if(a.kind==='unit'){
    if(!Number.isInteger(a.unit)||a.unit<0||a.unit>2)return 'Unité inconnue.'
    p.corps=a.unit
   }else{
    if(rank(p)>=2||s.food<3||s.wood<2)return 'Deux entraînements maximum. Il faut 3 vivres et 2 bois.'
    s.food-=3;s.wood-=2;p.drill=rank(p)+1
   }
   return
  }
  if(a.kind==='mission')return mission(t,a)
  if(!db.options.duels)return 'Duels désactivés.'
  expire()
  if(a.kind==='challenge'){
   const b=find(a.to)
   if(!ready(t,b)||!validPlan(a.plan))return 'Choisis une autre île de joueur avec une garde disponible.'
   if(db.offers.some(o=>o.from===t.id||o.from===b.id&&o.to===t.id)||db.offers.filter(o=>o.to===b.id).length>=4)return 'Un défi est déjà en attente ou la boîte de réception est pleine.'
   db.offers.push({id:randomUUID(),from:t.id,to:b.id,until:t.game.day()+3,plan:[...a.plan]})
   b.game.record('Défi amical reçu · ouvre Archipel puis Militia.')
   return
  }
  const i=db.offers.findIndex(o=>o.id===a.id),o=db.offers[i]
  if(!o)return 'Défi expiré.'
  if(a.kind==='cancel'&&(o.from===t.id||o.to===t.id)){db.offers.splice(i,1);return}
  const b=find(o.from)
  if(a.kind!=='accept'||o.to!==t.id||!ready(t,b)||!validPlan(a.plan))return 'Défi indisponible.'
  const outcome=battle(force(t,guards),force(b,guards),a.plan,o.plan)
  db.offers.splice(i,1)
  record(t,'Duel amical',outcome,null);record(b,'Duel amical',reverse(outcome),null)
  log(t,b,'Militia · duel amical terminé')
 }
 function report(t){
  expire()
  const options=db.options
  if(!t)return {options,pending:db.offers.length,won:Object.values(db.books).reduce((n,k)=>n+k.wins,0)}
  const k=db.books[t.id],day=t.game.day()
  return {options,day,force:force(t,guards),members:guards(t).map(p=>({uid:p.uid,name:p.name,rank:rank(p),unit:p.corps||0,ready:available(t,p)})),
   entries:k?.entries||[],wins:k?.wins||0,
   missions:missions.map((m,i)=>({...m,done:k?.done[i]===day,intel:enemy(t,i).slice(0,has(t,'Tour de garde')?2:1)})),
   offers:db.offers.filter(o=>o.to===t.id||o.from===t.id).map(({id,from,to,until})=>({id,from,to,until}))}
 }
 return {order,report,configure,bonus:t=>guards(t).reduce((n,p)=>n+(available(t,p)?rank(p):0),0)}
}
module.exports={connect,battle}
