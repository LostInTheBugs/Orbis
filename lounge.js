const Lounge=(()=>{
 const palettes=[
  ['#ac5738','#dc9055','#edab65','#23726c','#913e32'],
  ['#215164','#398585','#54a099','#c6613e','#874139'],
  ['#864433','#bd6042','#da7956','#2d7183','#16495b'],
  ['#56405b','#815f83','#997193','#507d6b','#305866']
 ]
 const outline='#432b32',oak='#914e32',honey='#df9852',light='#ffd485',linen='#fff0c1'
 const at=i=>20+i*40
 function furniture(k,x,y,accent){
  c.save();c.translate(x,y)
  const box=(a,b,w,h,color)=>{r(a,b,w,h,outline);r(a+1,b+1,w-2,h-2,color)}
  oval(0,0,17,3,'#301a2e45')
  switch(k){
   case 'bunk':case 'bed':
    for(const z of k==='bed'?[0]:[-15,0]){
     box(-17,z-14,34,13,honey);r(-16,z-19,3,20,oak);r(13,z-15,3,16,oak)
     box(-14,z-13,28,8,linen);r(-5,z-12,16,9,accent);r(-5,z-12,2,9,light)
    }
    if(k==='bunk')for(let j=0;j<4;j++)r(6,-19+j*5,9,2,light)
    break
   case 'table':
    for(const a of [-12,9])box(a,-12,4,13,honey)
    box(-18,-16,36,7,honey);r(-16,-15,32,1,light)
    r(-6,-15,12,8,accent);r(-5,-9,10,1,linen)
    oval(0,-16,7,3,linen);oval(-3,-18,3,3,'#cc4235');oval(2,-18,3,3,'#e99e26')
    r(9,-20,3,5,linen);r(10,-22,1,2,light)
    break
   case 'shelf':case 'desk':
    box(-15,-29,30,29,oak)
    for(let i=0;i<3;i++){
     r(-13,-27+i*9,26,7,'#542c2d')
     for(let j=0;j<6;j++){
      const n=(j*7+i)%3
      r(-12+j*4,-27+i*9+n,3,7-n,[accent,'#f8cb67','#8db576','#cf6248'][i+j&3])
      r(-12+j*4,-23+i*9,3,1,linen)
     }
     r(-14,-20+i*9,28,1,honey)
    }
    r(-16,-30,32,3,honey)
    if(k==='desk'){box(-17,-14,34,5,honey);box(-14,-10,28,10,oak);r(-10,-13,15,2,linen);r(-7,-8,14,8,accent)}
    break
   case 'fern':
    for(const a of [-1,1])for(let i=0;i<3;i++){
     line(0,-9,a*(4+i*4),-29+i*6,'#355a43',2)
     oval(a*(4+i*4),-29+i*6,4,5,i===1?'#42783d':'#80af48')
     r(a*(4+i*4)-2,-32+i*6,2,3,'#b3d565')
    }
    box(-6,-10,12,10,'#b85536');box(-8,-12,16,4,honey);r(-4,-7,2,5,light);break
   case 'lamp':
    oval(0,-24,18,19,'#ffec7950');box(-2,-24,5,24,honey);box(-8,-4,16,4,oak)
    for(let j=0;j<12;j++){const w=5+(j>>1);r(-w,-32+j,w*2,1,j===0||j===11?oak:light)}
    r(-5,-30,3,8,linen);r(-2,-20,4,3,'#fff6ad');break
   case 'sofa':
    box(-16,-18,32,17,accent);r(-14,-16,28,2,'#ffffff6b')
    box(-18,-12,6,12,accent);box(12,-12,6,12,accent);box(-12,-9,24,7,accent)
    box(-11,-15,8,8,light);box(4,-15,7,8,'#e87549');break
   case 'toys':case 'cradle':
    box(-14,-14,28,13,honey);box(-15,-15,30,4,oak)
    if(k==='toys'){
     box(-10,-19,8,8,'#ce4533');box(-2,-23,8,12,accent);oval(8,-16,5,5,'#ffba43');r(-2,-10,4,5,light)
    }else{
     r(-12,-16,24,5,linen)
     for(let j=-12;j<=12;j+=4)r(j,-12,2,9,oak)
     for(const a of [-1,1])oval(10*a,-1,7,2,oak)
    }
    break
   case 'clock':
    box(-8,-36,16,35,oak);box(-10,-4,20,4,honey)
    oval(0,-28,9,9,outline);oval(0,-28,7,7,linen)
    line(0,-28,0,-33,oak,1);line(0,-28,4,-26,oak,1)
    r(-4,-19,8,13,outline);r(0,-19,1,10,light);oval(0,-10,3,3,light);break
   case 'globe':
    box(-10,-4,20,4,honey);r(-1,-10,3,7,oak)
    oval(0,-17,12,12,outline);oval(0,-17,10,10,'#448dae')
    oval(-3,-21,5,4,'#a8c94e');oval(4,-14,4,6,'#83ab3a')
    line(-11,-13,11,-21,light,1);break
  }
  c.restore()
 }
 function paint(canvas,d,nursery,people=[],slot=-1,ghost=null){
  const prev=c
  c=canvas.getContext('2d')
  try{
   const [shadow,wall,bright,accent,trim]=palettes[d.colors[+nursery]]
   r(0,0,240,112,outline);r(4,4,232,104,oak)
   for(let i=0;i<23;i++){
    r(5+i*10,5,10,54,wall);r(5+i*10,5,1,54,bright);r(14+i*10,5,1,54,shadow)
   }
   for(let i=0;i<6;i++)for(let j=-1;j<7;j++){
    const x=5+j*40+(i%2)*18
    r(Math.max(5,x),60+i*8,Math.min(x+39,235)-Math.max(5,x),7,(i+j)%2?'#b87249':'#c27b4c')
    if(x>=5&&x<198)r(x+6,61+i*8,17,1,'#d58c58')
   }
   r(4,55,232,5,outline);r(4,55,232,2,honey)
   for(const x of [6,78,157,229]){r(x,4,5,54,outline);r(x+1,4,2,52,oak)}
   for(const x of [24,180]){
    r(x-3,10,41,33,outline);r(x,12,35,28,'#77c3d6');r(x,31,35,9,'#94bf53')
    oval(x+26,19,4,4,'#fff9ac');oval(x+11,24,9,2,'#e7f6df')
    for(let j=0;j<3;j++)oval(x+6+j*10,34-j%2*4,5,6,'#517941')
    r(x+16,12,3,29,oak);r(x,25,35,2,oak)
    r(x-6,9,47,3,trim);r(x-4,12,6,26,accent);r(x+33,12,6,26,accent)
    r(x-6,41,47,3,honey)
   }
   if(nursery){
    for(let i=0;i<11;i++){const y=9+Math.round(Math.sin(i*.32)*7);r(84+i*7,y,7,1,outline);for(let j=0;j<4;j++)r(84+i*7+j,y+j+1,7-2*j,2,i%2?light:accent)}
    oval(120,39,12,12,'#ffce69');oval(125,35,10,10,wall)
   }else{
    r(96,18,48,41,outline);r(99,20,42,38,'#956957')
    for(let i=0;i<3;i++)r(99,23+i*7,42,1,'#684b46')
    r(90,16,60,5,oak);r(90,16,60,2,light);r(105,33,30,26,outline)
    oval(120,54,14,5,'#db5b29');oval(117,48,6,9,'#ff9137');oval(124,50,5,7,'#ffcf55')
    for(const x of [98,138]){r(x,10,3,6,linen);r(x+1,7,1,3,light)}
   }
   oval(120,88,68,16,trim);oval(120,88,63,14,light);oval(120,88,60,12,accent)
   for(let i=-4;i<=4;i++)for(let j=-3;j<=3;j++)r(116+12*i+Math.abs(j),88+j,8-2*Math.abs(j),1,light)
   for(let i=0;i<6;i++){
    const pos=i+(nursery?6:0),x=at(i)
    const key=Object.keys(d.items).find(k=>d.items[k]===pos)
    if(slot===i){r(x-18,33,36,43,'#fff7b330');r(x-18,74,36,2,light);r(x-18,33,36,1,light)}
    if(i===slot&&ghost){c.globalAlpha=.78;furniture(ghost,x,71,accent);c.globalAlpha=1}
    else if(key)furniture(key,x,71,accent)
   }
   for(const v of people)human(Math.round(v.x),Math.round(v.y),v.id,0,v.age<16,v.look)
  }finally{c=prev}
 }
 function occupants(p,h){
  const others=h.domus.present.map(v=>({...S.people.find(q=>q.uid===v.uid),x:v.x??100,y:v.y??90}))
  const home=S.people.filter(v=>v.home===h.inside&&v.uid!==p.uid&&!v.voyaging&&!v.custody&&!others.some(q=>q.uid===v.uid)&&(h.domus.nursery?v.age<16:v.age>=16)).slice(0,4)
  return [...home.map((v,i)=>({...v,x:[35,205,64,178][i],y:87+i%2*8})),...others,{...p,x:h.room?.x??120,y:h.room?.y??91}]
 }
 return {paint,occupants,furniture}
})()
