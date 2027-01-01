const Ocean=(()=>{
 const map=$('ocean'),area=$('waters'),view=$('seaView'),boat=$('sailboat')
 let current,entries=[],scale=1,pending=false,load=false,trip
 const palette=['','#65d5ca','#ffdf94','#9bc849','#4e973e','#e7ad61','#f7fcff','#788f44','#6e7995']
 let empire,tab="map",actionPending=false
 let world,refresh=0,waiting=false
 const routes=$('routes'),ports=$('ports')
 const lookup=id=>entries.find(r=>r.id===id)
 function lines(){
   const ctx=routes.getContext('2d')
   ctx.clearRect(0,0,routes.width,routes.height)
   ctx.lineWidth=2;ctx.setLineDash([6,6])
   function route(a,b,color,p){
     if(!a||!b)return
     ctx.strokeStyle=color
     ctx.beginPath();ctx.moveTo(a.px,a.py);ctx.lineTo(b.px,b.py);ctx.stroke()
     if(p==null)return
     ctx.save();ctx.translate(a.px+(b.px-a.px)*p,a.py+(b.py-a.py)*p)
     ctx.fillStyle='#673f28';ctx.fillRect(-10,1,20,4)
     ctx.fillStyle='#fff5cb';ctx.beginPath();ctx.moveTo(-8,-1);ctx.lineTo(1,-15);ctx.lineTo(7,-1);ctx.fill()
     ctx.restore()
   }
   for(const b of entries)if(b.parent){
     const a=lookup(b.parent)
     if(!a)continue
     const color=a.nation?.color||'#8a461c'
     ctx.save();ctx.translate(a.px,a.py);ctx.rotate(Math.atan2(b.py-a.py,b.px-a.px))
     const length=Math.hypot(b.px-a.px,b.py-a.py)
     ctx.beginPath();ctx.roundRect(-115*scale,-78*scale,length+230*scale,156*scale,75*scale)
     ctx.fillStyle=color+'29';ctx.strokeStyle=color;ctx.fill();ctx.stroke();ctx.restore()
     route(a,b,color)
   }
   for(const b of entries)if(b.allied)route(lookup(current.home),b,'#ffde84')
   for(const r of world.routes)route(lookup(r.from),lookup(r.to),'#fff7dd',r.progress)
 }
 function detail(){
   const r=lookup(ports.value)
   if(!r||!world)return
   if(empire){
     $('realmTabs').querySelector('[data-tab=talk]').textContent='Diplomatie'+(empire.talks.some(v=>v.to===current.home)?' •':'')
     const council=empire.league
     $('realmTabs').querySelector('[data-tab=league]').textContent='Foedus II'+(council?.incoming||council?.own?.vote?' •':'')
     $('realmTabs').querySelector('[data-tab=militia]').textContent='Militia'+(empire.militia?.offers.some(v=>v.to===current.home)?' •':'')
     if(tab!=='map')Empire.draw(tab,empire,r,current,lookup,a=>{
       if(actionPending)return
       actionPending=a.kind||true;load=true
       $('mapNotice').textContent='Envoi…'
       online.enqueue({command:tab==='network'?'passage':'imperium',to:r.id,...a})
     },entries,sail)
   }
   const n=r.nation,own=r.id===current.home
   $('nationInfo').textContent=[n?'⚑ '+n.name:r.name,r.sectors?r.sectors+' balise'+(r.sectors>1?'s':''):null,Terra.layouts[r.layout],...(r.habitats||[]).map(k=>Terra.labels[k]),r.age,r.chief&&'Chef · '+r.chief,n?.specialty,n?.temper,n?.tradition].filter(Boolean).join(' · ')
   $('nationRelation').textContent=own?'Ton île · Choisis une destination pour consulter ses relations.':
     (r.allied?'Alliance':'Opinion')+' · '+(r.opinion>0?'+':'')+r.opinion+' / 100 · '+r.population+' habitants'
   if(r.parent)$('nationRelation').textContent+=' · Colonie de '+lookup(r.parent)?.name
   if(r.id==='reef')$('nationRelation').textContent='Terre inhabitée · Fondation depuis Imperium'
   $('sendGift').disabled=own||!current.writable||!r.rate
   for(const [key,id] of [['trade','autoTrade'],['migration','autoMove']]){
     $(id).disabled=!current.writable||!world.rules[key]
     if(!waiting)$(id).checked=world.options[key]
   }
   $('relationsLog').replaceChildren(...world.history.map(h=>{
     const p=document.createElement('p')
     p.textContent='J'+h.day+' · '+(lookup(h.a)?.name||'…')+' → '+(lookup(h.b)?.name||'…')+' · '+h.text
     return p
   }))
   if(!world.history.length)$('relationsLog').textContent='Aucun événement pour le moment.'
 }
 function switchTab(next){
   tab=next
   map.classList.toggle('concordia',tab==='network'||tab==='borders'||tab==='militia'||tab==='league')
   map.classList.toggle('realm',tab!=='map')
   $('mundus').hidden=tab!=='map'
   $('imperium').hidden=tab==='map'
   for(const btn of $('realmTabs').children)btn.setAttribute('aria-pressed',String(btn.dataset.tab===tab))
   if(entries.length){layout();detail()}
 }
 for(const btn of $('realmTabs').children)btn.onclick=()=>{ $('mapNotice').textContent='';switchTab(btn.dataset.tab) }
 ports.onchange=()=>{ $('mapNotice').textContent='';detail() }
 $('sendGift').onclick=()=>{
   online.enqueue({command:'gift',to:ports.value})
   load=true
 }
 $('autoMove').onchange=$('autoTrade').onchange=()=>{
   waiting=true
   online.enqueue({command:'autonomy',trade:$('autoTrade').checked,migration:$('autoMove').checked})
   load=true
 }
 function draw(row){
   const tile=document.createElement('button')
   tile.className='islet'
   tile.dataset.isle=row.id
   if(row.nation){tile.dataset.nation=row.nation.name;tile.style.setProperty('--flag',row.nation.color)}
   const canvas=make(107,60),ctx=canvas.getContext('2d')
   for(let i=0;i<row.pixels.length;i++){
     const v=+row.pixels[i]
     if(!v)continue
     const x=i%107,y=Math.floor(i/107)
     ctx.fillStyle=palette[v]
     ctx.fillRect(x,y,1,1)
     if((v===4||v===3)&&i%31===0){
       ctx.fillStyle='#267047';ctx.fillRect(x,y-2,2,3)
       ctx.fillStyle='#5eab3e';ctx.fillRect(x,y-3,1,2)
     }
   }
   if(row.population)for(const [x,y] of [[48,29],[55,25],[57,33]]){
     ctx.fillStyle='#644437';ctx.fillRect(x,y,5,4)
     ctx.fillStyle='#fff0c8';ctx.fillRect(x+1,y,3,3)
     ctx.fillStyle='#bd4729';ctx.fillRect(x-1,y-1,7,2);ctx.fillRect(x,y-2,5,1)
   }
   const title=document.createElement('b'),info=document.createElement('small')
   title.textContent=row.id===current.home?'⚑ '+row.name:(row.nation?'⚑ ':'')+row.name
   info.textContent=row.population+' hab. · '+(row.rate?'Jour '+row.day:'Pause')+(row.players?' · '+row.players+' en ligne':'')
   tile.setAttribute('aria-current',String(row.id===current.id))
   tile.title=row.id===current.id?'Tu es ici':row.id===current.home?'Rentrer chez toi':'Visiter en observateur'
   tile.append(canvas,title,info)
   tile.onclick=()=>sail(row)
   area.append(tile)
   row.tile=tile
 }
 function layout(center=true){
   const w=Math.max(view.clientWidth,(Math.max(...entries.map(t=>t.x))-Math.min(...entries.map(t=>t.x))+1.1)*260*scale)
   const h=Math.max(view.clientHeight,(Math.max(...entries.map(t=>t.y))-Math.min(...entries.map(t=>t.y))+1.1)*185*scale)
   area.style.width=w+'px';area.style.height=h+'px'
   const mid=k=>(Math.min(...entries.map(t=>t[k]))+Math.max(...entries.map(t=>t[k])))/2
   const x0=mid('x'),y0=mid('y')
   for(const row of entries){
     row.px=w/2+(row.x-x0)*260*scale
     row.py=h/2+(row.y-y0)*185*scale
     Object.assign(row.tile.style,{left:row.px+'px',top:row.py+'px',transform:'translate(-50%,-50%) scale('+scale+')'})
   }
   const here=entries.find(t=>t.id===current.id)||lookup(current.home)||entries[0]
   boat.style.left=here.px+92*scale+'px'
   boat.style.top=here.py-36*scale+'px'
   routes.width=Math.ceil(w);routes.height=Math.ceil(h)
   lines()
   if(!center)return
   view.scrollLeft=here.px-view.clientWidth/2
   view.scrollTop=here.py-view.clientHeight/2
 }
 function sail(row){
   if(trip||pending||!row)return
   if(row.id===current.id)return map.close()
   const x=row.px+92*scale,y=row.py-36*scale
   const dx=x-parseFloat(boat.style.left),dy=y-parseFloat(boat.style.top)
   const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(1900,550+Math.hypot(dx,dy))
   $('voyage').textContent='Cap sur '+row.name+'…'
   view.scrollTo({left:row.px-view.clientWidth/2,top:row.py-view.clientHeight/2,behavior:'smooth'})
   trip=boat.animate([{transform:'translate(0,0)'},{transform:'translate('+dx/2+'px,'+(dy/2-32)+'px)'},{transform:'translate('+dx+'px,'+dy+'px)'}],{duration,easing:'ease-in-out',fill:'forwards'})
   trip.onfinish=()=>{
     if(!map.open)return
     pending=true
     online.travel(row.id)
   }
 }
 function open(){
   if(!current||map.open||pending)return
   closePanel()
   load=true
   area.querySelectorAll('.islet').forEach(t=>t.remove())
   entries=[];empire=null;actionPending=false;switchTab('map');world=null;waiting=false;routes.width=1
   for(const id of ['mapNotice','nationInfo','nationRelation','relationsLog'])$(id).textContent=''
   boat.hidden=true
   $('ports').replaceChildren()
   $('voyage').textContent='Lecture de la carte…'
   map.showModal()
 }
 function update(data){
   const t=data.territory
   if(!t)return
   const changed=current?.id!==t.id
   current=t
   if(changed){
     pending=false
     map.close()
     select(0);center()
     $('arch').hidden=false
     $('arch').title=t.home===t.id?'⚑ Archipel':'⚓ En visite · Archipel'
     $('islandName').textContent=t.name
     if(!t.writable)toast('Observation uniquement · '+t.name)
   }
   if(!map.open||changed||!data.mundus||trip)return
   world=data.mundus;empire={...data.imperium,league:data.imperium.league||empire?.league,militia:data.imperium.militia||empire?.militia,borders:data.imperium.borders||empire?.borders,network:data.federation||empire?.network}
   if(data.error)$('mapNotice').textContent=data.error
   if(!data.chart){
     if(entries.length)lines()
     if(Date.now()>refresh)load=true
     return
   }
   empire.network=data.federation
   $('networkTab').hidden=!data.federation
   if(tab==='network'&&!data.federation)switchTab('map')
   if(actionPending&&!data.error)$('mapNotice').textContent=tab==='network'?(['pact','withdraw'].includes(actionPending)?'Diplomatie mise à jour · synchronisation en cours.':'Départ enregistré · confirmation en attente.'):'Décision appliquée.'
   actionPending=false
   const first=!entries.length,selected=data.chart.some(r=>r.id===ports.value)?ports.value:t.id
   if(waiting&&!data.error)$('mapNotice').textContent='Préférences enregistrées.'
   waiting=false;refresh=Date.now()+7000
   ports.replaceChildren()
   for(const r of entries)r.tile.remove()
   load=false
   entries=data.chart
   for(const row of entries){
     draw(row)
     const option=new Option(row.name,row.id)
     option.selected=row.id===selected
     $('ports').add(option)
   }
   boat.hidden=false
   $('voyage').textContent=entries.length+' îles · Choisis une destination'
   layout(first);detail()
 }
 function zoom(factor){
   if(!entries.length||trip)return
   scale=Math.min(1.7,Math.max(.58,scale*factor))
   layout()
 }
 function reset(){
   pending=false;load=false;current=null;map.close()
   $('arch').hidden=true
 }
 $('arch').onclick=open
 $('dock').onclick=()=>sail(entries.find(t=>t.id===current.home))
 $('explore').onclick=()=>sail(entries.find(t=>t.id===$('ports').value))
 $('dismissSea').onclick=()=>{if(!pending)map.close()}
 map.oncancel=e=>{if(pending)e.preventDefault()}
 map.onclose=()=>{trip?.cancel();trip=null;load=false}
 $('seaPlus').onclick=()=>zoom(1.2)
 $('seaMinus').onclick=()=>zoom(1/1.2)
 view.onwheel=e=>{if(e.ctrlKey||e.deltaMode===1){e.preventDefault();zoom(e.deltaY<0?1.12:1/1.12)}}
 return {open,update,reset,get active(){return map.open},get enabled(){return !!current},get load(){return load},get readonly(){return current&&!current.writable}}
})()
