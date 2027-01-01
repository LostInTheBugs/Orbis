const {randomUUID}=require('node:crypto')
const titles={defense:'Défense mutuelle',trade:'Libre-échange',invite:'Admission',aid:'Entraide'}
function connect(state,{find,all,culture,has,guards,log}){
 const db=state.leagues??={enabled:true,groups:[]}
 const active=()=>db.enabled&&state.rules.diplomacy
 const player=t=>!!t&&t.id!=='port'&&t.id!=='reef'&&!culture(t)&&!!t.rate
 const eligible=t=>player(t)&&!!has(t,'Ambassade')
 const group=id=>db.groups.find(g=>g.members.includes(id))
 const open=id=>!group(id)&&!db.groups.some(g=>g.invite?.to===id)
 function note(g,text){
  g.history.unshift({text,day:find(g.members[0]).game.day()})
  g.history.length=Math.min(8,g.history.length)
  log(find(g.members[0]),null,'Foedus · '+text)
  for(const id of g.members.slice(1))find(id).game.record('Foedus · '+text)
 }
 function prune(){
  db.groups=db.groups.filter(g=>{
   const count=g.members.length
   g.members=g.members.filter(id=>!!find(id))
   if(count!==g.members.length){delete g.vote;delete g.invite}
   if(!g.members.length)return false
   for(const k of ['vote','invite']){
    const v=g[k],t=v&&find(v.by)
    if(v&&(!t||!g.members.includes(v.by)||v.until<=t.game.day()||v.to&&!find(v.to))){
     delete g[k];note(g,k==='vote'?'Scrutin expiré':'Invitation expirée')
    }
   }
   return g.members.length>1||!!g.invite
  })
 }
 function admit(g,t,b){
  g.invite={id:randomUUID(),by:t.id,to:b.id,until:t.game.day()+5}
  b.game.record('Invitation au conseil · Archipel → Foedus II')
 }
 function resolve(g){
  const v=g.vote,n=g.members.length,need=v.type==='aid'?n:Math.floor(n/2)+1
  if(v.no.length>n-need){delete g.vote;note(g,titles[v.type]+' · rejet');return}
  if(v.yes.length<need)return
  delete g.vote
  const b=find(v.to)
  if(v.type==='invite'){
   if(!eligible(b)||!open(v.to)){note(g,'Admission devenue impossible');return}
   admit(g,find(v.by),b)
  }else if(v.type==='aid'){
   const donors=g.members.filter(id=>id!==v.to).map(find)
   if(!player(b)||donors.some(t=>!player(t)||t.game.state.wood<4)){
    note(g,'Entraide annulée · stocks insuffisants ou île indisponible');return
   }
   for(const t of donors)t.game.state.wood-=4
   b.game.state.wood+=4*donors.length
  }else g[v.type]=!g[v.type]
  const result=v.type==='aid'?4*(n-1)+' bois livrés':v.type==='invite'?'invitation envoyée':g[v.type]?'en vigueur':'abrogé'
  note(g,titles[v.type]+' · '+result+' ('+v.yes.length+'/'+n+')')
 }
 function order(t,a){
  prune()
  const g=group(t.id),id=t.id
  if(!player(t))return 'Île indisponible.'
  if(a.kind==='leave'&&g&&a.group===g.id){
   g.members.splice(g.members.indexOf(id),1)
   delete g.vote;delete g.invite
   if(g.members.length)note(g,g.members.length===1?'Conseil dissous':'Départ d’un membre · délibérations annulées')
   prune();return
  }
  if(!active())return 'Conseils suspendus.'
  if(a.kind==='answer'){
   const h=db.groups.find(h=>h.invite&&h.invite.id===a.token&&h.invite.to===id)
   if(!h||g||typeof a.yes!=='boolean')return 'Invitation indisponible.'
   if(a.yes&&!eligible(t))return 'Une ambassade est nécessaire.'
   delete h.invite
   if(a.yes)h.members.push(id)
   note(h,a.yes?'Adhésion au conseil · '+h.members.length+' îles':'Invitation refusée')
   prune();return
  }
  if(!eligible(t))return 'Construis une ambassade.'
  if(a.kind==='found'){
   if(!open(id)||!eligible(find(a.to))||a.to===id||!open(a.to))return 'Choisis une autre île libre avec une ambassade.'
   const h={id:randomUUID(),members:[id],history:[],trade:false,defense:false}
   db.groups.push(h);admit(h,t,find(a.to));return
  }
  if(!g||a.group!==g.id)return 'Conseil introuvable.'
  if(a.kind==='cancel'&&g.invite&&a.token===g.invite.id&&g.invite.by===id){
   delete g.invite;prune();return
  }
  if(g.members.length<2||g.invite)return 'Admission en cours.'
  if(a.kind==='propose'){
   const type=a.type
   if(g.vote||typeof type!=='string'||!Object.hasOwn(titles,type))return 'Proposition indisponible.'
   if(type==='invite'&&(g.members.length>=6||!eligible(find(a.to))||!open(a.to)))return 'Admission impossible.'
   if(type==='aid'&&!g.members.includes(a.to))return 'Bénéficiaire inconnu.'
   if(type==='defense'&&!state.rules.defense)return 'Défense suspendue.'
   g.vote={id:randomUUID(),by:id,type,to:['invite','aid'].includes(type)?a.to:null,yes:[id],no:[],until:t.game.day()+5}
   note(g,'Vote ouvert · '+titles[type]);return
  }
  const v=g.vote
  if(a.kind!=='vote'||!v||a.token!==v.id||typeof a.yes!=='boolean'||v.yes.includes(id)||v.no.includes(id))return 'Vote indisponible.'
  ;(a.yes?v.yes:v.no).push(id)
  resolve(g)
 }
 function support(t){
  if(!active()||!state.rules.defense)return false
  const g=group(t.id)
  return !!g?.defense&&g.members.some(id=>{
   const b=find(id)
   return id!==t.id&&player(b)&&guards(b).some(p=>!p.custody&&!p.voyaging&&p.age>=18&&p.age<65&&!b.game.controlled(p.uid))
  })
 }
 function trade(t,b){
  const g=active()&&group(t.id)
  return !!g?.trade&&g.members.includes(b.id)
 }
 function report(t){
  prune()
  const groups=db.groups
  if(!t)return {enabled:db.enabled,count:groups.filter(g=>g.members.length>1).length,votes:groups.filter(g=>g.vote).length}
  const own=group(t.id),invite=groups.find(g=>g.invite?.to===t.id)
  const candidates=active()&&eligible(t)&&!invite&&(!own||own.members.length<6&&!own.vote&&!own.invite)?
   all.filter(b=>b!==t&&eligible(b)&&open(b.id)).map(b=>b.id):[]
  return {enabled:active(),own,candidates,support:support(t),incoming:invite&&{...invite.invite,members:invite.members,defense:invite.defense,trade:invite.trade}}
 }
 return {order,report,support,trade}
}
module.exports={connect}
