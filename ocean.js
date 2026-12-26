const Ocean=(()=>{
 const map=$('ocean'),area=$('waters'),view=$('seaView'),boat=$('sailboat')
 let current,entries=[],scale=1,pending=false,load=false,trip
 const palette=['','#65d5ca','#ffdf94','#9bc849','#4e973e','#e7ad61','#f7fcff','#788f44','#6e7995']
 function draw(row){
   const tile=document.createElement('button')
   tile.className='islet'
   tile.dataset.isle=row.id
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
   title.textContent=row.id===current.home?'⚑ '+row.name:row.name
   info.textContent=row.population+' hab. · '+(row.rate?'Jour '+row.day:'Pause')+(row.players?' · '+row.players+' en ligne':'')
   tile.setAttribute('aria-current',String(row.id===current.id))
   tile.title=row.id===current.id?'Tu es ici':row.id===current.home?'Rentrer chez toi':'Visiter en observateur'
   tile.append(canvas,title,info)
   tile.onclick=()=>sail(row)
   area.append(tile)
   row.tile=tile
 }
 function layout(){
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
   const here=entries.find(t=>t.id===current.id)
   boat.style.left=here.px+92*scale+'px'
   boat.style.top=here.py-36*scale+'px'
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
   entries=[]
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
     $('arch').textContent=t.home===t.id?'⚑ Archipel':'⚓ En visite · Archipel'
     $('islandName').textContent=t.name
     if(!t.writable)toast('Observation uniquement · '+t.name)
   }
   if(!map.open||!data.chart||changed)return
   load=false
   entries=data.chart
   for(const row of entries){
     draw(row)
     const option=new Option(row.name,row.id)
     option.selected=row.id===t.id
     $('ports').add(option)
   }
   boat.hidden=false
   $('voyage').textContent=entries.length+' îles · Choisis une destination'
   layout()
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
