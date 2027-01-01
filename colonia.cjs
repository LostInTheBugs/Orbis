function color(id){
 let k=0
 for(const c of id)k=(k*31+c.charCodeAt(0))>>>0
 const hue=k%360
 const channel=offset=>Math.round(136+87*Math.cos((hue-offset)*Math.PI/180)).toString(16).padStart(2,'0')
 return '#'+channel(0)+channel(120)+channel(240)
}
function colonia({capped,all,find,territory,colonies,rules,log,release}){
 const adults=s=>s.people.filter(p=>p.age>=18&&!p.voyaging)
 function appoint(s,c){
  const pool=adults(s)
  const p=pool.find(v=>v.uid===c.governor)||pool.find(v=>v.uid===s.civitas.chief)||pool[0]
  c.governor=p?.uid
  return p?.name
 }
 function found(home,user,reef){
  if(capped?.(home))return 'Limite de colonies atteinte.'
  if(!rules.colonies||!home.rate||all.length>=1001||find(home.id)!==home)return 'Fondation indisponible.'
  const node=reef.port.split('/')[0],id='colonia-'+node
  if(!/^[a-f0-9-]{36}$/.test(node)||reef.port!==node+'/reef'||find(id)||!reef.frontier||reef.village)return 'Récif indisponible.'
  if(typeof reef.name!=='string'||!/^([\p{L}\p{N}][\p{L}\p{N} ’-]{1,29})$/u.test(reef.name))return 'Nom du récif invalide.'
  const b=territory({id,owner:id,slot:all.length},{layout:'small',seed:'Récif-'+node.slice(0,24)})
  const s=b.game.state
  const c={reef:reef.port,patron:user.id,founder:home.id,parent:home.id,request:false,tax:0,auto:false,
   culture:{name:reef.name,color:color(home.id),temper:'Pacifique',specialty:'Pêche',resource:['wood','stone','food'].includes(reef.resource)?reef.resource:'food',tradition:'Fête des familles'}}
  s.placeName=reef.name
  s.logs[0]='Jour 1 · Huit habitants ont fondé '+reef.name+'.'
  const settlers=adults(s)
  for(let i=1;i<settlers.length;i+=2){
   const a=settlers[i-1],p=settlers[i]
   a.partner=p.uid;p.partner=a.uid
  }
  appoint(s,c)
  colonies[id]=c;all.push(b)
  log(home,b,'Huit colons s’installent à '+reef.name)
 }
 function daily(b,c){
  const s=b.game.state,day=b.game.day()
  if(c.lastBudget===day)return
  c.lastBudget=day
  appoint(s,c)
  const leader=s.people.find(p=>p.uid===c.governor)
  if(leader&&rules.colonies){
   const bonus=leader.job==='Bûcheron'?'wood':leader.job==='Mineur'?'stone':'food'
   s[bonus]++
  }
  if(c.convoy&&day>=c.convoy.day){
   s.food+=c.convoy.qty
   log(b,find(c.founder),'Arrivée du convoi · '+c.convoy.qty+' vivres')
   delete c.convoy
  }
  const parent=find(c.parent)
  if(!rules.colonies||!parent?.rate)return
  const m=parent.game.state,n=s.people.length
  if(c.auto&&!c.convoy&&s.food<2*n&&m.food>=2*m.people.length+16){
   m.food-=16;c.convoy={qty:16,day:day+1}
   log(parent,b,'Départ du convoi · 16 vivres')
  }
  if(day%3||!c.tax||c.request)return
  const total=Math.floor(Math.max(0,s.civitas.treasury-Math.max(n*2,20))*c.tax/100)
  if(!total)return
  const recipients=adults(s).filter(p=>p.coins<5).sort((a,b)=>a.coins-b.coins).slice(0,Math.floor(total/2))
  for(const p of recipients)p.coins++
  s.civitas.treasury-=total;m.civitas.treasury+=total-recipients.length
  c.paid=(c.paid||0)+total-recipients.length;c.aid=(c.aid||0)+recipients.length
  log(parent,b,'Impôt · '+(total-recipients.length)+' pièces pour la capitale, '+recipients.length+' redistribuées')
 }
 function report(home,user){
  return all.flatMap(b=>{
   const c=colonies[b.id]
   if(!c||c.founder!==home.id||user.id!==home.owner&&user.id!==c.patron)return []
   const s=b.game.state,owner=user.id===home.owner
   return [{id:b.id,name:s.placeName||c.culture.name,reef:c.reef,independent:!c.parent,request:c.request,
    governor:c.governor,candidates:adults(s).map(p=>[p.uid,p.name+' · '+p.job]),population:s.people.length,
    families:s.people.filter(p=>p.partner&&p.uid<p.partner).length,food:s.food,wood:s.wood,stone:s.stone,
    treasury:s.civitas.treasury,day:b.game.day(),tax:c.tax||0,paid:c.paid||0,aid:c.aid||0,
    auto:!!c.auto,eta:c.convoy?.day,owner,enabled:rules.colonies&&!!b.rate&&!!home.rate,release:rules.independence}]
  })
 }
 function manage(home,user,a){
  const b=find(a.to),c=b&&colonies[b.id]
  if(!c||!rules.colonies||!home.rate||!b.rate||c.parent!==home.id||user.id!==home.owner)return 'Commande réservée au propriétaire de l’île mère active.'
  if(a.kind==='independence')return release(home,b)
  if(a.kind==='tax'&&[0,5,10,20].includes(a.value))c.tax=a.value
  else if(a.kind==='convoy'&&typeof a.value==='boolean')c.auto=a.value
  else if(a.kind==='governor'&&adults(b.game.state).some(p=>p.uid===a.value))c.governor=a.value
  else return 'Réglage inconnu.'
  log(home,b,'Gouvernement de '+c.culture.name+' · '+appoint(b.game.state,c)+' · impôt '+(c.tax||0)+' % · convois '+(c.auto?'actifs':'suspendus'))
 }
 return {found,daily,report,manage}
}
module.exports={colonia,color}
