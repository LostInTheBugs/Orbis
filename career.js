const Career=(()=>{
 const water=typeof module==='undefined'?Aqua:require('./aqua.js')
 const jobs=['Agriculteur','Bûcheron','Mineur','Pêcheur','Artisan']
 const colors=['#d34e31','#327dc7','#a04696','#ed942a','#178067','#31445f']
 const hair=['#613723','#d9832f','#262335','#e7c288','#aea699']
 function validate(s,a,p){
  if(typeof a.name!=='string'||!/^\p{L}[\p{L} ’-]{1,17}$/u.test(a.name.trim()))return 'Choisis un prénom de 2 à 18 lettres.'
  if((!p||a.name.trim()!==p.name)&&s.people.some(v=>v!==p&&v.name.toLowerCase()===a.name.trim().toLowerCase()))return 'Ce prénom est déjà utilisé.'
  if(![a.color,a.hair,a.hat].every(Number.isInteger)||!colors[a.color]||!hair[a.hair]||a.hat<0||a.hat>2)return 'Apparence invalide.'
 }
 function style(a){return {color:a.color,hair:a.hair,hat:a.hat}}
 function housing(s,p,a,day,beds){
  const h=s.objects.find(o=>o.type==='Maison'&&o.id===a.house)
  const buy=a.op==='buy',cost=buy?water.price(s,h?.id):3
  if(buy&&a.price!=null&&a.price!==cost)return 'Le prix a changé. Consulte la nouvelle estimation.'
  if(!h||p.coins<cost||p.deed===p.home||s.market.owners[h.id]||buy&&Object.values(s.market.owners).includes(p.uid))return 'Logement ou fonds indisponibles.'
  if(h.id!==p.home&&s.people.filter(v=>v.home===h.id).length>=beds+(s.domus?.[h.id]?.expanded?2:0))return 'Ce logement est complet.'
  if(!buy&&p.lease?.until>day)return 'Bail encore actif.'
  if(s.people.some(v=>v!==p&&v.lease?.house===h.id&&v.lease.until>day))return 'Maison déjà louée.'
  spend(p,cost);s.civitas.treasury+=cost;p.home=h.id
  if(buy){s.market.owners[h.id]=p.uid;p.deed=h.id;delete p.lease}
  else p.lease={house:h.id,until:day+7}
 }
 function spend(p,cost){
  p.coins-=cost;p.savings=Math.min(p.savings||0,p.coins)
 }
 function request(s,p,day){
  if(p.adventure.helped===day)return
  const list=s.people.filter(v=>v!==p&&v.age>=18&&!v.voyaging&&!v.custody&&!v.bag)
  const v=list[(day+p.uid)%list.length]
  if(!v)return
  const good=v.job==='Mineur'?'stone':v.job==='Bûcheron'||v.job==='Artisan'?'wood':'food'
  return {uid:v.uid,good,day}
 }
 function daily(s,day){
  for(const p of s.people){
   const a=p.adventure
   if(!a)continue
   const rows=a.ledger??=[]
   rows.unshift({day,salary:p.salary||0,tax:p.tax||0,coins:p.coins,delta:p.coins-(a.balance??p.coins)})
   rows.length=Math.min(7,rows.length);a.balance=p.coins
  }
 }
 function act(s,p,h,a,{day,beds,assembly,account,record,soul,distance}){
  const stats=p.adventure
  switch(a.op){
   case 'customize':{
    const error=validate(s,a,p)
    if(error)return error
    if(p.look&&a.name.trim()!==p.name)return 'Le prénom est déjà inscrit.'
    p.look=style(a);s.family[p.uid].name=p.name=a.name.trim()
    h.notice='Portrait enregistré.';return
   }
   case 'profession':{
    if(!jobs.includes(a.job)||!jobs.includes(p.job)||p.job===a.job||stats.changed===day)return 'Reconversion indisponible.'
    if(p.coins<3)return 'Il faut 3 pièces pour changer de métier.'
    spend(p,3);s.civitas.treasury+=3
    const levels=stats.levels??={}
    levels[p.job]=p.skill
    soul.remember(p,'change',p.job+' → '+a.job)
    p.job=a.job;p.skill=levels[p.job]||0;stats.changed=day
    soul.mind(p).since=day
    h.notice='Nouveau métier · '+p.job;return
   }
   case 'lesson':
    if(stats.lesson===day||p.coins<2||p.energy<10)return 'Une leçon par jour, 2 pièces et 10 points d’énergie.'
    spend(p,2);s.civitas.treasury+=2;p.energy-=10;p.skill+=2;stats.lesson=day
    h.notice='Leçon terminée · +2 de savoir-faire';return
   case 'saving':
    if(![0,30,60,90].includes(a.percent))return 'Taux invalide.'
    stats.percent=a.percent;h.notice='Épargne réglée pour le prochain jour.';return
   case 'rent':case 'buyHouse':{
    if(a.op==='buyHouse'&&!Number.isSafeInteger(a.price))return 'Actualise le prix.'
    const error=housing(s,p,{...a,op:a.op==='buyHouse'?'buy':'rent'},day,beds)
    if(error)return error
    h.notice=a.op==='buyHouse'?'Acte de propriété enregistré.':'Bail signé jusqu’au jour '+p.lease.until;return
   }
   case 'errand':{
    const q=request(s,p,day)
    if(!q||a.target!==q.uid||q.day!==a.day||a.good!==q.good)return 'Demande expirée.'
    if(stats.errand)return 'Une aide est déjà en cours.'
    stats.errand=q;h.notice='Demande acceptée.';return
   }
   case 'dropErrand':
    delete stats.errand;h.notice='Demande abandonnée.';return
   case 'assist':{
    const q=stats.errand,v=q&&s.people.find(v=>v.uid===q.uid)
    if(!v||v.voyaging||v.custody||v.bag||stats.helped===day)return 'Cette personne est indisponible. Tu peux abandonner la demande.'
    if(h.talk!==q.uid||distance(p,v)>28)return 'Rapproche-toi de '+v.name+'.'
    if(!(p.bag[q.good]>=1))return 'Il manque la ressource demandée.'
    p.bag[q.good]--;s[q.good]++;v.joy=Math.min(100,v.joy+5)
    v.bonds[p.uid]=p.bonds[v.uid]=Math.min(100,(p.bonds[v.uid]||0)+12)
    stats.helped=day;delete stats.errand;stats.rep+=3;stats.favors=(stats.favors||0)+1
    soul.remember(p,'help',v.name);soul.remember(v,'care',p.name)
    h.notice=v.name+' te remercie · +12 de lien et +3 de réputation';return
   }
   case 'stand':{
    const error=assembly.stand(p,a.law)
    if(error)return error
    h.notice='Candidature enregistrée.';return
   }
   case 'rally':{
    const error=assembly.action({op:'meeting',uid:p.uid,law:a.law})
    if(error)return error
    h.notice='Réunion publique terminée.';return
   }
   case 'ballot':{
    const error=assembly.vote(p,a.candidate,account)
    if(error)return error
    h.notice='Vote enregistré.';return
   }
   default:return 'Action inconnue.'
  }
 }
 return {colors,hair,jobs,style,validate,act,request,daily,housing}
})()
if(typeof module!=='undefined')module.exports=Career
