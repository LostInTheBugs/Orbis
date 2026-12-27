const Council=(()=>{
 const dialog=$('council')
 let previous
 function open(){
  select(0);previous=null;dialog.showModal();dialog.scrollTop=0;update()
 }
 function update(){
  if(!dialog.open)return
  const gov=S.civitas,locked=coop&&(Ocean.readonly||accounts.user?.role==='visitor')
  const key=JSON.stringify([gov,locked,day(),S.people.length])
  if(previous===key)return
  previous=key
  const voters=S.people.filter(p=>p.age>=18).length
  const name=id=>S.family[id]?.name||'Ancien habitant'
  const active=Civitas.law(gov.active)
  const election=gov.election
  $('term').textContent=gov.chief?name(gov.chief)+' · Confiance '+gov.trust+' % · Élection au jour '+gov.next:
    voters<3?'Il faut au moins trois adultes de 18 ans.':'Première élection au jour '+Math.max(day()+1,gov.next)
  $('results').textContent=election?'Scrutin du jour '+election.day+' · '+election.total+' voix':'Assemblée en formation · '+voters+' adultes'
  $('ballots').replaceChildren()
  if(election)for(const [i,row] of election.results.entries()){
   const b=document.createElement('button')
   b.disabled=!S.people.some(v=>v.uid===row.id)
   const title=document.createElement('b'),bar=document.createElement('span'),fill=document.createElement('i'),program=document.createElement('small')
   title.textContent=name(row.id)+' · '+row.votes+' voix'
   fill.style.width=100*row.votes/election.total+'%'
   program.textContent=(i?'Conseil':'Chef')+' · '+Civitas.law(row.law).name
   bar.append(fill);b.append(title,bar,program)
   b.onclick=()=>{dialog.close();profile(row.id)}
   $('ballots').append(b)
  }
  $('civicRules').textContent='Dès 18 ans, chaque habitant vote. Le mandat dure dix jours. Une loi exige plus de la moitié des voix.'+
    (election&&election.results[0].votes===election.results[1].votes?' En cas d’égalité pour la direction, le mérite départage les candidats, puis leur ordre d’arrivée.':'')
  const autonomous=Object.values(S.hamlets).filter(h=>h.autonomous).map(h=>h.name)
  $('ledger').textContent='Trésor · '+gov.treasury+' pièces   ·   Impôts +'+gov.income+'   ·   Dépenses −'+gov.spent+
    (autonomous.length?' · Autonomie fiscale · '+[...new Set(autonomous)].join(', '):'')
  $('currentLaw').textContent='Loi en vigueur · '+(active?.name||'Aucune')
  const vote=gov.vote
  $('lastVote').textContent=vote?'Jour '+vote.day+' · '+(vote.player?'Pétition':'Conseil')+' · '+Civitas.law(vote.id).name+
    (vote.passed?' — adopté':' — rejeté')+' · '+vote.yes+' pour, '+(vote.total-vote.yes)+' contre.':'Les habitants se prononceront sur le programme du premier chef.'
  const can=gov.chief&&!gov.petition&&day()>=gov.agenda&&!locked
  $('civicMessage').textContent=(locked?'Observation uniquement. ':'')+(gov.petition?'Vote au jour '+gov.petition.day+' · '+Civitas.law(gov.petition.id).name:
    !gov.chief?'Les pétitions ouvrent après le premier scrutin.':day()<gov.agenda?'Prochaine pétition au jour '+gov.agenda+'.':
    locked?'':'Propose une loi. Les habitants voteront demain.')
  for(const [i,l] of Civitas.laws.entries()){
   const card=$('laws').children[i],b=card.querySelector('button')
   card.classList.toggle('enacted',l===active)
   b.disabled=!can||active===l
   b.textContent=active===l?'En vigueur':gov.petition?.id===l.id?'Au vote':'Proposer'
  }
  $('decisions').replaceChildren()
  for(const [when,text] of gov.history){
   const el=document.createElement('p')
   el.textContent='Jour '+when+' · '+text
   $('decisions').append(el)
  }
 }
 for(const l of Civitas.laws){
  const card=document.createElement('article')
  card.innerHTML='<b>'+l.name+'</b><small>'+l.tax+' pièce'+(l.tax>1?'s':'')+' par adulte et par jour</small><small>'+l.description+'</small>'
  const button=document.createElement('button')
  button.onclick=()=>{
   if(coop)online.enqueue({command:'propose',law:l.id})
   else island.propose(l.id)
   update()
  }
  card.append(button);$('laws').append(card)
 }
 const prev=c
 c=$('councilArt').getContext('2d')
 civic({type:'Château',x:22,y:40})
 c=prev
 $('civicBadge').onclick=open
 $('civicClose').onclick=()=>dialog.close()
 return {update,get active(){return dialog.open}}
})()
