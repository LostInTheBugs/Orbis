const Viae=(()=>{
 let section='Ports',port='',recipient='',draft='',owner=''
 const short=k=>k.split('/')[1]+' · '+k.slice(0,8)
 function chart(canvas,ports,selected,trip,stamp,choose){
  const g=canvas.getContext('2d'),colors=['','#65d5ca','#ffdf94','#9bc849','#4e973e','#e7ad61','#f7fcff','#788f44','#6e7995']
  const rows=Math.ceil(ports.length/3)
  canvas.width=360;canvas.height=rows*79+36
  const water=g.createLinearGradient(0,0,0,canvas.height)
  water.addColorStop(0,'#176585');water.addColorStop(1,'#299fa9')
  g.fillStyle=water;g.fillRect(0,0,360,canvas.height)
  for(let i=0;i<rows*65;i++){
   g.fillStyle='#b9ffff44';g.fillRect(i*71%360,i*i*7%canvas.height,3+i%6,1)
  }
  g.textAlign='center';g.font='bold 10px Trebuchet MS'
  for(const [j,p] of ports.entries()){
   const x=j%3*120+60,y=Math.floor(j/3)*79+30
   if(p.port===selected){
    g.strokeStyle='#ffdf86';g.lineWidth=1.5;g.beginPath();g.roundRect(x-56,y-26,112,72,8);g.stroke()
    g.fillStyle='#ffda65';g.fillRect(x-3,y-19,2,17);g.fillRect(x-1,y-19,10,6)
   }
   for(let i=0;i<p.shore.length;i++){
    const c=colors[+p.shore[i]]
    if(c){g.fillStyle=c;g.fillRect(x-36+i%36*2,y-20+Math.floor(i/36)*2,2,2)}
   }
   g.fillStyle=p.visit?'#fff5ce':'#c6e5ea';g.fillText(p.name,x,y+29,103)
   g.font='9px Trebuchet MS';g.fillText(p.port.slice(0,6)+' · '+(p.visit?p.pop+' hab.':'fermé'),x,y+40)
   g.font='bold 10px Trebuchet MS'
  }
  canvas.onclick=e=>{
   const rect=canvas.getBoundingClientRect()
   const j=Math.floor((e.clientX-rect.left)*3/rect.width)+3*Math.floor((e.clientY-rect.top)*canvas.height/rect.height/79)
   if(ports[j])choose(ports[j].port)
  }
  const y=canvas.height-12
  g.strokeStyle='#c9f5e1';g.setLineDash([3,5]);g.beginPath();g.moveTo(20,y);g.lineTo(340,y);g.stroke()
  const start=performance.now()
  function frame(){
   if(!canvas.isConnected)return
   const elapsed=stamp+performance.now()-start
   const f=trip?Math.max(0,Math.min(1,1-((trip.back||trip.arrive)-elapsed)/15000)):0
   const x=Math.round(20+320*(trip?.back?1-f:f))
   g.fillStyle=water;g.fillRect(0,y-21,360,33);g.stroke()
   g.fillStyle='#633930';g.fillRect(x-10,y,21,3);g.fillRect(x-8,y+3,17,3);g.fillRect(x,y-16,2,16)
   g.fillStyle='#ffdf86';g.fillRect(x+2,y-16,6,3)
   g.fillStyle='#fff7da'
   for(let i=0;i<11;i++)g.fillRect(x-1-i*.65,y-12+i,1+i*.65,1)
   if(trip&&f<1)requestAnimationFrame(frame)
  }
  frame()
 }
 function explore(canvas,t,shore,run){
  canvas.width=288;canvas.height=160
  const g=canvas.getContext('2d')
  g.fillStyle='#267f99';g.fillRect(0,0,288,160)
  const palette=['','#65d5ca','#ffdf94','#9bc849','#4e973e','#e7ad61','#f7fcff','#788f44','#6e7995']
  for(let i=0;i<shore.length;i++){
   const x=i%36*8,y=Math.floor(i/36)*8
   if(+shore[i]){g.fillStyle=palette[+shore[i]];g.fillRect(x,y,8,8)}
   else if(i%7===1){g.fillStyle='#91e0dc';g.fillRect(x,y+5,6,1)}
  }
  for(const [j,n] of t.points.entries()){
   const x=n%36*8+4,y=Math.floor(n/36)*8+4
   g.beginPath();g.arc(x,y,9,0,Math.PI*2);g.fillStyle=j===t.step?'#ffd464':j<t.step?'#165952':'#fff4d8';g.fill()
   g.strokeStyle='#4b3224';g.stroke();g.fillStyle=j<t.step?'white':'#482f29';g.textAlign='center';g.font='bold 11px Trebuchet MS'
   g.fillText(j<t.step?'✓':j+1,x,y+4)
  }
  const point=t.points[t.step]
  canvas.onclick=e=>{
   const rect=canvas.getBoundingClientRect()
   if(Math.hypot((e.clientX-rect.left)*288/rect.width-(point%36*8+4),(e.clientY-rect.top)*160/rect.height-(Math.floor(point/36)*8+4))<15)run('mission',{kind:'scout',point})
  }
 }
 function draw(d,ui){
  const {body,add,title,note,row,btn,input,pick,labels,result}=ui
  const v=d.viae,h=d.hero,t=v.trip
  if(owner!==v.me){owner=v.me;section='Ports';recipient=draft=port=''}
  const run=(op,args={})=>Societas.travel(op,args)
  const nav=add(body,'article')
  for(const s of ['Ports','Courrier','Guildes du monde'])btn(nav,s,()=>{section=s;body.replaceChildren();draw(d,ui)},s===section)
  if(v.landed)result(v.cancelled?'Port fermé. Cargaison restituée.':'De retour chez toi ! Tu peux reprendre ton personnage.')
  if(section==='Courrier'){
   title('Courrier entre serveurs')
   note('Les courriers transitent et restent en clair sur le coordinateur. Seuls les deux correspondants peuvent les lire en jeu.')
   const contacts=new Set(d.remote.flatMap(n=>n.players.map(([name])=>n.id+'/'+name)))
   for(const m of v.letters)contacts.add(m.from===v.me?m.to:m.from)
   if(!contacts.size)return note('Aucun correspondant distant pour le moment.')
   if(!contacts.has(recipient)){recipient=[...contacts][0];draft=''}
   const dest=pick(body,[...contacts].map(k=>[k,short(k)]),'Correspondant')
   dest.value=recipient
   dest.onchange=()=>{recipient=dest.value;draft='';body.replaceChildren();draw(d,ui)}
   const blocked=v.blocked.includes(recipient)
   btn(body,blocked?'Débloquer':'Bloquer',()=>run('block',{to:recipient,enabled:!blocked}))
   const thread=add(body,'div');thread.className='mail'
   for(const m of v.letters.filter(m=>[m.to,m.from].includes(recipient))){
    const line=add(thread,'article', (m.from===v.me?'Moi':short(m.from))+' · '+m.text)
    if(m.from===v.me)line.className='me'
   }
   thread.scrollTop=thread.scrollHeight
   if(blocked)return
   const form=add(body,'form'),text=input(form,'Courrier privé')
   text.value=draft;text.oninput=()=>{draft=text.value}
   add(form,'button','Envoyer').className='primary'
   form.onsubmit=e=>{e.preventDefault();run('message',{to:recipient,text:text.value})}
   return
  }
  if(section==='Guildes du monde'){
   title('Compagnies maritimes')
   note('Tes missions terminées à l’escale comptent pour ta compagnie. Tu peux conserver ta guilde locale.')
   const mine=v.clubs.find(c=>c.members.includes(v.me))
   if(!mine){
    const box=add(body,'form'),name=input(box,'Nom de la compagnie','text',30)
    add(box,'button','Fonder').className='primary'
    box.onsubmit=e=>{e.preventDefault();run('found',{title:name.value})}
   }
   for(const c of v.clubs){
    const box=row(c.title+' · '+c.missions+' missions',c.members.map(short).join(', '))
    if(!mine)btn(box,'Rejoindre',()=>run('join',{club:c.id}))
    if(mine===c)btn(box,'Quitter',()=>run('leave'))
   }
   return
  }
  const ports=v.ports.slice()
  if(t&&!ports.some(p=>p.port===t.port))ports.unshift({name:'Port hors ligne',port:t.port,shore:'',visit:false})
  if(!ports.length)return note('Aucun port disponible.')
  if(t)port=t.port
  if(!ports.some(p=>p.port===port))port=(ports.find(p=>p.visit&&!p.port.startsWith(v.me.split('/')[0]+'/'))||ports.find(p=>p.visit)||ports[0]).port
  const dest=ports.find(p=>p.port===port)
  title(t?t.hero+' · '+(ports.find(p=>p.port===t.port)?.name||'Port hors ligne'):'Carte des escales')
  const select=pick(body,ports.map(p=>[p.port,p.name+' · '+p.port.slice(0,8)+(p.visit?'':' · fermé')]),'Port')
  select.value=port;select.disabled=!!t
  const choose=k=>{if(!t){port=k;body.replaceChildren();draw(d,ui)}}
  select.onchange=()=>choose(select.value)
  const start=Math.floor(ports.indexOf(dest)/9)*9
  chart(add(body,'canvas'),ports.slice(start,start+9),port,t,v.stamp,choose)
  const cargo=b=>Object.entries(labels).map(([k,name])=>name+' '+b[k]).join(' · ')
  if(!t){
   if(!h)note('Incarne un habitant pour embarquer. Les ports publics et les îles avec auberge peuvent accueillir les voyageurs.')
   else if(dest.visit){
    const box=row(h.name+' · '+h.coins+' pièces',cargo(h.bag))
    add(box,'span','Pièces à emporter')
    const coins=input(box,'Bourse','number',Math.min(1000,h.coins));coins.min=0;coins.value=Math.min(10,h.coins)
    btn(box,'Embarquer',()=>{if(confirm('Partir pour '+dest.name+' avec tout le sac et '+coins.value+' pièces ?'))run('depart',{uid:h.uid,coins:+coins.value,port})},true)
    note('Traversée de 15 secondes. Reviens dans Viae pour gérer ton escale et récupérer ton personnage au retour.')
   }else note('Ce port est fermé aux visites.')
   for(const g of v.guests.filter(g=>g.port===port))row(g.hero,short(g.who))
   return
  }
  const box=row(t.hero+' · '+t.coins+' pièces',cargo(t.bag))
  if(t.back)return note('Retour en mer · '+Math.max(0,Math.ceil((t.back-v.stamp)/1000))+' s')
  btn(box,'Rentrer',()=>run('return'))
  if(t.arrive>v.stamp)return note('Traversée · '+Math.ceil((t.arrive-v.stamp)/1000)+' s')
  title('Escale · '+v.guests.filter(g=>g.port===t.port).length+' voyageur(s)')
  if(!t.inn)btn(body,'Auberge · 1 pièce',()=>run('inn'))
  else note('Chambre réservée pour cette escale.')
  if(!t.mission){
   if(t.inn){
    note('Exploration · touche les trois balises dans l’ordre pour gagner 3 pièces.')
    explore(add(body,'canvas'),t,dest.shore,run)
    btn(body,'Relever la balise '+(t.step+1)+'/3',()=>run('mission',{kind:'scout',point:t.points[t.step]}))
   }
   if(t.bag.wood>=2&&!t.offer)btn(body,'Livrer 2 bois · +6 pièces',()=>run('mission',{kind:'freight'}))
   note('Une mission par escale. Réserve une chambre pour explorer ou apporte deux bois pour le chantier naval.')
  }else note('Mission accomplie !')
  title('Marché du quai')
  const available=Object.keys(labels).filter(k=>t.bag[k])
  if(t.offer)btn(body,'Retirer mon offre · '+labels[t.offer.good]+' · '+t.offer.price+' pièces',()=>run('withdraw'))
  else if(available.length){
   const form=add(body,'article'),good=pick(form,available.map(k=>[k,labels[k]]),'Produit')
   add(form,'span','Prix')
   const price=input(form,'Prix','number',100)
   btn(form,'Vendre une unité',()=>run('offer',{good:good.value,price:+price.value}))
  }
  for(const g of v.guests.filter(g=>g.port===t.port&&g.who!==v.me)){
   const box=row(g.hero,short(g.who))
   if(g.offer)btn(box,'Acheter · '+labels[g.offer.good]+' · '+g.offer.price+' pièces',()=>run('buy',{offer:g.offer.id}))
  }
 }
 return {draw,clear(){draft=''}}
})()
