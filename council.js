const Council=(()=>{
 const dialog=$('council')
 let previous
 for(const [key,law] of Object.entries(Justitia.codes)){
  const b=document.createElement('button'),fine=document.createElement('small')
  b.dataset.penal=key;b.textContent=law.name
  fine.textContent='≤ '+law.fine+' pièces · '+(law.days?law.days+' j de prison':'Sans prison')
  b.append(fine);$('penalCodes').append(b)
  b.onclick=()=>{
   const action={command:'urban',op:'sanitas',kind:'penal',value:key}
   if(coop)online.enqueue(action)
   else{island.urban(action);save();update()}
  }
 }
 $('justiceMap').onclick=()=>{
  dialog.close();$('cityButton').click()
  $('sanitas').open=true
  $('cityLayers').querySelector('[data-key="crime"]').click()
  $('sanitas').scrollIntoView()
 }
 function faithOrder(kind,value){
  const a={command:'urban',op:'sanitas',kind,value}
  if(coop)online.enqueue(a)
  else{
   const error=island.urban(a)
   if(error){$('faithLog').textContent=error;return}
   save();previous=null;update()
  }
 }
 function faithPanel(locked){
  if(!$('religio').open)return
  const v=S.religio,sites=Religio.sites(S),list=$('faithGroups')
  const add=(parent,tag,text)=>{
   const el=document.createElement(tag);el.textContent=text;parent.append(el);return el
  }
  $('faithOrigin').textContent=v.origin?'Tradition de l’île · '+Religio.paths[v.origin].name:'Premières traditions dès le Bourg'
  $('faithCounts').textContent=S.people.filter(p=>p.age>=18&&!p.faith&&!p.voyaging).length+' adultes sans croyance · '+(v.history.at(-1)?.pilgrims||0)+' pèlerins · Trésor '+S.civitas.treasury
  const g=$('faithChart').getContext('2d')
  g.clearRect(0,0,600,62)
  for(const row of v.history){
   let y=62
   for(const k of Religio.kinds){
    const h=62*row.counts[k]/Math.max(1,row.total)
    g.fillStyle=Religio.paths[k].color;g.fillRect(580-(day()-row.day)*20,y-h,18,h);y-=h
   }
  }
  for(const b of $('beliefRules').children){
   b.disabled=locked||S.aetas.age<2
   b.setAttribute('aria-pressed',String(v.policy===b.dataset.belief))
   b.onclick=()=>faithOrder('belief',b.dataset.belief)
  }
  $('beliefHelp').textContent=v.policy==='open'?'Les convictions influencent les votes et les relations maritimes. Une célébration par jour pour 10 pièces.':'Les pratiques restent libres. Aucun financement des fêtes ni avantage politique ou diplomatique lié aux convictions.'
  list.replaceChildren()
  for(const k of v.known){
   const path=Religio.paths[k],card=add(list,'article','')
   const group=sites.filter(o=>o.faith===k)
   card.style.setProperty('--tone',path.color)
   const canvas=make(40,42),old=c;c=canvas.getContext('2d')
   try{healthBuilding('Temple',20,36,group[0]||{faith:k})}finally{c=old}
   card.append(canvas)
   add(card,'b',path.name)
   add(card,'small',S.people.filter(p=>p.faith===k&&!p.voyaging).length+' fidèles · '+Civitas.law(path.law).name)
   add(card,'small',group.length?'Temples · Niveaux '+group.map(o=>Religio.rank(o)).join(', '):'Aucun temple en service')
   const b=add(card,'button','Temple · 14 bois · 6 pierres')
   b.dataset.temple=k;b.disabled=locked||S.wood<14||S.stone<6||S.objects.filter(o=>o.type==='Temple').length>=4
   b.onclick=()=>{
    dialog.close();select(0);medical=true;waterTool='temple';templeFaith=k
    $('hint').textContent=path.name+' · Choisis une clairière · Observer pour annuler'
    $('hint').style.display='block';world.style.cursor='crosshair'
   }
   const rite=add(card,'button',path.festival)
   rite.dataset.rite=k;rite.disabled=locked||v.policy!=='open'||v.feast?.day===day()||!group.length||S.civitas.treasury<10
   rite.onclick=()=>faithOrder('rite',k)
  }
  $('faithStaff').textContent=S.people.filter(p=>p.spiritual).map(p=>p.name+' · '+p.spiritual).join(' / ')||'Recrutement à la prochaine journée. Une école peut accueillir un philosophe.'
  $('faithLog').textContent=v.events.slice(0,3).join(' / ')
 }
 $('religio').ontoggle=()=>{previous=null;update()}
 function justicePanel(locked){
  const j=S.justice,files=j.cases,open=files.filter(f=>!f.closed).length
  $('justiceTitle').textContent='Justitia · Justice et sécurité'+(open?' · '+open+' en cours':'')
  if(!$('justice').open)return
  const add=(parent,tag,text)=>{
   const el=document.createElement(tag);el.textContent=text;parent.append(el);return el
  }
  $('caseCount').textContent=files.length+' signalements · 30 jours'
  $('caseTotals').textContent=files.filter(f=>f.judge).length+' jugements · '+files.filter(f=>f.fine!=null).length+' condamnations · '+files.reduce((n,f)=>n+(f.fine||0),0)+' pièces'
  const g=$('caseGraph').getContext('2d')
  g.clearRect(0,0,300,65)
  for(const r of j.history){
   const x=290-10*(day()-r.day)
   g.fillStyle='#ffcb6e';g.fillRect(x,64,5,-15*r.crime)
   g.fillStyle='#78d9ec';g.fillRect(x+5,64,4,-15*r.verdicts)
  }
  const zones=$('caseZones');zones.replaceChildren()
  add(zones,'b','Signalements par zone')
  for(const [id,name] of Object.entries(Urbanus.zones)){
   const n=files.filter(f=>f.zone===id).length
   add(zones,'div',name+' · '+n).style.background='linear-gradient(to right,#975360 '+100*n/Math.max(1,files.length)+'%,#ffffff18 0)'
  }
  add(zones,'small','Fragilité sociale · '+(j.history.at(-1)?.pressure||0)+' %')
  const staff=S.people.filter(p=>p.legal).map(p=>p.name+' · '+p.legal)
  $('justiceTeam').textContent=(staff.join(' / ')||'Un tribunal alimenté recrute deux adultes disponibles au début de la journée.')+' · Détention '+S.people.filter(p=>p.custody).length+' / '+Justitia.sites(S,'Prison').length*6+' · Réinsertion '+S.people.filter(p=>p.rehab).length
  for(const b of $('penalCodes').children){
   b.disabled=locked||S.aetas.age<3
   b.setAttribute('aria-pressed',String(j.code===b.dataset.penal))
  }
  $('penalHint').textContent=S.aetas.age<3?'Disponible à l’âge Cité.':'Applicable aux prochains faits. '+({balance:'Prison en cas de récidive ou de corruption.',repair:'La réinsertion apporte deux points de métier.',strict:'Prison dès le premier délit si une place est libre.'})[j.code]
  const list=$('caseList'),scroll=list.scrollTop
  list.replaceChildren()
  if(!files.length)add(list,'small','Aucune affaire ces 30 derniers jours.')
  for(const f of files){
   const el=add(list,'article','')
   if(f.name){
    const b=add(el,'button',f.name)
    b.disabled=!S.people.some(v=>v.uid===f.uid)
    b.onclick=()=>{dialog.close();profile(f.uid)}
   }
   add(el,'b','J'+f.day+' · '+f.type+' · '+f.status)
   add(el,'small',Urbanus.zones[f.zone]+' · '+Justitia.codes[f.code].name+(f.proof!=null?' · '+f.proof+' indices':'')+(f.delay!=null?' · '+f.delay+' s':'')+(f.challenged?' · Identification contestée':'')+(f.judge?' · Juge '+f.judge+' · Défense '+f.lawyer:''))
  }
  list.scrollTop=scroll
  $('courtLog').textContent=j.log.slice(0,3).join(' / ')
 }
 $('justice').ontoggle=()=>{previous=null;update()}
 function decide(args){
  if(coop)online.enqueue({command:'politics',...args})
  else{
   const error=island.politics(args)
   if(error){$('politicalNotice').textContent=error;return}
   save();update()
  }
 }
 function politics(gov,locked){
  const data=gov.politics,adults=S.people.filter(p=>p.age>=18),list=island.candidates()
  const add=(parent,tag,text='')=>{
   const el=document.createElement(tag);el.textContent=text;parent.append(el);return el
  }
  $('politicalNotice').textContent=''
  $('opinionCount').textContent=adults.length+' adultes · Scrutin J'+gov.next
  $('platforms').replaceChildren()
  for(const party of Civitas.parties){
   const el=add($('platforms'),'article')
   el.style.setProperty('--party',party.color)
   const counts=party.laws.map(id=>adults.filter(p=>p.opinion===id).length)
   const total=counts[0]+counts[1],pct=Math.round(1000*total/Math.max(1,adults.length))/10
   add(el,'strong',party.name)
   add(el,'small',total+' sympathisant'+(total>1?'s':'')+' · '+pct.toLocaleString('fr-FR')+' %')
   add(add(el,'span'),'i').style.width=pct+'%'
   const v=list.find(v=>party.laws.includes(v.law))
   if(!v)continue
   add(el,'b',v.name)
   add(el,'small',Civitas.law(v.law).name)
   add(el,'small',v.meetings+' / 2 réunions')
   const held=data.campaign.at(-1)?.day===day()
   const b=add(el,'button',v.meetings>=2?'Campagne finie':held?'Disponible demain':'Tenir une réunion')
   b.disabled=locked||held||v.meetings>=2
   b.onclick=()=>decide({op:'meeting',uid:v.uid,law:v.law})
  }
  const poll=$('poll');poll.replaceChildren()
  const canvas=add(poll,'canvas');canvas.width=300;canvas.height=56
  const g=canvas.getContext('2d')
  for(const [i,r] of data.history.entries()){
   let y=56
   r.support.forEach((v,j)=>{
    const h=56*v/r.total
    g.fillStyle=Civitas.parties[j].color;g.fillRect(300-10*(data.history.length-i),y-h,9,h);y-=h
   })
  }
  add(poll,'small',data.history.length?'Soutien par parti · '+data.history.length+' j':'Premier bilan après le scrutin')
  const d=data.demand,queued=d&&gov.petition?.id===d.id
  $('citizenVoice').classList.toggle('march',!!d?.march)
  $('demandName').textContent=d?(queued?'Vote demain':d.march?'Manifestation':'Revendication')+' · '+Civitas.law(d.id).name:'Parole aux habitants'
  $('demandInfo').textContent=d?d.count+' soutiens · Depuis J'+d.since+' · '+(queued?'Audience accordée':d.march?'La confiance baisse chaque jour.':'Mobilisation possible au jour '+(d.since+2)+'.'):'Un tiers des adultes peut réclamer une loi. Après deux jours sans réponse, les soutiens manifestent.'
  const hear=$('hearing')
  hear.hidden=!d||!!queued;hear.disabled=locked||!!gov.petition
  hear.textContent=gov.petition?'Vote en attente':'Soumettre au vote'
  hear.onclick=()=>decide({op:'hear',law:d.id})
 }
 function open(){
  select(0);previous=null;dialog.showModal();dialog.scrollTop=0;update()
 }
 function update(){
  if(!dialog.open)return
  const gov=S.civitas,locked=coop&&(Ocean.readonly||accounts.user?.role==='visitor')
  const key=JSON.stringify([gov,locked,day(),S.people.length,S.religio.policy,S.religio.feast?.day,S.religio.events[0],S.wood,S.stone,S.justice.code,S.justice.seq,S.justice.log[0],S.uid])
  if(previous===key)return
  previous=key
  faithPanel(locked)
  justicePanel(locked)
  politics(gov,locked)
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
   fill.style.background=Civitas.bloc(row.law).color
   program.textContent=Civitas.bloc(row.law).name+' · '+(i?'Conseil':'Chef')+' · '+Civitas.law(row.law).name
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
  $('lastVote').textContent=vote?'Jour '+vote.day+' · '+(vote.citizens?'Audience':vote.player?'Pétition':'Conseil')+' · '+Civitas.law(vote.id).name+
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
