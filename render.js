// La limite ne concerne que le rendu. Le classement reste stable pendant les déplacements.
const Crowd=(()=>{
 const sizes=[15,40,80,0]
 let limit=40
 try{
  const stored=localStorage.getItem('orbis.crowd')
  if(stored!==null&&sizes.includes(+stored))limit=+stored
 }catch{}
 function set(value){
  if(!sizes.includes(value))return
  limit=value
  try{localStorage.setItem('orbis.crowd',String(limit))}catch{}
 }
 const rank=p=>Math.imul(p.uid,0x9e3779b1)>>>0
 function list(s,selected){
  const active=s.people.filter(p=>!p.voyaging&&(p.task!=='Dort à la maison'||p.uid===selected))
  if(!limit||active.length<=limit)return active
  const priority=p=>p.uid===selected?-2:p.uid===s.civitas.chief?-1:p.fairTrip||p.parcel||p.haul||p.builder?0:rank(p)
  return active.sort((a,b)=>priority(a)-priority(b)).slice(0,limit)
 }
 return {list,set,get limit(){return limit}}
})()
let drawnPeople=[]
let baseKey,basePixels,baseHeight
function paint(state=S){
 paintMap(state)
}
function paintMap(S){
 const key=JSON.stringify(S.terra)||'classic'
 if(key===baseKey){
   land.getContext('2d').putImageData(basePixels,0,0)
   heights.set(baseHeight)
 }else{
   terrain(S.terra)
   baseKey=key
   baseHeight=heights.slice()
   basePixels=land.getContext('2d').getImageData(0,0,640,360)
 }
 seed=Terra.hash(key);c=land.getContext('2d')
 for(let p of S.fill){
 for(let y=p.y-18;y<=p.y+18;y++)for(let x=p.x-18;x<=p.x+18;x++){
 let h=18-round(hypot(x-p.x,y-p.y));if(h<0||elevation(x,y)>h*2)continue
 heights[y*640+x]=h*2;r(x,y,1,1,h<1?'#e1fff0':h<4?'#ffe39a':h<5?'#84af42':'#a2d24a')
 }}
 const streets=S.roads
 for(let j=0;j<3;j++)for(const p of streets){
  const w=p.paved?9:7
  oval(p.x,p.y,w-j,w-1-j,p.paved?['#776f63','#f9e3b2','#bdb399'][j]:['#aa8949','#d5aa57','#f5d485'][j])
 }
 streetLights=[]
 const dots=new Set(),crossings=[]
 for(const {x,y,paved} of streets){
  if(paved){
   for(let j=-4;j<=4;j+=4){
    const u=Math.floor((x+j)/5)*5,v=Math.floor(y/3)*3,k=u+v*640
    if(dots.has(k))continue
    dots.add(k);r(u,v,4,2,(u+v)%2?'#d9cfb8':'#cbc5b2');r(u,v,3,1,'#e1d9c4')
   }
   if(!streetLights.some(p=>hypot(p.x-x,p.y-y+8)<44)&&!S.objects.some(p=>hypot(p.x-x,p.y-y+8)<16)&&elevation(x,y-8)>1)streetLights.push({x,y:y-8,type:'Réverbère'})
  }else r(x+rnd(7)-3,y+rnd(6)-3,2,1,rnd(2)?'#ffe6a1':'#e5b467')
 }
 const coords=new Set(streets.map(p=>p.x+p.y*640))
 for(const {x,y,paved} of streets){
  if(crossings.some(v=>Math.abs(v.x-x)+Math.abs(v.y-y)<21))continue
  let arms=0
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
   check:for(let k=7;k<=10;k++)for(let j=-3;j<=3;j++)if(coords.has(x+dx*k+dy*j+640*(y+dy*k+dx*j))){arms++;break check}
  }
  if(arms<3)continue
  crossings.push({x,y})
  oval(x,y,7,5,paved?'#8f8777':'#ce9959');oval(x,y,6,4,paved?'#e4d7ba':'#f9d991')
  for(let i=0;i<4;i++){r(x-4+i*3,y-1,2,3,paved?'#b3a78e':'#dfb76d')}
 }
}
let streetLights=[]
const lanternGlow=(()=>{
 const el=make(46,46),ctx=el.getContext('2d')
 const g=ctx.createRadialGradient(23,23,0,23,23,23)
 g.addColorStop(0,'#ffed95db');g.addColorStop(.4,'#ffa72f60');g.addColorStop(1,'#ffa72f00')
 ctx.fillStyle=g;ctx.fillRect(0,0,46,46);return el
})()
let lotsOf,lotKey,lotsById
function draw(){
 const hero=typeof Persona!=='undefined'&&Persona.player
 const subject=hero||focus
 const marker=coop&&subject&&!subject.type?online.position(subject):subject
 if((hero||following)&&marker){camX=marker.x;camY=marker.y-6}
 let X=round(view.width/2-camX),Y=round(view.height/2-camY),time=S.realHour==null?S.time:water
 c=view.getContext('2d');c.setTransform(1,0,0,1,X,Y)
 r(-X,-Y,view.width,view.height,'#32b6be')
 seed=62
 for(let i=0;i<1900;i++){
 let x=rnd(1300)-330,y=rnd(900)-270
 if(x<-X-15||x>view.width-X||y<-Y-10||y>view.height-Y)continue
 let a=sin(water*1.6+i)
 r(x+a*2,y,3+rnd(10),1,a>.8?'#98ebe2':i%2?'#50caca':'#2aadb8')
 if(a>.8)r(x+1,y+1,2,1,'#c7f7ec')
 }
 c.drawImage(land,0,0)
 transportMap(S)
 if(!S.terra)for(let [x,y] of [[61,109],[78,115],[115,275],[536,265],[561,250],[547,89],[168,63],[474,72],[80,220]]){
 if(elevation(x,y)>-5)continue
 oval(x,y,13,5,'#58d4ce');oval(x,y,10,3,'#b3f3de');rock(x,y);r(x-7,y+1,14,2,'#69dfd4')
 }
 if(!S.wild)for(let [x,y] of [[225,170],[268,162],[307,141],[352,146],[391,212],[275,255],[215,226]]){
 r(x,y-5,21,2,wood);r(x,y-3,21,1,dark)
 for(let j=0;j<=20;j+=10){r(x+j,y-7,3,8,wood);r(x+j,y-7,3,2,'#ffd484')}
 }
 const cityKey=[S.uid,S.people.length,Math.floor(S.time/50),Math.floor(S.time/4),S.objects.length].join('/')
 if(lotsOf!==S||cityKey!==lotKey){
  lotsOf=S;lotKey=cityKey;lotsById=new Map(Urbanus.survey(S).map(row=>[row.id,row]))
 }
 const active=Crowd.list(S,marker?.uid)
 drawnPeople=coop?active.map(online.position):active
 const visitors=(S.travellers||[]).filter(v=>!v.hidden).slice(0,6)
 if(Crowd.limit&&visitors.length)drawnPeople=drawnPeople.slice(0,Math.max(1,Crowd.limit-visitors.length))
 const visiblePeople=drawnPeople
 let items=[...visitors,...FairView.places(S),...streetLights,...S.objects,...visiblePeople,...S.natura.animals].sort((a,b)=>a.y-b.y)
 for(let o of items){
 let {x,y,type,t}=o
 if(o.task==='Dort à la maison'&&o.uid!==marker?.uid)continue
 if(o.origin&&o.stops){
  human(round(x),round(y),o.id,o.path.length?time:0)
  r(x+4,y-8,8,7,dark);r(x+5,y-7,6,5,'#c56833');r(x+7,y-7,1,5,cream)
  if(o.tour&&!o.leaving){r(x+6,y-25,1,16,dark);r(x+7,y-25,9,6,'#145769');r(x+8,y-24,6,2,cream)}
   r(x-6,y-15,12,2,'#ffcb71');r(x-4,y-18,8,3,'#cf803c')
  continue
 }
 if(o.kiosk){FairView.stand(x,y,o.kiosk,time,o.guest);continue}
 if(o.species){fauna(o,time);continue}
 if(type==='Chantier'){scaffold(x,y,S.urban.sites[o.id]?.progress||0,time);continue}
 if(type&&S.inns?.[o.id]){
  if(type==='Hôtel')cultureBuilding(type,x,y,time);else civic(o)
  r(x+13,y-22,2,20,wood);r(x+8,y-23,14,12,dark);r(x+9,y-22,12,10,S.inns[o.id].open?'#206855':'#855440')
  r(x+11,y-20,2,6,cream);r(x+17,y-20,2,6,cream);r(x+12,y-18,6,2,cream)
  continue
 }
 if(type&&Object.hasOwn(Cultura.venues,type)){cultureBuilding(type,x,y,time);continue}
 if(type==='Stèle'){
  oval(x,y,13,4,shade)
  for(const [w,h,color] of [[11,3,'#635059'],[9,6,'#a3907e'],[7,8,'#efd6a0'],[6,23,'#594655'],[5,22,'#ddbc89'],[3,25,'#f8e4ae']])r(x-w,y-h,w*2,h,color)
  r(x-4,y-19,8,10,'#235564');r(x-1,y-18,2,6,'#f9cd64');r(x-3,y-16,6,2,'#ffec9d')
  r(x-7,y-6,14,2,'#a37655');r(x-10,y-2,20,2,'#ffdf9c')
  for(const k of [-1,1]){oval(x+8*k,y-3,3,2,'#3f7439');r(x+8*k,y-5,2,2,'#ec6944')}
  continue
 }
 if(type==='Laboratoire'){laboratory(x,y);continue}
 if(type&&Sanitas.types.includes(type)){healthBuilding(type,x,y,o);continue}
 if(type==='Feu de circulation'){transitVehicle('signal',x,y,false,time);continue}
 if(type&&Energia.types.includes(type)){powerPlant(type,x,y,S.natura.event?.name==='Tempête'?0:time);continue}
 if(type&&Aqua.types.includes(type)){waterBuilding(type,x,y);continue}
 if(type&&Urbanus.furniture.includes(type)){streetProp(type,x,y);continue}
 if(type=='Maison'){const lot=lotsById.get(o.id);residence(x,y,t,lot);frontage(x,y,lot,time);if(S.society?.guilds.some(g=>g.hall===o.id)){r(x-7,y-42,1,18,dark);r(x-6,y-42,13,9,'#10585b');r(x-2,y-40,4,5,'#ffcd58')}if(lot?.people.length&&lot.zone!=='industrial')for(let i=0;i<3;i++){let v=(time*6+i*6+x)%18;oval(x+10+v*.45,y-36-v,1+Math.floor(v/6),2,'#fffae697')}}
 else if(type=='Champ')farm(x,y,1-(o.ready-S.time)/16)
 else if(type=='Moulin')mill(x,y,time)
 else if(type=='Forêt'){if(o.ready-S.time>42){r(x,y-6,2,7,wood);oval(x,y-7,4,3,green);oval(x-1,y-8,3,2,'#65ad36')}else tree(x,y,Natura.season(S)===2&&t!==1&&t!==4?2:t)}
 else if(type=='Rocher'){rock(x,y);if(o.ready-S.time>36)line(x-4,y-7,x+2,y-2,dark,2)}
 else if(type&&Aetas.plans.some(p=>p.type===type))civic(o)
 else if(type)coastal(o,time,S)
 else if(!hero||o.uid!==hero.uid){
  if(['rail','bus'].includes(o.transit))continue
  if(o.transit&&o.transit!=='wait'&&o.transit!=='cart'){transitVehicle(o.transit,x,y,o.path[0]?.x<x,time);continue}
  if(o.haul&&(o.transit==='cart'||S.industry?.firms[o.factory]?.cargo||S.industry?.firms[o.factory]?.picked)&&(!o.phase||o.phase==='work')&&o.task!=='Rentre pour la nuit'){
   const dx=o.path[0]?.x<x?1:-1,u=round(x)+dx*10,v=round(y)
   oval(u,v,7,2,shade);line(u,v-3,round(x),v-5,wood,2)
   if(S.industry.firms[o.factory]?.loaded||S.industry.firms[o.factory]?.picked){
    r(u-4,v-11,9,7,dark);r(u-3,v-10,7,6,['#f6c458','#c48143','#8193a6','#89cebb'][o.factory]);r(u,v-10,1,6,cream)
   }
   r(u-6,v-6,13,5,dark);r(u-5,v-5,11,2,wood)
   for(const a of [-4,4]){oval(u+a,v-1,2,2,dark);r(u+a,v-1,1,1,cream)}
  }
  if(o.transit==='cart')transitVehicle(o.transit,x,y,o.path[0]?.x<x,time)
  else human(round(x),round(y),o.id,o.path.length?time:0,o.age<16,o.look)
  if(o.shopTrip){r(x-3,y-20,7,4,cream);r(x-1,y-19,3,2,'#ac6337')}
  if(o.parcel){r(x+3,y-7,7,6,dark);r(x+4,y-6,5,4,'#e89344');r(x+6,y-6,1,4,cream)}
  if(o.task==='Discute à la foire'){r(x-6,y-24,13,6,cream);for(let i=-1;i<2;i++)r(x+i*3,y-22,1,2,dark)}
  if(o.guard&&o.transit!=='cart')soldier(round(x),round(y),o.corps,o.drill)
  if(o.builder){r(x-4,y-16,9,3,gold);r(x-5,y-14,11,1,cream);if(o.task==='Travaille sur le chantier'){const a=round(4*sin(time*9));line(x+4,y-6,x+9,y-10+a,wood,2);r(x+7,y-11+a,6,3,dark)}}
 }
 if(type&&S.dining?.[o.id]){
  const b=S.dining[o.id]
  r(x+10,y-27,2,24,wood);r(x+6,y-26,15,12,dark);r(x+7,y-25,13,10,Culina.active(S,b)?'#f2b352':'#905e4a')
  oval(x+13,y-20,4,3,cream);oval(x+13,y-20,2,2,'#ac4133')
  if(Culina.active(S,b))for(let j=0;j<3;j++)r(x+10+j*3+sin(time*2+j),y-27-(time*4+j*3)%8,2,2,'#fff8dfba')
 }
 if(type&&S.shops?.[o.id]){
  const b=S.shops[o.id],cloth=Emporium.colors[b.color]
  r(x-13,y-14,26,10,dark);r(x-12,y-11,24,6,Emporium.open(S,b)?'#ffcd68':'#875a46')
  for(let i=0;i<8;i++)r(x-12+i*3,y-14,3,5,i%2?cream:cloth)
  for(let i=0;i<b.lots.length;i++)r(x-10+i*6,y-8,4,3,cloth)
  r(x-13,y-4,26,2,cloth)
 }
 }
 for(let i=0;i<5;i++){
 let x=(time*9+i*13)%820-80,y=88+sin(time*.3+i)*8+i*3,b=round(sin(time*4+i)*2)
 line(x-4,y-b,x,y+1,'#fffada');line(x,y+1,x+4,y-b,'#fffada')
 }
 emergencyFleet(S,time)
 const incident=S.natura.event
 if(incident?.name==='Incendie'&&incident.contained){
   for(let j=0;j<5;j++)oval(incident.x+j*3-6,incident.y-8-round(sin(time*3+j)*3),2,3,'#b7f1f3a6')
 }else if(incident?.name==='Incendie'){
   for(let j=0;j<7;j++){
     const h=4+round(4*(1+sin(time*6+j)))
     r(incident.x-6+j*2,incident.y-h,2,h,'#ed4e29')
     r(incident.x-6+j*2,incident.y-h*.55,2,h*.55,'#ffcb32')
   }
 }else if(incident?.name==='Inondation'){
   oval(incident.x,incident.y-4,19,7,'#3aabc6bc')
   for(let i=0;i<4;i++)r(incident.x-15+i*8,incident.y-5+sin(time*3+i)*3,5,1,'#b5f9ec')
 }
 const march=S.civitas?.politics?.demand
 if(march?.march){
  const place=S.objects.find(o=>o.id===march.site)
  if(place){
   const color=Civitas.bloc(march.id).color
   for(const a of [-20,14]){
    const x=place.x+a,y=place.y+4+round(sin(time*3+a)*2)
    r(x,y-18,2,19,dark);r(x-6,y-19,15,10,dark);r(x-5,y-18,13,8,cream)
    r(x-3,y-16,9,2,color);r(x-3,y-13,6,1,color)
   }
  }
 }
 const feast=S.religio?.feast
 if(feast&&feast.day===1+Math.floor(S.time/50)){const o=S.objects.find(o=>o.id===feast.site);if(o)festival(o,time)}
 const party=S.culture?.history.at(-1)
 if(party?.event&&party.day===1+Math.floor(S.time/50)){const host=S.objects.find(o=>o.id===party.host);if(host)festival(host,time)}
 atmosphere(S,X,Y)
 if(typeof Harbour!=='undefined'&&selected>=7&&selected<=9)Harbour.guides()
 if(typeof waterTool!=='undefined'&&waterTool){
  if(cultureTool)cultureMap(S);else if(studyTool)campusMap(S);else if(medical)rescueMap(S,waterTool);else if(transport)transportMap(S,true);else if(electric)powerMap(waterData);else waterOverlay(waterData,waterLayer)
  if(mouse&&!down){
   const {x,y}=mouse
   const plan=(cultureTool?island.culturePreview:studyTool?island.studyPreview:medical?island.healthPreview:transport?island.transportPreview:electric?island.powerPreview:island.waterPreview)({kind:waterTool,faith:templeFaith,...(pipeStart||mouse),x2:x,y2:y})
   const color=plan.error&&!(['pipe','line','bus','rail'].includes(waterTool)&&!pipeStart)?'#ff6747':'#98ffae'
   if(pipeStart)line(pipeStart.x,pipeStart.y,x,y,color,3)
   oval(x,y,6,4,color)
   if(cultureTool&&plan.name)cultureBuilding(plan.name,x,y,time)
   else if(studyTool&&plan.name)laboratory(x,y)
   else if(medical&&plan.name)healthBuilding(plan.name,x,y,{faith:templeFaith})
   else if(transport&&!plan.error&&plan.name)transitVehicle(waterTool,x,y,false,time)
   else if(plan.name)(electric?powerPlant:waterBuilding)(plan.name,x,y)
  }
 }
 if(mouse&&!down&&typeof design!=='undefined'&&design){
  const layout=island.preview({kind:design,...mouse})
  const {x,y}=mouse
  const color=layout.error?'#d54736':'#15604a'
  if(layout.road?.length)r(x-39,y+6,79,11,'#ffdd9ac0')
  for(const p of layout.plots||[mouse]){
   const w=Urbanus.designs[design][3]
   oval(p.x,p.y,w,7,color);oval(p.x,p.y,w-2,5,layout.error?'#ff7b55':'#a2ef86')
   if(!layout.error){
    c.globalAlpha=.72
    if(w===18)house(p.x,p.y);else streetProp(layout.name,p.x,p.y)
    c.globalAlpha=1
   }
  }
 }
 if(mouse&&!down&&selected){let {x,y}=mouse;oval(x,y,selected===5?18:10,6,'#fff9ce88');r(x-4,y,9,1,dark);r(x,y-4,1,9,dark)}
 if(hero){
  const dest=Persona.goal
  if(dest){oval(dest.x,dest.y,6,3,'#ffec8c');oval(dest.x,dest.y,4,2,'#945822')}
  oval(marker.x,marker.y,7,3,'#ffc946');oval(marker.x,marker.y,5,2,'#62412a')
  human(round(marker.x),round(marker.y),hero.id,dest?water:0,false,hero.look)
 }
 if(marker){let {x,y}=marker;for(let i=0;i<5;i++)r(x-4+i,y-25+i,9-i*2,1,i?'#ffde45':dark)}
 if(coop&&!document.body.classList.contains("photo")){online.drawCursors();Societas.bubbles()}
 screenCtx.imageSmoothingEnabled=false;screenCtx.drawImage(view,0,0,world.width,world.height)
}

function atmosphere(state,X,Y){
 const {night,dusk,weather}=Terra.sky(state)
 const w=view.width,h=view.height,t=state.realHour==null?state.time:water
 const tint=(color,opacity)=>{
   c.globalAlpha=opacity
   r(-X,-Y,w,h,color)
   c.globalAlpha=1
 }
 if(Natura.season(state)===3)tint('#ccedff',.17)
 if(Natura.season(state)===2)tint('#ffaf3e',.08)
 if(state.natura.event?.name==='Sécheresse')tint('#ffad29',.19)
 if(state.natura.event?.name==='Tempête')tint('#182457',.25)
 if(dusk)tint('#ff8040',dusk*.25)
 if(night){
   tint('#111c4d',night*.67)
   c.globalAlpha=night
   const outage=new Set(state.energy?.off||[])
   const lit=outage.size?Array.from(lotsById.values()).filter(h=>h.people.length&&!outage.has(h.id)):[]
   for(const lamp of [...streetLights,...state.objects]){
     const {x,y,type}=lamp
     if(outage.size&&(outage.has(lamp.id)||lamp.id==null&&!lit.some(h=>hypot(h.x-x,h.y-y)<65))){
      if(type==='Réverbère')r(x-2,y-16,5,4,'#254056')
      continue
     }
     if(type==='Réverbère'){
      c.drawImage(lanternGlow,x-23,y-34)
      r(x-2,y-16,5,4,'#ffe182');r(x-1,y-16,2,3,'#fffada')
      continue
     }
     if(type!=='Maison')continue
     const lot=lotsById.get(lamp.id)
     if(!lot?.people.length)continue
     if(lot.zone==='industrial'){for(let j=-14;j<=10;j+=6)r(x+j,y-12,4,4,'#ffb93d');continue}
     const floors=lot.tier===3?3:lot.tier?2:1
     for(let j=0;j<floors;j++)for(const a of lot.tier?[-12,-4,4,11]:[-10,8]){
       if(!j&&lot.zone==='commercial'||j===0&&Math.abs(a)<6||j&&((a+j+x)%3===0))continue
       const u=x+a,v=y-(lot.tier?7:9)-10*j
       oval(u+1,v+2,6,5,'#ffb64330');r(u,v,3,4,'#ffca53');r(u,v,2,2,'#fff6ac')
     }
     if(lot.zone==='commercial'){
      c.drawImage(lanternGlow,x-22,y-25)
      for(const a of [-12,3])r(x+a,y-7,9,3,'#ffca7399')
     }
   }
   for(let j=0;j<20;j++){
     const x=195+11*j+8*cos(t+j),y=185+54*sin(j*12)+5*sin(t*.7+j)
     if(elevation(x,y)>15&&sin(t*3+j)>0){oval(x,y,2,2,'#fff17640');r(x,y,1,1,'#fffd88')}
   }
   c.globalAlpha=1
 }
 seed=734
 if(weather==='Pluie'){
   tint('#304b74',.16)
   for(let j=0;j<260;j++){
     const x=(rnd(w)+w-(t*52)%w)%w-X,y=(rnd(h)+t*165)%h-Y
     line(x,y,x-1,y+4,'#e1faff96')
     if(j%8===0&&elevation(x,y)<0)r(x-2,y+5,4,1,'#c9fffa94')
   }
 }else if(weather==='Neige'){
   tint('#ccdeef',.14)
   for(let j=0;j<260;j++){
     const x=rnd(w)+6*sin(j+t)-X,y=(rnd(h)+t*(15+j%9))%h-Y
     r(x,y,1+j%2,1+j%2,'#ffffffcd')
   }
 }else if(weather==='Brume'){
   tint('#e5f1fb',.13)
   for(let j=0;j<30;j++)oval((rnd(w)+t*8)%w-X,rnd(h)-Y,38+rnd(70),5+rnd(9),'#fffaeb1c')
 }
}
