const Empire=(()=>{
 function draw(tab,m,row,current,lookup,send){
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
    if(order.kind==='move'&&!confirm('Autoriser le départ définitif d’un adulte volontaire vers cette île ? Son carnet et son arbre familial ne seront pas transférés.'))return
    if(order.op==='release'&&!confirm('Reconnaître définitivement l’indépendance de '+name(order.to)+' ? La capitale ne pourra plus fonder de colonie.'))return
    send(order)
   }
  }
  if(tab==='network'){
   const f=m.network
   if(!f)return
   element('h3','Foedus · Îles des autres serveurs')
   element('p','Les deux îles doivent autoriser le commerce automatique ou les migrations dans Carte. Un échange nécessite deux chantiers navals.')
   const choices=f.nodes.flatMap(n=>n.online?n.islands.map(v=>({...v,node:n.id,host:n.name})):[])
   if(choices.length){
    const select=element('select')
    select.setAttribute('aria-label','Île distante')
    for(const v of choices)select.add(new Option(v.host+' · '+v.name+' · '+v.pop+' hab.',v.node+'/'+v.id))
    if([...select.options].some(o=>o.value===previous))select.value=previous
    const details=element('div')
    function refresh(){
     details.replaceChildren()
     const v=choices[select.selectedIndex]
     const box=element('article',null,details)
     const base={to:v.id,node:v.node}
     element('strong',v.name,box)
     element('p',(v.trade?'Commerce ouvert':'Commerce fermé')+' · '+(v.move?'Migrations ouvertes':'Migrations fermées'),box)
     if(v.trade){
      const pick=(label,i)=>{
       const sel=element('select',null,box)
       sel.setAttribute('aria-label',label)
       for(const k of ['food','wood','stone'])sel.add(new Option(label+' '+Maris.lots[k]+' '+Maris.goods[k].toLowerCase(),k))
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
 return {draw}
})()
