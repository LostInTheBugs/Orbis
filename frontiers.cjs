// Coordonnées axiales. Les centres des îles sont espacés de trois hexagones.
// Leurs positions sont réservées même avant l'arrivée des prochains joueurs.
const directions=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]]
const id=(q,r)=>q+':'+r
const distance=(q,r)=>Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r))
const center=t=>[3*(t.x-t.y/2),3*t.y]
const offsets=[]
for(let ring=1;ring<=2;ring++){
 let q=ring,r=0
 for(const [a,b] of directions.slice(2).concat(directions.slice(0,2))){
  for(let n=0;n<ring;n++){offsets.push([q,r,ring]);q+=a;r+=b}
 }
}
const yields={food:2,wood:1,stone:1}
function connect(state,{all,culture,has,log,signed,mundus}){
 const db=state.borders??={options:{enabled:true,automatic:false,players:6,npc:3},claims:{},paid:{}}
 const {claims,paid}=db
 const within=n=>Number.isInteger(n)&&n>=0&&n<=18
 function configure(opts){
  if(typeof opts?.enabled!=='boolean'||typeof opts.automatic!=='boolean'||!within(opts.players)||!within(opts.npc))return 'Limites maritimes invalides (0 à 18).'
  const {enabled,automatic,players,npc}=opts
  db.options={enabled,automatic,players,npc}
 }
 function nearby(t){
  const [x,y]=center(t)
  const neighbors=[]
  for(const other of all){
   if(other===t)continue
   const [u,v]=center(other),q=u-x,r=v-y
   if(distance(q,r)===3)neighbors.push({q,r,other})
  }
  return neighbors
 }
 function local(t){
  const [x,y]=center(t)
  return offsets.map(([q,r,ring])=>{
   const u=x+q,v=y+r,key=id(u,v)
   const good=['food','wood','stone'][((u+v)%3+3)%3]
   return {q,r,ring,key,good,qty:yields[good],owner:claims[key]}
  })
 }
 function linked(c,t,except){
  const [x,y]=center(t)
  return directions.some(([a,b])=>{
   const q=c.q+a,r=c.r+b,key=id(x+q,y+r)
   return distance(q,r)===1&&key!==except&&claims[key]===t.id
  })
 }
 function agreement(t,b){
  return state.colonies[b.id]?.parent===t.id||state.colonies[t.id]?.parent===b.id||
   mundus.ally(t,b)||signed(t,b,'peace')||signed(t,b,'market')
 }
 function inspect(t){
  const cells=local(t),owned=cells.filter(c=>c.owner===t.id)
  const neighbors=nearby(t),s=t.game.state
  const limit=db.options[culture(t)?'npc':'players']
  const paused=!db.options.enabled?'Frontières suspendues.':!t.rate||t.id==='port'?'Île indisponible.':''
  const port=!!has(t,'Port')
  const income={food:0,wood:0,stone:0}
  for(const c of cells){
   const coast=neighbors.find(n=>distance(c.q-n.q,c.r-n.r)===1)?.other
   if(coast)c.coast=coast.id
   if(c.owner===t.id){
    if(port&&!paused)income[c.good]+=c.qty
    c.reason=paused||(c.ring===1&&owned.some(v=>v.ring===2&&!linked(v,t,c.key))?'Retire d’abord les balises du large qui dépendent de ce secteur.':'')
   }else{
    c.reason=paused||(c.owner?'Ce secteur est déjà contrôlé.':
     coast?.id==='port'?'Les abords du port public restent libres.':
     coast&&!agreement(t,coast)?'Un pacte, un traité ou une alliance avec cette île est nécessaire.':
     c.ring===2&&!linked(c,t)?'Pose une balise côtière voisine pour atteindre le large.':
     owned.length>=limit?'Plafond de secteurs atteint.':
     !port?'Construis un port dans Maris.':
     s.wood<6||s.stone<2?'Il faut 6 bois et 2 pierres.':'')
   }
  }
  return {cells,neighbors:neighbors.map(({q,r,other})=>({q,r,id:other.id})),count:owned.length,limit,port,income}
 }
 function order(t,a){
  const c=inspect(t).cells.find(v=>v.key===a.sector)
  if(!c||!['claim','withdraw'].includes(a.op))return 'Secteur inconnu.'
  if(c.reason)return c.reason
  if(a.op==='claim'){
   if(c.owner)return 'Secteur déjà balisé.'
   t.game.state.wood-=6;t.game.state.stone-=2
   claims[c.key]=t.id
   log(t,null,'Balise maritime · secteur '+c.key)
  }else{
   if(c.owner!==t.id)return 'Cette balise ne t’appartient pas.'
   delete claims[c.key]
   log(t,null,'Retrait de la balise · secteur '+c.key)
  }
 }
 function daily(t){
  if(!db.options.enabled||!t.rate||t.id==='port')return
  const day=t.game.day(),s=t.game.state
  if(paid[t.id]===day)return
  paid[t.id]=day
  if(!has(t,'Port'))return
  for(const c of local(t))if(c.owner===t.id)s[c.good]+=c.qty
  if(db.options.automatic&&culture(t)&&day%5===0&&s.wood>=36&&s.stone>=10){
   const next=inspect(t).cells.find(c=>!c.owner&&!c.reason)
   if(next)order(t,{op:'claim',sector:next.key})
  }
 }
 function summary(){
  const owners=Object.values(claims)
  return {options:db.options,sectors:owners.length,islands:new Set(owners).size}
 }
 function count(t){return local(t).filter(c=>c.owner===t.id).length}
 return {order,inspect,daily,configure,summary,count}
}
module.exports={connect}
