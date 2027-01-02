const UrbanView=(()=>{
 const dialog=$('city'),map=$('cityMap'),g=map.getContext('2d')
 const layers={crime:'Délits',culture:'Loisirs',density:'Densité',wealth:'Richesse',health:'Santé',joy:'Bonheur',education:'Instruction',cover:'Services',zone:'Quartiers',employment:'Emploi',water:'Eau potable',sewer:'Épuration',waste:'Déchets',air:'Air',electricity:'Électricité',traffic:'Circulation',medic:'Ambulances',fire:'Incendies',police:'Sécurité'}
 const colors=['#d55b40','#f69b42','#ffdf68','#7bce8a','#20b8ac']
 const levels=['0–19','20–39','40–59','60–79','80–100']
 const measure=h=>layer==='cover'?h.cover.filter(Boolean).length:h[layer]
 const palette=['#54b787','#f6bc4f','#b482d9']
 const tone=h=>layer==='zone'?palette[Object.keys(Urbanus.zones).indexOf(h.zone)]:(h[layer]==null||!h.people.length||layer==='employment'&&h.employment==null)?'#b4b8ad':colors[Math.min(4,Math.floor(measure(h)/(layer==='wealth'?10:layer==='cover'?1:20)))]
 let layer='density',chosen,rows=[],last='',pending=0
 const locked=()=>coop&&(Ocean.readonly||accounts.user?.role==='visitor')
 function add(el,tag,text){
  const node=document.createElement(tag);node.textContent=text;el.append(node);return node
 }
 function command(args){
  if(locked())return
  $('cityNotice').textContent=''
  if(coop){
   online.enqueue({command:'urban',...args})
   pending=Date.now()+650
  }else{
   const error=island.urban(args)
   if(error)$('cityNotice').textContent=error
   else{paint();save()}
  }
  update(true)
 }
 function renderMap(){
  if(Sanitas.service[layer]){
   const estimate=island.responseMap(layer)
   for(const h of rows){
    const delay=h.delay=estimate(h)
    h[layer]=delay==null?0:delay>8?25:delay>5?45:delay>3?65:95
   }
  }
  const prev=c
  try{
   c=g;g.clearRect(0,0,640,360);g.fillStyle='#206b85';g.fillRect(0,0,640,360)
   for(let i=0;i<320;i++)r((i*71)%640,(i*i*11)%360,6,1,'#ffffff27')
   g.drawImage(land,0,0)
   g.fillStyle='#123e4e53';g.fillRect(0,0,640,360)
   for(const o of S.objects){
    if(o.type==='Maison'||Urbanus.services.includes(o.type))continue
    g.globalAlpha=.64
    if(o.type==='Forêt')oval(o.x,o.y,5,4,'#236748')
    else if(o.type==='Champ')r(o.x-9,o.y-5,18,10,'#dab865')
    else oval(o.x,o.y,6,5,'#c7c7a6')
    g.globalAlpha=1
   }
   for(const o of S.objects){
    const i=Urbanus.services.indexOf(o.type)
    if(i<0)continue
    if(layer==='cover'||layer==='health'&&i===1||layer==='education'&&i===0||layer==='joy'&&i>=3){
     g.beginPath();g.arc(o.x,o.y,Urbanus.radius[i],0,Math.PI*2);g.strokeStyle='#e7ffddab';g.lineWidth=1.5
     g.setLineDash([4,4]);g.stroke();g.setLineDash([])
    }
    civic(o)
   }
   for(const o of S.objects)if(o.type==='Chantier'||Urbanus.furniture.includes(o.type)){
    if(o.type==='Chantier')scaffold(o.x,o.y,S.urban.sites[o.id]?.progress||0,0)
    else streetProp(o.type,o.x,o.y)
   }
   if(layer==='education')campusMap(S)
   if(layer==='culture')cultureMap(S)
   if(Sanitas.service[layer])rescueMap(S,layer)
  if(layer==='traffic')transportMap(S,true)
  if(layer==='electricity'){powerMap(power);for(const n of power.nodes)powerPlant(n.o.type,n.o.x,n.o.y)}
  if(inks[layer]){
   if(layer!=='air')waterOverlay(data,layer)
   for(const {o} of data.nodes)if(Aqua.types.includes(o.type))waterBuilding(o.type,o.x,o.y);else civic(o)
  }
  for(const h of rows){
    const {x,y}=h
    if(chosen===h.id){g.strokeStyle='white';g.lineWidth=2;g.beginPath();g.arc(x,y,15,0,Math.PI*2);g.stroke()}
    oval(x,y+5,12,4,shade)
    r(x-9,y-4,19,13,dark);r(x-7,y-3,15,10,tone(h))
    for(let i=0;i<8;i++){r(x-i-3,y-12+i,7+i*2,2,dark);if(i>1)r(x-i-1,y-12+i,3+i*2,1,tone(h))}
    r(x-2,y+2,5,6,dark)
   }
  }finally{c=prev}
  const keys=layer==='crime'?['4 et +','3','2','1','0']:Sanitas.service[layer]?['Hors zone','9 s et +','6–8 s','4–5 s','0–3 s']:layer==='traffic'?['Saturé','Dense','Soutenu','Modéré','Fluide']:layer==='zone'?Object.values(Urbanus.zones):layer==='density'?['0–19','20–39','40–59','60–79','80+']:layer==='wealth'?['0–9','10–19','20–29','30–39','40+']:layer==='cover'?['0','1','2','3','4–5']:levels
  $('cityScale').replaceChildren()
  keys.forEach((text,i)=>add($('cityScale'),'span',text).style.setProperty('--tone',(layer==='zone'?palette:colors)[i]))
  if(layer!=='zone')add($('cityScale'),'span',layer==='employment'?'Sans bilan':'Vide').style.setProperty('--tone','#b4b8ad')
  const h=rows.find(h=>h.id===chosen),lot=$('cityLot')
  lot.replaceChildren()
  if(!h)return
  add(lot,'b',Urbanus.names[h.tier]+' · '+h.people.length+'/'+island.beds(h.id)+' places · confort +'+Domus.comfort(S.domus?.[h.id]))
  add(lot,'small',Urbanus.zones[h.zone]+' · '+h.ageDays+' j'+(h.empty>=12?' · Abandonné':h.empty>=5?' · Volets condamnés':''))
  if(layer==='education')add(lot,'small',h.people.filter(p=>p.campus).length+' en cours · '+h.people.filter(p=>p.degree).length+' diplômés dans ce logement')
  if(Sanitas.service[layer])add(lot,'small',layers[layer]+' · '+(h.delay==null?'Hors zone ou sans équipe':'Environ '+h.delay+' s de simulation')+' · '+h.people.filter(p=>p.ill).length+' malades')
  if(layer==='traffic')add(lot,'small','Trafic proche · '+(100-h.traffic)+' % de saturation · Pollution routière '+Math.round(Mobilitas.air(S,h))+' / 24')
  if(layer==='electricity')add(lot,'small',h.electricity?'Prévision · Alimenté':'Prévision · Sans courant')
  if(inks[layer])add(lot,'small',layers[layer]+' · '+(h[layer]??0)+' % · Valeur du logement '+Aqua.price(S,h.id)+' pièces')
  if(layer==='crime')add(lot,'small',h.incidents+' signalements à cette adresse sur 30 jours.')
  if(layer==='culture')add(lot,'small','Loisirs · '+h.culture+' % · 25 points par lieu ouvert à 90 unités, jusqu’à 100.')
  if(layer==='density')add(lot,'small',h.density+' habitants dans un rayon de 60.')
  add(lot,'small','Par habitant · '+h.wealth+' pièces · santé '+h.health+' % · bonheur '+h.joy+' % · instruction '+h.education+' %')
  if(layer==='employment'||layer==='wealth'){
   const adults=h.people.filter(p=>p.age>=18&&!p.voyaging)
   add(lot,'small',h.employment==null?'Aucun bilan pour ce logement':h.employment+' % en emploi · '+adults.filter(p=>p.unemployed).length+' sans emploi')
   const owner=S.market.owners[h.id]
   if(S.aetas.age>=2)add(lot,'small',owner?'Propriétaire · '+(S.family[owner]?.name||'Habitant')+' · Loyer de base '+(h.cover.filter(Boolean).length>=2?'2 pièces':'1 pièce'):'Logement collectif gratuit')
   add(lot,'small','Dernier bilan · '+adults.reduce((n,p)=>n+(p.salary||0),0)+' pièces de salaires · '+adults.reduce((n,p)=>n+(p.rent||0),0)+' de loyers versés')
  }
  const access=Urbanus.services.filter((_,i)=>h.cover[i])
  add(lot,'small',access.length?access.join(' · '):'Aucun service de proximité')
  add(lot,'button','Voir sur l’île').onclick=()=>{dialog.close();following=false;camX=h.x;camY=h.y;z=2;resize()}
  if(layer==='zone'){
   add(lot,'small','Affectation dès le bourg · 4 bois. Avec un travailleur, le commerce rapporte 1 pièce par jour avec un marché. L’industrie produit 1 pierre par jour et coûte 3 points de bonheur aux résidents.')
   for(const [key,name] of Object.entries(Urbanus.zones)){
    const b=add(lot,'button',name)
    b.setAttribute('aria-pressed',String(h.zone===key))
    b.disabled=locked()||Date.now()<pending||h.zone===key||S.aetas.age<2||S.wood<4
    b.onclick=()=>command({op:'zone',id:h.id,value:key})
   }
  }
  for(const b of $('cityLayers').children)b.setAttribute('aria-pressed',String(b.dataset.key===layer))
 }
 const slider=$('labourDay')
 function labour(){
  const history=S.market.labour||[],now=history[0]
  const rate=d=>Math.round(100*d.idle/Math.max(1,d.workers+d.idle))
  $('labourBadge').textContent=now?rate(now)+' % de chômage · '+now.mean.toLocaleString('fr-FR')+' pièces par emploi':'Estimation avant le premier bilan'
  $('labourBody').hidden=false
  $('labourHelp').textContent=S.aetas.age<2?'Dès le Bourg, les employeurs proposent des postes rémunérés et les propriétaires perçoivent des loyers.':'Besoin d’emplois ? Un champ crée 3 postes, un quartier commercial 4 et un quartier industriel 6. Les adultes sans poste continuent à aider le village, sans salaire ni impôt. Le loyer privé passe de 1 à 2 pièces à partir de deux services. Il laisse au moins 6 pièces au locataire.'
  if(!$('labour').open)return
  const days=history.slice().reverse()
  if(!now){
   const adults=S.people.filter(p=>p.age>=18&&!p.voyaging)
   const jobs=Mercatura.positions(S,adults.length),groups=[0,0,0,0]
   for(const p of adults)groups[Mercatura.standing(p)]++
   days.push({day:day(),jobs,workers:Math.min(adults.length,jobs),idle:Math.max(0,adults.length-jobs),groups})
  }
  slider.hidden=$('labourAxis').hidden=!now
  $('labourBars').style.display=now?'flex':'none'
  slider.max=days.length-1
  const row=history.find(d=>d.day===+slider.dataset.day)||days.at(-1)
  slider.value=days.indexOf(row)
  slider.disabled=days.length===1
  $('labourTitle').textContent=(now?'Jour '+row.day:'Estimation')+' · '+rate(row)+' % de chômage'
  $('labourNumbers').textContent=row.workers+' en poste sur '+row.jobs+' emplois · '+row.idle+' sans emploi'
  const bars=$('labourBars')
  bars.replaceChildren()
  for(const d of days){
   const bar=add(bars,'span','')
   bar.style.height=rate(d)+'%'
   bar.title='Jour '+d.day+' · '+rate(d)+' %'
   if(d===row)bar.className='current'
   bar.onclick=()=>{slider.value=days.indexOf(d);slider.oninput()}
  }
  const groups=$('labourGroups')
  groups.replaceChildren()
  row.groups.forEach((count,i)=>{
   const share=Math.round(count*100/Math.max(1,row.workers+row.idle))
   const line=add(groups,'div',Mercatura.classes[i]+' · '+['0–5','6–24','25–74','75+'][i]+' pièces')
   add(line,'b',count+' · '+share+' %')
   line.style.background='linear-gradient(to right,'+['#f5c2a8','#fbd995','#c6dfa7','#9edacf'][i]+' '+share+'%,#f6ead1 '+share+'%)'
  })
  $('labourFlows').textContent=!now?'Salaires, loyers et déménagements seront comptabilisés au prochain changement de jour.':'Salaire brut moyen de '+row.mean.toLocaleString('fr-FR')+' pièces · '+row.rents+' pièces de loyers · '+row.moves+' foyer(s) relogé(s)'
 }
 slider.oninput=()=>{
  slider.dataset.day=slider.value===slider.max?'':S.market.labour[slider.max-slider.value].day
  labour()
 }
 $('labour').ontoggle=labour
 function demographics(){
  $('soloCap').hidden=coop
  if(!coop){
   $('soloLimit').value=S.populationLimit
   for(const o of $('soloLimit').options)o.disabled=+o.value<S.people.length+(S.reserved||0)
  }
  if(!$('demography').open)return
  const data=S.urban.census,slider=$('censusDay'),canvas=$('censusChart'),ctx=canvas.getContext('2d')
  canvas.hidden=slider.hidden=data.length<2
  if(!data.length){$('censusValue').textContent='Premier recensement à la fin de la journée.';return}
  const end=data.length-1,peak=Math.max(1,...data.map(d=>d.total))
  slider.max=end
  const index=data.findIndex(d=>d.day===+slider.dataset.day)
  slider.value=index<0?end:index
  const d=data[+slider.value]
  $('censusValue').textContent='Jour '+d.day+' · '+d.total+' habitants · 🟢 0–15 ans '+d.children+' · 🔵 16–59 ans '+(d.total-d.children-d.elders)+' · 🟠 60 ans et plus '+d.elders
  if(!end)return
  ctx.clearRect(0,0,900,170)
  for(const [color,get] of [['#e69347',v=>v.total],['#3283ae',v=>v.total-v.elders],['#39986a',v=>v.children]]){
   ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(0,170)
   data.forEach((v,i)=>ctx.lineTo(i*900/end,170-get(v)*160/peak))
   ctx.lineTo(900,170);ctx.fill()
  }
  ctx.fillStyle='#253441';ctx.fillRect(+slider.value*898/end,0,2,170)
 }
 $('demography').ontoggle=demographics
 $('censusDay').oninput=e=>{
  const slider=e.target
  slider.dataset.day=slider.value===slider.max?'':S.urban.census[slider.value].day
  demographics()
 }
 $('soloLimit').onchange=e=>{
  const n=+e.target.value
  if(coop||![360,500,750,1000].includes(n)||n<S.people.length+(S.reserved||0))return
  S.populationLimit=n;save();update(true)
 }
 for(const [kind,[name,cost,stone]] of Object.entries(Urbanus.designs)){
  const b=add($('designs'),'button',''),el=make(44,40),prev=c
  b.dataset.design=kind
  c=el.getContext('2d')
  try{
   if(kind==='home')scaffold(22,33,.52,0)
   else if(kind==='street'){c.scale(.54,.54);house(20,49);house(60,49,1);r(0,55,80,10,'#c7ae8b');streetProp('Réverbère',40,60)}
   else streetProp(name,22,32)
  }finally{c=prev}
  b.append(el);add(b,'span',kind==='home'?'Chantier':name);add(b,'small','')
  b.onclick=()=>{
   if(locked())return
   dialog.close();select(0);design=kind
   $('hint').textContent=(kind==='street'?'Deux maisons et une rue pavée':name)+' · Choisis un emplacement · Observer pour annuler'
   $('hint').style.display='block';world.style.cursor='crosshair'
  }
 }
 function building(){
  for(const b of $('designs').children){
   const kind=b.dataset.design,street=kind==='street'
   const [,base,stone]=Urbanus.designs[kind]
   const cost=street&&S.aetas.known.includes('Préfabrication')?18:base
   b.lastChild.textContent=street&&S.aetas.age<2?'Dès le Bourg':cost+' bois'+(stone?' · '+stone+' p.':'')
   b.disabled=locked()||S.wood<cost||S.stone<stone||street&&S.aetas.age<2
  }
  const sites=Object.entries(S.urban.sites)
  $('worksTitle').textContent='Architectura · Aménager la ville'+(sites.length?' · '+sites.length+' en chantier':'')
  $('siteList').replaceChildren()
  for(const [id,job] of sites){
   const p=S.people.find(v=>v.uid===job.worker)
   const b=add($('siteList'),'button',(p?.name||'En attente')+' · '+Math.floor(job.progress*100)+' %')
   b.onclick=()=>{
    const site=S.objects.find(o=>o.id===+id)
    if(site){dialog.close();following=false;camX=site.x;camY=site.y-10;z=2.5;resize()}
   }
  }
 }
 let data
 const inks={water:'#319adb',sewer:'#a377d9',waste:'#ee9946',air:'#51b178'}
 function utilities(){
  $('aquaTitle').textContent='Aqua · Réseaux et environnement'+(S.aetas.age>=2&&data.grace?' · '+data.grace+' j de transition':'')
  const stats=$('waterStats'),tools=$('waterTools')
  stats.replaceChildren()
  const ctx=$('waterChart').getContext('2d')
  ctx.clearRect(0,0,520,96)
  const history=S.aqua.history
  $('waterChart').hidden=!history.length
  for(const [k,ink] of Object.entries(inks)){
   const box=add(stats,'div',''),v=data.stats[k]
   box.style.setProperty('--ink',ink)
   const ready=k==='air'?S.aetas.age>=3:!!v
   const pct=v?v.demand?Math.round(v.served*100/v.demand):100:data.quality
   add(box,'b',ready?pct+' %':'—')
   add(box,'span',layers[k])
   add(box,'small',!ready?k==='water'?'Dès le Bourg':'Dès la Cité':v?v.served+' / '+v.demand+' unités · capacité '+v.capacity:'Moyenne des résidents')
   if(!ready)continue
   ctx.beginPath();ctx.strokeStyle=ink;ctx.lineWidth=4
   history.forEach((v,i)=>{if(v[k]!=null)ctx.lineTo(6+i*508/Math.max(1,history.length-1),90-v[k]*.84)})
   ctx.stroke()
  }
  $('waterBill').textContent='Entretien prévu · '+data.paid+' / '+data.cost+' pièces par jour · Trésor '+S.civitas.treasury
  $('waterGrace').textContent=(S.aetas.age<2?'Réseaux au Bourg.':data.grace?'Transition · '+data.grace+' j sans frais ni effet sur les habitants.':data.paid<data.cost?'Budget insuffisant, capacité réduite.':'Bilan quotidien actif.')+' Historique sur 30 jours · '+S.aqua.pipes.length+' tronçons.'
  tools.replaceChildren()
  for(const type of ['Puits','Aqueduc']){
   const i=Aetas.plans.findIndex(p=>p.type===type),plan=Aetas.plans[i],error=Aetas.reason(S,plan)
   const b=add(tools,'button',type)
   add(b,'small',error||plan.wood+' bois · '+plan.stone+' pierres')
   b.disabled=locked()||!!error;b.onclick=()=>{dialog.close();select(10+i)}
  }
  for(const [kind,[name,age,w,p,key,cap]] of Object.entries({...Aqua.plans,pipe:['Canalisation',2,0,1],cut:['Retirer',2,0,0]})){
   const b=add(tools,'button',name)
   b.dataset.water=kind
   add(b,'small',S.aetas.age<age?'Dès '+(age===2?'le Bourg':'la Cité'):cap?'+'+cap+' · '+w+' bois · '+p+' pierres':p?'1 pierre / 20 unités':'Un tronçon')
   b.disabled=locked()||S.aetas.age<age||S.wood<w||S.stone<p||kind==='cut'&&!S.aqua.pipes.length
   b.onclick=()=>{
    if(locked())return
    dialog.close();select(0);waterTool=kind;waterData=data;waterLayer=key||(layer==='sewer'?'sewer':'water')
    $('hint').textContent=name+' · '+(kind==='pipe'?'Choisis le départ puis l’arrivée':kind==='cut'?'Vise le tronçon à retirer':'Choisis une clairière')+' · Observer pour annuler'
    $('hint').style.display='block';world.style.cursor='crosshair'
   }
  }
 }
 let power
 const powerNames={produced:['Production','#ffd152'],demand:['Demande','#ff9378'],served:['Distribué','#66dfc2']}
 function electricity(){
  const e=S.energy,v=power,ready=S.aetas.age>=3
  $('energyTitle').textContent='⚡ Energia · Électricité · '+(!ready?'Dès la Cité':v.grace?v.grace+' j de transition':v.served+' / '+v.demand+' unités')
  if(!$('energyPanel').open)return
  $('powerStatus').textContent='Prévision · '+v.weather+' · '+(v.served<v.demand?(v.demand-v.served)+' non servies'+(v.isolated?' dont '+v.isolated+' hors réseau alimenté':''):'Demande couverte')
  const stats=$('powerStats'),chart=$('powerChart').getContext('2d')
  stats.replaceChildren()
  chart.clearRect(0,0,640,130)
  const rows=e.history,peak=Math.max(1,...rows.map(v=>Math.max(v.produced,v.demand)))
  chart.strokeStyle='#ffffff2a';chart.lineWidth=1
  for(let y=10;y<=120;y+=27){chart.beginPath();chart.moveTo(0,y);chart.lineTo(640,y);chart.stroke()}
  for(const [key,[name,col]] of Object.entries(powerNames)){
   const box=add(stats,'div',v[key]);box.style.color=col;add(box,'small',name)
   chart.strokeStyle=col;chart.lineWidth=4;chart.beginPath()
   rows.forEach((v,i)=>chart.lineTo(4+632*i/Math.max(1,rows.length-1),119-110*v[key]/peak))
   chart.stroke()
  }
  add(add(stats,'div',v.reserve+' / '+v.capacity),'small','Batteries')
  $('powerLast').textContent=rows.length?'Historique · J'+rows[0].day+' à J'+rows.at(-1).day+' · Échelle 0–'+peak:'Historique sur 30 jours dès le premier bilan'
  $('powerFuel').textContent='Charbon '+e.coal+' · Bois utilisé '+v.wood+' / j · Stock prévu '+v.stored+' · Surplus perdu '+v.spill+' · Fret '+S.charge
  const actions=$('gridActions')
  actions.replaceChildren()
  for(const [value,name] of [['homes','Priorité aux foyers'],['industry','Priorité aux industries']]){
   const b=add(actions,'button',name)
   b.disabled=!ready||locked();b.setAttribute('aria-pressed',String(value===e.priority))
   b.onclick=()=>command({op:'energia',kind:'priority',value})
  }
  for(const [kind,name,limit] of [['pack','Vers le fret · 30',v.reserve<30],['unpack','Recharger · 30',S.charge<30||v.capacity-v.reserve<30]]){
   const b=add(actions,'button',name)
   b.disabled=locked()||limit||S.aetas.age<5;b.onclick=()=>command({op:'energia',kind})
  }
  for(const b of $('gridTools').children){
   const kind=b.dataset.power
   const [,age,w,p]=Energia.plans[kind]||['',3,0,kind==='line'?1:0]
   b.disabled=locked()||age>S.aetas.age||S.wood<w||S.stone<p||kind==='remove'&&!e.lines.length
   b.lastChild.textContent=age>S.aetas.age?Aetas.ages[age].name:w?w+' bois · '+p+' pierres':p?'1 pierre / 20 unités':'Un tronçon'
  }
 }
 for(const [kind,[name,age,w,p,qty]] of Object.entries({...Energia.plans,line:['Ligne'],remove:['Retirer']})){
  const b=add($('gridTools'),'button','')
  b.dataset.power=kind
  if(w){
   const el=make(38,45),prev=c;c=el.getContext('2d')
   try{powerPlant(name,19,38)}finally{c=prev}
   b.append(el)
  }
  add(b,'span',name)
  add(b,'small',({biomass:'85 / 4 bois',coal:'180 / 2 charbons',mine:'+3 charbons / j',relay:'Rayon 85',battery:'Stockage 120',dam:'Rive · 45 à 145',line:'Deux extrémités',remove:'Ligne électrique'})[kind]||'Jusqu’à '+qty)
  add(b,'small','')
  b.onclick=()=>{
   if(locked())return
   dialog.close();select(0);electric=true;waterTool=kind;waterData=power
   $('hint').textContent=name+' · '+(kind==='line'?'Choisis les deux extrémités':kind==='remove'?'Vise le tronçon':kind==='dam'?'Choisis la rive':'Choisis une clairière')+' · Observer pour annuler'
   $('hint').style.display='block';world.style.cursor='crosshair'
  }
 }
 $('energyPanel').ontoggle=()=>{
  if($('energyPanel').open&&S.aetas.age>=3)layer='electricity'
  update(true)
 }
 for(const [kind,[name]] of Object.entries(Mobilitas.plans)){
  const b=add($('mobTools'),'button','')
  b.dataset.transport=kind
  if(kind!=='remove'){
   const el=make(38,32),old=c;c=el.getContext('2d')
   try{transitVehicle(kind,19,24)}finally{c=old}
   b.append(el)
  }
  add(b,'span',name);add(b,'small','')
  b.onclick=()=>{
   if(locked())return
   dialog.close();select(0);transport=true;waterTool=kind
   $('hint').textContent=name+' · '+(kind==='signal'?'Vise une route':kind==='remove'?'Vise un arrêt ou une gare':'Choisis le premier arrêt')+' · Observer pour annuler'
   $('hint').style.display='block';world.style.cursor='crosshair'
  }
 }
 for(const [value,name] of [['mixed','Trafic mixte'],['public','Sans voitures privées']]){
  const b=add($('mobPolicy'),'button',name)
  b.dataset.policy=value;b.onclick=()=>command({op:'mobilitas',kind:'policy',value})
 }
 function mobility(){
  const m=S.mobility,v=m.today,history=m.history
  $('mobilityTitle').textContent='Mobilitas · Transports · '+m.lines.length+' ligne'+(m.lines.length===1?'':'s')
  for(const b of $('mobTools').children){
   const kind=b.dataset.transport,[,age,w,p,cap]=Mobilitas.plans[kind]
   b.disabled=locked()||S.aetas.age<age||S.wood<w||S.stone<p+(cap?2:0)||kind==='remove'&&!m.lines.length
   b.lastChild.textContent=S.aetas.age<age?'Âge · '+Aetas.ages[age].name:cap?w+' bois · '+(p+2)+'–'+(p+8)+' pierres':w?'2 bois · 1 pierre':'Vise un arrêt'
  }
  for(const b of $('mobPolicy').children){
   b.disabled=locked()||S.aetas.age<4;b.setAttribute('aria-pressed',String(m.policy===b.dataset.policy))
  }
  if(!$('mobility').open)return
  const stats=$('mobStats')
  stats.replaceChildren()
  for(const [name,value] of [['Passages',v.road],['Bus',v.bus],['Train',v.rail],['Biens livrés',v.freight]])add(add(stats,'div',value),'small',name)
  $('mobStatus').textContent=(v.road?Math.round(v.slow/v.road*100):0)+' % de passages ralentis · '+S.people.filter(p=>p.transit==='wait').length+' en attente'
  const chart=$('mobChart').getContext('2d')
  chart.clearRect(0,0,600,118);chart.lineWidth=1;chart.strokeStyle='#ffffff33'
  for(let i=8;i<118;i+=25){chart.beginPath();chart.moveTo(0,i);chart.lineTo(600,i);chart.stroke()}
  const peak=Math.max(1,...history.map(v=>v.road))
  for(const [k,col] of [['road','#76e3d1'],['slow','#ffac73']]){
   chart.beginPath();chart.lineWidth=4;chart.strokeStyle=col
   history.forEach((v,i)=>chart.lineTo(4+592*i/Math.max(1,history.length-1),108-100*v[k]/peak))
   chart.stroke()
  }
  const lines=$('mobLines');lines.replaceChildren()
  for(const l of m.lines){
   const [name,,,,cap]=Mobilitas.plans[l.kind]
   const box=add(lines,'div',name+' '+l.id+' · '+l.passengers+' / '+cap+' places · '+l.trips+' montées')
   if(l.kind==='rail')box.style.borderColor='#bd5836'
  }
 }
 $('mobility').ontoggle=()=>{
  if($('mobility').open)layer='traffic'
  update(true)
 }
 for(const [kind,name] of [['hospital','Hôpital'],...Object.entries(Sanitas.plans).filter(([k])=>k!=='temple').map(([k,p])=>[k,p[0]])]){
  const b=add($('careTools'),'button',''),el=make(38,40),old=c
  b.dataset.care=kind
  c=el.getContext('2d')
  try{if(kind==='hospital')civic({type:name,x:19,y:33});else healthBuilding(name,19,33)}finally{c=old}
  b.append(el);add(b,'span',name);add(b,'small','')
  b.onclick=()=>{
   if(locked())return
   dialog.close()
   if(kind==='hospital')return select(10+Aetas.plans.findIndex(p=>p.type===name))
   select(0);medical=true;waterTool=kind
   $('hint').textContent=name+' · Choisis une clairière · Observer pour annuler'
   $('hint').style.display='block';world.style.cursor='crosshair'
  }
 }
 for(const [value,name] of [['urgent','Malades et urgences'],['all','Tous les patients']]){
  const b=add($('carePolicy'),'button',name)
  b.dataset.carePolicy=value;b.onclick=()=>command({op:'sanitas',kind:'policy',value})
 }
 function carePanel(){
  const v=S.sanitas,row=v.history.at(-1),sick=S.people.filter(p=>!p.voyaging&&p.ill).length
  $('healthTitle').textContent='Sanitas · Santé et secours'+(sick?' · '+sick+' malades':'')+(v.units.length?' · '+v.units.length+' en route':'')
  for(const b of $('careTools').children){
   const kind=b.dataset.care
   const hospital=kind==='hospital'?Aetas.plans.find(p=>p.type==='Hôpital'):null
   const [name,age,w,p]=hospital?[hospital.type,hospital.age,hospital.wood,hospital.stone]:Sanitas.plans[kind]
   const count=S.objects.filter(o=>o.type===name).length
   b.disabled=locked()||S.aetas.age<age||S.wood<w||S.stone<p||count>=4
   b.lastChild.textContent=age>S.aetas.age?Aetas.ages[age].name:count===4?'4 en service':w+' bois · '+p+' pierres'
  }
  for(const b of $('carePolicy').querySelectorAll('button')){
   b.disabled=locked()||S.aetas.age<3;b.setAttribute('aria-pressed',String(v.policy===b.dataset.carePolicy))
  }
  if(!$('sanitas').open)return
  const list=Sanitas.hospitals(S,island.controlled),stats=Sanitas.stats(S)
  const beds=list.reduce((n,h)=>n+h.beds,0),staff=list.reduce((n,h)=>n+h.team.length,0)
  $('careHeader').textContent='Garde prévue · '+staff+' soignants · '+beds+' lits'+(list.some(h=>!h.powered)?' · Coupure électrique':'')
  const box=$('careNumbers');box.replaceChildren()
  for(const [name,value] of [['Malades',sick],['Soins',row?.treated||0],['En attente',row?.waiting||0],['Remèdes',v.stock]])add(add(box,'div',value),'small',name)
  $('careDetail').textContent=(row?.elderly||0)+' aînés accompagnés · '+(row?'Bilan du jour '+row.day:'Premier bilan demain')
  const chart=$('careChart').getContext('2d'),rows=v.history
  chart.clearRect(0,0,600,114);chart.lineWidth=1;chart.strokeStyle='#ffffff33'
  for(let i=7;i<114;i+=25){chart.beginPath();chart.moveTo(0,i);chart.lineTo(600,i);chart.stroke()}
  const peak=Math.max(1,...rows.map(v=>Math.max(v.beds,v.waiting,v.treated)))
  const legend=$('careLegend');legend.replaceChildren();add(legend,'span','30 jours · ')
  for(const [k,col,name] of [['beds','#ffda7c','Lits'],['treated','#76e3d1','Soins'],['waiting','#ff9576','Attente']]){
   add(legend,'span',name+'  ').style.color=col
   chart.beginPath();chart.lineWidth=4;chart.strokeStyle=col
   rows.forEach((v,i)=>chart.lineTo(4+592*i/Math.max(1,rows.length-1),108-100*v[k]/peak))
   chart.stroke()
  }
  const report=$('careReport');report.replaceChildren()
  const years=S.people.reduce((a,p)=>a+(p.longevity||80),0)/Math.max(1,S.people.length)
  add(add(report,'div','Urgences · '+(stats.calls?stats.delay.toFixed(1)+' s en moyenne':'Aucun délai mesuré')),'small',stats.calls+' interventions · '+stats.late+' tardives sur 30 jours')
  add(add(report,'div','Sécurité · '+stats.solved+' / '+stats.crime+' vols résolus'),'small','Patrouilles et incidents sur 30 jours')
  add(add(report,'div','Longévité prévue · '+years.toFixed(1)+' ans'),'small',stats.mortality.toFixed(2)+' décès / 1 000 hab. par jour'+(stats.mean!=null?' · Âge moyen au décès '+stats.mean.toFixed(1)+' ans':''))
  $('careNews').textContent=v.log.slice(0,2).join('   •   ')
 }
 $('sanitas').ontoggle=()=>{
  if($('sanitas').open&&layer!=='crime')layer='medic'
  update(true)
 }
 for(const [name,v] of Object.entries(Cultura.venues)){
  const b=add($('cultureTools'),'button',''),el=make(40,42),old=c
  b.dataset.venue=name;c=el.getContext('2d')
  try{cultureBuilding(name,20,35)}finally{c=old}
  b.append(el);add(b,'span',name);add(b,'small','')
  b.onclick=()=>{
   if(locked())return
   dialog.close();select(0);cultureTool=true;waterTool=name
   $('hint').textContent=name+' · Choisis une clairière · Observer pour annuler'
   $('hint').style.display='block';world.style.cursor='crosshair'
  }
 }
 for(const [key,[name,type,cost]] of Object.entries(Cultura.programs)){
  const b=add($('cultureEvents'),'button',name+' · '+cost)
  b.dataset.event=key;b.onclick=()=>command({op:'cultura',kind:'event',value:key})
 }
 function culturePanel(){
  if(!$('cultura').open)return
  const {history,scores}=S.culture,row=history.at(-1)?.day===day()?history.at(-1):null
  const rank=Object.entries(scores).sort((a,b)=>b[1]-a[1])
  $('identity').textContent=rank[0][1]?'Identité · '+rank[0][0]:'Premières traditions'
  $('attendance').textContent=(row?.visits||0)+' sorties · '+(row?.tourists||0)+' visiteurs · +'+(row?.revenue||0)+' au trésor'
  $('origins').textContent=row?.origins.map(o=>o.name+' × '+o.n).join(' · ')||'Aucune arrivée maritime'
  $('cultureScores').replaceChildren()
  for(const [name,n] of rank)add($('cultureScores'),'div',name+' · '+n).style.background='linear-gradient(to right,#a25060 '+100*n/Math.max(1,rank[0][1])+'%,#ffffff15 0)'
  const g=$('cultureChart').getContext('2d'),peak=Math.max(1,...history.flatMap(r=>[r.visits,r.tourists]))
  g.clearRect(0,0,420,76)
  for(const r of history){
   const x=406-(day()-r.day)*14
   g.fillStyle='#ffcf70';g.fillRect(x,75,6,-70*r.visits/peak)
   g.fillStyle='#65d8eb';g.fillRect(x+6,75,6,-70*r.tourists/peak)
  }
  for(const b of $('cultureTools').children){
   const name=b.dataset.venue,v=Cultura.venues[name],count=S.objects.filter(o=>o.type===name).length
   b.disabled=locked()||S.aetas.age<v.age||S.wood<v.wood||S.stone<v.stone||count>=4
   b.lastChild.textContent=(S.aetas.age<v.age?['','','Bourg','Cité','Royaume'][v.age]+' · ':count+'/4 · ')+v.wood+' bois · '+v.stone+' pierres'
  }
  $('cultureStaff').textContent=S.people.filter(p=>p.artist).map(p=>p.name+' · '+p.artist).join(' / ')||'Recrutement à la prochaine journée.'
  $('cultureAgenda').textContent=(row?.event||'Organiser aujourd’hui')+' · Trésor '+S.civitas.treasury
  for(const b of $('cultureEvents').children){
   const reason=Cultura.reason(S,b.dataset.event)
   b.disabled=locked()||!!reason;b.title=reason||'Lancer les festivités'
  }
  $('cultureLog').textContent=history.filter(r=>r.event&&r!==row).slice(-3).reverse().map(r=>'J'+r.day+' · '+r.event).join(' / ')
 }
 $('cultura').ontoggle=()=>{
  if($('cultura').open)layer='culture'
  update(true)
 }
 for(const type of ['École','Université','Laboratoire']){
  const b=add($('studyTools'),'button',''),el=make(40,42),old=c
  b.dataset.study=type
  c=el.getContext('2d')
  try{if(type==='Laboratoire')laboratory(20,35);else civic({type,x:20,y:35})}finally{c=old}
  b.append(el);add(b,'span',type);add(b,'small','')
  b.onclick=()=>{
   if(locked())return
   dialog.close()
   if(type!=='Laboratoire')return select(10+Aetas.plans.findIndex(p=>p.type===type))
   select(0);studyTool=true;waterTool='lab'
   $('hint').textContent='Laboratoire · Choisis une clairière · Observer pour annuler'
   $('hint').style.display='block';world.style.cursor='crosshair'
  }
 }
 for(const [value,name] of Object.entries({auto:'Auto',...Scientia.fields})){
  const b=add($('studyFocus'),'button',name)
  b.dataset.focus=value;b.onclick=()=>command({op:'scientia',kind:'focus',value})
 }
 function educationPanel(){
  const v=S.scientia,rows=v.history,row=rows.at(-1),locals=S.people.filter(p=>!p.voyaging)
  const graduates=locals.filter(p=>p.degree)
  $('studyTitle').textContent='Scientia · Éducation et recherche · '+graduates.length+' diplômés'
  for(const b of $('studyTools').children){
   const type=b.dataset.study,plan=Aetas.plans.find(p=>p.type===type)
   const count=S.objects.filter(o=>o.type===type).length
   const error=plan?Aetas.reason(S,plan):!S.objects.some(o=>o.type==='Université')?'Université requise':count>=4?'En service':S.wood<18||S.stone<8?'Réserves insuffisantes':''
   b.disabled=!!error||locked()
   b.lastChild.textContent=count+' en ville · '+(error||(plan?.wood??18)+' bois · '+(plan?.stone??8)+' pierres')
  }
  for(const b of $('studyFocus').querySelectorAll('button')){
   b.disabled=locked()||S.aetas.age<5;b.setAttribute('aria-pressed',String(v.focus===b.dataset.focus))
  }
  if(!$('scientia').open)return
  $('studyHeader').textContent=row?'Jour '+row.day+' · '+row.teachers+' enseignants · '+row.posts+' postes pourvus':'Premier bilan à la fin de la journée'
  const box=$('studyNumbers');box.replaceChildren()
  for(const [name,value] of [['École',(row?.pupils||0)+' / '+(row?.seats||0)],['Université',(row?.students||0)+' / '+(row?.places||0)],['Diplômés',graduates.length],['Savoirs des labos','+'+(row?.points||0)]])add(add(box,'div',value),'small',name)
  $('studyWaiting').textContent=(row?.waiting||0)+' en attente de formation · '+(row?.graduates||0)+' nouveaux diplômes'
  const chart=$('studyChart').getContext('2d'),peak=Math.max(1,...rows.map(v=>Math.max(v.pupils,v.students)))
  chart.clearRect(0,0,600,116);chart.lineWidth=1;chart.strokeStyle='#ffffff33'
  for(let i=7;i<114;i+=25){chart.beginPath();chart.moveTo(0,i);chart.lineTo(600,i);chart.stroke()}
  const legend=$('studyLegend');legend.replaceChildren()
  add(legend,'span','30 jours · ')
  for(const [k,col,name] of [['pupils','#ffda7c','Élèves'],['students','#7be5d0','Étudiants']]){
   add(legend,'span',name+' · ').style.color=col
   chart.beginPath();chart.lineWidth=4;chart.strokeStyle=col
   rows.forEach((v,i)=>chart.lineTo(4+592*i/Math.max(1,rows.length-1),108-100*v[k]/peak))
   chart.stroke()
  }
  add(legend,'span','Maximum '+peak)
  const fields=$('studyFields');fields.replaceChildren()
  for(const [i,[k,name]] of Object.entries(Scientia.fields).entries()){
   const el=add(fields,'div',name)
   el.style.setProperty('--ink',['#207e78','#c8664d','#d5a042','#6476ad'][i])
   add(el,'small',locals.filter(p=>p.course===k).length+' en formation')
   add(el,'small',graduates.filter(p=>p.post===k).length+' en poste sur '+graduates.filter(p=>p.degree===k).length+' diplômés')
  }
  $('studyEconomy').textContent='Mobilité sociale du jour · '+(row?.up||0)+' hausses et '+(row?.down||0)+' baisses de catégorie · Salaire moyen des diplômés en emploi '+(row?.pay||0).toLocaleString('fr-FR')+' pièces'
  const list=$('studyGraduates');list.replaceChildren()
  if(v.events.length)add(list,'b','Derniers diplômes')
  for(const [d,name,field,uid] of v.events.slice(0,3)){
   const b=add(list,'button',name+' · '+field+' · J'+d)
   b.disabled=!locals.some(p=>p.uid===uid)
   b.onclick=()=>{dialog.close();profile(uid)}
  }
 }
 $('scientia').ontoggle=()=>{
  if($('scientia').open)layer='education'
  update(true)
 }
 function update(force=false){
  if(!dialog.open)return
  const stamp=[...Object.values(S.urban.sites).map(v=>Math.floor(100*v.progress)),S.aetas.age,S.populationLimit,S.uid,S.culture.history.at(-1)?.visits,S.culture.history.at(-1)?.event,S.civitas.treasury,S.scientia.focus,S.sanitas.policy,S.sanitas.units.length,S.sanitas.stock,S.mobility.lines.length,S.mobility.policy,$('mobility').open||$('sanitas').open?Math.floor(Date.now()/550):0,S.energy.lines.length,S.energy.priority,S.charge,S.aqua.pipes.length,S.objects.length,S.people.length,S.wood,S.stone,S.roads.length,day(),Math.floor(S.time/4),S.urban.auto,locked(),Date.now()<pending].join('/')
  if(!force&&last===stamp)return
  last=stamp
  building();mobility();carePanel();educationPanel();culturePanel()
  power=Energia.analyse(S);electricity()
  data=Aqua.analyse(S);utilities()
  const attractions=Cultura.sites(S).filter(o=>Cultura.venues[o.type].theme)
  rows=Urbanus.survey(S).map(h=>({...h,culture:Math.min(100,25*attractions.filter(o=>Math.hypot(o.x-h.x,o.y-h.y)<=90).length),traffic:100-Mobilitas.intensity(S,Mobilitas.cell(h)),electricity:power.lots[h.id],...data.lots[h.id]}))
  for(const h of rows){
   h.incidents=S.justice.cases.filter(f=>f.home===h.id).length;h.crime=Math.max(0,80-20*h.incidents)
   const adults=h.people.filter(p=>p.age>=18&&!p.voyaging&&p.unemployed!=null)
   h.employment=adults.length?Math.round(100*adults.filter(p=>!p.unemployed).length/adults.length):null
  }
  for(const b of $('cityLayers').children)b.disabled=(!!inks[b.dataset.key]||b.dataset.key==='electricity')&&S.aetas.age<(b.dataset.key==='water'?2:3)
  labour()
  if(!rows.some(h=>h.id===chosen))chosen=rows[0]?.id
  $('cityTitle').textContent='Urbanus · '+($('islandName').textContent||'Belle-Rive')
  $('cityDate').textContent=Urbanus.rank(S.people.length)+' · Jour '+day()+' · '+S.wood+' bois · '+S.stone+' pierres'
  const metrics=$('cityMetrics')
  metrics.replaceChildren()
  const avg=k=>Math.round(S.people.reduce((a,p)=>a+(p[k]||0),0)/Math.max(1,S.people.length))
  const covered=rows.reduce((n,h)=>n+h.people.length*h.cover.filter(Boolean).length,0)
  for(const [name,v] of [['Population',S.people.length+' / '+Math.min(S.populationLimit,S.aetas.caps?.population??1000)],['Logements',rows.length],['Santé',avg('health')+' %'],['Bonheur',avg('joy')+' %'],['Instruction',avg('education')+' %'],['Services',Math.round(20*covered/Math.max(1,S.people.length))+' %']]){
   const box=add(metrics,'div',v);add(box,'small',name)
  }
  demographics()
  renderMap()
  const plans=$('cityPlans')
  plans.replaceChildren()
  for(const [j,k] of Urbanus.services.entries()){
   const i=Aetas.plans.findIndex(o=>o.type===k),plan=Aetas.plans[i],error=Aetas.reason(S,plan)
   const b=add(plans,'button',''),prev=c,el=make(44,40)
   c=el.getContext('2d');try{civic({x:22,y:33,type:k})}finally{c=prev}
   b.append(el)
   const label=add(b,'span',k+' × '+S.objects.filter(o=>o.type===k).length)
   add(label,'small',error||plan.wood+' bois · '+plan.stone+' pierres')
   add(label,'small',k==='Hôpital'&&S.aetas.known.includes('Médecine')?'+15 santé par soin · 4 lits par soignant, 6 par médecin':plan.use)
   add(b,'em','Rayon '+Urbanus.radius[j])
   b.disabled=!!error||locked()
   b.onclick=()=>{dialog.close();select(10+i)}
  }
  $('cityDaily').textContent=S.urban.treated+' soins · '+S.urban.students+' élèves au dernier bilan · '+S.urban.rescues+' feux maîtrisés au total'
  const {count,stone}=Urbanus.paving(S)
  $('cityRoads').textContent=(S.roads.length-count)+' / '+S.roads.length+' tronçons pavés · les habitants à pied se déplacent plus vite.'
  $('cityPave').textContent=S.aetas.age<2?'Pavage dès le bourg':count?'Paver · '+stone+' pierre(s)':'Voirie à jour'
  $('cityPave').disabled=locked()||S.aetas.age<2||!count||stone>S.stone||Date.now()<pending
  $('cityPave').onclick=()=>command({op:'pave',price:stone})
  $('cityGrowth').textContent=S.urban.districts+' quartier(s) · Dès le bourg, à 85 % de capacité, deux maisons et une rue tous les 3 jours si le terrain et les réserves le permettent. Coût de '+(S.aetas.known.includes('Préfabrication')?18:24)+' bois et 4 pierres, avec 16 bois de réserve.'
  $('cityAuto').textContent=S.urban.auto?'Suspendre l’extension':'Activer l’extension'
  $('cityAuto').disabled=locked()||Date.now()<pending
  $('cityAuto').onclick=()=>command({op:'auto',enabled:!S.urban.auto})
 }
 for(const [key,name] of Object.entries(layers)){
  const b=add($('cityLayers'),'button',name)
  b.dataset.key=key;b.onclick=()=>{layer=key;renderMap()}
 }
 map.onclick=e=>{
  const bounds=map.getBoundingClientRect()
  const dist=h=>Math.hypot((e.clientX-bounds.left)*640/bounds.width-h.x,(e.clientY-bounds.top)*360/bounds.height-h.y)
  chosen=rows.slice().sort((a,b)=>dist(a)-dist(b))[0]?.id;renderMap()
 }
 $('cityButton').onclick=()=>{select(0);dialog.showModal();dialog.scrollTop=0;chosen=null;$('cityNotice').textContent='Sélectionne une maison sur la carte pour consulter son quartier.';update(true)}
 $('cityClose').onclick=()=>dialog.close()
 return {update}
})()
