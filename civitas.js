const Wages=typeof module==='undefined'?Mercatura:require('./mercatura.js')
const Civitas=(()=>{
 const faith=typeof module==='undefined'?Religio:require('./religio.js')
 const laws=[
  {id:'bread',name:'Grenier commun',tax:2,description:'Une ration par adulte imposé.',traits:['Générosité','Prudence'],jobs:['Agriculteur','Berger']},
  {id:'care',name:'Dispensaire',tax:2,description:'+5 de santé pour chaque habitant.',traits:['Générosité','Sociabilité'],jobs:['Pêcheur','Berger']},
  {id:'school',name:'Apprentissage',tax:1,description:'+2 savoirs par jour. Les jeunes de 16 ans gagnent 2 points de métier.',traits:['Curiosité','Ambition'],jobs:['Artisan','Mineur']},
  {id:'works',name:'Chantiers publics',tax:2,description:'+1 bois pour deux adultes imposés et +1 pierre pour quatre.',traits:['Courage','Ambition'],jobs:['Bûcheron','Mineur','Forestier']},
  {id:'rest',name:'Repos partagé',tax:1,description:'+6 énergie pour chaque habitant.',traits:['Nonchalance','Solitude'],jobs:['Bûcheron','Pêcheur']},
  {id:'free',name:'Franchise fiscale',tax:0,description:'Chacun conserve tout son revenu. Aucun service financé.',traits:['Solitude','Prudence'],jobs:['Artisan']}
 ]
 const law=id=>laws.find(l=>l.id===id)
 const parties=[
  {name:'Solidarité',color:'#b04446',laws:['bread','care']},
  {name:'Bâtisseurs',color:'#226689',laws:['school','works']},
  {name:'Libertés',color:'#327253',laws:['rest','free']}
 ]
 const bloc=id=>parties.find(b=>b.laws.includes(id))
 const term=10
 function connect(s,day,record,soul){
  let c=s.civitas??={chief:null,council:[],election:null,next:Math.max(3,day()+1),petition:null,
   vote:null,agenda:0,active:null,treasury:0,income:0,spent:0,trust:0,unrest:0,history:[]}
  function log(text){
   c.history.unshift([day(),text]);c.history.length=Math.min(10,c.history.length)
   record(text)
  }
  function propose(id){
   if(!law(id))return 'Proposition inconnue.'
   if(!c.chief)return 'Attends la première élection.'
   if(c.petition)return 'Le prochain vote est déjà programmé.'
   if(id===c.active)return 'Cette loi est déjà en vigueur.'
   if(day()<c.agenda)return 'Nouvelle proposition au jour '+c.agenda+'.'
   if(politics.demand?.id===id)politics.demand.march=false
   c.petition={id,day:day()+1}
   log('Pétition · '+law(id).name+' sera soumise au vote demain.')
  }
  function priorities(){
   const n=s.people.length
   return {
    bread:s.food<n*2?8:s.food<n*4?3:0,
    care:s.people.some(p=>p.health<65)?5:0,
    school:s.people.filter(p=>p.age<16).length>n/3?2:0,
    works:s.wood<24||s.stone<3?5:0,
    rest:s.people.filter(p=>p.energy<30).length>n/3?4:0,
    free:c.treasury>n*3?3:0
   }
  }
  function preference(p,l,need){
   const traits=s.anima[p.uid]?.traits||[]
   return need[l.id]+Number(s.religio?.policy==='open'&&faith.paths[p.faith]?.law===l.id)+l.traits.filter(t=>traits.includes(t)).length*3+2*l.jobs.includes(p.job)
     +(l.id==='care'&&p.health<80?5:0)+(l.id==='rest'&&p.energy<40?4:0)
     +(l.id==='free'&&p.coins<3?2:0)-(l.tax===2&&p.coins<5?1:0)
  }
  let politics=c.politics??={history:[],campaign:[],demand:null,until:0}
  function consult(voters,need){
   const counts=Object.fromEntries(laws.map(l=>[l.id,0]))
   for(const p of voters){
    const rank=l=>preference(p,l,need)+Number(l.id===p.opinion)
    const issue=laws.slice().sort((a,b)=>rank(b)-rank(a))[0]
    p.opinion=issue.id;counts[issue.id]++
   }
   return counts
  }
  if(s.people.some(p=>p.age>=18&&!p.opinion))consult(s.people.filter(p=>p.age>=18),priorities())
  function platforms(voters,need){
   const list=shortlist(voters),used=new Set()
   for(const a of list){
    const fixed=law(politics.programs?.[a.p.uid]||politics.declared?.[a.p.uid])
    if(fixed){a.law=fixed;used.add(bloc(fixed.id))}
   }
   for(const a of list){
    if(!a.law){
     const score=l=>preference(a.p,l,need)+Number(a.p.opinion===l.id)
     a.law=laws.filter(l=>!used.has(bloc(l.id))).sort((x,y)=>score(y)-score(x))[0]
     used.add(bloc(a.law.id))
    }
    a.meetings=politics.campaign.filter(m=>m.uid===a.p.uid).length
    a.votes=0
   }
   return list
  }
  function freeze(list){
   c.slate=list.map(v=>v.uid)
   politics.programs=Object.fromEntries(list.map(v=>[v.uid,v.law]))
  }
  function action(a){
   if(a.op==='hear'){
    const d=politics.demand
    if(!c.chief||!d||d.id!==a.law||c.active===d.id||c.petition)return 'Revendication indisponible.'
    d.march=false
    c.petition={id:d.id,day:day()+1,citizens:true}
    log('Audience publique · Vote demain sur '+law(d.id).name+'.')
    return
   }
   if(a.op!=='meeting')return 'Décision inconnue.'
   const list=candidates(),candidate=list.find(v=>v.uid===a.uid)
   if(!candidate||candidate.law!==a.law)return 'Candidature indisponible.'
   if(politics.campaign.at(-1)?.day===day())return 'Une réunion par jour.'
   if(candidate.meetings>=2)return 'Deux réunions par candidat et par mandat.'
   freeze(list)
   politics.campaign.push({uid:a.uid,day:day()})
   log('Réunion de '+candidate.name+' · '+law(candidate.law).name+'.')
  }
  function publicLife(voters,counts){
   const d=politics.demand
   if(d&&(c.active===d.id||c.vote?.day===day()&&c.vote.id===d.id)){
    log('Revendication · '+law(d.id).name+(c.active===d.id?' satisfaite.':' rejetée par le vote.'))
    politics.demand=null;politics.until=day()+3
   }
   const issue=laws.filter(l=>l.id!==c.active).sort((a,b)=>counts[b.id]-counts[a.id])[0].id
   if(politics.demand&&counts[d.id]*3<voters.length){
    log('Fin de la mobilisation · '+law(d.id).name+'.');politics.demand=null
   }
   if(!politics.demand&&day()>=politics.until&&counts[issue]*3>=voters.length){
    politics.demand={id:issue,since:day()}
    log('Revendication · '+law(issue).name+'.')
   }
   const current=politics.demand
   if(current){
    current.count=counts[current.id]
    current.march=day()-current.since>=2&&c.petition?.id!==current.id
    if(current.march){
     if(!current.announced){log('Manifestation pour '+law(current.id).name+'.');current.announced=true}
     c.trust=Math.max(0,c.trust-Math.min(12,2*(day()-current.since)))
     const place=['Place','Château','Moulin','Maison'].map(type=>s.objects.find(o=>o.type===type)).find(Boolean)
     current.site=place?.id
    }
   }
   const h=politics.history
   h.push({day:day(),trust:c.trust,total:voters.length,support:parties.map(b=>counts[b.laws[0]]+counts[b.laws[1]])})
   if(h.length>30)h.shift()
  }
  function demonstrate(p,route){
   const d=politics.demand
   if(!d?.march||d.id!==p.opinion||p.age<18||p.marched===day()||p.health<50||p.hunger>=95||p.onCall)return false
   const dest=s.objects.find(o=>o.id===d.site)
   if(!dest)return false
   p.marched=day()
   p.path=route(p,dest)
   p.task='Manifeste pour '+law(d.id).name
   soul.remember(p,'march',law(d.id).name)
   return true
  }
  function shortlist(voters){
   const rank=p=>Math.min(p.skill,15)+p.joy/10+6*(s.anima[p.uid]?.traits||[]).includes('Ambition')+
     4*(s.anima[p.uid]?.traits||[]).includes('Sociabilité')+Math.min(10,Object.values(p.bonds).filter(n=>n>=8).length)
   const available=voters.filter(p=>!p.custody)
   const list=(available.length>=3?available:voters).map(p=>({p,merit:rank(p)})).sort((a,b)=>b.merit-a.merit||a.p.uid-b.p.uid)
   const chosen=(c.slate||Object.keys(politics.declared||{}).map(Number)).map(uid=>list.find(v=>v.p.uid===uid)).filter(Boolean)
   return [...new Set([...chosen,...list])].slice(0,3)
  }
  function candidates(){
   // Les instantanés partiels du serveur remplacent le conseil sans recréer le moteur.
   c=s.civitas;politics=c.politics
   const list=platforms(s.people.filter(p=>p.age>=18),priorities())
   return list.length<3?[]:list.map(({p,law,meetings})=>({uid:p.uid,name:p.name,job:p.job,law:law.id,meetings}))
  }
  function stand(p,id){
   if(!law(id)||p.custody||p.age<18||!(p.adventure?.rep>=8))return 'Il faut 8 points de réputation pour se présenter.'
   if(c.slate)return 'Liste déjà arrêtée pour ce scrutin.'
   const declared=politics.declared??={}
   if(declared[p.uid]||Object.keys(declared).length>=3)return 'Candidature déjà déclarée ou trois places réservées.'
   declared[p.uid]=id
   log(p.name+' se présente · '+law(id).name+'.')
  }
  function vote(p,uid,account){
   const list=candidates()
   if(!list.some(v=>v.uid===uid)||p.age<18)return 'Candidature indisponible.'
   if(c.choices?.[p.uid]||c.voted?.includes(account))return 'Tu as déjà voté pour cette élection.'
   freeze(list)
   ;(c.choices??={})[p.uid]=uid
   ;(c.voted??=[]).push(account)
  }
  function elect(voters,need){
   const candidates=platforms(voters,need)
   for(const voter of voters){
    const score=a=>preference(voter,a.law,need)+2*Number(bloc(voter.opinion)===bloc(a.law.id))+a.meetings+soul.affinity(voter,a.p)*.45+
      (voter.bonds[a.p.uid]||0)/8+2*(voter.partner===a.p.uid)+2*(voter.home===a.p.home)+a.merit/12
    const explicit=candidates.find(v=>v.p.uid===c.choices?.[voter.uid])
    const selected=explicit||candidates.slice().sort((a,b)=>score(b)-score(a)||a.p.uid-b.p.uid)[0]
    selected.votes++
   }
   candidates.sort((a,b)=>b.votes-a.votes||b.merit-a.merit||a.p.uid-b.p.uid)
   const winner=candidates[0]
   c.chief=winner.p.uid;c.council=candidates.slice(1).map(a=>a.p.uid)
   c.election={day:day(),total:voters.length,results:candidates.map(a=>({id:a.p.uid,law:a.law.id,votes:a.votes,meetings:a.meetings}))}
   politics.campaign=[];delete politics.declared;delete politics.programs;delete c.slate;delete c.choices;delete c.voted
   c.next=day()+term;c.unrest=0
   soul.remember(winner.p,'elected',winner.law.name)
   log(winner.p.name+' prend la tête du village avec '+winner.votes+' voix sur '+voters.length+'.')
  }
  function ballot(voters,need,elected){
   const player=!!c.petition
   const officials=[c.chief,...c.council].map(id=>voters.find(p=>p.uid===id)).filter(Boolean)
   const support=l=>officials.reduce((sum,p,i)=>sum+preference(p,l,need)*(i===0?2:1),0)
   const platform=c.election.results[0].law
   const proposal=player?law(c.petition.id):elected&&platform!==c.active?law(platform):
    laws.filter(l=>l.id!==c.active).sort((a,b)=>support(b)-support(a))[0]
   const current=law(c.active)
   let yes=0
   for(const p of voters){
    const change=preference(p,proposal,need)-(current?preference(p,current,need):1)
    const confidence=(p.bonds[c.chief]||0)/16+(proposal.id===platform?1:0)
    if(change+confidence>0)yes++
   }
   const passed=yes*2>voters.length
   c.vote={day:day(),id:proposal.id,yes,total:voters.length,player,passed,citizens:!!c.petition?.citizens}
   if(passed)c.active=proposal.id
   c.petition=null;c.agenda=day()+3
   log(proposal.name+' · '+(passed?'loi adoptée':'projet rejeté')+' ('+yes+' pour, '+(voters.length-yes)+' contre).')
  }
  function budget(voters){
   const l=law(c.active)
   c.income=0;c.spent=0
   const taxpayers=voters.filter(p=>!p.unemployed&&!p.custody&&!p.voyaging&&!s.hamlets[p.home]?.autonomous)
   for(const p of voters){
    const tax=p.unemployed||p.custody||p.voyaging||s.hamlets[p.home]?.autonomous?0:l?.tax||0
    p.salary=Wages.wage(s,p);p.tax=tax
    p.coins=(p.coins||0)+p.salary-tax
    c.income+=tax
   }
   c.treasury+=c.income
   const n=taxpayers.length
   if(!l?.tax||!n)return
   c.spent=Math.ceil(c.income*.75)
   c.treasury-=c.spent
   if(l.id==='bread')s.food+=n
   if(l.id==='works'){s.wood+=Math.floor(n/2);s.stone+=Math.floor(n/4)}
   if(l.id==='school')s.aetas.points+=2
   for(const p of s.people){
    if(l.id==='school'&&p.age===16&&!s.aging)p.skill+=2
    if(l.id==='care')p.health=Math.min(100,p.health+5)
    if(l.id==='rest')p.energy=Math.min(100,p.energy+6)
   }
   if(s.food<s.people.length&&c.treasury>=2){
    const aid=Math.min(s.people.length-s.food,Math.floor(c.treasury/2))
    s.food+=aid;c.treasury-=aid*2;c.spent+=aid*2
   }
  }
  function daily(){
   const voters=s.people.filter(p=>p.age>=18)
   c.council=c.council.filter(id=>voters.some(p=>p.uid===id))
   if(c.chief&&!voters.some(p=>p.uid===c.chief)){
    log('Siège vacant · Élection anticipée.')
    c.chief=null;c.next=day()
   }
   if(voters.length<3){
    if(c.chief)c.next=day()+1
    c.chief=null;c.council=[];c.trust=0;c.petition=null;politics.demand=null
    budget(voters)
    return
   }
   const need=priorities(),elected=day()>=c.next
   const counts=consult(voters,need)
   if(elected)elect(voters,need)
   if(c.chief&&(c.petition?day()>=c.petition.day:elected||day()>=c.agenda+2))ballot(voters,need,elected)
   budget(voters)
   if(!c.chief)return
   const satisfaction=p=>Math.max(0,Math.min(100,p.joy*.8+10+Math.sign(p.bonds[c.chief]||0)*6+
     (law(c.active)?preference(p,law(c.active),need):0)-(p.hunger>=95?25:0)))
   c.trust=Math.round(voters.reduce((a,p)=>a+satisfaction(p),0)/voters.length)
   publicLife(voters,counts)
   c.unrest=c.trust<40?c.unrest+1:0
   if(c.unrest===2)log('Manifestation · Les habitants réclament une nouvelle élection.')
   if(c.unrest===3){c.next=day()+1;log('Motion de défiance · Élection demain.')}
   for(const [id,h] of Object.entries(s.hamlets)){
    const locals=voters.filter(p=>p.home===Number(id))
    const discontent=locals.length>=2&&locals.reduce((a,p)=>a+satisfaction(p),0)<40*locals.length
    h.protest=discontent?(h.protest||0)+1:0
    if(!h.autonomous&&h.protest>=4){
     h.autonomous=true
     log(h.name+' obtient son autonomie fiscale et suspend ses livraisons.')
    }
   }
  }
  return {daily,propose,candidates,stand,vote,action,demonstrate}
 }
 return {laws,law,term,connect,parties,bloc}
})()
if(typeof module!=='undefined')module.exports=Civitas
