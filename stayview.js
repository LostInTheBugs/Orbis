const StayView=(()=>{
 const H=Hospitium,E=Emporium,O=Officina,modal=$('innBook'),body=$('innBody')
 let tab,stamp,focusSite,room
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

 function open(site){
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
  if(!b)tab=0
  const key=JSON.stringify([tab,room,d,p?.uid,p?.coins,p?.energy<4,p?.workshop,p?.kitchen?.dishes,p?.lastStay,S.inns,S.objects.length,tab===2?Persona.reserved:null])
  if(key===stamp)return
  stamp=key
  const nav=$('innTabs');nav.replaceChildren();body.replaceChildren()
  $('innTitle').textContent=(tab?b.name:'Auberges et hôtels')+(p?' · '+p.coins+' pièces':'')
  function send(kind,args={},inn=b){
   $('innNotice').textContent=''
   Persona.send('inn',{kind,site:inn?.site,inn:inn?.id,room,...args})
   if(!coop){save();update()}
  }
  function go(i){tab=i;stamp='';update();modal.scrollTop=0}
  if(b)['Séjours','Chambres','Service','Bilan'].forEach((t,i)=>btn(nav,t,()=>go(i),false,i===tab))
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
