const Network=(()=>{
 const opened=new Set()
 let data,call
 const create=(parent,tag,text)=>{
  const el=document.createElement(tag)
  el.textContent=text||'';parent.append(el);return el
 }
 function diagram(nodes,root){
  root.replaceChildren()
  const hub=nodes.find(n=>n.id===data.world)
  const leaves=nodes.filter(n=>n!==hub)
  const height=Math.max(138,leaves.length*65+18)
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('viewBox','0 0 640 '+height)
  svg.setAttribute('aria-label','Carte des liaisons Foedus')
  svg.setAttribute('role','img')
  function item(tag,attrs,text){
   const el=document.createElementNS(svg.namespaceURI,tag)
   for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v)
   el.textContent=text||'';svg.append(el)
  }
  function draw(n,x,y){
   const color=n.online?'#82e2bb':'#ffb277'
   item('circle',{cx:x,cy:y,r:18,fill:color,opacity:.13})
   item('circle',{cx:x,cy:y,r:8,fill:color,stroke:'#fff8df','stroke-width':2})
   item('text',{x:x+23,y:y-3,fill:'white','font-size':16,'font-weight':600},n.name.slice(0,22))
   item('text',{x:x+23,y:y+17,fill:color,'font-size':13},n.online?n.total+' îles · '+n.pop+' hab.':'Hors connexion')
  }
  leaves.forEach((n,i)=>{
   const y=height*(i+.5)/leaves.length
   item('path',{d:'M45 '+height/2+' H260 Q300 '+height/2+' 316 '+y+' H390',fill:'none',stroke:n.online?'#7cc5ae':'#df9f78','stroke-width':2,'stroke-dasharray':n.online?'':'6 5'})
   draw(n,390,y)
  })
  draw(hub||{name:'Coordinateur',online:false},45,height/2)
  if(!leaves.length)item('text',{x:320,y:height/2+4,fill:'#ffe6b7','font-size':15},'En attente d’un serveur membre')
  root.append(svg)
 }
 function show(m,world,request){
  if(!m)return
  data=m;call=request
  $('foedus').hidden=!m.available
  if(!m.available)return
  $('networkState').textContent=m.active?'active':'en pause'
  $('worldUuid').textContent=m.world
  $('nodeUuid').textContent=m.id
  $('federate').textContent=m.enabled?'Suspendre la fédération':'Activer la fédération'
  $('networkMode').textContent=m.hub?'Membre de '+m.hub:'Coordinateur'
  $('pairForm').hidden=!!m.hub||!m.active
  $('joinForm').hidden=!m.active||m.members.length>0
  $('joinForm').querySelector('button').textContent=m.hub?'Renouveler la connexion':'Rejoindre le monde'
  $('networkError').textContent=m.failure||(!m.active?'Active Foedus dans Monde et utilise un serveur public ou privé.':'')
  const live=m.nodes.filter(n=>n.online),sum=k=>live.reduce((total,n)=>total+n[k],0)
  $('networkTotals').textContent=live.length+' serveurs actifs · '+sum('total')+' îles · '+sum('pop')+' habitants · '+sum('accounts')+' comptes · '+sum('players')+' en ligne · '+m.pending+' en attente'
  diagram(m.nodes,$('networkGraph'))
  const list=$('networkList')
  list.replaceChildren()
  for(const n of m.nodes){
   const row=create(list,'details')
   const text=n.name+(m.id===n.id?' · local':'')+' · '+(n.online?'En ligne':'Hors connexion')+' · '+(n.latency==null?'':n.latency+' ms aller-retour · ')+(n.tick??'—')+' ms/pas'
   create(row,'summary',text)
   const islands=create(row,'p',n.islands.map(v=>v.name+' ('+v.pop+')').join(' · ')||'Aucune île personnelle')
   islands.prepend(n.id+' · ')
   row.open=opened.has(n.id)
   row.ontoggle=()=>{if(row.isConnected){if(row.open)opened.add(n.id);else opened.delete(n.id)}}
  }
  if(!world)for(const member of m.members){
   const row=create(list,'div',member.id+' · '+(member.blocked?'Suspendu':member.seen?'Appairé':'Autorisé'))
   const button=create(row,'button',member.blocked?'Réactiver':'Suspendre')
   const renew=create(row,'button','Nouveau lien')
   renew.onclick=()=>{if(confirm('Invalider le lien actuel et réautoriser ce membre avec un nouveau secret ?'))request('rotate',{node:member.id})}
   button.onclick=()=>request('block',{node:member.id,blocked:!member.blocked})
  }
  $('networkLog').replaceChildren()
  for(const v of m.events.slice(0,6))create($('networkLog'),'li',new Date(v.at).toLocaleString('fr-FR')+' · '+v.text)
 }
 function init(){
  $('federate').onclick=()=>call('federate',{enabled:!data.enabled})
  $('pairForm').onsubmit=e=>{
   e.preventDefault()
   call('permit',{node:$('memberID').value.trim()})
  }
  $('joinForm').onsubmit=async e=>{
   e.preventDefault()
   const link=$('pairInput').value.trim()
   let host
   try{host=new URL(link).origin}catch{return}
   if(confirm('Partager le nom, les îles et les compteurs de ce serveur avec '+host+' et ses membres de confiance ?')){
    $('pairInput').value=''
    await call('join',{link},'Serveur rattaché.')
   }
  }
  $('pairOutput').onclick=()=> $('pairOutput').select()
  $('hidePair').onclick=()=>{$('pairOutput').value='';$('pairBox').hidden=true}
 }
 return {show,init}
})()
