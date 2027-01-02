const StayView=(()=>{
 const H=Hospitium,E=Emporium,O=Officina,modal=$('innBook'),body=$('innBody')
 let tab,stamp,focusSite,room,draft
 function node(parent,tag,text,cls){
  const n=document.createElement(tag);parent.append(n)
  if(text!=null)n.textContent=text
  if(cls)n.className=cls
  return n
 }
 function card(title,wide=false){
  const b=node(body,'section',null,wide?'wide':'')
  node(b,'h3',title);return b
 }
 function note(b,t){return node(b,'p',t)}
 function btn(b,t,fn,off=false,primary=false){
  const e=node(b,'button',t,primary?'primary':'');e.onclick=fn;e.disabled=off;return e
 }
 function pick(b,title,options,value){
  const e=node(b,'select');e.setAttribute('aria-label',title)
  for(const [id,label] of options)e.add(new Option(label,id))
  if(value!=null)e.value=value
  return e
 }

 function itinerary(box,ids,done=0){
  const c=node(box,'canvas',null,'itinerary'),g=c.getContext('2d')
  c.width=600;c.height=210;c.setAttribute('role','img')
  const stops=ids.map(id=>S.objects.find(o=>o.id===id)).filter(Boolean)
  const title=stops.map((o,i)=>(i+1)+' · '+o.type).join('   →   ')
  c.setAttribute('aria-label',title||'Carte de l’île')
  const xs=stops.map(o=>o.x),ys=stops.map(o=>o.y)
  const left=Math.min(...xs),top=Math.min(...ys),w=Math.max(...xs)-left,h=Math.max(...ys)-top
  const k=stops.length?Math.min(3,498/(w||1),134/(h||1)):0.58
  const x0=stops.length?300-(left+w/2)*k:114,y0=stops.length?105-(top+h/2)*k:0
  g.fillStyle='#4599ac';g.fillRect(0,0,600,210)
  g.imageSmoothingEnabled=false;g.drawImage(land,x0,y0,640*k,360*k)
  g.fillStyle='#13393935';g.fillRect(0,0,600,210)
  const pins=[]
  for(const o of stops){
   const x=o.x*k+x0,y=o.y*k+y0
   let px=x,py=y
   for(let j=0;j<90&&pins.some(v=>Math.hypot(v.x-px,v.y-py)<35);j++){
    px=x+Math.sin(j*2.4)*Math.sqrt(j+1)*11;py=y+Math.cos(j*2.4)*Math.sqrt(j+1)*11
    px=Math.max(20,Math.min(580,px));py=Math.max(20,Math.min(190,py))
   }
   pins.push({x:px,y:py,tx:x,ty:y})
  }
  g.beginPath();for(const v of pins)g.lineTo(v.x,v.y)
  g.lineJoin='round';g.lineWidth=7;g.strokeStyle='#143d42';g.stroke()
  g.setLineDash([6,4]);g.lineWidth=3;g.strokeStyle='#ffecb6';g.stroke();g.setLineDash([])
  for(const [i,v] of pins.entries()){
   g.beginPath();g.moveTo(v.tx,v.ty);g.lineTo(v.x,v.y);g.stroke()
   g.beginPath();g.arc(v.x,v.y,15,0,Math.PI*2);g.fillStyle=i<done?'#147064':'#a83922';g.fill();g.stroke()
   g.fillStyle='#fff9dc';g.font='bold 17px sans-serif';g.textAlign='center';g.fillText(i<done?'✓':i+1,v.x,v.y+6)
  }
  if(title)node(box,'p',title,'routeLine')
 }
 function open(site){
  draft=null
  const b=H.mine(S,Persona.player)
  tab=b&&(!site||site===b.site)?1:0;room=0;focusSite=site;stamp=''
  $('innNotice').textContent='';modal.showModal();update();modal.scrollTop=0
 }
 const stars=b=>b.ratings?'★ '+H.rating(b)+' / 5 · '+b.ratings+' avis':'Sans avis'
 function picture(b,r){
  const c=node(b,'canvas',null,'room');c.width=240;c.height=112;Lounge.paint(c,r,false)
 }
 function update(){
  if(!modal.open)return
  const p=Persona.player,b=H.mine(S,p),all=H.all(S),d=E.day(S)
  if(!b&&tab<4||!p&&tab===5)tab=0
  const key=JSON.stringify([tab,room,d,p?.uid,p?.coins,p?.energy<4,p?.workshop,p?.kitchen?.dishes,p?.lastStay,S.inns,S.objects.length,p?.tour,p?.passport,tab===4?S.travellers?.map(v=>[v.id,v.tour?.done,v.leaving]):null,tab===2||tab===4?Persona.reserved:null])
  if(key===stamp)return
  stamp=key
  const nav=$('innTabs');nav.replaceChildren();body.replaceChildren()
  modal.querySelector('small').textContent=tab>=4?'PEREGRINATIO':'HOSPITIUM'
  $('innTitle').textContent=(tab===4?'Circuits de l’île':tab===5?'Carnet de '+p.name:tab?b.name:'Auberges et hôtels')+(p?' · '+p.coins+' pièces':'')
  function send(kind,args={},inn=b){
   $('innNotice').textContent=''
   Persona.send('inn',{kind,site:inn?.site,inn:inn?.id,room,...args})
   if(!coop){save();update()}
  }
  function go(i){tab=i;stamp='';update();modal.scrollTop=0}
  ;['Séjours','Chambres','Service','Bilan','Circuits','Carnet'].forEach((t,i)=>{
   if(!i||b||i===4||i===5&&p)btn(nav,t,()=>go(i),false,i===tab)
  })
  if(tab===4){
   const routes=all.filter(v=>v.route)
   if(!routes.length)note(card('Balades sur l’île',true),'Un hôtelier peut publier un circuit de deux à cinq lieux. Les balades sont gratuites et accessibles sans réservation.')
   for(const v of routes){
    const a=card(v.route.name+' · '+v.name,true)
    if(H.ready(S,v)){
     itinerary(a,v.route.steps)
     note(a,v.guided?'Guide des voyageurs · '+S.people.find(q=>q.uid===v.guide.uid)?.name:'Visite libre')
     if(!p)note(a,'Incarne un adulte pour commencer la visite.')
     else if(p.tour)btn(a,'Ouvrir mon carnet',()=>go(5),false,true)
     else btn(a,'Commencer la visite',()=>send('start',{version:v.route.version},v),false,true)
    }else note(a,'Circuit interrompu. Un lieu a disparu.')
   }
   if(!b)return
   const edit=card('Tracer un circuit',true),places=H.places(S)
   if(places.length<2)note(edit,'Construis deux lieux à visiter, par exemple un moulin et un marché.')
   else{
    draft??={name:b.route?.name||'Les chemins du village',steps:b.route?.steps.slice()||places.slice(0,2).map(o=>o.id)}
    const name=node(edit,'input');name.value=draft.name;name.maxLength=28;name.setAttribute('aria-label','Nom du circuit')
    name.oninput=()=>draft.name=name.value
    const list=node(edit,'div',null,'routeStops')
    const options=[[0,'Sans étape'],...places.map(o=>[o.id,o.type+' n° '+o.id])]
    for(let i=0;i<5;i++){
     const field=node(list,'label',i+1+' ')
     const e=pick(field,'Étape '+(i+1),options,draft.steps[i]||0)
     e.onchange=()=>draft.steps[i]=+e.value
    }
    btn(edit,'Publier le circuit',()=>send('route',{name:draft.name,steps:draft.steps.filter(Boolean)}),false,true)
    note(edit,'Choisis de deux à cinq lieux différents dans l’ordre de visite. Les circuits déjà commencés gardent leur itinéraire.')
   }
   const team=card('Guide touristique')
   note(team,'Le guide organise le parcours des nouveaux voyageurs de l’hôtel. Chaque visite terminée peut rapporter jusqu’à trois pièces de pourboire.')
   if(b.guide)note(team,S.people.find(v=>v.uid===b.guide.uid)?.name+' · '+(b.guided?'En service':'Indisponible')+' jusqu’au jour '+(b.guide.until-1)+' inclus')
   else{
    const list=S.people.filter(v=>!Persona.reserved.includes(v.uid)&&E.eligible(S,v))
    if(list.length){
     const who=pick(team,'Guide',list.map(v=>[v.uid,v.name+' · '+v.job]))
     btn(team,'Engager · 3 jours · 6 pièces',()=>send('hire',{role:'guide',target:+who.value}),p.coins<6,true)
    }else note(team,'Aucun guide disponible.')
   }
   const log=card('Excursions des voyageurs')
   note(log,(b.tours||0)+' visites terminées · '+(b.tips||0)+' pièces reçues')
   for(const v of S.travellers||[])if(v.tour?.inn===b.id&&!v.leaving)note(log,v.name+' · '+v.tour.name+' · '+v.tour.done+'/'+v.tour.stops.length)
   for(const x of b.excursions||[])note(log,'J'+x.day+' · '+x.name+' de '+x.origin+' · '+x.route+' avec '+x.guide+' · +'+x.tip)
   return
  }
  if(tab===5){
   const t=p.tour
   if(t){
    const a=card(t.name+' · '+t.done+'/'+t.stops.length,true)
    const next=t.stops[t.done]
    itinerary(a,t.stops.map(x=>x.id),t.done)
    if(S.objects.some(o=>o.id===next.id))btn(a,'Rejoindre · '+next.label,()=>{modal.close();Persona.send('walk',{site:next.id})},false,true)
    else note(a,'Le prochain lieu a disparu. Quitte cette visite pour en choisir une autre.')
    btn(a,'Quitter la visite',()=>{if(confirm('Abandonner ce circuit et ses tampons en cours ?'))send('cancelTour')})
    note(a,'Entre dans chaque lieu dans l’ordre pour recevoir son tampon.')
    for(const x of t.stops)if(x.day)node(a,'span',x.label+' · J'+x.day,'postmark')
   }else btn(card('Carnet de voyage',true),'Choisir un circuit',()=>go(4),false,true)
   for(const v of p.passport||[]){
    const a=card(v.name)
    note(a,'Du jour '+v.start+' au jour '+v.end)
    for(const x of v.stops)node(a,'span',x.label+' · J'+x.day,'postmark')
   }
   note(card('Souvenirs de l’île',true),'Le carnet conserve les douze dernières visites terminées de ce personnage.')
   return
  }

  if(!tab){
   const current=p&&all.find(v=>H.roomOf(v,p))
   if(current){
    const r=H.roomOf(current,p),a=card('Ma chambre · '+r.name,true)
    note(a,current.name+' · Départ au jour '+r.stay.until+' · '+r.stay.meals+' petits-déjeuners reçus')
    btn(a,'Rejoindre ma chambre',()=>{modal.close();Persona.send('walk',{site:current.site})},false,true)
   }
   const last=p?.lastStay
   if(last&&S.inns?.[last.site]?.id===last.inn){
    const a=card('Évaluer mon séjour · '+last.name,true)
    for(let i=1;i<=5;i++)btn(a,i+' ★',()=>send('review',{stars:i},S.inns[last.site]))
   }
   if(!b){
    const a=card(p?'Devenir hôtelier':'Le registre des séjours',true)
    const sites=H.sites(S).sort((a,b)=>Number(b.id===focusSite)-Number(a.id===focusSite))
    if(!p)note(a,'Incarne un adulte pour réserver une chambre ou gérer un établissement.')
    if(!sites.length)note(a,'Aucun bâtiment libre. Construis une auberge ou un hôtel pour ouvrir des chambres.')
    else if(p){
     const site=pick(a,'Local',sites.map(o=>[o.id,o.type+' n° '+o.id+' · '+(o.type==='Hôtel'?4:2)+' chambres']))
     btn(a,'Ouvrir · 18 pièces',()=>send('open',{site:+site.value}),p.coins<18,true)
    }
   }
   for(const inn of all.sort((a,b)=>Number(b.site===focusSite)-Number(a.site===focusSite))){
    const a=card(inn.name+' · '+(inn.open?'Accueil ouvert':'Accueil fermé'),true)
    note(a,stars(inn)+' · '+inn.food.reduce((n,x)=>n+x.left,0)+' petits-déjeuners en réserve')
    if(inn.reviews.length){
     const box=node(a,'details');node(box,'summary','Derniers avis')
     for(const v of inn.reviews)note(box,v.name+' · '+'★'.repeat(v.stars)+' · '+v.text)
    }
    inn.rooms.forEach((r,i)=>{
     const q=card(r.name+' · '+r.rate+' pièces / nuit')
     picture(q,r);note(q,'Confort '+H.comfort(r)+'/5 · '+(r.stay?'Occupée jusqu’au jour '+r.stay.until:r.dirty?'Ménage en attente':'Libre'))
     if(!r.stay&&!r.dirty&&inn.open&&p&&inn!==b&&!current){
      const nights=pick(q,'Durée',[1,2,3,4,5].map(n=>[n,n+' nuit'+(n>1?'s':'')+' · '+r.rate*n+' pièces']))
      const book=btn(q,'Réserver',()=>send('book',{room:i,rate:r.rate,nights:+nights.value},inn),false,true)
      nights.onchange=()=>book.disabled=r.rate*nights.value>p.coins;nights.onchange()
     }
    })
   }
  }else if(tab===1){
   const a=card('Chambres · '+stars(b),true)
   b.rooms.forEach((r,i)=>btn(a,r.name,()=>{room=i;update()},false,i===room))
   const r=b.rooms[room],q=card(r.name+' · '+r.rate+' pièces / nuit')
   picture(q,r);note(q,'Confort '+H.comfort(r)+'/5 · Lit inclus')
   const t=r.stay
   if(t){
    const info=card('En séjour · '+t.name)
    note(info,(t.origin||'Habitant du village')+' · Jour '+t.from+' au jour '+t.until+' · '+t.meals+' petits-déjeuners servis')
    return
   }
   if(r.dirty)btn(q,'Nettoyer · 4 énergie',()=>send('clean'),p.energy<4,true)
   const name=node(q,'input');name.value=r.name;name.maxLength=24;name.setAttribute('aria-label','Nom de la chambre')
   const color=pick(q,'Ambiance',Domus.themes.map((v,i)=>[i,v]),r.colors[0])
   const rate=pick(q,'Prix par nuit',Array.from({length:11},(_,i)=>[i+2,i+2+' pièces / nuit']),r.rate)
   btn(q,'Enregistrer',()=>send('edit',{name:name.value,color:+color.value,rate:+rate.value}),false,true)
   const f=card('Mobilier · Officina')
   for(const item of Object.keys(r.stock||{}))btn(f,'Retirer · '+O.name(item),()=>send('remove',{item}))
   const stock=E.available(S,p).filter(x=>!Object.hasOwn(r.items,x.item)),free=[1,2,3,4,5].filter(n=>!Object.values(r.items).includes(n))
   note(f,'Les meubles installés restent réservés à cette chambre. Le confort améliore la récupération chaque nuit.')
   if(stock.length&&free.length){
    const obj=pick(f,'Meuble',stock.map(x=>[x.id,O.name(x.item)])),slot=pick(f,'Emplacement',free.map(n=>[n,'Place '+n]))
    btn(f,'Installer',()=>send('place',{stock:+obj.value,slot:+slot.value}),false,true)
   }else note(f,free.length?'Fabrique d’autres meubles dans ton atelier.':'Chambre entièrement meublée.')
  }else if(tab===2){
   note(card(b.open?'Accueil ouvert':'Accueil fermé',true),'La réception prend le relais quand tu quittes ton personnage. Le ménage prépare les chambres après chaque départ. Chaque contrat dure trois jours, payés à l’embauche.')
   for(const role of ['desk','maid']){
    const q=card(role==='desk'?'Réception':'Entretien'),job=b[role]
    if(job)note(q,S.people.find(v=>v.uid===job.uid)?.name+' · Jusqu’au jour '+(job.until-1)+' inclus')
    else{
     const list=S.people.filter(v=>!Persona.reserved.includes(v.uid)&&E.eligible(S,v))
     if(!list.length){note(q,'Aucun candidat disponible.');continue}
     const who=pick(q,'Employé',list.map(v=>[v.uid,v.name+' · '+v.job]))
     btn(q,'Embaucher · 6 pièces',()=>send('hire',{role,target:+who.value}),p.coins<6,true)
    }
   }
   const a=card('Petit-déjeuner · Culina',true)
   note(a,b.food.reduce((n,x)=>n+x.left,0)+' portions disponibles · Un plat fournit trois portions, servies chaque matin dans la limite des stocks.')
   if(p.kitchen?.dishes.length){
    const dish=pick(a,'Plat',p.kitchen.dishes.map(x=>[x.id,Culina.recipes[x.recipe][0]+' · '+Culina.grades[x.grade]]))
    btn(a,'Ajouter au buffet',()=>send('food',{dish:+dish.value}),b.food.length>=8,true)
   }else note(a,'Prépare un plat dans ta cuisine pour garnir le buffet.')
   btn(card('Fin de gestion',true),'Fermer définitivement',()=>{if(confirm('Rendre le bâtiment sans remboursement et perdre le buffet restant ? Les meubles seront libérés.'))send('close')},b.rooms.some(r=>r.stay))
  }else{
   const n=b.rooms.filter(r=>r.stay).length,total=(d-b.since)*b.rooms.length
   const a=card('Occupation · '+n+' / '+b.rooms.length)
   const bar=node(a,'progress');bar.max=b.rooms.length;bar.value=n
   note(a,b.bookings+' réservations · '+b.nights+' nuitées · '+b.served+' petits-déjeuners')
   if(total)note(a,'Occupation moyenne depuis l’ouverture · '+Math.round(b.nights*100/total)+' %')
   const q=card('Solde · '+(b.income-b.cost)+' pièces')
   note(q,'Recettes '+b.income+' · Ouverture et salaires '+b.cost)
   note(q,'Hors coût des meubles et des plats.')
   Shops.chart(card('Journal de caisse · 30 derniers jours',true),b)
   const f=card(stars(b),true)
   for(const v of b.reviews)note(f,v.name+' · '+'★'.repeat(v.stars)+' · '+v.text)
  }
 }
 return {open,update}
})()
