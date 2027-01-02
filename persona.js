const Persona=(()=>{
 const held=new Set(),directions={z:[0,-1],w:[0,-1],arrowup:[0,-1],s:[0,1],arrowdown:[0,1],q:[-1,0],a:[-1,0],arrowleft:[-1,0],d:[1,0],arrowright:[1,0]}
 let lastFairNotice,state=null,stamp='',next=0,previousView
 const player=()=>state&&S.people.find(v=>v.uid===state.uid)
 function enter(h){
  const before=state
  state=h
  if(h?.uid===before?.uid)return
  $('persona').hidden=!h
  document.body.classList.toggle('playing',!!h)
  held.clear();stamp=''
  select(0);toggleVillage(false)
  Life.close()
  if(h){
   previousView={camX,camY,z};z=innerWidth<600?3:2.45
   if(!coop&&!rate)speed(1)
   const prev=c
   c=$('heroPortrait').getContext('2d')
   c.clearRect(0,0,24,24);human(12,21,player().id,0,false,player().look);c=prev
   resize()
  }else if(before){$('missions').close();({camX,camY,z}=previousView);resize()}
 }
 function send(op,params={}){
  const a={command:'persona',uid:state?.uid,op,...params}
  if(coop)return online.enqueue(a)
  const error=island.control('solo',a)
  if(error&&$('innBook').open)$('innNotice').textContent=error
  else if(error&&$('kitchen').open)$('kitchenNotice').textContent=error
  else if(error&&$('shops').open)$('shopNotice').textContent=error
  else if(error&&$('fairBook').open)$('fairNotice').textContent=error
  else if(error&&$('lifeBook').open)Life.error(error)
  else if(error&&$('missions').open)$('bookStatus').textContent=error
  else if(error)toast(error)
  update()
 }
 function go(p){
  const friend=drawnPeople.find(v=>v.uid!==state.uid&&distance(p,{x:v.x,y:v.y-7})<8)
  const o=hit(p)
  send('walk',friend?{talk:friend.uid}:o?{site:o.id}:p)
 }
 function interior(o,p){
  const guestRoom=Hospitium.roomOf(S.inns?.[o.id],p)
  if(guestRoom){
   $('roomName').textContent=guestRoom.name+' · départ jour '+guestRoom.stay.until
   Lounge.paint($('inside'),guestRoom,false,[{...p,x:state.room?.x??120,y:state.room?.y??91}]);return
  }
  if(o.type==='Maison'&&state.domus){
   $('roomName').textContent=(o.id===p.home?'Chez moi':'En visite')+' · '+(state.domus.nursery?'Chambre des enfants':'Pièce de vie')
   Lounge.paint($('inside'),Domus.room(S,o.id),state.domus.nursery,Lounge.occupants(p,state));return
  }
  $('roomName').textContent=o.id===p.home?'Chez '+p.name:o.type
  const prev=c
  c=$('inside').getContext('2d')
  try{
   r(0,0,240,112,'#412f34')
   r(5,5,230,102,'#996247')
   for(let i=0;i<15;i++)r(7+i*15,6,14,47,i%2?'#cf9162':'#cd8957')
   for(let y=56;y<107;y+=6)for(let x=y%12?5:-14;x<235;x+=38)r(Math.max(5,x),y,Math.min(x+37,235)-Math.max(5,x),5,y%12?'#c38755':'#bc794e')
   for(const x of [6,78,156,228])r(x,4,6,51,'#623a2b')
   for(const x of [25,177]){
    r(x,13,35,29,dark);r(x+3,16,29,23,'#91e0e0')
    r(x+4,32,28,7,'#79b961');r(x+16,15,3,25,wood);r(x+2,24,31,2,wood)
    r(x-3,40,41,4,wood)
   }
   r(91,13,58,40,dark);r(95,15,50,37,'#676061')
   r(101,28,38,25,dark);oval(120,46,12,6,'#e7652d');oval(119,44,5,6,gold)
   r(88,10,64,5,wood)
   r(84,69,72,29,'#67352b');r(86,70,68,26,'#bc5130');r(89,72,62,22,'#ecc273');r(91,74,58,18,'#206864')
   if(['Maison','Auberge','Hôtel'].includes(o.type)){
    r(15,57,51,27,dark);r(17,55,47,24,cream);r(30,55,34,24,'#398695');r(19,58,8,17,'#fff7dd')
   }else{
    human(45,63,3);r(14,62,60,17,dark);r(16,65,56,11,wood);r(12,59,64,6,'#df9f55')
    for(let i=0;i<5;i++)oval(23+i*10,57,4,4,i%2?'#c8492f':gold)
   }
   r(173,59,47,22,dark);r(171,57,51,17,'#e7ab65')
   for(const x of [180,195,210]){oval(x,65,6,3,cream);oval(x,65,3,2,'#b85331')}
   human(Math.round(state.room?.x??120),Math.round(state.room?.y??86),p.id,0,false,p.look)
  }finally{c=prev}
 }
 let bookStamp=''
 const goods={food:'Vivres',wood:'Bois',stone:'Pierre',fish:'Pêche',sail:'Navigation'}
 function book(){
  const p=player(),h=state
  if(!p||!$('missions').open)return
  const a=p.adventure
  const signature=JSON.stringify([h.offers,a,p.bag,p.coins,h.inside])
  if(signature===bookStamp)return
  bookStamp=signature
  const add=(parent,tag,text)=>{
   const el=document.createElement(tag);el.textContent=text;parent.append(el);return el
  }
  const action=(parent,text,fn)=>{const b=add(parent,'button',text);b.onclick=fn}
  $('bookTitle').textContent='Adventura · '+p.name
  $('reputation').textContent=(a.rep>=20?'Pilier du village':a.rep>=8?'Citoyen estimé':'Apprenti')+' · Réputation '+a.rep+' · '+a.completed+' contrats remplis · '+p.coins+' pièces'
  $('materials').textContent='Dans le sac · '+p.bag.wood+' bois · '+p.bag.stone+' pierre · '+p.bag.food+' vivres'
  for(const id of ['kit','contracts','talents'])$(id).replaceChildren()
  for(const [k,label] of Object.entries(goods)){
   const box=add($('talents'),'div',label)
   add(box,'b','Niv. '+(1+Math.floor(a.xp[k]/3)))
   const bar=add(box,'progress','');bar.max=3;bar.value=a.xp[k]%3
   bar.title=a.xp[k]+' actions'
  }
  for(const j of a.job?[a.job]:h.offers){
   const el=add($('contracts'),'article','')
   const text=add(el,'div',(j.group==='town'?'Village':j.place)+' · '+goods[j.key]+' × '+j.qty)
   add(text,'small','Livrer '+(j.group==='town'?'chez toi':'au commerce')+(j.fee?' · '+j.fee+' pièces':' · bénévolat')+' · +'+(j.group==='town'?3:2)+' réputation')
   if(a.job){
    add(text,'small','En cours · '+Math.min(j.qty,p.bag[j.key])+' / '+j.qty+' dans le sac')
    action(el,'Abandonner',()=>send('cancel'))
   }else action(el,'Accepter',()=>send('accept',{place:j.place,good:j.key}))
  }
  if(!a.job&&!h.offers.length)add($('contracts'),'p','Aucune offre disponible. Reviens demain.')
  for(const [item,label,cost] of [['axe','Hache','2 bois · 1 pierre'],['pick','Pioche','1 bois · 2 pierres'],['rod','Canne à pêche','1 bois'],['coat','Veste de travail','4 pièces en boutique']]){
   const el=add($('kit'),'article',''),equipped=a.gear.includes(item)
   const text=add(el,'div',label)
   add(text,'small',equipped?item==='rod'?'Pêche au rivage':item==='coat'?'Énergie économisée':'Récolte améliorée':cost)
   if(equipped)add(el,'b','Équipé')
   else action(el,item==='coat'?'Acheter':'Fabriquer',()=>send('craft',{item}))
  }
  $('bookStatus').textContent=a.job?'Ferme le carnet et choisis Trouver ou Aller livrer.':'Chaque série de trois actions fait progresser une compétence.'
 }
 $('openBook').onclick=()=>{bookStamp='';$('missions').showModal();book();$('missions').scrollTop=0}
 $('closeBook').onclick=()=>$('missions').close()
 $('inside').onclick=e=>{
  if(!state?.inside||state.trip)return
  const box=e.currentTarget.getBoundingClientRect()
  send('room',{x:Math.round((e.clientX-box.left)*240/box.width),y:Math.round((e.clientY-box.top)*112/box.height)})
 }
 function voyage(p,t){
  const prev=c
  c=$('inside').getContext('2d')
  $('roomName').textContent=(t.route==='reef'?'Récif de granit':'Crique aux poissons')+' · '+Math.round(t.progress*100)+' %'
  try{
   r(0,0,240,112,'#ffe7a4');oval(155,30,18,18,'#ffb44d')
   r(0,36,240,76,'#1986a0')
   for(let i=0;i<42;i++)r((i*37+240-Math.floor(t.progress*120))%240,39+i*17%70,9,1,i%3?'#5acac0':'#bdebe2')
   oval(218,48,35,13,'#ffe392');oval(223,40,29,12,'#8dc453')
   if(t.route==='reef'){rock(217,41);rock(205,46)}else tree(217,39)
   const x=22+Math.round(168*Math.sin(Math.PI*t.progress)),y=78+Math.round(5*Math.sin(20*t.progress))
   ship(x,y,'#b75126');human(x-7,y-3,p.id,0,false,p.look)
  }finally{c=prev}
 }
 function update(){
  if(!coop)enter(island.persona('solo'))
  const p=player()
  if(!p)return
  const h=state,b=p.bag,a=p.adventure
  book()
  if($('fairBook').open&&h.notice&&h.notice!==lastFairNotice)$('fairNotice').textContent=h.notice
  if($('shops').open&&h.notice&&h.notice!==lastFairNotice)$('shopNotice').textContent=h.notice
  if($('kitchen').open&&h.notice&&h.notice!==lastFairNotice)$('kitchenNotice').textContent=h.notice
  if($('innBook').open&&h.notice&&h.notice!==lastFairNotice)$('innNotice').textContent=h.notice
  lastFairNotice=h.notice
  Life.update(p,h)
  $('heroName').textContent=p.name+' · '+p.job
  $('heroLife').textContent='Énergie '+Math.round(p.energy)+' % · Faim '+Math.round(p.hunger)+' % · '+p.coins+' pièces'
  $('heroPack').textContent='Sac '+(b.food+b.wood+b.stone)+'/12 · '+b.food+' vivres · '+b.wood+' bois · '+b.stone+' pierre'
  $('heroNotice').textContent=S.people.some(v=>v.proposal?.to===p.uid&&v.proposal.until>day())?'Demande reçue · Ma vie → Famille':h.notice
  const o=S.objects.find(v=>v.id===h.site)
  if(h.trip)voyage(p,h.trip)
  else if(h.inside&&o)interior(o,p)
  const key=[p.tour?.done,p.tour?.name,S.inns?.[h.inside]?.id,Hospitium.roomOf(S.inns?.[h.inside],p)?.stay.until,S.fair?.day,h.domus?.invitation?.from,h.domus?.nursery,S.domus?.[h.inside]?.version,p.home,!!h.trip,a.gear.length,a.job?.place,a.job?.key,a.errand?.uid,a.sailed,a.fished,day(),h.uid,h.inside,h.site,h.talk,!!h.goal,!!o,S.objects.length,b.food,S.market.prices.food,S.market.prices.wood,S.market.prices.stone].join('/')
  if(stamp===key)return
  stamp=key
  const row=$('heroActions')
  row.replaceChildren()
  function btn(label,fn){
   const el=document.createElement('button')
   el.textContent=label;el.onclick=fn;row.append(el)
  }
  $('room').hidden=!h.trip&&!(h.inside&&o)
  if(h.trip)return
  if(!h.goal&&p.tour){
   const next=p.tour.stops[p.tour.done]
   if(S.objects.some(o=>o.id===next.id))btn('Étape '+(p.tour.done+1)+' · '+next.label,()=>send('walk',{site:next.id}))
  }
  if(!h.goal)btn('Séjours',()=>StayView.open())
  if(!h.goal)btn('Cuisine',()=>Kitchen.open())
  if(!h.goal)btn('Boutiques',()=>Shops.open())
  if(S.fair&&!h.goal)btn('Foire',()=>FairView.open())
  if(h.domus?.invitation&&!h.goal){
   const {from}=h.domus.invitation
   btn((h.domus.invitation.dinner?'Dîner chez ':'Visiter ')+S.people.find(v=>v.uid===from)?.name,()=>send('domus',{kind:'accept',from}))
   btn('Refuser la visite',()=>send('domus',{kind:'decline',from}))
  }
  if(h.goal)btn('Arrêter',()=>send('outside'))
  else if(h.inside&&o){
   if(o.id===p.home||['Marché','Boutique'].includes(o.type))btn('Atelier',()=>Life.open(false,8))
   if(o.id===p.home)btn('Domus',()=>Life.open(false,7))
   if(S.domus?.[o.id]?.expanded)btn(h.domus.nursery?'Pièce de vie':'Chambre des enfants',()=>send('domus',{kind:'room'}))
   if(a.job&&(a.job.group==='town'?o.id===p.home:a.job.place===o.type))btn('Livrer la commande',()=>send('deliver'))
   if(o.type==='Port'&&a.sailed!==day()){
    btn('Crique · 1 vivre',()=>send('sail',{route:'cove'}))
    btn('Récif · 1 vivre',()=>send('sail',{route:'reef'}))
   }
   if(S.inns?.[o.id]){
    if(Hospitium.roomOf(S.inns[o.id],p))btn('Dormir',()=>send('rest'))
    else btn('Réception',()=>StayView.open(o.id))
   }else if(o.id===p.home||o.type==='Auberge'||o.type==='Hôtel')btn(o.id===p.home?'Se reposer':'Nuitée · 2 pièces',()=>send('rest'))
   if(o.type==='Marché'){
    for(const [good,label] of Object.entries({food:'Vivres',wood:'Bois',stone:'Pierre'})){
     for(const op of ['sell','buy'])btn((op==='sell'?'Vendre ':'Acheter ')+label+' · '+S.market.prices[good]+' p.',()=>send(op,{good}))
    }
   }
   if(['Maison','Entrepôt','Marché'].includes(o.type))btn('Déposer au village',()=>send('give'))
   btn('Sortir',()=>send('outside'))
  }else if(h.talk){
   if(a.errand?.uid===h.talk)btn('Rendre service',()=>send('assist'))
   for(const [topic,label] of [['mood','Ça va ?'],['job','Ton travail ?'],['village','Le village ?']])btn(label,()=>send('chat',{topic}))
   btn('Au revoir',()=>send('outside'))
  }else{
   if(o)btn('Travailler',()=>send('work'))
   const closest=list=>list.sort((a,b)=>distance(a,p)-distance(b,p))[0]
   if(a.errand){
    const q=a.errand
    if(b[q.good])btn('Rejoindre le voisin',()=>send('walk',{talk:q.uid}))
    else btn('Chercher · '+goods[q.good],()=>{
     const site=closest(S.objects.filter(v=>v.type===({food:'Champ',wood:'Forêt',stone:'Rocher'})[q.good]&&v.ready<=S.time&&island.reachable(v)&&!S.people.some(w=>w.target===v.id)))
     if(site)send('walk',{site:site.id});else toast('Aucun site prêt. Essaie le marché.')
    })
   }
   if(a.job){
    const j=a.job
    if(b[j.key]>=j.qty){
     const dest=S.objects.find(v=>j.group==='town'?v.id===p.home:v.type===j.place)
     if(dest)btn('Aller livrer',()=>send('walk',{site:dest.id}))
    }else btn('Trouver · '+goods[j.key],()=>{
     const site=closest(S.objects.filter(v=>v.type===({food:'Champ',wood:'Forêt',stone:'Rocher'})[j.key]&&v.ready<=S.time&&island.reachable(v)&&!S.people.some(q=>q.target===v.id)))
     if(site)send('walk',{site:site.id});else toast('Aucun site prêt. Essaie le marché.')
    })
   }
   if(a.gear.includes('rod')&&a.fished!==day())btn('Pêcher',()=>send('fish'))
   for(const name of ['Port','Boutique']){
    const site=S.objects.find(v=>v.type===name)
    if(site)btn(name,()=>send('walk',{site:site.id}))
   }
   btn('Chez moi',()=>send('walk',{site:p.home}))
   btn('Récolter',()=>{
    const site=closest(S.objects.filter(v=>['Champ','Forêt','Rocher'].includes(v.type)&&v.ready<=S.time&&island.reachable(v)&&!S.people.some(q=>q.target===v.id)))
    if(site)send('walk',{site:site.id});else toast('Aucune ressource disponible.')
   })
   btn('Parler',()=>{
    const v=closest(S.people.filter(v=>v!==p&&v.task!=='Dort à la maison'))
    if(v)send('walk',{talk:v.uid});else toast('Tout le monde dort.')
   })
   const market=S.objects.find(v=>v.type==='Marché')
   if(market)btn('Marché',()=>send('walk',{site:market.id}))
  }
  if(b.food)btn('Manger',()=>send('eat'))
 }
 function keys(now){
  if(!state||!held.size||now<next)return
  next=now+155
  const p=player()
  if(!p)return
  let x=0,y=0
  for(const key of held){x+=directions[key][0];y+=directions[key][1]}
  if(state.inside&&state.room){
   if(!state.trip)send('room',{x:Math.round(state.room.x+Math.sign(x)*26),y:Math.round(state.room.y+Math.sign(y)*10)})
   return
  }
  if(x||y)send('walk',{x:Math.round(p.x+Math.sign(x)*10),y:Math.round(p.y+Math.sign(y)*10)})
 }
 window.addEventListener('keydown',e=>{
  if(e.target.matches('input,textarea,select')||!state||e.ctrlKey||e.altKey||e.metaKey||document.querySelector('dialog[open]'))return
  const k=e.key.toLowerCase()
  if(k==='escape'){e.preventDefault();send(state.inside||state.talk?'outside':'leave');return}
  if(!Object.hasOwn(directions,k))return
  e.preventDefault()
  if(!e.repeat){held.add(k);next=0;keys(performance.now())}
 })
 window.addEventListener('keyup',e=>held.delete(e.key.toLowerCase()))
 window.addEventListener('blur',()=>held.clear())
 $('civilMode').onclick=()=>send('leave')
 return {go,keys,update,send,play:uid=>send('play',{uid}),receive:enter,get seat(){return state},get reserved(){return state?.reserved||[]},get active(){return !!state},get player(){return player()},get goal(){return state?.goal}}
})()
