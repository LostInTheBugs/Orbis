const Viae=(()=>{
 let requested='',section='Ports',port='',recipient='',draft='',owner=''
 const short=k=>k.split('/')[1]+' · '+k.slice(0,8)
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
  if(requested){section=requested;requested=''}
  const run=(op,args={})=>Societas.travel(op,args)
  const nav=add(body,'article')
  for(const s of ['Ports','Colonies','Courrier','Guildes du monde'])btn(nav,s,()=>{section=s;body.replaceChildren();draw(d,ui)},s===section)
  if(v.landed)result(v.cancelled?'Port fermé. Cargaison restituée.':'De retour chez toi ! Tu peux reprendre ton personnage.')
  if(section==='Colonies'){
   title('Colonia · administration')
   note('Pour établir un village, rejoins ton avant-poste dans Ports et accueille huit colons. Le gouverneur apporte chaque jour un bois, une pierre ou un vivre selon son métier.')
   if(!v.colonies?.length)note('Aucune colonie rattachée à ton île.')
   for(const b of v.colonies||[]){
    title(b.name+' · '+(b.independent?'Indépendante':b.request?'Indépendance demandée':'Jour '+b.day))
    row(b.population+' habitants · '+b.families+' couples · '+b.treasury+' pièces',b.food+' vivres · '+b.wood+' bois · '+b.stone+' pierres')
    const manage=(kind,value)=>run('province',{to:b.id,kind,value})
    const gov=b.candidates.find(([id])=>id===b.governor)?.[1]||'À nommer'
    if(!b.owner||b.independent||!b.enabled){
     row('Gouverneur · '+gov,b.independent?'La colonie décide désormais seule.':'Gestion réservée au propriétaire de l’île mère active.')
     continue
    }
    const box=row('Gouverneur',gov)
    const sel=pick(box,b.candidates,'Gouverneur')
    sel.value=b.governor
    btn(box,'Nommer',()=>manage('governor',+sel.value))
    const tax=row('Impôt · '+b.tax+' %',b.paid+' pièces reçues · '+b.aid+' redistribuées')
    const rate=pick(tax,[0,5,10,20].map(n=>[n,n+' %']),'Taux colonial')
    rate.value=b.tax
    btn(tax,'Appliquer',()=>manage('tax',+rate.value))
    note('Tous les trois jours, seule la trésorerie excédant 20 pièces et deux pièces par habitant est imposée. Jusqu’à la moitié aide les adultes ayant moins de cinq pièces. À 20 %, une revendication peut survenir dès le jour 15.')
    const convoy=row('Convois automatiques',b.eta?'16 vivres attendus le jour '+b.eta:'En cas de pénurie, envoi de 16 vivres en conservant deux jours de réserves.')
    btn(convoy,b.auto?'Suspendre':'Activer',()=>manage('convoy',!b.auto))
    if(b.request)note('La colonie réclame son indépendance. Les contributions sont suspendues.')
    if(b.release)btn(body,'Reconnaître l’indépendance',()=>{if(confirm('Rendre '+b.name+' définitivement indépendante ?'))manage('independence')})
   }
   return
  }
  if(section==='Courrier'){
   title('Courrier maritime')
   note('Les courriers transitent et restent en clair sur le coordinateur. Seuls les deux correspondants peuvent les lire en jeu.')
   const contacts=new Set(d.remote.flatMap(n=>n.players.map(([name])=>n.id+'/'+name)))
   for(const p of d.contacts||[])if(!p.blocked)contacts.add(v.me.split('/')[0]+'/'+p.name)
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
    else if(m.chart&&!m.read&&!blocked)btn(line,'Ajouter à ma carte',()=>run('readMap',{id:m.id}))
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
  title(t?t.hero+' · '+(ports.find(p=>p.port===t.port)?.name||'Port hors ligne'):'Terrarum · carte du monde')
  const select=pick(body,ports.map(p=>[p.port,p.name+' · '+p.port.slice(0,8)+' · '+p.seconds+' s'+(p.visit?'':' · fermé')]),'Port')
  select.value=port;select.disabled=!!t
  const choose=k=>{if(!t){port=k;body.replaceChildren();draw(d,ui)}}
  select.onchange=()=>choose(select.value)
  const canvas=add(body,'canvas'),bar=add(body,'article')
  Terrarum.chart(canvas,v,ports,dest,choose,bar,btn)
  if(Number.isFinite(dest.x)){
   const detail=dest.fog?'Navigue à proximité pour découvrir le territoire.':(Terra.layouts[dest.layout]||'Île')+(dest.habitats?.length?' · '+dest.habitats.map(k=>Terra.labels[k]).join(' / '):'')+' · '+dest.climate+' · '+labels[dest.resource]+' · '+dest.pop+' hab.'
   row(dest.name+' · '+dest.miles+' milles · '+dest.seconds+' s',detail+' · '+Math.abs(dest.x)+(dest.x<0?' O':' E')+' / '+Math.abs(dest.y)+(dest.y>0?' S':' N'))
  }
  if(!t&&v.survey&&dest.port!==v.origin){
   const {rules,left,last}=v.survey
   const box=row('Exploratio · Capitainerie',left?'En mer · '+Math.ceil(left)+' s':last||'Le relevé dévoile les terres voisines, même sans débarquer.')
   if(!left){
    if(rules.range&&dest.miles>rules.range)add(box,'small','Hors de portée · '+rules.range+' milles maximum')
    else for(const safe of [false,true]){
     const q=Exploratio.plan(dest.miles,safe,rules)
     btn(box,(safe?'Prudent':'Direct')+' · '+q.food+' vivres, '+q.wood+' bois · '+q.risk+' % de tempête',()=>run('surveyPort',{port,safe}))
    }
   }
  }else if(!t&&v.canRename&&!v.survey)note('Pour envoyer un équipage, construis une capitainerie dans Maris.')
  if(!t&&!dest.fog){
   const contacts=new Set(d.remote.flatMap(n=>n.players.map(([name])=>n.id+'/'+name)))
   for(const p of d.contacts||[])if(!p.blocked)contacts.add(v.me.split('/')[0]+'/'+p.name)
   for(const m of v.letters)contacts.add(m.from===v.me?m.to:m.from)
   contacts.delete(v.me)
   if(contacts.size){
    const box=row('Partager la carte · '+dest.name,'Le destinataire pourra la consulter dans Courrier.')
    const who=pick(box,[...contacts].map(k=>[k,short(k)]),'Destinataire de la carte')
    btn(box,'Envoyer la carte',()=>{recipient=who.value;section='Courrier';run('shareMap',{to:recipient,port})})
   }
  }
  if(!t&&v.canRename)btn(bar,'Renommer mon île',()=>{
   const title=prompt('Nom de ton île',ports.find(p=>p.port===v.origin)?.name||'')
   if(title)run('rename',{title})
  })
  const cargo=b=>Object.entries(labels).map(([k,name])=>name+' '+b[k]).join(' · ')
  if(!t){
   if(dest.frontier)note(dest.village?'Village fondé par '+short(dest.founder):dest.founder?'Avant-poste fondé par '+short(dest.founder):'Récif libre · embarque 2 bois et 1 pierre pour fonder un avant-poste.')
   if(!h)note('Incarne un habitant pour embarquer. Les ports publics et les îles avec auberge peuvent accueillir les voyageurs.')
   else if(dest.visit){
    const box=row(h.name+' · '+h.coins+' pièces',cargo(h.bag))
    add(box,'span','Pièces à emporter')
    const coins=input(box,'Bourse','number',Math.min(1000,h.coins));coins.min=0;coins.value=Math.min(10,h.coins)
    btn(box,'Embarquer',()=>{if(confirm('Partir pour '+dest.name+' avec tout le sac et '+coins.value+' pièces ?'))run('depart',{uid:h.uid,coins:+coins.value,port})},true)
    note('Traversée de '+dest.seconds+' secondes. Reviens dans Viae pour gérer ton escale et récupérer ton personnage au retour.')
   }else note('Ce port est fermé aux visites.')
   for(const g of v.guests.filter(g=>g.port===port))row(g.hero,short(g.who))
   return
  }
  const box=row(t.hero+' · '+t.coins+' pièces',cargo(t.bag))
  if(t.back)return note('Retour en mer · '+Math.max(0,Math.ceil((t.back-v.stamp)/1000))+' s')
  btn(box,'Rentrer',()=>run('return'))
  if(t.arrive>v.stamp)return note('Traversée · '+Math.ceil((t.arrive-v.stamp)/1000)+' s')
  title('Escale · '+v.guests.filter(g=>g.port===t.port).length+' voyageur(s)')
  if(dest.frontier){
   if(dest.village)note('Village · fondé par '+short(dest.founder))
   else if(dest.founder){
    note('Avant-poste fondé par '+short(dest.founder))
    if(dest.founder===v.me&&!v.colonies?.some(b=>b.reef===dest.port))btn(body,'Accueillir huit colons',()=>{
     if(confirm('Transformer cet avant-poste en village permanent ?'))run('populate',{port:dest.port})
    },true)
   }
   else btn(body,'Fonder un avant-poste · 2 bois et 1 pierre',()=>{
    const title=prompt('Nom de l’avant-poste')
    if(title)run('settle',{title})
   })
  }
  if(dest.shore&&dest.visit){
   note('Touche le sol pour marcher. Ton personnage porte un anneau doré. Éloigne-toi du quai pour récolter une ressource par escale.')
   Terrarum.village(add(body,'canvas'),dest,t,v,run)
   if(!t.gathered)btn(body,'Récolter · '+labels[dest.resource],()=>run('gather'))
   else note('Récolte embarquée · '+labels[t.gathered])
  }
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
 return {draw,open(name){requested=name},clear(){draft=''}}
})()
