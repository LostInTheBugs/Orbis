const Network=(()=>{
 const opened=new Set()
 let data,call,selectedNode,settingsKey,control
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
   const recent=control?.flows?.filter(v=>v.from===n.id||v.to===n.id)||[]
   const color=n.online?'#82e2bb':'#ffb277'
   item('circle',{cx:x,cy:y,r:selectedNode===n.id?24:18,fill:color,opacity:.13})
   item('circle',{cx:x,cy:y,r:8,fill:color,stroke:'#fff8df','stroke-width':2})
   item('text',{x:x+23,y:y-3,fill:'white','font-size':16,'font-weight':600},n.name.slice(0,15)+(n.id?' · '+n.id.slice(0,8):''))
   item('text',{x:x+23,y:y+17,fill:color,'font-size':13},n.online?n.total+' îles · '+n.pop+' hab.':'Hors connexion')
   if(n.id){
    item('rect',{x:x-18,y:y-26,width:253,height:53,fill:'transparent',role:'button',tabindex:0,'aria-label':n.name+' · '+recent.length+' passages'})
    const button=svg.lastChild
    button.onclick=()=>{selectedNode=selectedNode===n.id?null:n.id;diagram(nodes,root)}
    button.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();button.onclick()}}
   }
  }
  leaves.forEach((n,i)=>{
   const y=height*(i+.5)/leaves.length
   item('path',{d:'M45 '+height/2+' H260 Q300 '+height/2+' 316 '+y+' H390',fill:'none',stroke:n.online?'#7cc5ae':'#df9f78','stroke-width':2,'stroke-dasharray':n.online?'':'6 5'})
   const recent=(control?.flows||[]).filter(v=>Date.now()-v.at<3600000&&(v.from===n.id||v.to===n.id))
   if(recent.length){
    const v=recent[0],incoming=v.to===n.id
    item('path',{class:'stream',d:incoming?'M260 '+height/2+' L390 '+y:'M390 '+y+' L260 '+height/2,stroke:v.kind==='move'?'#ffcd68':'#82eddf','stroke-width':3,'stroke-dasharray':'9 7'})
    item('text',{x:320,y:(height/2+y)/2-8,fill:'white','font-size':13},(incoming?'→ ':'← ')+recent.length)
   }
   draw(n,390,y)
  })
  draw(hub||{name:'Coordinateur',online:false},45,height/2)
  if(!leaves.length)item('text',{x:320,y:height/2+4,fill:'#ffe6b7','font-size':15},'En attente d’un serveur membre')
  root.append(svg)
  const detail=$('nodeFocus'),chosen=nodes.find(n=>n.id===selectedNode)
  detail.replaceChildren();detail.hidden=!chosen
  if(chosen){
   create(detail,'b',chosen.name+' · '+chosen.players+' en ligne · '+(chosen.latency??'—')+' ms aller-retour · CPU '+(chosen.custos?.cpu??'—')+' %')
   const rows=(control?.flows||[]).filter(v=>[v.from,v.to].includes(chosen.id))
   if(!rows.length)create(detail,'p','Aucun passage enregistré.')
   const name=k=>nodes.find(n=>n.id===k)?.name||k.slice(0,8)
   for(const v of rows.slice(0,8))create(detail,'p',new Date(v.at).toLocaleString('fr-FR')+' · '+name(v.from)+' → '+name(v.to)+' · '+(v.kind==='move'?'Migration':v.kind==='visit'?'Visite diplomatique':Maris.goods[v.give]+' contre '+Maris.goods[v.take]))
  }
 }
 function monitor(m,c){
  const hub=!m.hub
  const key=JSON.stringify([hub,c.accept,c.auto,c.backup,c.exportCopy,c.maintenance])
  if(key!==settingsKey){
   settingsKey=key
   $('autoPlacement').checked=c.auto
   $('acceptPlacement').checked=c.accept
   $('replicaMode').checked=c.backup
   $('exportCopy').checked=c.exportCopy
   $('maintenance').checked=c.maintenance
  }
  $('localOption').hidden=!c.auto||!m.active
  $('assignLabel').hidden=!hub
  $('acceptLabel').hidden=$('replicaLabel').hidden=hub
  $('exportLabel').hidden=$('exportInfo').hidden=hub
  $('exportInfo').textContent=c.exported?'Dernier dépôt · '+new Date(c.exported).toLocaleString('fr-FR'):c.exportCopy?'En attente du dépôt ou de son autorisation dans Nexus du coordinateur.':''
  $('campaign').hidden=!hub
  $('campaign').textContent=c.campaign?'Clôturer la campagne':'Définir la version locale comme cible'
  $('targetVersion').textContent=c.campaign?'Version cible · '+c.campaign.version:'Aucune campagne en cours.'
  $('standbyStatus').textContent=hub?'Prochain placement recommandé · '+(c.suggested||'aucun serveur disponible'):c.standby?'Secours isolé · jour '+c.standby.day+' · '+c.standby.islands+' îles':c.saved?'Dernière copie · '+new Date(c.saved).toLocaleString('fr-FR'):'Aucune copie reçue.'
  const alarms=Object.values(c.alarms)
  $('custosHealth').classList.toggle('warn',alarms.length>0)
  $('custosHealth').textContent=alarms.length?alarms.length+' alerte(s)':'Aucune alerte'
  $('custosAlerts').replaceChildren()
  for(const a of alarms)create($('custosAlerts'),'li',a)
  $('custosLog').replaceChildren()
  for(const entry of c.events)create($('custosLog'),'li',new Date(entry.at).toLocaleString('fr-FR')+' · '+entry.text)
  $('fleetVersions').replaceChildren()
  for(const n of m.nodes){
   const version=n.custos?.version||'inconnue'
   create($('fleetVersions'),'p',n.name+' · '+version+' · '+(!n.custos?'À vérifier':!n.custos.compatible?'Incompatible':c.campaign&&c.campaign.version!==version?'Version différente':'Compatible')+(n.custos?.maintenance?' · Maintenance':''))
  }
  $('custosSteps').replaceChildren()
  const step=(ok,text)=>{create($('custosSteps'),'li',text).className=ok?'done':''}
  step(m.available,'Vérifier que le serveur fonctionne en mode Internet.')
  step(m.active,'Activer Foedus dans Monde sur les deux serveurs.')
  step(m.hub||m.members.length,'Sur le coordinateur, autoriser l’identifiant du membre dans Nexus.')
  step(m.nodes.some(n=>n.id!==m.id&&n.online),'Sur le membre, saisir le lien secret puis vérifier la carte.')
  $('guideHint').textContent=m.active?'Les options de placement et de copie nécessitent l’accord des deux administrateurs de serveur.':'Ouvre /monde puis la section Foedus pour commencer.'
 }
 function show(m,world,request,c){
  if(!m)return
  data=m;call=request;control=c
  if(!world&&c)monitor(m,c)
  $('foedus').hidden=!m.available
  if(!m.available)return
  $('networkState').textContent=m.active?'active':'en pause'
  $('worldUuid').textContent=m.world
  $('nodeUuid').textContent=m.id
  $('federate').textContent=m.enabled?'Suspendre la fédération':'Activer la fédération'
  $('networkState').textContent+=m.active?' · '+m.nodes.filter(n=>n.online).length+' en ligne':''
  $('networkMode').textContent=m.hub?'Membre de '+m.hub:'Coordinateur'
  $('pairForm').hidden=!!m.hub||!m.active
  $('joinForm').hidden=!m.active||m.members.length>0
  $('joinForm').querySelector('button').textContent=m.hub?'Renouveler la connexion':'Rejoindre le monde'
  $('networkError').textContent=m.failure||(!m.active?'Active Foedus dans Monde et utilise un serveur public ou privé.':'')
  const live=m.nodes.filter(n=>n.online),sum=k=>live.reduce((total,n)=>total+n[k],0)
  $('networkTotals').textContent=live.length+' serveurs actifs · '+sum('total')+' îles · '+sum('pop')+' habitants · '+sum('accounts')+' comptes · '+sum('players')+' en ligne · '+m.pending+' en attente'
  const reporting=live.filter(n=>n.market)
  const total=k=>reporting.reduce((a,n)=>a+n.market[k],0).toLocaleString('fr-FR')
  $('economyTotals').textContent=reporting.length?'Patrimoine '+total('coins')+' pièces · dont '+total('savings')+' épargnées · ventes '+total('turnover')+' pièces · '+reporting.length+'/'+live.length+' serveurs · derniers jours locaux':''
  diagram(m.nodes,$('networkGraph'))
  const list=$('networkList')
  list.replaceChildren()
  for(const n of m.nodes){
   const row=create(list,'details')
   const text=n.name+' · '+n.id.slice(0,8)+(m.id===n.id?' · local':'')+' · '+(n.online?'En ligne':'Hors connexion')+' · '+(n.latency==null?'':n.latency+' ms aller-retour · ')+(n.tick??'—')+' ms/pas'
   create(row,'summary',text)
   create(row,'p','CPU '+(n.custos?.cpu??'—')+' % · Mémoire '+(n.memory??'—')+' Mio'+(n.custos?.lowDisk?' · Disque presque plein':'')+' · Ventes '+(n.market?.turnover??'—')+' pièces · '+n.players+' en ligne')
   const islands=create(row,'p',[n.port,...n.islands].filter(Boolean).map(v=>v.name+' ('+v.pop+')').join(' · ')||'Aucune île personnelle')
   islands.prepend(n.id+' · ')
   row.open=opened.has(n.id)
   row.ontoggle=()=>{if(row.isConnected){if(row.open)opened.add(n.id);else opened.delete(n.id)}}
  }
  if(!world)for(const member of m.members){
   const row=create(list,'div',member.id+' · '+(member.blocked?'Suspendu':member.seen?'Appairé':'Autorisé · en attente de connexion'))
   const button=create(row,'button',member.blocked?'Réactiver':'Suspendre')
   const renew=create(row,'button','Nouveau lien')
   renew.onclick=()=>{if(confirm('Invalider le lien actuel et réautoriser ce membre avec un nouveau secret ?'))request('rotate',{node:member.id})}
   if(c&&!member.blocked){
    const copy=create(row,'button',c.targets.includes(member.id)?'Suspendre la copie':'Proposer une copie')
    copy.onclick=()=>{
     const enabled=!c.targets.includes(member.id)
     if(!enabled||confirm('Autoriser ce serveur de confiance à conserver une copie du monde, y compris les habitants et les identifiants de propriétaires, sans les mots de passe ni les clés ?'))request('replicate',{node:member.id,enabled})
    }
    const accepts=c.receivers.includes(member.id)
    const receive=create(row,'button',accepts?'Suspendre les dépôts':'Autoriser les dépôts')
    receive.onclick=()=>request('receiveCopy',{node:member.id,enabled:!accepts})
    if(c.archived[member.id])create(row,'small',' Dépôt vérifié · '+new Date(c.archived[member.id].at).toLocaleString('fr-FR'))
    const saved=m.nodes.find(n=>n.id===member.id)?.custos?.saved
    if(saved)create(row,'small',' Copie · '+new Date(saved).toLocaleString('fr-FR'))
   }
   button.onclick=()=>request('block',{node:member.id,blocked:!member.blocked})
  }
  $('networkLog').replaceChildren()
  for(const v of m.events.slice(0,6))create($('networkLog'),'li',new Date(v.at).toLocaleString('fr-FR')+' · '+v.text)
 }
 function init(){
  $('openGuide').onclick=()=>{
   $('networkPanel').open=$('custosGuide').open=true
   $('custosGuide').scrollIntoView({block:'center'})
  }
  $('custosForm').onsubmit=e=>{
   e.preventDefault()
   call('custos',{auto:$('autoPlacement').checked,accept:$('acceptPlacement').checked,backup:$('replicaMode').checked,exportCopy:$('exportCopy').checked,maintenance:$('maintenance').checked},'Préférences enregistrées.')
  }
  $('campaign').onclick=()=>call('campaign',{enabled:!control.campaign})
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
   if(confirm('Partager le nom, les îles, la version, la charge et les compteurs de ce serveur avec '+host+' et ses membres de confiance ?')){
    $('pairInput').value=''
    await call('join',{link},'Serveur rattaché.')
   }
  }
  $('pairOutput').onclick=()=> $('pairOutput').select()
  $('hidePair').onclick=()=>{$('pairOutput').value='';$('pairBox').hidden=true}
 }
 return {show,init}
})()
