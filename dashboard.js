const Dashboard=(()=>{
 const fields={coins:['Patrimoine monétaire',' pièces'],savings:['Épargne',' pièces'],turnover:['Ventes du jour',' pièces'],poor:['Adultes sous 3 pièces',''],breadPrice:['Prix moyen du pain',' pièces'],inflation:['Inflation moyenne',' %'],imports:['Importations',' unités'],exports:['Exportations',' unités'],fedTick:['Foedus · pas moyen le plus lent',' ms'],fedCoins:['Foedus · patrimoine',' pièces'],fedSavings:['Foedus · épargne',' pièces'],fedTurnover:['Foedus · ventes',' pièces'],members:['Foedus · serveurs',''],fedPopulation:['Foedus · habitants',''],fedPlayers:['Foedus · en ligne',''],players:['Joueurs en ligne',''],population:['Population',''],accounts:['Comptes',''],islands:['Îles',''],
  servers:['Atlas · local et annonces actives',''],cpu:['CPU Orbis',' %'],memory:['Mémoire Orbis',' Mio'],
  tick:['Pas moyen',' ms'],peak:['Pas maximal',' ms'],hz:['Fréquence',' Hz']}
 const fmt=n=>n==null?'—':n.toLocaleString('fr-FR',{maximumFractionDigits:2})
 const clock=at=>new Date(at).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit',second:'2-digit'})
 const size=n=>n>=1024?fmt(n/1024)+' Gio':fmt(n)+' Mio'
 function add(parent,tag,text){
  const node=document.createElement(tag)
  node.textContent=text||'';parent.append(node)
  return node
 }
 function plot(key,id,color){
  const box=add($('plots'),'article'),row=add(box,'div')
  row.className='row'
  const select=add(row,'select'),value=add(row,'output')
  select.setAttribute('aria-label','Indicateur '+id)
  for(const [k,[label]] of Object.entries(fields))select.add(new Option(label,k))
  select.value=key;value.style.color=color
  const chart=document.createElementNS('http://www.w3.org/2000/svg','svg')
  box.append(chart)
  chart.setAttribute('viewBox','0 0 460 180')
  chart.setAttribute('role','img')
  let data,points=[],cursor=null
  function render(){
   const k=select.value,[label,unit]=fields[k]
   const end=data.now.at,begin=Math.max(end-data.minutes*60000,Math.min(end-30000,data.history[0]?.at??end))
   const readings=data.history.filter(v=>Number.isFinite(v[k])&&v.at>=begin&&v.at<=end)
   const high=Math.max(.1,...readings.map(p=>p[k]))
   const bottom=Math.min(high,...readings.map(p=>p[k]))
   const low=bottom<0?Math.floor(bottom):Math.max(0,Math.floor(bottom*.98))
   const max=high+Math.max(.05,(high-low)*.1)
   const x=t=>55+(t-begin)/(end-begin)*393
   const y=n=>145-122*(n-low)/(max-low)
   let svg='<defs><linearGradient id="wash'+id+'" x2="0" y2="1"><stop stop-color="'+color+'" stop-opacity=".26"/><stop offset="1" stop-color="'+color+'" stop-opacity=".02"/></linearGradient></defs>'
   for(let i=0;i<4;i++){
    const n=low+i*(max-low)/3,h=y(n)
    svg+='<path d="M55 '+h+'H448" stroke="#dbe2d8" stroke-dasharray="3 4"/><text x="49" y="'+(h+4)+'" text-anchor="end">'+fmt(n>=100?Math.round(n):n)+'</text>'
   }
   for(let i=0;i<=3;i++){
    const t=begin+i*(end-begin)/3
    svg+='<text x="'+x(t)+'" y="168" text-anchor="'+(i===3?'end':i?'middle':'start')+'">'+clock(t).slice(0,end-begin<240000?8:5)+'</text>'
   }
   points=readings.map(p=>({x:x(p.at),y:y(p[k]),at:p.at,n:p[k]}))
   const chunks=[]
   for(const p of points){
    if(!chunks.length||p.at-chunks.at(-1).at(-1).at>95000)chunks.push([])
    chunks.at(-1).push(p)
   }
   for(const chunk of chunks){
    const path='M'+chunk.map(p=>p.x+','+p.y).join('L')
    svg+='<path d="'+path+'V145H'+chunk[0].x+'Z" fill="url(#wash'+id+')"/><path d="'+path+'" fill="none" stroke="'+color+'" stroke-width="2.5" stroke-linejoin="round"/>'
   }
   chart.setAttribute('aria-label',label+' · '+fmt(data.now[k])+unit)
   chart.innerHTML='<g font-size="12" fill="#576c60">'+svg+'</g><g class="cursor"></g>'
   point()
  }
  function point(){
   const k=select.value
   const p=cursor===null?points.at(-1):points.reduce((best,p)=>!best||Math.abs(p.x-cursor)<Math.abs(best.x-cursor)?p:best,null)
   value.textContent=p?(cursor===null?'':clock(p.at)+' · ')+fmt(p.n)+fields[k][1]:'Première mesure…'
   if(p)chart.querySelector('.cursor').innerHTML='<path d="M'+p.x+' 16V145" stroke="'+color+'" stroke-opacity=".4"/><circle cx="'+p.x+'" cy="'+p.y+'" r="4.5" fill="'+color+'" stroke="white" stroke-width="2"/>'
  }
  chart.onpointermove=e=>{const r=chart.getBoundingClientRect();cursor=460*(e.clientX-r.left)/r.width;point()}
  chart.onpointerleave=()=>{cursor=null;point()}
  select.onchange=render
  return m=>{data=m;render()}
 }
 let plots
 function show({metrics:m,config,atlas,federation:f,world:isle,mundus},world){
  const fed=world&&f?.active
  const live=f?.nodes.filter(v=>v.online)||[]
  const sum=k=>live.reduce((total,v)=>total+v[k],0)
  if(!m)return
  const n=m.now,s=m.storage
  $('pulseName').textContent=world?'Population et activité':'Ressources et connexions'
  $('pulseTitle').textContent=fed?'Vue du monde · Foedus':world?'Vue du monde · serveur local':'Performances du serveur'
  $('sampleTime').textContent='● Mesure à '+clock(n.at)
  const cards=$('pulseCards')
  cards.replaceChildren()
  function card(label,value,note){
   const el=add(cards,'div')
   add(el,'span',label);add(el,'b',value);add(el,'em',note)
  }
  if(fed)card('Joueurs en ligne',fmt(n.fedPlayers),fmt(sum('accounts'))+' comptes sur la fédération')
  else card('En ligne',fmt(n.players)+' / '+config.capacity,fmt(n.accounts)+' comptes locaux')
  if(world){
   card('Population',fmt(fed?n.fedPopulation:n.population),fmt(fed?sum('total'):n.islands)+' îles')
   card('Serveurs actifs',fmt(fed?n.members:1),fed?'Foedus · local inclus':'Serveur local · Foedus inactif')
   card('Simulation locale',fmt(n.hz)+' Hz','Objectif de 20 Hz')
  }else{
   card('CPU Orbis',fmt(n.cpu)+' %',m.cores+' cœurs disponibles')
   card('Mémoire vive',size(n.memory),'Processus · '+size(m.hostRAM)+' sur l’hôte')
   card('Données Orbis',s?size(s.data):'—',s?size(s.free)+' libres sur '+size(s.total):'Volume indisponible')
  }
  if(!world)fields.data=['Données Orbis',' Mio']
  if(!plots||plots.fed!==fed){
   $('plots').replaceChildren()
   plots=[plot(fed?'fedPopulation':world?'population':'cpu',1,'#087a70'),plot(fed?'fedPlayers':world?'players':'memory',2,'#b65522')]
   plots.fed=fed
  }
  plots.forEach(draw=>draw(m))
  const estimate=(pop,ms)=>pop>0&&ms>=0.1?' · Capacité indicative ≈ '+fmt(Math.floor(pop*25/ms))+' habitants':' · Charge trop faible pour estimer la capacité'
  $('pulseNote').textContent='Mesures toutes les 5 s · Historique local sur 24 h · CPU à 100 % pour un cœur. Capacité extrapolée à charge proportionnelle pour 25 ms par pas, hors limites de mémoire et de réseau.'+(m.failed?' Échec de sauvegarde des mesures.':'')
  const nodes=$('nodes');nodes.replaceChildren()
  function node(name,detail){
   const box=add(nodes,'div')
   add(box,'b',name);add(box,'span',detail)
  }
  function rhythm(v){
   if(!v?.clock||!v.years)return ''
   const mode={classic:'classique',hour:'1 h par jour',real:'temps réel'}[v.clock]
   return ' · '+mode+' · Vieillissement de 1 an '+(v.years===1?'par jour':'tous les '+v.years+' jours')+' de jeu'
  }
  if(world){
   const row=isle?.historia?.rows.at(-1),d=row?.demography
   if(d)node('Île sélectionnée · Jour '+row.day+' · '+row.total+' habitants au recensement',
    'Naissances '+d.births+' · Décès '+d.deaths+' · Arrivées du continent '+d.arrivals+' · Hors transferts entre îles')
   if(fed&&new Set(live.filter(v=>v.clock&&v.years).map(v=>v.clock+'/'+v.years)).size>1)
    node('Rythmes différents','Les serveurs ne font pas avancer les jours ou les âges au même rythme.')
  }
  node(m.name+(f?.active?' · '+f.id.slice(0,8):'')+' · Serveur local',fmt(n.population)+' habitants'+rhythm(mundus?.rules||f?.nodes.find(v=>v.id===f.id))+' · '+fmt(n.players)+' en ligne · '+fmt(n.tick)+' ms/pas · CPU '+fmt(n.cpu)+' % · '+size(n.memory)+' · Actif depuis '+Math.floor(m.uptime/3600)+' h '+Math.floor(m.uptime%3600/60)+' min'+estimate(n.population,n.tick))
  if(f?.active)for(const v of f.nodes)if(v.id!==f.id)node('Foedus · '+v.name+' · '+v.id.slice(0,8),v.online?v.total+' îles · '+v.pop+' habitants'+rhythm(v)+' · '+v.players+' en ligne · '+fmt(v.tick)+' ms/pas'+estimate(v.pop,v.tick):'Hors connexion')
  for(const p of m.peers)node('Atlas · '+p.name+' · '+p.url,(p.online?'Actif':'Sans signal')+' · '+p.players+'/'+p.capacity+' en ligne · '+fmt(p.population)+' habitants · '+fmt(p.tickMs)+' ms/pas · '+clock(p.lastSeen))
  for(const a of atlas?.targets||[])node('Annuaire · '+a.origin,a.state+(a.ms==null?'':' · '+a.ms+' ms par annonce'))
  $('nodeNote').textContent=(fed?'Les totaux incluent les serveurs Foedus en ligne. ':'Les compteurs concernent le serveur local. ')+'Atlas référence des mondes distincts. Les courbes Foedus cumulent les serveurs en ligne. Les autres indicateurs économiques et de performance sont locaux.'
 }
 return {show}
})()
