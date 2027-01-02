const Life=(()=>{
 const modal=$('lifeBook'),body=$('lifeBody'),tabs=[...$('lifeTabs').children]
 let creating,tab,stamp,preview,portraitStamp,reserved=[]
 const el=(parent,tag,text,cls)=>{
  const e=document.createElement(tag);parent.append(e)
  if(text!=null)e.textContent=text
  if(cls)e.className=cls
  return e
 }
 function card(title,wide=false){
  const box=el(body,'article',null,wide?'wide':'')
  el(box,'h3',title);return box
 }
 function line(box,key,value){
  const e=el(box,'div',key,'line');el(e,'b',value)
 }
 const note=(box,text)=>el(box,'p',text)
 function button(box,label,action,off=false,primary=false){
  const b=el(box,'button',label,primary?'primary':'');b.disabled=off;b.onclick=action;return b
 }
 function pick(box,label,options,value){
  const node=el(el(box,'label',label),'select')
  for(const [id,title] of options)node.add(new Option(title,id))
  if(value!=null)node.value=value
  return node
 }
 const error=text=>$('lifeStatus').textContent=text
 function send(op,args={}){
  error('');Persona.send(op,args)
  if(!coop)save()
 }
 function paintHero(p){
  const key=JSON.stringify([p.uid,p.look])
  if(key===portraitStamp)return
  portraitStamp=key
  const prev=c
  try{c=$('heroPortrait').getContext('2d');c.clearRect(0,0,24,24);human(12,21,p.id,0,false,p.look)}finally{c=prev}
 }
 function portrait(p,look){
  const prev=c
  try{
   c=$('lifeArt').getContext('2d')
   const sky=c.createLinearGradient(0,0,0,55)
   sky.addColorStop(0,'#37899f');sky.addColorStop(1,'#ffdea3')
   r(0,0,96,74,sky);oval(75,16,9,9,'#ffeb9c')
   oval(17,17,14,2,'#ffedcb');oval(24,15,8,2,'#ffedcb')
   r(0,42,96,32,'#3f98a2')
   for(let i=0;i<20;i++)r(i*43%96,43+i*7%14,6,1,'#8dccbf')
   oval(10,48,20,11,'#327869');oval(77,55,15,4,'#ffda88')
   oval(45,76,71,22,'#76a849');oval(48,66,34,6,'#efbf71')
   tree(11,63);r(84,26,1,39,'#683c35');r(85,26,10,7,'#b64430');r(86,28,5,2,'#ffdf75')
   c.save();c.translate(48,64);c.scale(3,3);human(0,0,p?.id??S.people.length,0,false,look);c.restore()
  }finally{c=prev}
 }
 function identity(p){
  const box=card(creating?'Arrivée au village':'Identité')
  const name=el(el(box,'label','Prénom'),'input')
  name.maxLength=18;name.value=p?.name.replace(/ [0-9]+$/,'')||'';name.placeholder='Ton prénom';name.disabled=!!p?.look
  let job
  if(creating){
   job=pick(box,'Premier métier',Career.jobs.map(j=>[j,j]))
   note(box,'18 ans · 12 vivres pour le voyage. Il faut une place libre et deux jours de réserves.')
   line(box,'Places libres',Math.max(0,island.capacity()-S.people.length))
   line(box,'Vivres disponibles',S.food+' / '+(12+2*S.people.length)+' requis')
  }else{
   line(box,'Âge',p.age+' ans');line(box,'Profession',p.job)
   line(box,'Réputation',p.adventure.rep)
   note(box,p.look?'Tu peux modifier ta tenue à tout moment.':'Le premier enregistrement fixe ton prénom. Tu gardes tes liens familiaux.')
  }
  const dresser=card('Apparence')
  function swatches(label,key,colors,names){
   el(dresser,'b',label)
   const row=el(dresser,'div',null,'palette')
   const choose=idx=>{
    preview[key]=idx
    ;[...row.children].forEach((b,i)=>{b.setAttribute('aria-pressed',idx===i);b.textContent=idx===i?'✓':''})
    portrait(p,preview)
   }
   colors.forEach((v,i)=>{
    const b=button(row,'',()=>choose(i));b.className='swatch';b.style.background=v
    b.setAttribute('aria-label',label+' · '+names[i])
   })
   choose(preview[key])
  }
  swatches('Tunique','color',Career.colors,['Brique','Azur','Prune','Safran','Jade','Marine'])
  swatches('Cheveux','hair',Career.hair,['Brun','Roux','Noir','Blond','Argent'])
  const hat=pick(dresser,'Coiffe',[[0,'Sans coiffe'],[1,'Chapeau de paille'],[2,'Casquette']],preview.hat)
  hat.onchange=()=>{preview.hat=+hat.value;portrait(p,preview)}
  button(dresser,creating?'Créer et incarner':'Enregistrer le portrait',()=>{
   const args={...preview,name:name.value.trim(),job:job?.value}
   if(!creating)return send('customize',args)
   const action={command:'persona',op:'createHero',...args}
   if(coop){error('Arrivée en attente…');online.enqueue(action);return}
   const issue=island.control('solo',action)
   if(issue)return error(issue)
   save();Persona.update()
  },false,true)
 }
 function profession(p,a){
  const box=card(p.job)
  const prog=el(box,'progress');prog.max=10;prog.value=p.skill>=30?10:p.skill%10
  line(box,'Savoir-faire',p.skill)
  line(box,'Prime de métier','+'+Math.min(3,Math.floor(p.skill/10))+' p.')
  note(box,'La prime augmente tous les 10 points, jusqu’à 3 pièces par jour sur un emploi ordinaire.')
  button(box,a.lesson===day()?'Leçon suivie':'Leçon · 2 pièces',()=>send('lesson'),a.lesson===day()||p.energy<10||p.coins<2,true)
  note(box,'Une leçon par jour · 10 énergie pour 2 points.')
  const panel=card('Reconversion')
  if(!Career.jobs.includes(p.job))return note(panel,'Termine ton affectation spécialisée avant de changer de métier.')
  const job=pick(panel,'Nouveau métier',Career.jobs.filter(j=>j!==p.job).map(j=>[j,j+' · '+(a.levels?.[j]||0)+' pts']))
  note(panel,'Ton savoir-faire est conservé séparément pour chaque métier. Une reconversion par jour.')
  button(panel,'Changer · 3 pièces',()=>send('profession',{job:job.value}),a.changed===day()||p.coins<3)
 }
 function budget(p,a){
  const box=card('Bourse · '+p.coins+' pièces')
  line(box,'Dernier salaire',p.salary||0);line(box,'Impôt',p.tax||0);line(box,'Loyer payé',p.rent||0)
  line(box,'Dont épargne',p.savings||0)
  const pct=pick(box,'Épargne quotidienne',[0,30,60,90].map(n=>[n,n+' %']),a.percent??60)
  button(box,'Régler l’épargne',()=>send('saving',{percent:+pct.value}),false,true)
  note(box,(S.objects.some(o=>o.type==='Banque')?'Banque ouverte.':'En attente d’une banque.')+' Le taux s’applique au solde au-delà de 6 pièces. L’épargne reste disponible.')
  const log=card('Sept derniers jours')
  note(log,'Solde et variation depuis le relevé précédent, achats et revenus compris.')
  for(const row of a.ledger||[])line(log,'Jour '+row.day,row.coins+' p. ('+(row.delta>0?'+':'')+row.delta+')')
  if(!a.ledger?.length)note(log,'Premier relevé demain.')
 }
 function housing(p){
  const box=card('Maison №'+p.home)
  const own=S.market.owners[p.home]===p.uid
  note(box,own?'Tu es propriétaire.':p.lease?.until>day()?'Bail jusqu’au jour '+p.lease.until+'.':'Logement partagé.')
  note(box,'Tu disposes de '+p.coins+' pièces. Un bail de sept jours coûte 3 pièces.')
  const other=card('Logements disponibles')
  if(p.deed===p.home)return note(other,'Ton acte de propriété protège ce logement.')
  const counts=new Map()
  for(const v of S.people)counts.set(v.home,(counts.get(v.home)||0)+1)
  const homes=island.houses().filter(h=>!S.market.owners[h.id]&&(h.id===p.home||(counts.get(h.id)||0)<island.beds(h.id))&&!S.people.some(v=>v!==p&&v.lease?.house===h.id&&v.lease.until>day()))
  if(!homes.length)return note(other,'Aucun logement libre pour le moment.')
  const sel=pick(other,'Adresse',homes.map(h=>[h.id,'Maison №'+h.id+(p.home===h.id?' · chez toi':'')]),homes.some(h=>h.id===p.home)?p.home:null)
  const actions=el(other,'div')
  sel.onchange=()=>{
   actions.replaceChildren()
   const house=+sel.value,price=Aqua.price(S,house)
   button(actions,'Louer · 3 pièces',()=>send('rent',{house}),p.coins<3||p.lease?.until>day(),true)
   button(actions,'Acheter · '+price+' pièces',()=>{if(confirm('Acheter cette maison pour '+price+' pièces ?'))send('buyHouse',{house,price})},p.coins<price||Object.values(S.market.owners).includes(p.uid))
  };sel.onchange()
 }
 function neighbors(p,a){
  const box=card('Service du jour')
  const q=a.errand||Career.request(S,p,day()),who=q&&S.people.find(v=>v.uid===q.uid)
  if(who){
   note(box,who.name+' · '+who.job)
   note(box,'« Peux-tu m’apporter '+({food:'un vivre',wood:'un bois',stone:'une pierre'}[q.good])+' pour le village ? »')
   note(box,'+12 de lien · +3 de réputation')
   if(!a.errand)button(box,'Accepter la demande',()=>send('errand',{target:q.uid,good:q.good,day:q.day}),false,true)
   else button(box,p.bag[q.good]?'Rejoindre '+who.name:'Retour à la récolte',()=>{close();if(p.bag[q.good])send('walk',{talk:q.uid})},false,true)
  }else note(box,a.errand?'Voisin indisponible.':'Aucune demande disponible. Reviens demain.')
  if(a.errand)button(box,'Abandonner la demande',()=>send('dropErrand'))
  const friends=card('Mes relations')
  line(friends,'Services rendus',a.favors||0)
  const list=S.people.filter(v=>p.bonds[v.uid]).sort((a,b)=>p.bonds[b.uid]-p.bonds[a.uid])
  for(const v of list.slice(0,8))line(friends,v.name+' · '+v.job,p.bonds[v.uid])
  if(!list.length)note(friends,'Parle aux habitants ou rends-leur service pour créer des liens.')
 }
 function politics(p,a){
  const council=S.civitas,box=card(council.chief===p.uid?'Chef du village':council.council.includes(p.uid)?'Membre du conseil':'Vie publique')
  const list=island.candidates(),me=list.find(v=>v.uid===p.uid)
  note(box,'Scrutin au jour '+council.next+' · Réputation '+a.rep)
  if(!council.slate&&!council.politics.declared?.[p.uid]){
   const law=pick(box,'Programme',Civitas.laws.map(v=>[v.id,v.name]))
   button(box,'Déclarer ma candidature',()=>send('stand',{law:law.value}),a.rep<8,false)
   note(box,'8 points de réputation requis. Une réunion ou un premier vote fige la liste.')
  }else note(box,me?'Programme · '+Civitas.law(me.law).name:'Les candidatures sont closes.')
  if(me)button(box,'Tenir une réunion',()=>send('rally',{law:me.law}),me.meetings>=2,true)
  const ballot=card('Candidats')
  if(!list.length)note(ballot,'Il faut trois adultes.')
  for(const v of list){
   line(ballot,v.name,Civitas.law(v.law).name)
   if(!council.choices?.[p.uid]&&!council.voted?.includes(coop?accounts.user?.name:'solo'))
    button(ballot,'Voter pour '+v.name,()=>{if(confirm('Confirmer ton vote pour '+v.name+' ?'))send('ballot',{candidate:v.uid})})
   else if(council.choices?.[p.uid]===v.uid)note(ballot,'Ton choix')
  }
 }
 function family(p){
  Kinship.draw({p,reserved,el,note,card,button,pick,line,send,refresh:()=>render(Persona.player)})
 }
 let currentSeat
 function domus(p){
  Furnish.draw({p,h:currentSeat,el,note,card,button,pick,line,send,refresh:()=>render(Persona.player),close})
 }
 function workshop(p){
  Atelier.draw({p,h:currentSeat,reserved,el,note,card,button,pick,line,send,refresh:()=>render(Persona.player),close})
 }
 function render(p){
  $('lifeHead').querySelector('small').textContent=tab===8?'OFFICINA':tab===7?'DOMUS':tab===6?'FAMILIA':'PERSONA II'
  body.replaceChildren()
  tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===tab))
  ;[identity,profession,budget,housing,neighbors,politics,family,domus,workshop][tab](p,p?.adventure)
 }
 function update(p,h){
  paintHero(p)
  currentSeat=h;reserved=h.reserved||[]
  if(!modal.open||creating)return
  const a=p.adventure
  const key=JSON.stringify([tab,tab===8?Atelier.signature(p,h,reserved):null,tab===7?[p.bag,h.inside,!!h.goal,h.domus?.nursery,h.domus?.others,h.domus?.guests,S.domus?.[p.home]?.version,S.market.owners[p.home]]:null,tab===6?Kinship.signature(p,reserved):null,day(),p.name,p.job,p.skill,p.coins,p.home,p.look,a,h.notice,S.civitas.slate,S.civitas.politics.declared,S.civitas.choices])
  if(key===stamp)return
  stamp=key
  $('lifeTitle').textContent=p.name
  $('lifeSummary').textContent=p.job+' · '+p.coins+' pièces · Réputation '+a.rep
  if(tab!==0){portrait(p,p.look);render(p)}else if(p.look)body.querySelector('input').disabled=true
  error(h.notice)
 }
 function close(){modal.close()}
 function open(create=false,start=0){
  Kinship.reset();Furnish.reset();Atelier.reset();creating=create;tab=start;stamp=''
  const p=create?null:Persona.player
  if(!create&&!p)return
  preview={...(p?.look||{color:4,hair:0,hat:1})}
  $('lifeTitle').textContent=create?'Créer mon personnage':p.name
  $('lifeSummary').textContent=create?'Un nouvel habitant sur ton île':p.job+' · '+p.coins+' pièces · Réputation '+p.adventure.rep
  $('lifeTabs').hidden=create
  error('');modal.showModal();if(tab&&currentSeat)update(p,currentSeat);else render(p);modal.scrollTop=0
 }
 tabs.forEach((b,i)=>b.onclick=()=>{tab=i;error('');stamp='';if(tab)update(Persona.player,currentSeat);else{render(Persona.player);portrait(Persona.player,preview)}})
 $('lifeClose').onclick=close
 $('lifeOpen').onclick=()=>{$('missions').close();open()}
 $('heroName').onclick=()=>open()
 $('heroName').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}}
 return {open,close,error,update}
})()
