const UrbanView=(()=>{
 const dialog=$('city'),map=$('cityMap'),g=map.getContext('2d')
 const layers={density:'Densité',wealth:'Richesse',health:'Santé',joy:'Bonheur',education:'Instruction',cover:'Services'}
 const colors=['#d55b40','#f69b42','#ffdf68','#7bce8a','#20b8ac']
 const levels=['0–19','20–39','40–59','60–79','80–100']
 const measure=h=>layer==='cover'?h.cover.filter(Boolean).length:h[layer]
 const tone=h=>!h.people.length?'#b4b8ad':colors[Math.min(4,Math.floor(measure(h)/(layer==='wealth'?10:layer==='cover'?1:20)))]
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
   for(const h of rows){
    const {x,y}=h
    if(chosen===h.id){g.strokeStyle='white';g.lineWidth=2;g.beginPath();g.arc(x,y,15,0,Math.PI*2);g.stroke()}
    oval(x,y+5,12,4,shade)
    r(x-9,y-4,19,13,dark);r(x-7,y-3,15,10,tone(h))
    for(let i=0;i<8;i++){r(x-i-3,y-12+i,7+i*2,2,dark);if(i>1)r(x-i-1,y-12+i,3+i*2,1,tone(h))}
    r(x-2,y+2,5,6,dark)
   }
  }finally{c=prev}
  const keys=layer==='density'?['0–19','20–39','40–59','60–79','80+']:layer==='wealth'?['0–9','10–19','20–29','30–39','40+']:layer==='cover'?['0','1','2','3','4–5']:levels
  $('cityScale').replaceChildren()
  keys.forEach((text,i)=>add($('cityScale'),'span',text).style.setProperty('--tone',colors[i]))
  add($('cityScale'),'span','Vide').style.setProperty('--tone','#b4b8ad')
  const h=rows.find(h=>h.id===chosen),lot=$('cityLot')
  lot.replaceChildren()
  if(!h)return
  add(lot,'b',Urbanus.names[h.tier]+' · '+h.people.length+'/'+island.age().beds+' places')
  if(layer==='density')add(lot,'small',h.density+' habitants dans un rayon de 60.')
  add(lot,'small','Par habitant · '+h.wealth+' pièces · santé '+h.health+' % · bonheur '+h.joy+' % · instruction '+h.education+' %')
  const access=Urbanus.services.filter((_,i)=>h.cover[i])
  add(lot,'small',access.length?access.join(' · '):'Aucun service de proximité')
  add(lot,'button','Voir sur l’île').onclick=()=>{dialog.close();following=false;camX=h.x;camY=h.y;z=2;resize()}
  for(const b of $('cityLayers').children)b.setAttribute('aria-pressed',String(b.dataset.key===layer))
 }
 function update(force=false){
  if(!dialog.open)return
  const stamp=[S.uid,S.objects.length,S.people.length,S.wood,S.stone,S.roads.length,day(),Math.floor(S.time/4),S.urban.auto,locked(),Date.now()<pending].join('/')
  if(!force&&last===stamp)return
  last=stamp
  rows=Urbanus.survey(S)
  if(!rows.some(h=>h.id===chosen))chosen=rows[0]?.id
  $('cityTitle').textContent='Urbanus · '+($('islandName').textContent||'Belle-Rive')
  $('cityDate').textContent=Urbanus.rank(S.people.length)+' · Jour '+day()+' · '+S.wood+' bois · '+S.stone+' pierres'
  const metrics=$('cityMetrics')
  metrics.replaceChildren()
  const avg=k=>Math.round(S.people.reduce((a,p)=>a+(p[k]||0),0)/Math.max(1,S.people.length))
  const covered=rows.reduce((n,h)=>n+h.people.length*h.cover.filter(Boolean).length,0)
  for(const [name,v] of [['Population',S.people.length],['Logements',rows.length],['Santé',avg('health')+' %'],['Bonheur',avg('joy')+' %'],['Instruction',avg('education')+' %'],['Services',Math.round(20*covered/Math.max(1,S.people.length))+' %']]){
   const box=add(metrics,'div',v);add(box,'small',name)
  }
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
   add(label,'small',plan.use)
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
  $('cityGrowth').textContent=S.urban.districts+' quartier(s) · Dès le bourg, à 85 % de capacité, deux maisons et une rue tous les 3 jours si le terrain et les réserves le permettent. Coût de 24 bois et 4 pierres, avec 16 bois de réserve.'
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
