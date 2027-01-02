const Familia=(()=>{
 const person=(s,id)=>s.people.find(p=>p.uid===id)
 const adult=p=>!!p&&p.age>=18&&!p.custody&&!p.voyaging
 function ancestors(s,id){
  const ids=new Set([id])
  for(const key of ids)for(const parent of s.family[key]?.parents||[])ids.add(parent)
  return ids
 }
 function unrelated(s,a,b){
  const kin=ancestors(s,a)
  for(const id of ancestors(s,b))if(kin.has(id))return false
  return true
 }
 function children(s,id){
  return Object.keys(s.family).map(Number).filter(k=>s.family[k].parents.includes(id))
 }
 function descendants(s,id){
  const branches=new Map()
  for(const [k,f] of Object.entries(s.family))for(const parent of f.parents){
   if(!branches.has(parent))branches.set(parent,[])
   branches.get(parent).push(+k)
  }
  const ids=new Set([id])
  for(const k of ids)for(const child of branches.get(k)||[])ids.add(child)
  ids.delete(id)
  return ids
 }
 function successor(s,id){
  const seen=new Set()
  while(s.family[id]?.died&&s.family[id].successor&&!seen.has(id)){
   seen.add(id);id=s.family[id].successor
  }
  return id
 }
 function available(s,v,p){
  return adult(v)&&!v.founderHero&&(!v.heirOf||v.heirOf===p.uid)&&!v.legacyFrom&&!v.bag
 }
 function actions(s,p,h,a,{day,record,soul,controlled,residents}){
  const other=person(s,a.target),d=day()
  if(!adult(p))return 'Personnage indisponible.'
  const reserved=v=>residents.has(v.uid)||controlled(v.uid)||v.founderHero||v.citizenLegacy
  const tell=(text)=>{h.notice=text;record(text,'family')}
  if(a.kind==='heir'){
   if(a.target!==null&&(!available(s,other,p)||reserved(other)||!descendants(s,p.uid).has(other.uid)))return 'Choisis un descendant adulte disponible sur cette île.'
   const prev=person(s,p.heir)
   if(prev?.heirOf===p.uid)delete prev.heirOf
   if(other){p.heir=other.uid;other.heirOf=p.uid;h.notice=other.name+' pourra prendre la relève.'}
   else{delete p.heir;h.notice='Choix de succession retiré.'}
   return
  }
  if(a.kind==='teach'){
   if(!other||other.age>=16||!s.family[other.uid].parents.includes(p.uid)||other.voyaging)return 'Choisis ton enfant de moins de 16 ans.'
   if(other.taught===d||p.coins<1||p.energy<5)return 'Une leçon par enfant et par jour · 1 pièce et 5 points d’énergie.'
   if(other.education>=100&&((other.mentor&&other.mentor.job!==p.job)||(other.mentor?.skill||0)>=Math.min(10,p.skill)))return 'Apprentissage terminé.'
   p.coins--;p.savings=Math.min(p.savings||0,p.coins);s.civitas.treasury++;p.energy-=5
   other.taught=d;other.education=Math.min(100,(other.education||0)+5)
   const level=other.mentor?.skill||0
   if(level<Math.min(10,p.skill)&&(!other.mentor||other.mentor.job===p.job))other.mentor={job:p.job,skill:level+1}
   soul.remember(other,'lesson',p.name)
   h.notice='Leçon donnée à '+other.name+' · instruction '+other.education+' %';return
  }
  if(a.kind==='withdraw'){
   delete p.proposal;h.notice='Demande retirée.';return
  }
  if(a.kind==='refuse'&&other?.proposal?.to===p.uid){
   delete other.proposal;h.notice='Demande refusée.';return
  }
  if(!other||other===p)return 'Personne introuvable.'
  const pair=p.partner===other.uid&&other.partner===p.uid
  if(a.kind==='separate'){
   if(!pair)return 'Couple introuvable.'
   for(const v of [p,other]){
    delete v.partner;delete v.married;delete v.project;delete v.proposal
    v.singleUntil=d+3
   }
   p.familyManual=true
   tell(p.name+' et '+other.name+' se séparent.');return
  }
  if(!adult(other)||!unrelated(s,p.uid,other.uid))return 'Rencontre indisponible.'
  const bond=p.bonds[other.uid]||0
  if(a.kind==='meet'){
   if(!pair&&(p.partner||other.partner)||p.dateDay===d||bond<0||reserved(other)&&!pair)return 'Rencontre indisponible aujourd’hui.'
   p.dateDay=d
   p.bonds[other.uid]=other.bonds[p.uid]=Math.min(100,bond+8)
   p.familyManual=true
   if(!pair)other.singleUntil=d+2
   h.notice='Moment partagé avec '+other.name+' · lien '+p.bonds[other.uid];return
  }
  if(a.kind==='cancelChild'&&pair){
   delete p.project;delete other.project
   h.notice='Projet de naissance annulé.';return
  }
  if(a.kind==='couple'){
   if(p.partner||other.partner||bond<8)return 'Deux adultes célibataires et un lien de 8 sont nécessaires.'
  }else if(a.kind==='marry'){
   if(!pair||p.married||bond<16)return 'Il faut être en couple et avoir un lien de 16.'
  }else if(a.kind==='child'){
   if(!pair||p.project||other.project)return 'Projet indisponible.'
  }else return 'Décision inconnue.'
  const ok=other.proposal?.to===p.uid&&other.proposal.kind===a.kind&&other.proposal.until>d
  if(reserved(other)&&!ok){
   p.proposal={to:other.uid,kind:a.kind,until:d+5}
   p.familyManual=true;h.notice='Demande envoyée pour cinq jours.';return
  }
  for(const v of [p,other])delete v.proposal
  p.familyManual=true
  if(a.kind==='couple'){
   p.partner=other.uid;other.partner=p.uid
   soul.remember(p,'love',other.name);soul.remember(other,'love',p.name)
   tell(p.name+' et '+other.name+' forment un couple.')
  }else if(a.kind==='marry'){
   p.married=other.married=d
   soul.remember(p,'wedding',other.name);soul.remember(other,'wedding',p.name)
   tell('Mariage de '+p.name+' et '+other.name+'.')
  }else{
   p.project=other.project=d
   h.notice='Projet enregistré. Le village vérifiera les conditions chaque matin.'
  }
 }
 function beforeDeath(s,p,residents,record){
  const mate=person(s,p.partner)
  if(mate){delete mate.married;delete mate.project;delete mate.proposal}
  const prior=person(s,p.heirOf)
  if(prior?.heir===p.uid)delete prior.heir
  const next=person(s,p.heir)
  if(!next||next.heirOf!==p.uid)return
  delete next.heirOf
  if(next.age<18||residents.has(next.uid)||next.founderHero||!ancestors(s,next.uid).has(p.uid))return
  s.family[p.uid].successor=next.uid
  next.legacyFrom=p.uid
  if(p.founderHero)next.founderHero=true
  if(residents.has(p.uid)){residents.add(next.uid);next.citizenLegacy=true}
  record(next.name+' prend la relève de '+p.name+'.','family')
 }
 return {children,descendants,successor,unrelated,available,actions,beforeDeath}
})()
if(typeof module!=='undefined')module.exports=Familia
