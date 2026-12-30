const Empire=(()=>{
 let observing=''
 function observe(v,canvas,colors){
  canvas.width=640;canvas.height=360
  const prev=c,oldSeed=seed
  c=canvas.getContext('2d')
  try{
   seed=42
   r(0,0,640,360,'#22879b')
   for(let i=0;i<v.shore.length;i++){
    const h=Number(v.shore[i]),x=(i%36+.5)*640/36,y=(Math.floor(i/36)+.5)*18
    if(h)oval(x,y,13,13,colors[h])
    else if(i%7===0)r(x,y,6,1,'#64b6c4')
   }
   const data=atob(v.scene),marks=[]
   for(let i=0;i<data.length;i+=3)marks.push([data.charCodeAt(i)*3,data.charCodeAt(i+1)*2,data.charCodeAt(i+2)])
   for(const [x,y,k] of marks.sort((a,b)=>a[1]-b[1])){
    if(k===0)house(x,y)
    else if(k===1)farm(x,y)
    else if(k===2)tree(x,y)
    else if(k===3)mill(x,y,0)
    else if(k>=250)human(x,y,x+y,0,k===251)
    else if(Aetas.plans[k-4])civic({x,y,type:Aetas.plans[k-4].type})
   }
  }finally{c=prev;seed=oldSeed}
 }
 function draw(tab,m,row,current,lookup,send,entries,sail){
  const root=$('imperium'),rules=m.rules,home=current.home
  const name=id=>lookup(id)?.name||'Île inconnue'
  const remembered=[...root.querySelectorAll('select')].map(v=>v.value)
  const previous=remembered[0]
  root.replaceChildren()
  function element(tag,text,parent=root){
   const el=document.createElement(tag)
   if(text)el.textContent=text
   parent.append(el)
   return el
  }
  function card(title){
   const box=element('article')
   element('strong',title,box)
   return box
  }
  function button(box,label,action){
   const b=element('button',label,box)
   b.disabled=!current.writable
   b.onclick=()=>{
    const order=typeof action==='function'?action():action
    if(order.kind==='visit'&&!confirm('Envoyer une délégation pour 3 pièces du trésor public ?'))return
    if(order.kind==='move'&&!confirm('Autoriser le départ définitif d’un adulte volontaire vers cette île ? Son carnet et son arbre familial ne seront pas transférés.'))return
    if(order.op==='release'&&!confirm('Reconnaître définitivement l’indépendance de '+name(order.to)+' ? La capitale ne pourra plus fonder de colonie.'))return
    send(order)
   }
  }
  if(tab==='network'){
   const oldScroll=root.dataset.mapScroll||0
   const f=m.network
   if(!f)return
   const nodes=f.nodes.filter(n=>n.online)
   const top=element('div')
   top.className='concordTitle'
   element('h3','Concordia · Carte du monde',top)
   element('b',[f.local,...nodes].reduce((a,n)=>a+n.total,0)+' îles · '+(nodes.length+1)+' serveurs · '+[f.local,...nodes].reduce((a,n)=>a+n.pop,0)+' habitants',top)
   const map=element('div')
   map.className='worldMap'
   map.onscroll=()=>{root.dataset.mapScroll=map.scrollTop}
   const colors=['','#68cdc8','#ffe194','#9fcd52','#5fa343','#e9a86b','#fff5dc','#737d40','#7a7a91']
   function tile(v,local,click){
    const b=element('button',null,map),c=element('canvas',null,b)
    c.width=108;c.height=60
    const ctx=c.getContext('2d')
    const pixels=local?v.pixels:v.shore
    if(pixels)for(let i=0;i<pixels.length;i++){
     if(pixels[i]==='0')continue
     const w=local?107:36,d=local?1:3
     ctx.fillStyle=colors[+pixels[i]]
     ctx.fillRect(i%w*d,Math.floor(i/w)*d,d,d)
    }
    else{ctx.fillStyle='#ffda91';ctx.font='24px Georgia';ctx.fillText('⚓',43,40)}
    element('b',(local&&v.id===home?'⚑ ':v.id==='port'?'⚓ ':'')+v.name,b)
    element('small',(local?'Local':v.node.slice(0,8))+' · '+(local?v.population:v.pop)+' hab.',b)
    b.title=local?'Naviguer dans ton archipel':v.host+' · Voir les relations'
    b.onclick=click
    return b
   }
   for(const v of entries)if(v.id!=='reef')tile(v,true,()=>sail(v))
   const choices=nodes.flatMap(n=>[...n.islands,n.port].filter(Boolean).map(v=>({...v,node:n.id,host:n.name})))
   if(!choices.length)map.scrollTop=oldScroll
   if(f.offer&&!choices.some(v=>v.node===f.offer.node&&v.id===f.offer.to))button(root,'Retirer l’accord indisponible',{kind:'withdraw',...f.offer})
   if(choices.length){
    const select=element('select')
    select.setAttribute('aria-label','Île distante')
    for(const v of choices)select.add(new Option(v.host+' '+v.node.slice(0,8)+' · '+v.name+' · '+v.pop+' hab.',v.node+'/'+v.id))
    if([...select.options].some(o=>o.value===previous))select.value=previous
    const tiles=choices.map((v,i)=>tile(v,false,()=>{select.selectedIndex=i;refresh();select.scrollIntoView({block:'nearest'})}))
    map.scrollTop=oldScroll
    const details=element('div')
    function refresh(){
     details.replaceChildren()
     const v=choices[select.selectedIndex]
     tiles.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===select.selectedIndex)))
     const box=element('article',null,details)
     const base={to:v.id,node:v.node}
     element('strong',v.name+(v.id==='port'?' · Port public':''),box)
     if(v.day)element('span',v.age+' · Jour '+v.day+' · '+v.houses+' maisons',box)
     if(v.shore&&v.scene){
      const seen=observing===select.value
      const look=element('button',seen?'Fermer la vue':'Observer le village',box)
      look.onclick=()=>{observing=seen?'':select.value;refresh()}
      if(seen){
       const picture=element('figure',null,box)
       picture.className='remoteVillage'
       observe(v,element('canvas',null,picture),colors)
       element('figcaption','Vue simplifiée · dernière synchronisation · jusqu’à 20 habitants visibles',picture)
      }
     }
     if(v.visit)button(box,'Envoyer une délégation · 3 pièces',{...base,kind:'visit'})
     const offered=f.offer?.node===v.node&&f.offer.to===v.id
     if(offered){
      element('p',v.incoming&&f.embassy?'Traité actif · +2 pièces par échange confirmé.':'Proposition en attente ou suspendue.',box)
      button(box,'Retirer l’accord',{...base,kind:'withdraw'})
     }else if(v.embassy){
      if(v.incoming)element('p','Cette île te propose un traité commercial.',box)
      if(!f.offer&&f.embassy)button(box,v.incoming?'Signer le traité':'Proposer un traité',{...base,kind:'pact'})
     }
     element('p',(v.trade?'Commerce ouvert':'Commerce fermé')+' · '+(v.move?'Migrations ouvertes':'Migrations fermées'),box)
     if(v.trade){
      const pick=(label,i)=>{
       const sel=element('select',null,box)
       sel.setAttribute('aria-label',label)
       for(const k of ['food','wood','stone','charge',...Industria.keys])sel.add(new Option(label+' '+Maris.lots[k]+' '+Maris.goods[k].toLowerCase(),k))
       sel.value=remembered[i]||(i===1?'wood':'food')
       return sel
      }
      const give=pick('Donner',1),take=pick('Recevoir',2)
      button(box,'Échanger',()=>({...base,kind:'swap',give:give.value,take:take.value}))
     }
     if(v.move)button(box,'Départ volontaire',()=>({...base,kind:'move'}))
    }
    select.onchange=refresh;refresh()
   }else element('p','Aucune île distante disponible actuellement.')
   element('p','Choisis une île locale pour naviguer, ou une île distante pour traiter avec elle. Le commerce nécessite deux chantiers navals et le commerce automatique. Deux ambassades permettent de signer un traité.')
   element('p',f.pending+' passage(s) en attente · Les envois reprennent après reconnexion.')
   for(const event of f.events.slice(0,6))element('p',new Date(event.at).toLocaleTimeString('fr-FR')+' · '+event.text)
   return
  }
  if(tab==='history'){
   element('h3','Chroniques de l’archipel')
   if(!m.history.length)element('p',rules.chronicle?'Les prochains événements du monde apparaîtront ici.':'Chroniques désactivées.')
   for(const v of m.history){
    const p=element('p')
    p.className='chronicle'
    element('strong','Jour '+v.day+' · '+name(v.a)+(v.b?' → '+name(v.b):''),p)
    p.append(' — '+v.text)
   }
   return
  }
  if(!current.writable)element('p','Observation uniquement · Reviens sur ton île pour agir.')
  if(tab==='talk'){
   element('h3',row.name+' · Réputation '+row.reputation+' / 100')
   if(!rules.diplomacy)return element('p','Diplomatie désactivée.')
   const types={market:'Traité commercial',peace:'Pacte de non-agression'}
   for(const offer of m.talks.filter(v=>v.to===home&&v.from!==row.id)){
    const box=card(name(offer.from)+' · '+types[offer.kind])
    for(const [op,label] of [['accept','Accepter'],['reject','Refuser']])button(box,label,{op,kind:offer.kind,to:offer.from})
   }
   if([home,'port','reef'].includes(row.id))return element('p','Choisis une autre île habitée dans la liste des destinations pour négocier.')
   element('p','Opinion bilatérale '+row.opinion+' / 100 · Proposer un accord nécessite une ambassade. Les civilisations autonomes répondent au prochain jour de leur île.')
   for(const [kind,title] of Object.entries(types)){
    const box=card(title),v=m.talks.find(v=>v.kind===kind&&(v.from===row.id||v.to===row.id))
    if(row.agreements.includes(kind))button(box,'Rompre le traité',{op:'break',kind})
    else if(v){
     if(v.to===home)button(box,'Accepter',{op:'accept',kind})
     button(box,v.to===home?'Refuser':'Retirer la proposition',{op:'reject',kind})
    }else button(box,'Proposer',{op:'propose',kind})
    element('p',kind==='market'?'Traversées commerciales 25 % plus courtes.':'Empêche les raids entre les signataires.',box)
   }
   return
  }
  element('h3',name(home)+' · Puissance défensive '+m.power)
  if(current.writable)element('p',Math.floor(S.food)+' vivres · '+S.wood+' bois · '+S.stone+' pierres')
  if(m.settled&&![...$('ports').options].some(opt=>lookup(opt.value)?.parent===home))element('p','Ta colonie est désormais indépendante.')
  if(!m.settled&&rules.colonies){
   const box=card('Nouvelle colonie')
   if(current.writable&&S.maris.routes)button(box,'Fonder sur l’atoll',{op:'settle'})
   element('p','Termine une expédition dans Maris. Il faut 24 habitants, 30 bois, 8 pierres et 24 vivres au-delà de deux jours de réserve.',box)
  }
  for(const opt of $('ports').options){
   const b=lookup(opt.value)
   if(b?.parent!==home)continue
   const box=card(b.name+(b.request?' · Indépendance demandée':' · Colonie'))
   if(rules.colonies)button(box,'Envoyer 16 vivres',{op:'supply',to:b.id})
   if(rules.independence)button(box,'Accorder l’indépendance',()=>({op:'release',to:b.id}))
  }
  element('p','Les bâtiments sont placés automatiquement sur une parcelle libre.')
  for(const [index,plan] of m.plans.entries()){
   if(!(index?rules.defense:rules.diplomacy))continue
   const box=card(plan.name+(plan.built?' ✓':''))
   if(!plan.built){
    element('span',plan.pop+' hab. · J'+plan.day+' · '+plan.wood+' bois · '+plan.stone+' pierres',box)
    button(box,'Construire',{op:'build',index})
   }
   element('p',['Permet de proposer des traités.','Forme six gardes au maximum. Chaque garde ajoute un point de défense.','Défense +2','Défense +4'][index],box)
   if(index===1&&plan.built&&current.writable){
    const select=element('select',null,box)
    select.setAttribute('aria-label','Recrue')
    for(const p of S.people.filter(p=>p.age>=18&&p.age<65))select.add(new Option(p.name+' · '+p.age+' ans · '+(p.guard?'Garde':p.job),p.uid))
    if([...select.options].some(o=>o.value===previous))select.value=previous
    if(select.length)button(box,'Recruter (5 vivres) / Libérer',()=>({op:'recruit',uid:+select.value}))
   }
  }
  element('p',(rules.pirates?'Pirates actifs · 3 points cumulés protègent le convoi.':'Piraterie désactivée.')+' '+(rules.war&&rules.defense?'Raids entre civilisations autonomes.':'Raids désactivés.'))
 }
 return {draw,observe}
})()
