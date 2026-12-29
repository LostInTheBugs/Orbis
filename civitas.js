const Wages=typeof module==='undefined'?Mercatura:require('./mercatura.js')
const Civitas=(()=>{
 const laws=[
  {id:'bread',name:'Grenier commun',tax:2,description:'Une ration par adulte imposé.',traits:['Générosité','Prudence'],jobs:['Agriculteur','Berger']},
  {id:'care',name:'Dispensaire',tax:2,description:'+5 de santé pour chaque habitant.',traits:['Générosité','Sociabilité'],jobs:['Pêcheur','Berger']},
  {id:'school',name:'Apprentissage',tax:1,description:'+2 savoirs par jour. Les jeunes de 16 ans gagnent 2 points de métier.',traits:['Curiosité','Ambition'],jobs:['Artisan','Mineur']},
  {id:'works',name:'Chantiers publics',tax:2,description:'+1 bois pour deux adultes imposés et +1 pierre pour quatre.',traits:['Courage','Ambition'],jobs:['Bûcheron','Mineur','Forestier']},
  {id:'rest',name:'Repos partagé',tax:1,description:'+6 énergie pour chaque habitant.',traits:['Nonchalance','Solitude'],jobs:['Bûcheron','Pêcheur']},
  {id:'free',name:'Franchise fiscale',tax:0,description:'Chacun conserve tout son revenu. Aucun service financé.',traits:['Solitude','Prudence'],jobs:['Artisan']}
 ]
 const law=id=>laws.find(l=>l.id===id)
 const term=10
 function connect(s,day,record,soul){
  const c=s.civitas??={chief:null,council:[],election:null,next:Math.max(3,day()+1),petition:null,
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
   const traits=soul.mind(p).traits
   return need[l.id]+l.traits.filter(t=>traits.includes(t)).length*3+2*l.jobs.includes(p.job)
     +(l.id==='care'&&p.health<80?5:0)+(l.id==='rest'&&p.energy<40?4:0)
     +(l.id==='free'&&p.coins<3?2:0)-(l.tax===2&&p.coins<5?1:0)
  }
  function shortlist(voters){
   const rank=p=>Math.min(p.skill,15)+p.joy/10+6*soul.mind(p).traits.includes('Ambition')+
     4*soul.mind(p).traits.includes('Sociabilité')+Math.min(10,Object.values(p.bonds).filter(n=>n>=8).length)
   const list=voters.map(p=>({p,merit:rank(p)})).sort((a,b)=>b.merit-a.merit||a.p.uid-b.p.uid)
   const chosen=(c.slate||[]).map(uid=>list.find(v=>v.p.uid===uid)).filter(Boolean)
   return [...new Set([...chosen,...list])].slice(0,3)
  }
  function candidates(){
   const list=shortlist(s.people.filter(p=>p.age>=18))
   return list.length<3?[]:list.map(({p})=>({uid:p.uid,name:p.name,job:p.job}))
  }
  function vote(p,uid,account){
   const list=candidates()
   if(!list.some(v=>v.uid===uid)||p.age<18)return 'Candidature indisponible.'
   if(c.choices?.[p.uid]||c.voted?.includes(account))return 'Tu as déjà voté pour cette élection.'
   c.slate=list.map(v=>v.uid)
   ;(c.choices??={})[p.uid]=uid
   ;(c.voted??=[]).push(account)
  }
  function elect(voters,need){
   const candidates=shortlist(voters)
   const platforms=new Set()
   for(const a of candidates){
    a.law=laws.filter(l=>!platforms.has(l.id)).sort((x,y)=>preference(a.p,y,need)-preference(a.p,x,need))[0]
    platforms.add(a.law.id);a.votes=0
   }
   for(const voter of voters){
    const score=a=>preference(voter,a.law,need)+soul.affinity(voter,a.p)*.45+
      (voter.bonds[a.p.uid]||0)/8+2*(voter.partner===a.p.uid)+2*(voter.home===a.p.home)+a.merit/12
    const explicit=candidates.find(v=>v.p.uid===c.choices?.[voter.uid])
    const selected=explicit||candidates.slice().sort((a,b)=>score(b)-score(a)||a.p.uid-b.p.uid)[0]
    selected.votes++
   }
   candidates.sort((a,b)=>b.votes-a.votes||b.merit-a.merit||a.p.uid-b.p.uid)
   const winner=candidates[0]
   c.chief=winner.p.uid;c.council=candidates.slice(1).map(a=>a.p.uid)
   c.election={day:day(),total:voters.length,results:candidates.map(a=>({id:a.p.uid,law:a.law.id,votes:a.votes}))}
   delete c.slate;delete c.choices;delete c.voted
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
   c.vote={day:day(),id:proposal.id,yes,total:voters.length,player,passed}
   if(passed)c.active=proposal.id
   c.petition=null;c.agenda=day()+3
   log(proposal.name+' · '+(passed?'loi adoptée':'projet rejeté')+' ('+yes+' pour, '+(voters.length-yes)+' contre).')
  }
  function budget(voters){
   const l=law(c.active)
   c.income=0;c.spent=0
   const taxpayers=voters.filter(p=>!p.unemployed&&!p.voyaging&&!s.hamlets[p.home]?.autonomous)
   for(const p of voters){
    const tax=p.unemployed||p.voyaging||s.hamlets[p.home]?.autonomous?0:l?.tax||0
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
    c.chief=null;c.council=[];c.trust=0;c.petition=null
    budget(voters)
    return
   }
   const need=priorities(),elected=day()>=c.next
   if(elected)elect(voters,need)
   if(c.chief&&(c.petition?day()>=c.petition.day:elected||day()>=c.agenda+2))ballot(voters,need,elected)
   budget(voters)
   if(!c.chief)return
   const satisfaction=p=>Math.max(0,Math.min(100,p.joy*.8+10+Math.sign(p.bonds[c.chief]||0)*6+
     (law(c.active)?preference(p,law(c.active),need):0)-(p.hunger>=95?25:0)))
   c.trust=Math.round(voters.reduce((a,p)=>a+satisfaction(p),0)/voters.length)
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
  return {daily,propose,candidates,vote}
 }
 return {laws,law,term,connect}
})()
if(typeof module!=='undefined')module.exports=Civitas
