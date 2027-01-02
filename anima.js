const Anima=(()=>{
 const traits=['Courage','Prudence','Ambition','Nonchalance','Générosité','Solitude','Curiosité','Sociabilité']
 const jobs=['Agriculteur','Bûcheron','Pêcheur','Artisan','Mineur']
 const dreams=['Maîtriser mon métier','Fonder une famille','Vivre près des bois','Me faire trois amis']
 const has=(m,t)=>m.traits.includes(t)
 const texts={
  rite:'Célébration ·',sentence:'Condamnation ·',release:'Sortie de prison',march:'Manifestation ·',celebration:'Fête du village ·',appointment:'Prise de poste ·',retirement:'Fin de carrière ·',enrol:'Entrée à l’université ·',diploma:'Diplôme obtenu ·',
  migration:'Arrivée depuis',elected:'Élection à la tête du village ·',start:'Début de mon carnet',born:'Ma naissance',arrival:'Arrivée du continent',
  wedding:'Mariage avec',lesson:'Leçon reçue de',love:'En couple avec',friend:'Nouvelle amitié avec',rival:'Dispute avec',loss:'Décès de',
  child:'Naissance de',job:'Début dans le métier de',change:'Reconversion professionnelle',
  move:'Installation à',settle:'Fondation du hameau',help:'Aide apportée à',care:'Coup de main de',
  danger:'Épreuve traversée',goal:'Rêve réalisé',harvest:'Récolte collective',timber:'Coupe de bois collective'
 }
 function connect(s,day,record,hash){
  const minds=s.anima??={}
  const mind=p=>minds[p.uid]
  function remember(p,event,value=''){
   const m=mind(p)
   const first=m.history[0]
   if(['harvest','timber','help','care'].includes(event)&&m.history.some(h=>h[1]===event&&day()-h[0]<4))return
   if(first&&first[0]===day()&&first[1]===event&&first[2]===value)return
   m.history.unshift([day(),event,value])
   m.history.length=Math.min(12,m.history.length)
  }
  function init(p,event='start'){
   if(mind(p))return
   let seed=hash((s.terra?.seed||'Belle-Rive')+'·'+p.uid)
   function pick(list){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    return list[Math.floor(seed/4294967296*list.length)]
   }
   const parents=event==='born'?s.family[p.uid].parents.map(id=>minds[id]).filter(Boolean):[]
   const own=[]
   if(parents.length)own.push(pick(pick(parents).traits))
   while(own.length<3){
    own.push(pick(traits.filter((t,i)=>!own.includes(t)&&!own.includes(traits[i^1]))))
   }
   const dream=own.includes('Solitude')?2:own.includes('Sociabilité')?3:own.includes('Ambition')?0:pick([0,1,2,3])
   const wish=pick(own.includes('Curiosité')?['Mineur','Pêcheur','Artisan']:jobs)
   minds[p.uid]={traits:own,dream,wish,history:[],plan:'routine',since:day()}
   remember(p,event)
  }
  function affinity(a,b){
   const x=mind(a),y=mind(b)
   let points=0
   for(const t of x.traits){
    if(has(y,t))points+=2
    else if(has(y,traits[traits.indexOf(t)^1]))points--
   }
   return points
  }
  function meet(a,b){
   const prev=a.bonds[b.uid]||0
   const score=b.uid===a.partner?6:(b.uid+a.uid)%7===0||affinity(a,b)<-1?-8:8
   const next=Math.max(-100,Math.min(100,prev+score))
   a.bonds[b.uid]=b.bonds[a.uid]=next
   if(a.partner===b.uid)return
   const event=prev<8&&next>=8?'friend':prev>=0&&next<0?'rival':null
   if(event)for(const [p,v] of [[a,b],[b,a]]){
    const history=mind(p).history
    if(!history.some(h=>h[1]===event&&(h[2]===v.name||day()-h[0]<4)))remember(p,event,v.name)
   }
  }
  function pioneer(p){
   const m=mind(p)
   return 4*(m.dream===2)+2*has(m,'Courage')+has(m,'Curiosité')-2*has(m,'Prudence')
  }
  function daily(houses,beds){
   const byId=new Map(s.people.map(p=>[p.uid,p]))
   const counts=new Map(),residents=new Map()
   const places=houses.filter(h=>s.hamlets[h.id])
   const crisis=s.natura.event?.name
   const adults=s.people.filter(p=>p.age>=16)
   for(const p of s.people){
    counts.set(p.job,(counts.get(p.job)||0)+1)
    residents.set(p.home,(residents.get(p.home)||0)+1)
   }
   const need=s.food<s.people.length*2?'harvest':s.wood<18?'timber':null
   const volunteers=[]
   let moved=false,changed=false
   for(const p of s.people){
    const m=mind(p)
    const fearful=has(m,'Prudence')&&!has(m,'Courage')
    if(crisis)remember(p,'danger',crisis)
    const recent=m.history.some(h=>h[1]==='danger'&&day()-h[0]<3)
    const friends=Object.entries(p.bonds).filter(([id,n])=>n>=8&&+id!==p.partner).length
    const joy=(p.job===m.wish?3:0)+(has(m,'Sociabilité')?(friends?2:-4):0)-(fearful&&recent?6:0)
    p.joy=Math.max(0,Math.min(100,p.joy+joy))
    m.plan='routine'
    if(p.age<16){m.plan='play';continue}
    if(has(m,'Sociabilité')&&friends&&p.energy>=50&&!need&&day()%3===p.uid%3){
     const friend=Object.entries(p.bonds).find(([id,n])=>n>=8&&+id!==p.partner&&byId.has(+id))
     if(friend){m.plan='visit';m.visit=+friend[0]}
    }
    if(p.health<50||p.energy<20||fearful&&recent){m.plan=recent&&fearful?'shelter':'rest';continue}
    if(need&&(has(m,'Générosité')||has(m,'Courage')||has(m,'Sociabilité')))volunteers.push(p)
    if(has(m,'Générosité')&&p.energy>=50){
     const other=[p.partner,...Object.keys(p.bonds).map(Number)].map(id=>byId.get(id))
      .find(v=>v&&v.health<80&&(p.bonds[v.uid]||0)>=0)
     if(other){
      p.energy-=10;other.health=Math.min(100,other.health+6)
      remember(p,'help',other.name);remember(other,'care',p.name)
      m.plan='help'
     }
    }
    const curious=has(m,'Curiosité')||has(m,'Ambition')
    if(!p.founderHero&&!p.adventure?.changed&&!changed&&!need&&p.age>=18&&day()-m.since>=5&&p.job!==m.wish&&jobs.includes(p.job)&&
       counts.get(p.job)>1&&(curious||p.joy<65)&&!p.target){
     const before=p.job
     p.job=m.wish;p.skill=0;m.since=day();changed=true
     remember(p,'change',before+' → '+p.job)
     record(p.name+' change de métier · '+p.job)
     m.plan='career'
    }
    if(!moved&&s.natura.families&&places.length&&!s.hamlets[p.home]&&p.age>=18&&day()%3===0&&
       (m.dream===2||has(m,'Curiosité')&&p.joy<65)){
     const mate=byId.get(p.partner)
     const home=places.find(h=>(residents.get(h.id)||0)+(mate?2:1)<=beds+(s.domus?.[h.id]?.expanded?2:0))
     if(home&&!(p.lease?.until>day()||p.deed===p.home)&&(!mate||!(mate.lease?.until>day()||mate.deed===mate.home)&&!s.hamlets[mate.home]&&mate.health>=50)){
      for(const v of mate?[p,mate]:[p]){
       v.home=home.id
       remember(v,'move',s.hamlets[home.id].name)
      }
      record(p.name+' rejoint '+s.hamlets[home.id].name+'.')
      moved=true
     }
    }
    if(!m.achieved&&[p.skill>=12,!!p.partner&&m.parent,!!s.hamlets[p.home],friends>=3][m.dream]){
     m.achieved=day();p.joy=Math.min(100,p.joy+10)
     remember(p,'goal',dreams[m.dream])
    }
   }
   if(need&&volunteers.length>=2){
    const group=volunteers.slice(0,Math.min(6,Math.ceil(adults.length/3)))
    if(group.length>=2){
     for(const p of group){mind(p).plan=need;remember(p,need)}
     record(group.length+' habitants s’organisent pour '+(need==='harvest'?'récolter le blé.':'ramasser du bois.'))
    }
   }
  }
  function threshold(p){
   const m=mind(p)
   return m.plan==='shelter'?48:m.plan==='rest'?40:has(m,'Nonchalance')?33:has(m,'Ambition')?17:22
  }
  return {mind,init,remember,meet,affinity,pioneer,daily,threshold}
 }
 function thought(p,m){
  if(p.hunger>=95)return 'Il est temps de manger.'
  if(p.energy<20)return 'J’ai besoin de reprendre des forces.'
  const line={visit:'Je veux passer un moment avec un ami.',shelter:'Après cette épreuve, je préfère rester près de chez moi.',rest:'Ma santé passe avant le travail.',harvest:'On manque de vivres. Je rejoins les moissons.',timber:'Il nous faut du bois. Je vais aider à la coupe.',play:'Plus tard, je choisirai mon métier.',help:'Un proche avait besoin de moi.',career:'Aujourd’hui, j’apprends un nouveau métier.'}
  return line[m.plan]||(p.job===m.wish?'J’aime mon métier.':has(m,'Solitude')?'Je cherche un coin tranquille.':has(m,'Curiosité')?'Que se passe-t-il de l’autre côté du village ?':'Je pense à mon avenir.')
 }
 return {connect,texts,dreams,thought}
})()
if(typeof module!=='undefined')module.exports=Anima
