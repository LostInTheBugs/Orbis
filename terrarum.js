const Terrarum=(()=>{
 const colors=['','#68cdc8','#ffe194','#9fcd52','#5fa343','#e9a86b','#fff5dc','#737d40','#7a7a91']
 let camera,drag
 function chart(canvas,v,ports,dest,choose,bar,btn){
  const g=canvas.getContext('2d')
  canvas.width=660;canvas.height=348;canvas.style.touchAction='none'
  canvas.style.cursor='grab';canvas.setAttribute('aria-label','Carte du monde · déplace la carte ou sélectionne une île')
  const rows=ports.filter(p=>Number.isFinite(p.x)),home=rows.find(p=>p.port===v.origin)
  const clock=performance.now(),index=new Map(rows.map(p=>[p.port,p]))
  if(!rows.length)return
  function fit(){
   const xs=rows.map(p=>p.x),ys=rows.map(p=>p.y)
   const left=Math.min(...xs),top=Math.min(...ys),right=Math.max(...xs),bottom=Math.max(...ys)
   camera={id:v.me,x:(left+right)/2,y:(top+bottom)/2,z:Math.min(3,570/(right-left+55),262/(bottom-top+32))}
  }
  if(camera?.id!==v.me)fit()
  const x=p=>330+(p.x-camera.x)*camera.z,y=p=>174+(p.y-camera.y)*camera.z
  const zoom=f=>{camera.z=Math.max(.025,Math.min(7,camera.z*f));paint()}
  function center(p){
   if(!Number.isFinite(p?.x))return
   camera.x=p.x;camera.y=p.y;camera.z=Math.max(2,camera.z);paint()
  }
  btn(bar,'−',()=>zoom(.68));btn(bar,'+',()=>zoom(1.47))
  btn(bar,'Mon île',()=>center(home));btn(bar,'Cap',()=>center(dest))
  btn(bar,'Monde',()=>{fit();paint()})
  const point=e=>{
   const rect=canvas.getBoundingClientRect()
   return [(e.clientX-rect.left)*660/rect.width,(e.clientY-rect.top)*348/rect.height]
  }
  canvas.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1.18:.85)}
  canvas.onpointerdown=e=>{
   const [u,w]=point(e)
   drag={u,w,x:camera.x,y:camera.y};canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove=e=>{
   if(!drag)return
   const [u,w]=point(e)
   camera.x=drag.x+(drag.u-u)/camera.z;camera.y=drag.y+(drag.w-w)/camera.z;paint()
  }
  canvas.onlostpointercapture=()=>{drag=null}
  canvas.onpointercancel=()=>{drag=null}
  canvas.onpointerup=e=>{
   const [u,w]=point(e),tap=drag&&Math.hypot(u-drag.u,w-drag.w)<7
   drag=null
   if(!tap)return
   const gap=p=>Math.hypot(x(p)-u,y(p)-w)
   const nearest=rows.reduce((a,b)=>gap(a)<gap(b)?a:b)
   if(gap(nearest)<Math.max(26,18*camera.z))choose(nearest.port)
  }
  const sea=g.createLinearGradient(0,0,180,348)
  sea.addColorStop(0,'#123b58');sea.addColorStop(.6,'#176585');sea.addColorStop(1,'#23899b')
  const text=(s,a,b,color,width=160)=>{
   g.lineWidth=3;g.strokeStyle='#10384f';g.strokeText(s,a,b,width);g.fillStyle=color;g.fillText(s,a,b,width)
  }
  function paint(){
   const z=camera.z
   g.fillStyle=sea;g.fillRect(0,0,660,348)
   g.fillStyle='#beffff21'
   for(let i=0;i<320;i++)g.fillRect((i*73+Math.sin(i)*17+660)%660,i*i*7%347,3+i%6,1)
   const gap=74*z*Math.max(1,Math.ceil(28/(74*z)))
   g.fillStyle='#afeaf01c'
   for(let u=x({x:0})%gap;u<660;u+=gap)g.fillRect(u,0,1,348)
   for(let w=y({y:0})%gap;w<348;w+=gap)g.fillRect(0,w,660,1)
   function line(a,b,color){
    if(!a||!b||!Number.isFinite(b.x))return
    g.strokeStyle=color;g.lineWidth=2;g.setLineDash([4,5]);g.beginPath();g.moveTo(x(a),y(a));g.lineTo(x(b),y(b));g.stroke();g.setLineDash([])
   }
   for(const p of rows){
    if(!p.parent||p.fog)continue
    line(index.get(p.parent),p,p.flag||'#e4dbac')
   }
   line(home,dest,'#ffec9e')
   for(const ship of v.ships)line(index.get(ship.from),index.get(ship.to),'#f8f6cd88')
   g.textAlign='center';g.font='bold 14px Trebuchet MS'
   for(const p of rows){
    const u=Math.round(x(p)),w=Math.round(y(p)),k=Math.max(.36,z)*(['continent','magna','twins','fjords','delta'].includes(p.layout)?1.5:1.15)
    if(u< -180||w< -125||u>840||w>473)continue
    if(p.flag&&!p.fog){
     g.fillStyle=p.flag+'36';g.strokeStyle=p.flag;g.lineWidth=2;g.beginPath()
     g.ellipse(u,w,k*18+2,k*10+2,0,0,7);g.fill();g.stroke()
    }
    if(p===dest||p===home){
     g.strokeStyle=p===dest?'#ffcd68':'#a0f4e3';g.lineWidth=2;g.beginPath()
     g.ellipse(u,w,k*18+5,k*10+5,0,0,7);g.stroke()
    }
    if(p.fog){
     g.fillStyle='#d3e2e288'
     for(let i=-1;i<=1;i++){g.beginPath();g.arc(u+i*k*6,w+Math.abs(i)*2,6*k,0,7);g.fill()}
     text('?',u,w+5,'#fff')
    }else{
     for(let i=0;i<p.shore.length;i++){
      const n=+p.shore[i]
      if(n){g.fillStyle=colors[n];g.fillRect(u+(i%36-18)*k,w+(Math.floor(i/36)-10)*k,k+.6,k+.6)}
     }
     if(p.visit){
      g.fillStyle='#56352a';g.fillRect(u-1,w-15,2,16)
      g.fillStyle='#fff4cf';g.fillRect(u+1,w-16,13,9);g.fillStyle=p.flag||'#ffbf45';g.fillRect(u+2,w-15,11,7)
     }
    }
    if(p===dest||p===home||z>1.3&&!p.fog)text(p.name,u,w+k*10+18,p===dest?'#ffe196':'#fff7dd',Math.max(60,70*z))
   }
   const stamp=v.stamp+performance.now()-clock
   for(const ship of v.ships){
    const a=index.get(ship.from),b=index.get(ship.to)
    if(!a||!b)continue
    let f=Math.max(0,Math.min(1,1-((ship.back||ship.arrive)-stamp)/ship.duration))
    if(ship.back)f=1-f
    const u=x(a)+(x(b)-x(a))*f,w=y(a)+(y(b)-y(a))*f
    g.fillStyle='#613e2c';g.fillRect(u-10,w,21,4);g.fillRect(u-7,w+4,15,2);g.fillRect(u,w-16,2,16)
    g.fillStyle='#fff4d8';for(let j=0;j<12;j++)g.fillRect(u-1-j*.7,w-12+j,1+j*.7,1)
    g.fillStyle='#ffae52';g.fillRect(u+2,w-16,7,4)
   }
   text('N',632,23,'#ffe19b');g.fillStyle='#ffe19b'
   g.beginPath();g.moveTo(632,27);g.lineTo(639,49);g.lineTo(632,44);g.lineTo(625,49);g.fill()
   const miles=2**Math.round(Math.log2(82/z))
   g.fillStyle='#f9ebbf';g.fillRect(15,331,miles*z,2)
   text(miles+' milles',15+miles*z/2,324,'#fff5cd')
  }
  paint()
  function animate(){
   if(!canvas.isConnected)return
   paint();setTimeout(animate,90)
  }
  if(v.ships.length)setTimeout(animate,90)
 }
 function village(canvas,dest,t,v,run){
  const layer=document.createElement('canvas')
  Empire.observe({...dest,scene:dest.scene||''},layer,colors)
  canvas.width=640;canvas.height=360;canvas.style.cursor='crosshair'
  const g=canvas.getContext('2d'),start=performance.now()
  const xy=n=>[(n%36+.5)*640/36,(Math.floor(n/36)+.5)*18]
  canvas.onclick=e=>{
   const rect=canvas.getBoundingClientRect()
   run('walk',{cell:Math.floor((e.clientX-rect.left)*36/rect.width)+36*Math.floor((e.clientY-rect.top)*20/rect.height)})
  }
  function draw(){
   if(!canvas.isConnected)return
   g.drawImage(layer,0,0)
   let moving=false
   for(const guest of v.guests.filter(p=>p.port===t.port)){
    const mine=guest.who===v.me,steps=guest.walk
    if(!steps?.length)continue
    const f=Math.min(steps.length-1,Math.max(0,(v.stamp+performance.now()-start-guest.at)/180))
    const i=Math.floor(f),[a,b]=xy(steps[i]),[u,w]=xy(steps[Math.ceil(f)])
    const x=Math.round(a+(u-a)*(f-i)),y=Math.round(b+(w-b)*(f-i))
    if(f<steps.length-1)moving=true
    if(mine){
     g.fillStyle='#fff5bc';for(const n of steps.slice(i+1)){const [px,py]=xy(n);g.fillRect(px-2,py-2,4,4)}
     g.strokeStyle='#fff9af';g.lineWidth=3;g.beginPath();g.ellipse(x,y,10,5,0,0,7);g.stroke()
    }
    const prev=c
    try{c=g;human(x,y,mine?0:1,f<steps.length-1?performance.now()/1000:0)}finally{c=prev}
    g.font='bold 14px Trebuchet MS';g.textAlign='center';g.lineWidth=3;g.strokeStyle='#3e3628'
    g.strokeText(guest.hero,x,y-21);g.fillStyle=mine?'#ffed91':'white';g.fillText(guest.hero,x,y-21)
   }
   if(moving)requestAnimationFrame(draw)
  }
  draw()
 }
 return {chart,village,get dragging(){return !!drag}}
})()
