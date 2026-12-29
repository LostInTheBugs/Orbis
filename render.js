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
  const priority=p=>p.uid===selected?-2:p.uid===s.civitas.chief?-1:p.haul?0:rank(p)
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
 for(let j=0;j<2;j++)for(let {x,y,paved} of S.roads)oval(x,y,6-j,5-j,paved?(j?'#cac5af':'#837e79'):j?'#f5d485':'#d6ac57')
 for(let {x,y,paved} of S.roads)if(paved){r(x-2,y,4,1,'#918d83');r(x,y-2,3,1,'#eee8cd')}else r(x+rnd(7)-3,y+rnd(6)-3,2,1,rnd(2)?'#ffe6a1':'#e5b467')
}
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
 if(!S.terra)for(let [x,y] of [[61,109],[78,115],[115,275],[536,265],[561,250],[547,89],[168,63],[474,72],[80,220]]){
 if(elevation(x,y)>-5)continue
 oval(x,y,13,5,'#58d4ce');oval(x,y,10,3,'#b3f3de');rock(x,y);r(x-7,y+1,14,2,'#69dfd4')
 }
 if(!S.wild)for(let [x,y] of [[225,170],[268,162],[307,141],[352,146],[391,212],[275,255],[215,226]]){
 r(x,y-5,21,2,wood);r(x,y-3,21,1,dark)
 for(let j=0;j<=20;j+=10){r(x+j,y-7,3,8,wood);r(x+j,y-7,3,2,'#ffd484')}
 }
 const cityKey=[S.uid,S.people.length,Math.floor(S.time/4),S.objects.length].join('/')
 if(lotsOf!==S||cityKey!==lotKey){
  lotsOf=S;lotKey=cityKey;lotsById=new Map(Urbanus.survey(S).map(row=>[row.id,row]))
 }
 const active=Crowd.list(S,marker?.uid)
 drawnPeople=coop?active.map(online.position):active
 const visiblePeople=drawnPeople
 let items=[...S.objects,...visiblePeople,...S.natura.animals].sort((a,b)=>a.y-b.y)
 for(let o of items){
 let {x,y,type,t}=o
 if(o.task==='Dort à la maison'&&o.uid!==marker?.uid)continue
 if(o.species){fauna(o,time);continue}
 if(type=='Maison'){residence(x,y,t,lotsById.get(o.id));if(S.society?.guilds.some(g=>g.hall===o.id)){r(x-7,y-42,1,18,dark);r(x-6,y-42,13,9,'#10585b');r(x-2,y-40,4,5,'#ffcd58')}for(let i=0;i<3;i++){let v=(time*6+i*6+x)%18;oval(x+10+v*.45,y-36-v,1+Math.floor(v/6),2,'#fffae697')}}
 else if(type=='Champ')farm(x,y,1-(o.ready-S.time)/16)
 else if(type=='Moulin')mill(x,y,time)
 else if(type=='Forêt'){if(o.ready-S.time>42){r(x,y-6,2,7,wood);oval(x,y-7,4,3,green);oval(x-1,y-8,3,2,'#65ad36')}else tree(x,y,Natura.season(S)===2&&t!==1?2:t)}
 else if(type=='Rocher'){rock(x,y);if(o.ready-S.time>36)line(x-4,y-7,x+2,y-2,dark,2)}
 else if(type&&Aetas.plans.some(p=>p.type===type))civic(o)
 else if(type)coastal(o,time,S)
 else if(!hero||o.uid!==hero.uid){
  if(o.haul&&S.industry?.firms[o.factory]?.cargo&&(!o.phase||o.phase==='work')&&o.task!=='Rentre pour la nuit'){
   const dx=o.path[0]?.x<x?1:-1,u=round(x)+dx*10,v=round(y)
   oval(u,v,7,2,shade);line(u,v-3,round(x),v-5,wood,2)
   if(S.industry.firms[o.factory].loaded){
    r(u-4,v-11,9,7,dark);r(u-3,v-10,7,6,['#f6c458','#c48143','#8193a6','#89cebb'][o.factory]);r(u,v-10,1,6,cream)
   }
   r(u-6,v-6,13,5,dark);r(u-5,v-5,11,2,wood)
   for(const a of [-4,4]){oval(u+a,v-1,2,2,dark);r(u+a,v-1,1,1,cream)}
  }
  human(round(x),round(y),o.id,o.path.length?time:0,o.age<16)
 }
 }
 for(let i=0;i<5;i++){
 let x=(time*9+i*13)%820-80,y=88+sin(time*.3+i)*8+i*3,b=round(sin(time*4+i)*2)
 line(x-4,y-b,x,y+1,'#fffada');line(x,y+1,x+4,y-b,'#fffada')
 }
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
 atmosphere(S,X,Y)
 if(typeof Harbour!=='undefined'&&selected>=7&&selected<=9)Harbour.guides()
 if(mouse&&!down&&selected){let {x,y}=mouse;oval(x,y,selected===5?18:10,6,'#fff9ce88');r(x-4,y,9,1,dark);r(x,y-4,1,9,dark)}
 if(hero){
  const dest=Persona.goal
  if(dest){oval(dest.x,dest.y,6,3,'#ffec8c');oval(dest.x,dest.y,4,2,'#945822')}
  oval(marker.x,marker.y,7,3,'#ffc946');oval(marker.x,marker.y,5,2,'#62412a')
  human(round(marker.x),round(marker.y),hero.id,dest?water:0)
 }
 if(marker){let {x,y}=marker;for(let i=0;i<5;i++)r(x-4+i,y-25+i,9-i*2,1,i?'#ffde45':dark)}
 if(coop){online.drawCursors();Societas.bubbles()}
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
   tint('#182456',night*.59)
   c.globalAlpha=night
   for(const o of state.objects){
     if(o.type!=='Maison')continue
     const {x,y}=o
     for(const a of [-9,9]){
       oval(x+a,y-7,8,7,'#ffb64325')
       oval(x+a,y-7,4,4,'#ffb64355')
       r(x+a-1,y-9,3,4,'#ffdc67')
       r(x+a-1,y-8,2,2,'#fff5b0')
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
