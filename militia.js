const Militia=(()=>{
 const corps=['Pavoisiers','Archers','Éclaireurs'],moves=['Boucliers','Volée','Charge']
 const goods={food:'vivres',wood:'bois',stone:'pierres'}
 let home,plan,target,member,recruit
 function banner(canvas,data){
  const prev=c
  canvas.width=300;canvas.height=103
  canvas.setAttribute('aria-label','Garnison · '+data.members.length+' gardes sur six')
  try{
   c=canvas.getContext('2d')
   const sky=c.createLinearGradient(0,0,0,85)
   sky.addColorStop(0,'#1c4963');sky.addColorStop(1,'#f3bf80')
   r(0,0,300,103,sky);oval(230,33,15,15,'#ffdb85')
   for(let x=0;x<300;x+=3)r(x,44+9*sin(x*.05)+6*cos(x*.11),3,36,'#416677')
   r(0,62,300,41,'#628b54');r(0,73,300,25,'#b9935b')
   for(let i=0;i<38;i++)r((i*71)%300,74+i%22,5,1,'#dbaf6d')
   for(const x of [2,276]){
    r(x,28,22,44,'#423d43');r(x+2,29,18,42,'#838389')
    for(let i=0;i<4;i++)r(x+i*6,24,4,8,'#aaa59a')
    r(x+9,38,4,12,'#423d43');r(x+11,5,1,20,dark)
    r(x+12,5,10,7,'#c24d34');r(x+12,7,5,3,gold)
   }
   for(let i=0;i<6;i++){
    const p=data.members[i],x=52+i*39
    oval(x,87,14,3,shade)
    if(!p){r(x-4,86,9,1,cream);continue}
    c.save();c.translate(x,86);c.scale(2,2)
    if(!p.ready)c.globalAlpha=.5
    human(0,0,i);soldier(0,0,p.unit,p.rank)
    c.restore()
   }
   r(35,6,171,19,'#153e4c')
   c.fillStyle='#ffebae';c.font='bold 11px Georgia'
   c.fillText('MILITIA   ·   JOUR '+data.day,44,19)
  }finally{c=prev}
 }
 function draw({root,element,m,name,entries,current,send}){
  const data=m.militia
  if(!data)return element('p','Lecture de la garnison…')
  if(!m.rules.defense)return element('p','Défense suspendue dans l’administration du monde.')
  if(home!==current.home){home=current.home;plan=[0,1,2];target=member=recruit=null}
  const desk=element('div',null,root);desk.className='warRoom'
  if(m.league?.support)element('small','Foedus II · Renfort allié actif, +1 par manche en mission.')
  const left=element('div',null,desk),right=element('div',null,desk)
  const title=(box,text)=>element('h3',text,box)
  const note=(box,text)=>element('small',text,box)
  const card=(box,text)=>{
   const el=element('article',null,box)
   element('strong',text,el)
   return el
  }
  function button(box,label,action,disabled=false){
   const b=element('button',label,box)
   b.disabled=!current.writable||disabled
   b.onclick=()=>{b.disabled=true;send(action())}
   return b
  }
  const action=(box,label,kind,values,off)=>button(box,label,()=>({op:'militia',kind,...values()}),off)
  function pick(box,label,options,selected,onchange){
   const sel=element('select',null,box)
   sel.setAttribute('aria-label',label)
   for(const [id,title] of options)sel.add(new Option(title,id))
   if(options.some(([k])=>k===selected))sel.value=selected
   sel.onchange=()=>onchange(sel.value)
   return sel
  }
  const ready=data.members.some(p=>p.ready)
  banner(element('canvas',null,left),data)
  title(left,'Garnison · '+data.members.length+'/6 · Défense '+m.power)
  if(current.writable)note(left,Math.floor(S.food)+' vivres · '+S.wood+' bois · '+S.stone+' pierres')
  if(!m.plans[1].built){
   const box=card(left,'Caserne · 20 habitants et jour 12')
   button(box,'Construire · 16 bois et 5 pierres',()=>({op:'build',index:1}))
  }else if(current.writable&&data.members.length<6){
   const pool=S.people.filter(p=>p.age>=18&&p.age<65&&!p.guard&&!p.voyaging&&!p.custody)
   if(pool.length){
    const box=card(left,'Recrutement')
    const who=pick(box,'Nouvelle recrue',pool.map(p=>[p.uid,p.name+' · '+p.age+' ans']),recruit,v=>recruit=+v)
    button(box,'Recruter · 5 vivres',()=>({op:'recruit',uid:+who.value,expected:false}))
   }else note(left,'Aucun adulte disponible de 18 à 64 ans.')
  }
  if(data.members.length){
   const box=card(left,'Affectation')
   const who=pick(box,'Garde',data.members.map(p=>[p.uid,p.name+' · '+['Recrue','Rang II','Vétéran'][p.rank]]),member,v=>{member=+v;refresh()})
   const detail=element('span',null,box);detail.className='unitCommands'
   function refresh(){
    detail.replaceChildren()
    const p=data.members.find(v=>v.uid===+who.value)
    const unit=pick(detail,'Corps',corps.map((v,i)=>[i,v]),p.unit,()=>{})
    action(detail,'Affecter','unit',()=>({uid:p.uid,unit:+unit.value}),!p.ready)
    action(detail,'Former · 3 vivres et 2 bois','drill',()=>({uid:p.uid}),!p.ready||p.rank>=2)
    button(detail,'Libérer',()=>({op:'recruit',uid:p.uid,expected:true}))
    if(!p.ready)note(detail,'Indisponible pour les opérations.')
   }
   refresh()
  }
  note(left,'Les gardes gagnent un point de défense par entraînement. Chaque corps renforce une tactique.')
  const last=data.entries[0]
  if(last){
   const box=element('div',null,left);box.className='report'
   element('b','J'+last.day+' · '+last.title+' · '+['Repli','Égalité','Victoire'][last.result+1],box)
   for(const r of last.rounds){
    const line=element('div',null,box)
    element('small',moves[r.move],line)
    element('b',r.us+' – '+r.them,line)
    element('small',moves[r.opponent],line)
   }
   if(last.reward)note(box,'Butin · +'+last.reward.qty+' '+goods[last.reward.good])
   note(box,'Tes ordres à gauche · '+data.wins+(data.wins>1?' victoires':' victoire')+' au total')
  }
  title(right,'Ordres de bataille')
  note(right,corps.map((v,i)=>v+' '+data.force[i]).join(' · '))
  const orders=element('div',null,right);orders.className='orders'
  for(let i=0;i<3;i++){
   const label='Manche '+(i+1)
   pick(element('label',label,orders),label,moves.map((v,k)=>[k,v]),plan[i],v=>plan[i]=+v)
  }
  note(right,'Les boucliers arrêtent la volée, la volée brise la charge et la charge déborde les boucliers. L’avantage vaut 4 points. Le plus de manches gagnées l’emporte.')
  if(data.options.missions){
   title(right,'Défendre l’île')
   note(right,'Une tentative par mission et par jour. Conserve deux jours de vivres. La tour de garde révèle le deuxième ordre adverse.')
   for(const [index,v] of data.missions.entries()){
    const box=card(right,v.name)
    action(box,v.done?'Terminée':'Engager · 3 vivres','mission',()=>({index,day:data.day,plan:[...plan]}),!ready||v.done).className='primary'
    element('span','Force '+v.strength+' · '+[0,1,2].map(i=>moves[v.intel[i]]||'?').join(' → ')+' · Gain '+v.qty+' '+goods[v.good],box)
   }
  }
  title(right,'Défis amicaux')
  if(!data.options.duels)note(right,'Les duels sont désactivés dans ce monde.')
  else{
   note(right,'Trois ordres secrets, sans perte de troupes ni de ressources. Les défis expirent après trois jours de l’île qui les envoie.')
   for(const o of data.offers){
    const incoming=o.to===home,box=card(right,(incoming?'Défi de ':'En attente · ')+name(incoming?o.from:o.to))
    if(incoming)action(box,'Accepter avec ces ordres','accept',()=>({id:o.id,plan:[...plan]}),!ready)
    action(box,incoming?'Refuser':'Annuler','cancel',()=>({id:o.id}))
   }
   const choices=entries.filter(v=>v.id!==home&&v.id!=='port'&&v.id!=='reef'&&!v.nation&&v.rate)
   if(choices.length&&!data.offers.some(o=>o.from===home)){
    const box=element('article',null,right)
    const dest=pick(box,'Adversaire',choices.map(v=>[v.id,v.name]),target,v=>target=v)
    action(box,'Envoyer un défi','challenge',()=>({to:dest.value,plan:[...plan]}),!ready)
   }
  }
  if(data.entries.length>1){
   const history=element('details',null,right)
   element('summary','Bilans précédents',history)
   for(const h of data.entries.slice(1))note(history,'J'+h.day+' · '+h.title+' · '+['Repli','Égalité','Victoire'][h.result+1]+' · '+h.rounds.map(r=>r.us+'–'+r.them).join(' / '))
  }
 }
 return {draw}
})()
