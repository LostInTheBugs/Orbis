const $=id=>document.getElementById(id), make=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
let c,seed=5
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const rnd=n=>Math.floor(random()*n), round=Math.round, {sin,cos,hypot}=Math
function r(x,y,w,h,k){c.fillStyle=k;c.fillRect(round(x),round(y),round(w),round(h))}
function oval(x,y,a,b,k){for(let j=-b;j<=b;j++){let i=round(a*Math.sqrt(1-j*j/(b*b+.2)));r(x-i,y+j,i*2+1,1,k)}}
function line(x,y,u,v,k,w=1){let n=Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v)))||1;for(let i=0;i<=n;i++)r(x+(u-x)*i/n,y+(v-y)*i/n,w,w,k)}
const dark='#492e2a',wood='#925336',gold='#ffc643',cream='#fff0b0',green='#24543b',shade='#27574555'
const land=make(640,360), heights=new Int16Array(640*360)
const elevation=(x,y)=>x>=0&&x<640&&y>=0&&y<360?heights[Math.floor(y)*640+Math.floor(x)]:-100
function terrain(spec){
 c=land.getContext('2d')
 c.clearRect(0,0,640,360)
 if(spec)return drawTerrain(spec)
 seed=5
 baseTerrain(heights)
 for(let y=0;y<360;y++)for(let x=0;x<640;x++){
 let h=elevation(x,y),above=elevation(x,y-6)
 let k=h < -15?null:h< -10?'#42c9c4':h< -5?'#5adad0':h< -2?'#8ce9d5':h<0?'#d7ffe6':h<2?'#f4cb83':h<10?'#ffe39a':h<12?'#d3ad60':h<14?'#82af45':h<18?'#bbdb59':h<27?'#a6d44e':'#9dcc4d'
 if(h<0&&above>=0)k=h>=-2?'#f5ffff': '#85efe0'
 if(h<13&&above>=13)k=h>=11?'#865335':['#bd7746','#db9051','#a8623f','#e3a15e'][Math.floor(x/4)%4]
 if(k)r(x,y,1,1,k)
 }
 for(let i=0;i<5600;i++){
 let x=rnd(620),y=rnd(350),h=elevation(x,y)
 if(h>18){
 let k=['#b0d956','#8dc348','#b6dd5b','#98ca4c'][rnd(4)]
 oval(x,y,2+rnd(6),1+rnd(2),k)
 if(rnd(4)==0){r(x,y,1,2,'#70a841');r(x+2,y,1,1,'#70a841')}
 if(rnd(25)==0)flowers(x,y)
 }else if(h>3&&h<10&&elevation(x,y-6)<13)r(x,y,2,1,'#eebf74')
 }
}
function flowers(x,y){for(let j=0;j<4;j++){let a=x+rnd(9),b=y+rnd(5);r(a,b,1,2,'#548e37');r(a-1,b-1,2,2,['#fffddd','#fff08a','#ff9060'][rnd(3)])}}
function tree(x,y,t=0){
 oval(x,y,10,3,shade);r(x-2,y-13,5,14,dark);r(x-1,y-9,2,9,wood)
 if(t==1){
 for(let j=0;j<3;j++)for(let i=0;i<13;i++){
 let a=Math.floor(i*(.78-j*.11)),b=y-18-j*7+i
 r(x-a-1,b,2*a+3,2,green);r(x-a,b,2*a+1,1,i>10?'#226343':'#27814a');r(x-a,b,a+1,1,i>9?'#369647':'#60b946')
 }
 return}
 if(t===4){
  r(x-1,y-22,3,14,wood)
  for(const sign of [-1,1])for(let j=0;j<3;j++){
   const length=[9,15,12][j]
   for(let i=0;i<length;i++){
    const u=x+i*sign,v=y-21+Math.round(i*(.12+j*.7)-i*(length-i)*.112)
    r(u-1,v,3,4,'#154b3d');r(u-1,v-1,3,3,j===1?'#31823a':'#188263')
    r(u,v-1,2,1,j===1?'#b4d640':'#66c646')
   }
  }
  r(x-2,y-19,3,3,'#b96527');r(x+1,y-18,3,3,'#f3bf4b')
  return
 }
 let colors=t==2?['#88602a','#ce842a','#eda934','#ffdc56']:['#23593b','#328239','#63ad32','#a0d637']
 for(let [a,b,s] of [[0,-15,10],[-6,-13,6],[6,-14,6],[0,-21,8],[-5,-19,6],[5,-20,5]]){
 oval(x+a,y+b,s,s-1,colors[0]);oval(x+a,y+b-1,s-1,s-2,colors[1]);oval(x+a-1,y+b-3,s-2,s-4,colors[2]);r(x+a-3,y+b-s+1,4,2,colors[3]);r(x+a-4,y+b-s+3,2,1,colors[3])
 }
 if(t==3)for(let [a,b] of [[-7,-15],[3,-22],[6,-12],[-3,-21]]){r(x+a,y+b,3,3,'#b53526');r(x+a,y+b,2,2,'#ff6541')}
}
function rock(x,y){oval(x,y,9,3,shade);oval(x,y-3,7,5,'#505364');oval(x,y-4,6,4,'#94949a');oval(x-2,y-6,4,2,'#ced0c1');r(x+2,y-4,3,3,'#727581');r(x-8,y-2,4,3,'#717180')}
function streetProp(type,x,y){
 if(type==='Réverbère'){
  oval(x,y,4,1,shade);r(x-2,y-2,5,3,dark);r(x-1,y-14,3,13,'#244348');r(x,y-11,1,8,'#75a294')
  r(x-3,y-17,7,6,dark);r(x-2,y-16,5,4,'#ffb835');r(x-1,y-16,2,3,cream)
  r(x-4,y-18,9,2,'#203539');r(x-2,y-20,5,2,'#357370');r(x,y-21,1,1,gold)
 }else if(type==='Banc'){
  oval(x,y,8,2,shade)
  for(const a of [-5,4])r(x+a,y-7,2,8,'#29413e')
  for(const b of [-7,-4,-2]){r(x-7,y+b,15,2,dark);r(x-6,y+b,13,1,'#da8850')}
 }else if(type==='Jardin'){
  oval(x,y,13,5,shade);oval(x,y-2,12,5,'#efca83');oval(x,y-3,11,4,'#438443')
  r(x-2,y-15,4,12,wood);r(x-1,y-12,1,8,'#da9455')
  for(const [a,b,w] of [[0,17,9],[-6,13,5],[6,14,5],[0,21,6]]){
   oval(x+a,y-b,w,w-1,'#195940');oval(x+a-1,y-b-2,w-1,w-2,'#539b43')
   oval(x+a-2,y-b-3,3,2,'#a8cd4d')
  }
  for(const a of [-8,-5,4,8]){r(x+a,y-5,1,3,green);r(x+a-1,y-6,3,2,a%2?'#ffeb8a':'#fe8380')}
 }else if(type==='Place'){
  for(let i=0;i<3;i++)oval(x,y,18-i,10-i,['#877e6a','#fff3d4','#c9b797'][i])
  for(let j=-6;j<=6;j+=3)for(let k=-13;k<=13;k+=5)if(k*k+3*j*j<211)r(x+k,y+j,4,2,'#e6d9ba')
  oval(x,y,9,5,'#806e60');oval(x,y-1,8,4,cream);oval(x,y-2,7,3,'#44aabb')
  r(x-2,y-13,5,12,'#ba9b69');r(x-1,y-13,2,11,cream)
  oval(x,y-13,6,2,dark);oval(x,y-14,6,2,'#efdb9e')
  for(const a of [-4,4])r(x+a,y-13,1,10,'#bbfaff')
  oval(x,y-18,3,3,'#c6862f');oval(x-1,y-19,2,2,gold)
 }
}
function scaffold(x,y,progress,time){
 oval(x,y,19,5,shade)
 r(x-16,y-4,33,6,'#675143');r(x-15,y-4,31,3,'#cdac87')
 const h=Math.floor(progress*8)*3
 for(let j=0;j<h;j+=3)for(let k=-14;k<14;k+=7){
  const u=x+k+((j/3)%2)*2
  r(u,y-5-j,6,2,j%2?'#ca6540':'#ed955e')
 }
 if(progress>.75)roof(x,y-20,17,Math.floor(progress*10),0)
 for(const a of [-17,0,16]){r(x+a,y-26,3,27,dark);r(x+a+1,y-25,1,24,'#e8ae60')}
 for(const b of [-9,-22]){r(x-18,y+b,38,3,wood);r(x-17,y+b,36,1,'#f8cb80')}
 line(x-15,y-8,x-1,y-21,wood,2);line(x+2,y-21,x+16,y-8,wood,2)
 r(x-12,y-32,25,4,dark);r(x-11,y-31,round(progress*23),2,'#97e894')
 if(progress>0&&sin(time*6)>0)for(let j=0;j<3;j++)r(x+6+3*j,y-23-j,1,2,cream)
}
function frontage(x,y,lot,time){
 if(!lot)return
 const old=lot.ageDays>=24
 if(lot.empty>=5){
  for(const a of [-10,8]){line(x+a-3,y-11,x+a+3,y-6,wood,2);line(x+a+3,y-11,x+a-3,y-6,wood,2)}
  if(lot.empty>=12){
   for(const a of [-15,-12,9,13])for(let j=0;j<5;j++)r(x+a+round(sin(j+a)),y-j*3,3,4,j%2?green:'#678238')
   for(const [a,b] of [[-8,-22],[2,-26],[7,-20]])r(x+a,y+b,4,2,'#4e433d')
  }
  return
 }
 if(lot.zone==='commercial'){
  r(x-15,y-10,31,10,dark);r(x-13,y-8,12,7,'#3e8089');r(x+2,y-8,11,7,'#316570')
  for(let j=0;j<8;j++){
   const k=x-16+j*4,color=j%2?'#fff5cd':'#dc4435'
   r(k,y-14,4,6,dark);r(k,y-14,4,4,color);r(k+1,y-10,3,1,color)
   r(k+1,y-3,2,2,['#ffce48','#ff8348','#9ecc4c'][j%3])
  }
  r(x-15,y-1,31,2,wood);r(x-14,y-1,28,1,'#ffc56c')
  r(x+14,y-20,7,2,dark);r(x+17,y-18,5,6,wood);r(x+18,y-17,3,3,gold)
 }else if(lot.zone==='industrial'){
  r(x-14,y-40,7,29,dark);r(x-13,y-39,5,27,'#a6543f')
  for(let j=0;j<6;j++)r(x-13,y-37+j*4,5,1,'#da8860')
  r(x-15,y-41,9,3,dark);r(x-14,y-40,7,1,'#d58c59')
  r(x-16,y-15,33,16,dark);r(x-15,y-14,31,14,'#984933');r(x-15,y-14,31,1,'#de9765')
  for(let j=0;j<5;j++)r(x-14+j*6,y-12,4,4,'#ffc159')
  for(let j=0;j<3;j++)r(x-6,y-6+j*2,13,2,j%2?'#607174':'#45555a')
  for(let j=0;j<4;j++){const v=(time*4+j*4)%16;oval(x-11+v*.45,y-43-v,2+Math.floor(v/6),2,'#74687580')}
 }else if(lot.wealth>=24){
  for(const a of [-14,14]){r(x+a-1,y-6,3,7,wood);oval(x+a,y-7,3,5,green);oval(x+a-1,y-8,2,3,'#75ad47')}
  r(x-6,y-10,13,2,cream);r(x-4,y-12,9,2,'#d7ad64')
 }else if(old){
  for(const a of [-11,8]){r(x+a,y-3,6,2,wood);for(let j=0;j<3;j++)r(x+a+j*2,y-5,2,2,j%2?'#e65348':cream)}
 }
 if(lot.ageDays>=7&&lot.people.length&&lot.zone==='residential'){for(const dx of [-13,10]){r(x+dx,y-14,4,2,wood);r(x+dx+1,y-15,2,2,'#83ba48')}}
 if(old&&lot.people.length&&lot.zone!=='industrial'){r(x-3,y-17,7,3,dark);r(x-2,y-16,5,1,gold)}
}
function residence(x,y,t,lot){
 if(lot?.zone==='industrial'&&lot.empty<5){
  const h=lot.tier===3?28:20
  oval(x,y+1,19,5,shade)
  r(x-16,y-h,33,h+2,dark);r(x-15,y-h+1,31,h-1,lot.wealth>=24?'#b97453':'#9f4e3b')
  for(let n=0;n<3;n++){
   const u=x-16+n*11
   for(let j=0;j<10;j++){
    const rise=Math.floor(j*.65)
    r(u+j,y-h-rise,2,rise+2,dark)
    if(rise>1)r(u+j,y-h-rise+1,1,rise-1,'#77b3ba')
   }
   line(u,y-h,u+9,y-h-6,'#35535a',2)
   line(u,y-h-1,u+9,y-h-7,'#98c9bc')
   r(u+2,y-h+3,7,5,dark);r(u+3,y-h+4,5,3,'#efaa52')
  }
  return
 }
 if(!lot?.tier)return house(x,y,t)
 const tall=lot.tier===3,luxury=lot.wealth>=24,levels=tall?3:2,h=levels*10+2
 const wall=lot.zone==='industrial'?'#bc7358':lot.zone==='commercial'?'#e9b875':luxury?'#ffebc1':tall?'#d57c53':'#f3bf80'
 oval(x,y+1,19,5,shade)
 r(x-16,y-h,33,h+2,dark);r(x-15,y-h+1,31,h-1,wall)
 r(x+10,y-h+1,6,h-1,'#6d39464c')
 for(let j=0;j<levels;j++){
  const v=y-10*(j+1)
  r(x-16,v-1,33,2,dark);r(x-15,v,31,1,cream)
  for(const a of [-12,-4,4,11]){
   r(x+a-1,v+2,5,7,dark);r(x+a,v+3,3,5,(x+j+a)%3?'#7fbcc2':'#ffce64')
   r(x+a,v+3,1,2,'#e1fff6');r(x+a-2,v+8,7,1,luxury?gold:cream)
  }
  if(j&&luxury){r(x-8,v+6,17,1,dark);for(let a=-8;a<=8;a+=4)r(x+a,v+6,1,3,dark)}
 }
 r(x-4,y-8,9,10,dark);r(x-2,y-7,5,8,wood);r(x+1,y-4,1,1,gold)
 r(x-5,y+1,11,2,'#d7c099')
 r(x+9,y-h-10,4,10,dark);r(x+10,y-h-9,2,7,'#c68662')
 roof(x,y-h+1,18,luxury?12:9,luxury||tall&&x%2===0?1:t)
 for(const a of [-7,6]){r(x+a-2,y-h-5,6,6,dark);r(x+a-1,y-h-4,4,4,cream);r(x+a,y-h-3,2,3,blueGlass)}
 if(luxury){r(x,y-h-17,1,9,dark);r(x+1,y-h-17,6,4,'#c73c44')}
}
const blueGlass='#327b92'
function house(x,y,t=0){
 oval(x,y,20,5,shade)
 r(x-15,y-20,31,21,dark);r(x-13,y-17,27,15,'#edb971');r(x-12,y-13,21,11,'#ffe6a1')
 for(let a of [-14,-5,4,12])r(x+a,y-16,2,15,wood)
 r(x-4,y-11,8,11,dark);r(x-3,y-9,6,8,wood);r(x+1,y-6,1,1,gold)
 for(let a of [-11,7]){r(x+a,y-10,5,6,dark);r(x+a+1,y-9,3,4,'#80c6c2');r(x+a-1,y-4,7,1,wood)}
 r(x-6,y,13,2,'#c1824c');r(x-5,y,11,1,'#ffe2a1')
 r(x+7,y-33,6,11,dark);r(x+8,y-32,4,9,'#b87759');r(x+6,y-34,8,2,dark)
 roof(x,y-15,18,15,t)
}
function roof(x,y,w,h,t){
 let p=t?['#33475a','#477a89','#70a7ac','#abd2bf']:['#8e3529','#cb472b','#ed6731','#ffac50']
 for(let i=0;i<=h;i++){
 let a=w-Math.floor((h-i)*.69)
 r(x-a-1,y-h+i,2*a+3,1,dark);r(x-a,y-h+i,2*a+1,1,p[0])
 r(x-a+1,y-h+i,2*a-2,1,p[i%4==0?1:2]);r(x-a,y-h+i,2,1,p[3])
 for(let l=-a+4;l<a;l+=6)r(x+l,y-h+i,1,1,p[1])
 }
 r(x-w+1,y+1,2*w-1,2,p[0]);r(x-w+2,y+1,2*w-3,1,p[1])
}
function mill(x,y,time){
 oval(x,y,18,4,shade)
 for(let i=0;i<34;i++){let a=7+Math.floor(i/7);r(x-a,y-33+i,a*2,1,dark);r(x-a+2,y-33+i,a*2-4,1,'#dfaa70');r(x-a+2,y-33+i,a+1,1,'#fff0c1')}
 r(x-4,y-11,8,11,wood);roof(x,y-31,13,13,0)
 y-=28
 for(let j=0;j<4;j++){let a=time*.38+j*Math.PI/2+.5
 for(let i=6;i>=0;i--)line(x+cos(a)*8-sin(a)*i,y+sin(a)*8+cos(a)*i,x+cos(a)*26-sin(a)*i,y+sin(a)*26+cos(a)*i,i%6?cream:wood,2)
 line(x,y,x+cos(a)*28,y+sin(a)*28,dark,2)}
 oval(x,y,3,3,dark);oval(x,y,2,2,gold)
}
function farm(x,y,g=1){
 r(x-20,y-22,41,24,'#784a30');r(x-19,y-21,39,22,'#cd8846')
 for(let j=0;j<4;j++){
 r(x-18,y-18+j*6,37,3,'#95522f')
 for(let i=-16;i<18;i+=4){let a=x+i,b=y-17+j*6
 r(a,b-3,2,4,'#56732a');r(a-1,b-2,2,2,'#a4bf31')
 if(g>.3){r(a,b-6,2,5,g>.7?'#ef9824':'#c6da41');r(a-1,b-6,2,3,g>.7?'#ffe358':'#ebf369')}}
 }}
function human(x,y,id,time=0,kid=false,look){
 let b=y-(kid?0:3),s=round(sin(time*12)),color=look?Career.colors[look.color]:['#e55735','#368ecc','#b95aaa','#f29726','#249879'][id%5]
 oval(x,y,5,2,shade);r(x-3,y-3,2,4+s,dark);r(x+1,y-3,2,4-s,dark)
 r(x-4,b-6,8,y-b+5,dark);r(x-3,b-5,6,y-b+3,color);r(x-4,b-4,1,2,cream)
 r(x-4,b-12,8,8,dark);r(x-3,b-10,6,5,id%4==2?'#d78b55':'#ffce87');r(x-2,b-8,1,2,dark);r(x+1,b-8,1,2,dark)
 r(x-3,b-12,6,3,look?Career.hair[look.hair]:id%3?'#81422c':'#d48231');r(x-3,b-12,3,1,'#ffb451')
 if(look?.hat===2){r(x-4,b-14,8,3,color);r(x-4,b-12,10,1,cream)}
 if(look?look.hat===1:id%3==0){r(x-5,b-11,10,2,wood);r(x-3,b-14,6,3,gold);r(x-5,b-11,10,1,cream)}
}
function soldier(x,y,unit=0,rank=0){
 const color=['#1b7781','#478338','#aa4536'][unit]
 r(x-4,y-15,8,3,dark);r(x-3,y-16,6,3,'#90a5ab')
 r(x-4,y-14,8,1,'#e1e9d8');r(x-1,y-18,3,3,color)
 r(x-3,y-8,6,5,color);r(x-3,y-5,6,1,gold)
 if(unit===1){
  for(let i=-5;i<=5;i++)r(x+7-round(i*i/9),y-7+i,2,1,wood)
  line(x+4,y-12,x+4,y-2,cream,1)
 }else if(unit===2){
  line(x+3,y-5,x+9,y-14,'#e0e5e6',2);line(x+2,y-9,x+7,y-6,gold,2)
 }else{
  oval(x+4,y-6,4,5,dark);oval(x+4,y-6,3,4,gold);oval(x+4,y-6,2,3,color);r(x+3,y-7,2,2,cream)
 }
 for(let i=0;i<rank;i++)r(x-3+i*3,y-8,2,2,gold)
}
function icon(name,size=32){
 let prev=c,el=make(40,40);el.style.width=size+'px';el.style.maxWidth='100%';c=el.getContext('2d')
 switch(name){
 case 'Maison':house(20,36);break
 case 'Champ':farm(20,34);break
 case 'Forêt':tree(26,37,1);tree(13,36);break
 case 'Terre':oval(20,26,18,8,'#37bab9');oval(20,23,16,8,wood);oval(20,20,16,8,'#89c743');oval(18,18,13,5,'#b7df56');line(19,22,19,4,dark,3);line(10,12,19,3,dark,3);line(28,12,19,3,dark,3);break
 case 'Route':for(let i=0;i<5;i++){let x=10+round(6*sin(i)),y=31-i*6;r(x,y,18,6,wood);r(x+1,y,16,4,'#efb96c');r(x+6,y,2,4,wood)}break
 case 'Retirer':line(7,32,28,8,dark,6);line(8,33,28,9,'#bc7341',3);for(let i=0;i<13;i++)line(14+i,2+i,6+i,10+i,i%12?'#9096a3':dark,3);line(8,11,18,21,'#e1e2d6',3);break
 case 'Observer':oval(16,16,14,14,dark);oval(16,16,11,11,gold);oval(16,16,9,9,'#508999');oval(17,17,8,8,'#87dbe1');line(10,15,15,10,'#fff',3);line(24,24,33,33,dark,6);line(26,26,34,34,wood,3);break
 case 'flag':r(8,3,4,34,dark);r(9,4,2,32,'#d08139');oval(10,4,3,3,wood);for(let i=0;i<23;i++){let y=7+round(2*sin(i*.27));r(12+i,y,1,16,dark);r(12+i,y+2,1,12,'#ef5031')}r(18,12,6,6,gold);break
 case 'sun':for(let a=0;a<6.28;a+=Math.PI/4)line(18+cos(a)*13,18+sin(a)*13,18+cos(a)*17,18+sin(a)*17,'#db7920',4);oval(20,20,11,11,wood);oval(20,20,9,9,'#ffb229');oval(18,18,6,6,'#ffe655');break
 case 'book':r(5,5,30,32,dark);r(7,28,26,7,cream);r(6,3,29,28,dark);r(8,5,25,24,'#ad5430');r(11,5,2,24,'#753528');r(18,11,11,9,gold);r(23,31,5,8,'#dc4933');break
 case 'Bois':for(let [x,y] of [[13,23],[23,28],[17,16]]){line(x-6,y-4,x+4,y-12,dark,12);line(x-5,y-3,x+3,y-10,wood,10);oval(x,y+2,6,6,dark);oval(x,y+2,4,4,'#ffbd68');oval(x,y+2,2,2,wood)}break
 case 'Vivres':r(19,3,4,12,wood);oval(26,7,7,4,green);oval(26,6,5,3,'#87bd39');for(let x of [15,25])oval(x,23,11,13,dark);for(let x of [15,25])oval(x,22,9,11,'#eb4329');oval(12,18,3,4,'#ff9960');break
 case 'Habitants':c.scale(2,2);human(10,18,1);break
 case 'Bonheur':oval(20,20,17,17,dark);oval(20,20,15,15,gold);r(13,13,3,6,dark);r(24,13,3,6,dark);for(let i=-8;i<=8;i++)r(19+i,27-i*i/13,3,3,dark)
 }
 c=prev;return el
}

// Couleurs de base, ombre et lumière de chaque biome.
function drawTerrain(spec){
  const region=Terra.map(spec)
  seed=Terra.hash(spec.seed)
  heights.set(region.height)
  const palette=[
    [],['#9dcc4d','#8cc145','#b9df5b'],['#72bb4b','#58a54a','#90cf51'],
    ['#edb75c','#dda051','#ffcf71'],['#dbf2ee','#a9d8e3','#fffdf1'],
    ['#9abb49','#739544','#bbd85e'],['#93979b','#686f80','#b8bdbe'],[],
    ['#76b880','#498f78','#b4d479'],['#429659','#327451','#6bbf5c'],
    ['#d3bd55','#bd9d45','#e9d76d'],['#689e83','#497c75','#9abb95'],['#acb8a7','#879f9e','#d1d9c6']
  ]
  const img=c.createImageData(640,360)
  const pixels=new Uint32Array(img.data.buffer)
  const colors=new Map()
  function paintPixel(k){
    if(!colors.has(k))colors.set(k,0xff000000|parseInt(k.slice(5,7)+k.slice(3,5)+k.slice(1,3),16))
    return colors.get(k)
  }
  for(let y=0;y<360;y++)for(let x=0;x<640;x++){
    const i=y*640+x,h=heights[i],type=region.biome[i]
    if(h< -16)continue
    let color
    if(h<0){
      color=type===7?(h< -7?'#299bc0':h< -3?'#51cbd4':'#99ebe0'):
        h< -11?'#3dc5c4':h< -6?'#58d8d1':h< -2?'#89e9d8':'#e6fff6'
    }else if(h<12){
      const river=region.biome[i-4]===7||region.biome[i+4]===7
      color=river?'#b9da73':h<2?'#f4cb83':h<10?'#ffe39a':'#d3ad60'
    }else{
      const tones=palette[region.zones?.[i]??type]
      const a=region.fertility[i]
      color=h<14?'#82af45':tones[type===1&&a>73?1:0]
      if(type===5){
        const ridge=(h+Math.floor(6*sin(x*.084)+4*sin(y*.11)))%16
        color=tones[ridge<3?1:ridge<6?2:0]
      }
    }
    const above=heights[i-6*640]
    if(h<13&&above>=13&&type!==7)color=h>=11?'#865335':['#bd7746','#db9051','#a8623f','#e3a15e'][Math.floor(x/4)%4]
    pixels[i]=paintPixel(color)
  }
  c.putImageData(img,0,0)
  for(let j=0;j<6200;j++){
    const x=rnd(635),y=rnd(355),i=y*640+x
    const h=heights[i],type=region.biome[i]
    if(h<0){
      if(type===7&&rnd(3)===0)r(x,y,3,1,'#93e7e5')
      continue
    }
    if(h<18){
      if(h>4&&h<10&&rnd(4)===0)r(x,y,2,1,'#eebf74')
      continue
    }
    const tones=palette[region.zones?.[i]??type]
    if(type!==5)oval(x,y,2+rnd(5),1+rnd(2),tones[rnd(3)])
    if(region.zones?.[i]===8){
      r(x-1,y,6,2,'#589e98');r(x+1,y-2,1,3,'#467459');r(x+3,y-3,1,3,'#467459')
    }else if(region.zones?.[i]===10){
      r(x,y-2,1,3,'#a08634');r(x+2,y-1,1,2,'#a08634')
    }else if(type===3){
      if(rnd(12)===0){
        line(x-5,y+1,x,y-1,tones[2]);line(x,y-1,x+6,y+1,tones[1])
      }
      if(rnd(42)===0){
        oval(x,y,5,1,shade);r(x-1,y-10,3,10,green);r(x,y-10,1,9,'#73bc57')
        r(x-4,y-8,2,4,green);r(x-3,y-5,3,2,green);r(x+1,y-3,3,2,green);r(x+3,y-6,2,5,green);r(x-1,y-11,2,2,'#ef5f39')
      }
    }else if(type<=2||type===5){
      if(!rnd(4)){r(x,y,1,2,'#70a841');r(x+2,y,1,1,'#70a841')}
      if(!rnd(27))flowers(x,y)
    }
  }
  const peaks=[]
  for(let i=0;i<1800;i++){
    const x=22+rnd(596),y=43+rnd(265)
    if(region.biome[640*y+x]!==6||peaks.some(p=>hypot(x-p.x,y-p.y)<22))continue
    peaks.push({x,y,h:24+rnd(19)})
  }
  for(const p of peaks.sort((a,b)=>a.y-b.y))mountain(p.x,p.y,p.h)
}

function mountain(x,y,h){
  oval(x,y,Math.round(h*.64),4,shade)
  for(let j=0;j<h;j++){
    const width=round(j*.62+1.6*sin(j*.39)+j*.07*sin(j*.92))
    const ridge=round(j*.14+sin(j*.32)*1.5)
    for(let i=-width;i<=width;i++){
      const snowy=j<h*.32+3*sin(i*.8)+2*cos(i*1.6)+.25*Math.abs(i)
      const shadow=i>ridge||i< -j*.35+sin(j*.6)&&i> -j*.46
      const light=i<ridge&&i>ridge-4
      const color=snowy?(shadow?'#b0d7ea':'#fffdf4'):
        shadow?(i>j*.42?'#454e69':'#5f6e86'):light?'#bac3c8':'#8c98ab'
      r(x+i,y-h+j,1,1,Math.abs(i)===width?'#445371':color)
    }
  }
}

function ship(x,y,color){
 oval(x,y+1,12,2,'#acfff0')
 line(x-8,y,x+7,y,dark,2);r(x-10,y-3,21,3,dark);r(x-8,y-2,16,2,'#c36a33')
 r(x,y-17,1,14,dark)
 for(let i=0;i<10;i++){
   const w=2+Math.floor(i*.65)
   r(x-w,y-14+i,w,1,i%4===0?'#ffe7a4':color)
   r(x+2,y-14+i,w-1,1,'#fff9de')
 }
 r(x+1,y-17,6,3,'#da4836')
}
function coastal(o,time,state){
 const {x,y,type,dx=1,dy=0}=o
 oval(x,y,15,4,shade)
 if(type==='Port'){
   for(let i=0;i<=22;i+=3){
     const u=x+i*dx,v=y+i*dy
     r(u-4,v-3,10,7,dark);r(u-3,v-2,8,5,'#c88548');r(u-3,v-2,8,1,'#fcd785')
   }
   for(const a of [-8,7]){
     r(x+a,y-12,3,14,dark);r(x+a,y-12,3,2,cream)
   }
   r(x-6,y-7,12,8,wood);r(x-5,y-6,9,5,gold)
   for(let i=0;i<6;i++)r(x-10+i,y-8-i,21-i*2,2,i%2?'#236778':'#348aa4')
   r(x-2,y-18,2,6,dark);r(x,y-18,6,4,'#e34d30')
   if(state){
     let u=x+dx*18,v=y+dy*18
     const distance=32+sin(time*.25)*10
     for(let i=19;i<distance;i++){if(elevation(x+dx*i,y+dy*i)>=0)break;u=x+dx*i;v=y+dy*i}
     ship(u,v+sin(time*2),'#fbf2bb')
     const journey=state.maris.expedition||state.maris.cargo[0]
     if(journey)ship(x+(u-x)*.68,y+(v-y)*.68,journey.kind?'#d8893f':'#65cde0')
   }
 }else if(['Ambassade','Caserne','Tour de garde','Fortifications'].includes(type)){
   const tower=type==='Tour de garde',wall=type==='Fortifications',embassy=type==='Ambassade'
   const w=tower?7:14,h=tower?26:wall?10:16,accent=embassy?'#218579':'#b03a2e'
   r(x-w-1,y-h-1,2*w+2,h+2,dark)
   for(let j=0;j<h;j+=3)for(let i=0;i<2*w;i+=5)r(x-w+i,y-h+j,Math.min(4,2*w-i),2,(j+i)%2?'#b8b1a1':'#ded4b3')
   if(wall||tower)for(let i=-w;i<w;i+=6)r(x+i,y-h-4,4,4,'#a5a599')
   else for(let j=0;j<7;j++)r(x-w-2+j,y-h-j,2*w+4-2*j,2,j%2?accent:dark)
   r(x-3,y-8,6,9,dark);r(x-2,y-7,4,7,wood)
   r(x+3,y-h-15,1,13,dark);r(x+4,y-h-15,9,5,accent);r(x+5,y-h-14,3,2,gold)
 }else if(type==='Chantier naval'){
   r(x-15,y-13,31,14,dark);r(x-14,y-12,29,11,'#cc8042')
   for(let i=-12;i<=12;i+=4)r(x+i,y-12,1,11,wood)
   for(let i=0;i<8;i++)r(x-17+i,y-13-i,35-2*i,2,i%2?'#97412d':'#d06933')
   r(x-7,y-10,15,11,dark);r(x-6,y-9,13,9,'#694137')
   r(x+11,y-28,3,25,wood);r(x-2,y-28,18,3,dark)
   line(x+1,y-25,x+11,y-17,wood,2);r(x,y-25,1,12,dark)
   r(x-9,y-4,19,4,'#db9247');r(x-12,y-6,24,2,gold)
   if(state?.maris?.survey){
    r(x-14,y-25,10,14,dark);r(x-13,y-24,8,12,'#fcdfa4');r(x-12,y-22,6,5,'#216876')
    for(let i=0;i<6;i++)r(x-15+i,y-25-i,13-i*2,1,'#166273')
    r(x-9,y-36,1,7,dark);r(x-8,y-36,9,4,gold)
   }
 }else{
   for(let j=0;j<24;j++){
     let w=7-Math.floor(j/7)
     r(x-w,y-j,w*2+1,1,dark);r(x-w+1,y-j,w*2-1,1,j%12<6?'#fdf6cf':'#dc5033')
     r(x-w+1,y-j,2,1,j%12<6?'#d7c6a3':'#b7422f')
   }
   r(x-2,y-6,5,7,dark);r(x-7,y-26,15,3,dark);r(x-5,y-32,11,6,dark)
   r(x-4,y-31,9,5,gold);r(x-3,y-31,5,5,'#fffedf')
   for(let j=0;j<5;j++)r(x-6+j,y-33-j,13-j*2,1,'#ae402b')
   if(state&&Terra.sky(state).night>.25){
     for(let j=0;j<58;j++){let w=2+Math.floor(j/6);r(x+cos(time)*j,y-29-w+sin(time)*j*.35,2,w*2,'#fff49f35')}
   }
 }
}

// Silhouettes des bâtiments civiques, partagées avec le catalogue et Nexus.
function civic({x,y,type}){
 const i=Aetas.plans.findIndex(p=>p.type===type)
 const stone='#9c9b95',light='#fff0bb',gold='#ffbb38',blue='#266c80'
 oval(x,y,15,4,shade)
 function block(dx,w,h,color){
   r(x+dx-w,y-h,w*2+1,h+1,dark)
   r(x+dx-w+1,y-h+1,w*2-1,h-1,color)
   r(x+dx-w+1,y-h+1,2,h-1,light)
   r(x+dx+w-3,y-h+1,3,h-1,'#51282f50')
 }
 if(type==='Hôpital'){
  block(0,14,16,'#fff2d6');block(0,6,25,'#ede6bb')
  r(x-7,y-26,15,3,'#267277');r(x-2,y-22,5,9,'#167871');r(x-4,y-20,9,5,'#167871')
  r(x-3,y-9,7,10,dark);r(x-2,y-8,5,8,blue)
  for(const dx of [-11,8]){r(x+dx,y-12,4,8,dark);r(x+dx+1,y-11,2,6,'#76c9cc')}
  return
 }
 if(type==='Poste de secours'){
  block(0,13,14,'#de6140');block(7,5,26,'#d97a4e')
  roof(x+7,y-24,8,7,1);r(x+4,y-22,7,7,dark);oval(x+7,y-19,2,2,gold)
  for(const dx of [-11,0]){r(x+dx,y-11,10,12,dark);for(let j=1;j<10;j+=2)r(x+dx+1,y-j,8,1,light)}
  return
 }
 if(type==='Parc'){
  oval(x,y-3,16,7,green);oval(x,y-4,15,6,'#70ae42')
  for(const dx of [-9,8]){r(x+dx,y-15,3,13,wood);oval(x+dx,y-16,7,8,green);oval(x+dx-1,y-18,6,6,'#68bd42');oval(x+dx-2,y-20,4,3,'#c4da57')}
  r(x-5,y-7,10,4,wood);r(x-5,y-6,10,1,light);r(x-4,y-3,1,3,dark);r(x+3,y-3,1,3,dark)
  for(const dx of [-11,-8,8,12])r(x+dx,y-1,2,2,dx%2?gold:'#f7877b')
  return
 }
 if(type==='Fontaine'){
  oval(x,y-1,14,6,dark);oval(x,y-3,13,6,'#ddd7b3');oval(x,y-3,11,4,'#359fbe')
  block(0,3,13,'#c3c4a4');oval(x,y-12,7,3,light);oval(x,y-13,6,2,'#60cde0')
  for(const dx of [-6,0,6])r(x+dx,y-14-(dx?0:8),1,10,'#b7fcf2')
  oval(x,y-22,2,2,'#8de6ed');return
 }
 if(i>=27){
  const dye=['#9d5732','#c27c35','#455769','#4b8693'][i-27]
  if(i===29){
   for(const [dx,dy,w] of [[-7,-7,8],[6,-8,9],[1,-15,9]]){
    oval(x+dx,y+dy,w,8,dark);oval(x+dx,y+dy,w-1,7,stone);oval(x+dx-2,y+dy-3,3,2,'#dcd3b9')
   }
   r(x-7,y-14,15,14,dark);r(x-9,y-16,19,3,wood)
   for(const dx of [-8,6])r(x+dx,y-14,3,14,wood)
   for(let j=0;j<4;j++)r(x-4-j,y-5+j*2,9+j*2,1,stone)
   r(x+4,y-12,2,4,gold);return
  }
  block(7,3,26,'#ae5334');block(0,13,14,'#f3bf80')
  for(let j=0;j<9;j++){r(x-16+j,y-14-j,32-j*2,2,dark);r(x-15+j,y-14-j,30-j*2,1,dye)}
  for(const dx of [-10,-4,3]){r(x+dx,y-11,5,6,dark);r(x+dx+1,y-10,3,4,gold)}
  if(i===30)for(let j=0;j<5;j++)r(x-12+5*j,y-6,5,6,j%2?'#f8f2d5':'#3e999d')
  else if(i===27){oval(x+8,y-6,7,7,dark);oval(x+8,y-6,5,5,stone);oval(x+8,y-6,2,2,dark)}
  else{r(x-10,y-5,20,2,wood);for(const dx of [-8,6])r(x+dx,y-4,2,5,dark)}
  return
 }
 if(i>=16){
   const color=['#b84727','#326e95','#7e4935','#5f7c55','#9e4957','#59637a','#2e8584'][i-16]
   const h=i===20?21:15
   block(0,12,h,i===21?'#c2cacd':'#edc58b')
   for(let j=0;j<8;j++){r(x-15+j,y-h-j,31-j*2,2,dark);r(x-14+j,y-h-j,29-j*2,1,color)}
   r(x-3,y-9,7,10,dark);r(x-2,y-8,5,9,wood)
   for(const dx of [-9,6]){r(x+dx,y-9,4,5,dark);r(x+dx+1,y-8,2,3,gold)}
   if(i===21){for(const dx of [-10,-5,4,9])r(x+dx,y-13,2,14,light);oval(x,y-18,3,3,gold)}
   else if(i===19){for(const dx of [-12,7]){r(x+dx,y-5,7,6,dark);r(x+dx+1,y-4,5,4,wood)}}
   else{
    for(let j=0;j<7;j++)r(x-13+j*4,y-14,4,4,j%2?light:color)
    if(i===16){r(x+7,y-25,4,9,stone);oval(x,y-18,6,2,gold)}
    if(i===18){r(x+9,y-19,7,8,dark);r(x+10,y-18,5,6,gold);r(x+10,y-18,5,2,light)}
    if(i===20)for(const d of [-8,0,8])r(x+d-1,y-19,3,4,blue)
    if(i===22){r(x+9,y-28,1,13,dark);r(x+10,y-28,8,5,blue)}
   }
   return
 }
 if(i===1){
   block(0,7,6,stone)
   oval(x,y-6,7,3,dark);oval(x,y-6,5,2,'#5de3e5')
   for(const d of [-6,5])r(x+d,y-15,2,10,wood)
   roof(x,y-15,9,5,true)
   return
 }
 if(i===13){
   for(const d of [-12,0,12])block(d,3,14,stone)
   r(x-15,y-17,31,6,dark);r(x-14,y-16,29,4,light);r(x-14,y-16,29,2,'#47c8ce')
   return
 }
 if(i===14||i===15){
   block(0,10,11,'#e3b571')
   roof(x,y-11,13,8,i===15)
   r(x-4,y-8,8,9,dark)
   if(i===14){
     for(const d of [-13,-9,7,11])r(x+d,y-5,2,7,wood)
     r(x-14,y-3,28,2,'#ac693d')
     fauna({x,y:y+3,dir:1,domestic:true,species:'Mouflon'},0)
   }else{
     for(const d of [-10,-6,6,10]){
       r(x+d,y-5,1,6,wood);oval(x+d,y-6,3,3,green);oval(x+d-1,y-7,2,2,'#96cb39')
     }
   }
   return
 }
 const h=[12,0,11,10,9,12,8,11,15,17,14,16,19][i]
 block(0,11,h,[6,7,9,3].includes(i)?stone:'#f2ce89')
 for(const d of [-7,5]){
   r(x+d,y-h+3,3,4,dark);r(x+d,y-h+3,2,2,gold)
 }
 r(x-2,y-7,5,8,dark);r(x-1,y-6,3,6,wood)
 if(i===6||i===9){
   for(const d of [-11,11]){
     block(d,4,h+5,stone)
     r(x+d-1,y-h-2,2,4,dark)
     if(i===9)roof(x+d,y-h-5,5,7,true)
   }
   for(let d=-14;d<15;d+=4)r(x+d,y-h-(Math.abs(d)>6?7:2),3,3,dark)
 }else roof(x,y-h,13,7,[5,8,10,11,12].includes(i))
 if(i===4)for(let d=-12;d<13;d+=4)r(x+d,y-h,4,5,d%8?light:'#d94533')
 if(i===0||i===2)for(let d=0;d<2;d++){
   r(x-14+6*d,y-4-d*2,6,5,gold);r(x-12+6*d,y-4-d*2,1,5,wood)
 }
 if(i===3){block(8,3,22,stone);r(x-2,y-5,4,5,'#ff6726');r(x-1,y-3,2,3,gold)}
 if([7,9,10].includes(i)){
   r(x,y-h-13,1,13,dark);r(x+1,y-h-13,7,4,i===10?blue:'#da4237')
 }
 if([5,8,11,12].includes(i)){
   oval(x,y-h-3,4,4,dark);oval(x,y-h-3,3,3,light)
   r(x,y-h-5,1,3,blue);r(x,y-h-3,2,1,blue)
   if(i>=11)for(let d=-9;d<=9;d+=6)r(x+d,y-h+2,2,h-3,light)
 }
}

function fauna(a,time){
 const deer=a.species==='Cerf',young=a.born!=null&&Math.floor(time/50)+1-a.born<4
 c.save()
 c.translate(round(a.x),round(a.y))
 c.scale(a.dir*(young?.75:1),young?.75:1)
 const fur=deer?'#cd7838':a.domestic?'#fff5ce':'#a96743'
 const stride=a.to?round(2*sin(time*9+a.id)):0
 oval(0,0,7,2,shade)
 for(const x of [-4,3]){
   line(x,-4,x+stride,0,dark)
   line(x+1,-4,x+1-stride,0,'#774634')
 }
 oval(0,-6,6,3,dark);oval(0,-6,5,2,fur)
 r(-6,-8,2,2,'#fffada')
 if(deer){
   r(3,-11,3,7,fur);r(0,-7,1,1,'#fffada');r(-3,-8,1,1,'#fffada')
   if(!young){
     line(5,-11,3,-16,dark);line(4,-13,1,-14,dark)
     line(6,-12,7,-16,dark);r(8,-15,1,2,dark)
   }
 }else{
   for(let i=-3;i<=3;i+=3)oval(i,-8,2,2,fur)
   if(a.domestic)r(3,-7,2,4,'#db4431')
 }
 const h=deer?-12:-10
 r(4,h,5,5,dark);r(4,h+1,4,3,deer?fur:'#68402c')
 if(!deer){oval(4,h+1,2,2,'#e2af6d');r(4,h+1,1,1,dark)}
 r(7,h+1,1,1,'#190f12');r(8,h+3,2,1,dark)
 c.restore()
}

function waterBuilding(type,x,y){
 oval(x,y+3,16,5,shade)
 if(type===Aqua.types[0]){
  for(const a of [-7,5]){
   r(x+a,y-17,4,22,dark);r(x+a+1,y-16,2,20,cream)
   line(x+a,y-2,x-a,y-14,wood,2)
  }
  r(x-11,y-26,23,13,dark);r(x-9,y-25,19,10,'#3084a4')
  r(x-7,y-25,5,10,'#84d8e6');r(x-10,y-18,21,2,cream)
  for(let i=0;i<7;i++)r(x-2*i,y-32+i,4*i+1,2,i===6?dark:'#c55b36')
  r(x-2,y-35,5,4,dark)
 }else if(type===Aqua.types[1]){
  r(x-13,y-14,26,14,dark);r(x-12,y-13,24,7,cream)
  for(const a of [-7,7]){
   oval(x+a,y,8,6,dark);oval(x+a,y-2,7,5,'#c7d4ca');oval(x+a,y-2,6,3,a<0?'#597765':'#35bdd0')
   line(x+a-5,y-3,x+a+4,y-1,cream)
  }
 }else{
  r(x-14,y-14,28,18,dark);r(x-12,y-12,24,14,'#dcac64')
  r(x-16,y-16,32,5,'#307661')
  for(const a of [-8,0,8]){r(x+a-3,y-6,7,10,dark);r(x+a-2,y-4,5,7,a?'#55a782':gold);r(x+a-3,y-6,7,1,cream)}
 }
}
function waterOverlay(data,key){
 c.save()
 for(const n of data.nodes)if(n.spec[4]===key){
  const {x,y}=n.o
  c.beginPath();c.arc(x,y,n.spec[6],0,Math.PI*2)
  c.fillStyle='#73edfe25';c.fill();c.strokeStyle=n.active?'#b9ffff':'#ff9157';c.lineWidth=1;c.setLineDash([4,3]);c.stroke()
 }
 for(const p of data.pipes)if(key!=='waste'){
  const [a,b]=p.pair
  line(a.x-1,a.y-1,b.x-1,b.y-1,dark,5)
  line(a.x,a.y,b.x,b.y,p[key]?'#65f2ff':'#c6af96',3)
  for(const v of p.pair)oval(v.x,v.y,2,2,cream)
 }
 c.restore()
}
function powerPlant(type,x,y,t=0){
 const k=Energia.kinds[type],metal='#335369',ivory='#fff4cd'
 oval(x,y+3,16,5,shade)
 if(k==='wind'){
  r(x-2,y-26,5,30,metal);r(x-1,y-25,2,28,ivory)
  for(let i=0;i<3;i++){
   const a=t*1.6+i*Math.PI*2/3
   line(x,y-25,x+15*cos(a),y-25+15*sin(a),metal,3)
   line(x,y-26,x+15*cos(a),y-26+15*sin(a),ivory,2)
  }
  oval(x,y-25,3,3,gold)
 }else if(k==='solar'){
  for(const u of [-9,7])r(x+u,y-12,3,17,dark)
  for(let i=0;i<15;i++){
   const u=x-12-Math.floor(i/3)
   r(u,y-15+i,29,1,metal)
   for(let j=0;j<4;j++)r(u+1+j*7,y-15+i,6,1,i%7?'#2262a1':'#a6efff')
  }
 }else if(k==='dam'){
  r(x-16,y-14,32,19,metal);r(x-17,y-15,34,4,'#a9b5b6')
  for(let i=-12;i<=12;i+=8){
   r(x+i-3,y-10,6,16,'#3db5d3')
   r(x+i-1,y-10,2,17,ivory);oval(x+i,y+6,4,2,'#b3f6f7')
  }
 }else if(k==='relay'){
  for(const u of [-1,1]){
   line(x+u*10,y+3,x,y-27,metal,3)
   line(x+u*7,y+1,x-u*4,y-15,dark,2)
   r(x-12,y-19,25,2,dark);r(x+u*10,y-23,3,4,gold)
  }
 }else if(k==='battery'){
  for(const u of [-8,1]){
   r(x+u+2,y-19,4,4,dark);r(x+u,y-16,9,20,metal)
   for(let j=0;j<4;j++)r(x+u+1,y-j*4,7,3,'#78ea95')
  }
 }else{
  if(k!=='mine'){
   r(x+4,y-29,7,26,dark);r(x+5,y-28,4,20,'#d96040')
   for(const v of [-26,-20])r(x+4,y+v,7,3,ivory)
  }
  r(x-13,y-12,26,17,dark);r(x-12,y-10,24,13,k==='biomass'?wood:metal)
  r(x-14,y-14,28,4,k==='mine'?'#6c7377':'#ce7440')
  for(const u of [-10,-4,2])r(x+u,y-8,4,5,gold)
  if(k==='mine')for(let j=0;j<5;j++)oval(x-6+j*4,y+1-j%2*4,4,4,'#293948')
 }
}
function powerMap(v){
 c.save()
 for(const n of v.nodes)if(n.radius){
  c.beginPath();c.arc(n.o.x,n.o.y,n.radius,0,Math.PI*2)
  c.strokeStyle=n.live?'#ffe77d':'#ff967d';c.lineWidth=1;c.setLineDash([3,3]);c.stroke()
  c.fillStyle='#ffcc331f';c.fill()
 }
 for(const l of v.lines){
  const [a,b]=l.pair
  line(a.x-1,a.y-1,b.x-1,b.y-1,dark,4);line(a.x,a.y,b.x,b.y,l.live?'#ffde47':'#b4ab96',2)
  for(const p of [a,b])oval(p.x,p.y,3,3,cream)
 }
 c.restore()
}
function transitVehicle(kind,x,y,reverse=false,t=0){
 c.save();c.translate(Math.round(x),Math.round(y));if(reverse)c.scale(-1,1)
 const ink='#213845',glass='#bde8e9',red='#c34738'
 if(kind==='horse'||kind==='cart'){
  oval(0,0,9,3,shade)
  for(const a of [-6,-4,4,6])line(a,-5,a+Math.round(2*sin(t*12+a)),0,dark,2)
  oval(0,-6,8,4,dark);oval(0,-7,7,3,'#ba6a35')
  r(4,-13,5,8,wood);r(6,-15,2,3,dark);r(6,-13,7,5,wood);r(8,-12,1,1,cream)
  r(-4,-10,7,4,red);line(-7,-8,-11,-4,dark,2)
  r(-2,-16,5,6,'#175e76');r(-1,-19,4,4,'#ffb979');r(-3,-20,7,2,dark)
 }else if(kind==='signal'){
  r(-1,-12,3,14,ink);r(-3,-18,7,13,ink)
  for(let i=0;i<3;i++)r(-1,-17+i*4,3,3,i===(Math.floor(t)%4<2?2:0)?i?'#62f598':'#ff6441':'#647370')
 }else{
  const train=kind==='rail',bus=kind==='bus',truck=kind==='truck',w=train?17:bus?13:truck?10:7,h=train?13:bus?12:truck?10:7
  const body=train?red:bus?'#e7a42c':truck?'#368683':'#3e82bd'
  oval(0,1,w+2,3,shade)
  r(-w,-h,2*w+1,h,ink);r(1-w,1-h,2*w-1,h-3,body)
  r(2-w,-h-1,2*w-3,2,cream)
  if(truck){r(1-w,1-h,11,h-3,wood);r(2-w,2-h,9,h-5,'#e2af62')}
  for(let i=w-5;i>=1-w;i-=5){r(i,2-h,4,h<9?2:4,glass);if(truck)break}
  if(train||bus)r(1-w,-5,2*w-1,2,cream)
  r(w-1,-4,2,2,gold)
  for(const a of [3-w,w-3]){oval(a,-1,2,2,ink);r(a,-1,1,1,cream)}
 }
 c.restore()
}
function transportMap(s,heat=false){
 const m=s.mobility
 if(!m)return
 if(heat){
  for(const p of s.roads){
   const k=Mobilitas.cell(p),v=Mobilitas.intensity(s,k)
   oval(p.x,p.y,5,4,['#20b8ac','#7bce8a','#ffdf68','#f69b42','#d55b40'][Math.min(4,Math.floor(v/20))])
  }
 }
 for(const l of m.lines){
  const [a,b]=l.ends,train=l.kind==='rail',dx=b.x-a.x,dy=b.y-a.y
  const d=Math.hypot(dx,dy),n=Math.ceil(d/6)
  if(train){
   c.save();c.translate(a.x,a.y);c.rotate(Math.atan2(dy,dx))
   for(let j=0;j<=n;j++)r(j*d/n,-4,3,9,wood)
   for(const i of [-3,2]){r(0,i,d,2,'#303949');r(0,i,d,1,'#c6c3b9')}
   c.restore()
  }else if(!heat)for(let i=0;i<n;i++)r(a.x+dx*i/n,a.y+dy*i/n,3,1,cream)
  for(const {x,y} of l.ends){
   oval(x,y+1,10,3,shade)
   r(x-6,y-12,13,13,dark);r(x-5,y-11,11,11,cream)
   r(x-3,y-7,6,7,'#264253');r(x-8,y-14,17,4,train?'#b6462c':'#186c71')
   if(train){r(x-5,y-17,11,3,'#dd7042');oval(x,y-12,3,3,cream);r(x,y-14,1,3,dark)}
   else{r(x+8,y-12,2,13,dark);r(x+6,y-15,6,6,gold)}
  }
  const p=Mobilitas.position(l)
  transitVehicle(l.kind,p.x,p.y,l.at===0?dx<0:dx>0)
 }
 if(heat)for(const o of s.objects)if(o.type==='Feu de circulation')transitVehicle('signal',o.x,o.y)
}
function healthBuilding(type,x,y,site={}){
 if(type==='Temple'){
  const level=Religio.rank(site),tone=Religio.paths[site.faith]?.color||'#775793'
  oval(x,y+3,17,5,shade)
  for(const a of level>1?[-10,10,0]:[0]){
   const h=a?11:14+level*3,w=a?5:9
   r(x+a-w,y-h,2*w+1,h+3,dark);r(x+a-w+1,y-h+1,2*w-1,h+1,cream)
   for(let i=0;i<w+2;i++)r(x+a-w-1+i,y-h-i,2*(w+1-i)+1,1,i===0?dark:tone)
   r(x+a-2,y-h+3,5,5,tone);r(x+a-1,y-h+4,3,3,gold)
  }
  r(x-3,y-6,7,9,dark);r(x-2,y-5,5,8,wood)
  if(level===3)oval(x,y-33,3,3,gold)
  return
 }
 const k=Sanitas.kinds[type],ink='#25394a',wall='#fff1ca',accent={fire:'#c84131',police:'#3166a0',pharmacy:'#168269',seniors:'#b15f47',court:'#784466',jail:'#566477'}[k]
 oval(x,y+3,16,5,shade)
 r(x-13,y-17,27,21,ink);r(x-12,y-16,25,19,wall);r(x+8,y-16,5,19,'#dab589')
 for(let j=0;j<6;j++)r(x-10-j,y-23+j,21+2*j,2,j===5?ink:accent)
 for(const i of [-10,-4,2,8]){r(x+i,y-13,4,5,ink);r(x+i,y-13,3,3,'#9bced3')}
 if(k==='court'){
  for(const a of [-11,-6,4,9]){r(x+a,y-15,4,18,'#ba9274');r(x+a,y-15,2,17,cream)}
  r(x-15,y,31,4,ink);r(x-14,y,29,2,cream);r(x-3,y-11,7,11,wood)
  r(x,y-30,1,13,ink);r(x-7,y-28,15,2,gold)
  for(const i of [-6,6]){r(x+i,y-26,1,4,ink);oval(x+i,y-22,3,2,gold)}
 }else if(k==='jail'){
  r(x-14,y-20,29,24,accent)
  for(let i=-14;i<14;i+=6)r(x+i,y-25,5,6,ink)
  for(const a of [-11,4]){r(x+a,y-16,8,9,ink);for(let i=1;i<8;i+=3)r(x+a+i,y-16,1,9,cream)}
  r(x-4,y-6,9,10,ink);r(x-2,y-3,4,2,gold)
 }else if(k==='fire'){
  for(const a of [-11,1]){
   r(x+a,y-7,10,11,ink)
   for(let j=0;j<4;j++)r(x+a+1,y-6+2*j,8,2,j%2?'#ee8652':accent)
  }
  r(x+6,y-29,6,12,ink);r(x+7,y-28,4,6,gold);r(x+5,y-30,8,2,accent)
 }else{
  r(x-4,y-8,9,12,ink);r(x-3,y-7,7,10,accent);r(x+1,y-3,2,1,gold)
  r(x-13,y-9,27,2,accent)
  if(k==='pharmacy'||k==='police'){
   oval(x,y-20,6,6,cream)
   if(k==='pharmacy'){r(x-1,y-24,3,9,accent);r(x-4,y-21,9,3,accent)}
   else{r(x-3,y-23,7,6,accent);r(x-2,y-17,5,2,accent);r(x-1,y-22,3,4,gold)}
  }else for(const i of [-9,9]){oval(x+i,y+1,4,4,green);oval(x+i-1,y-1,3,3,'#7fb95a');r(x+i,y-2,2,2,gold)}
 }
}
function emergencyFleet(s,t){
 for(const u of s.sanitas?.units||[]){
  const {kind,x,y}=u,fire=kind==='fire',medic=kind==='medic'
  const color=fire?'#e0482e':medic?'#fff5dd':'#3368b2'
  c.save();c.translate(Math.round(x),Math.round(y))
  if(u.path[0]?.x<x)c.scale(-1,1)
  oval(0,0,13,3,shade)
  r(-11,-11,15,11,dark);r(3,-9,8,9,dark);r(-10,-10,13,8,color);r(3,-8,7,6,color);r(5,-8,4,4,'#a8e3f2')
  if(fire){r(-12,-14,18,2,cream);for(let i=-11;i<5;i+=4)r(i,-13,1,6,cream)}
  else if(medic){r(-5,-9,3,7,'#198b70');r(-7,-7,7,3,'#198b70')}
  else r(-10,-6,20,2,cream)
  for(const i of [-6,6]){oval(i,-1,3,3,'#202c3e');r(i-1,-2,2,2,cream)}
  const flash=Math.floor(t*5)%2
  r(0,-13,6,3,flash?'#30bfff':'#ff5533');r(10,-5,2,2,gold)
  c.restore()
 }
}
function rescueMap(s,layer){
 const type=Sanitas.service[layer]
 c.save()
 for(const o of s.objects){
  if(o.type===type){
   c.beginPath();c.arc(o.x,o.y,Sanitas.reach[layer],0,Math.PI*2)
   c.fillStyle='#b8fff635';c.fill();c.strokeStyle='#fffcde';c.lineWidth=1.5;c.setLineDash([5,4]);c.stroke()
  }
  if(Sanitas.types.includes(o.type))healthBuilding(o.type,o.x,o.y)
 }
 c.restore()
 emergencyFleet(s,s.time)
}
function laboratory(x,y){
 const ink='#294755',accent='#1d8d85',sky='#80dedb'
 oval(x,y+3,17,5,shade)
 r(x-14,y-15,29,20,ink);r(x-13,y-14,27,17,cream)
 r(x-15,y-17,31,4,accent);r(x-15,y-17,31,1,sky)
 for(const i of [-11,-6,5,10]){
  r(x+i,y-11,4,8,ink);r(x+i,y-11,3,6,sky);r(x+i,y-11,1,4,cream)
 }
 r(x-3,y-7,7,12,ink);r(x-2,y-6,5,9,accent);r(x,y-6,1,9,cream)
 oval(x,y-20,10,9,ink);oval(x,y-20,9,8,'#59b8c5')
 oval(x-2,y-22,5,5,'#a8eee6');r(x-10,y-20,21,3,ink)
 line(x-1,y-22,x+9,y-30,dark,5);line(x,y-22,x+10,y-30,gold,3)
 r(x+9,y-32,5,5,ink);r(x+12,y-32,2,4,sky)
}
function campusMap(s){
 for(const o of s.objects){
  if(o.type==='Laboratoire')laboratory(o.x,o.y)
  if(o.type==='Université')civic(o)
 }
}
function cultureBuilding(type,x,y,t=0){
 const ink='#362740',red='#c43950',lime='#82bc55',jade='#227779'
 oval(x,y+3,18,5,shade)
 if(type==='Stade'){
  for(const [w,h,color] of [[18,11,ink],[17,10,cream],[15,9,red],[12,7,green],[11,6,lime]])oval(x,y-5,w,h,color)
  r(x,y-11,1,13,cream);oval(x+sin(t*2)*8,y-5,2,2,'#fff')
  for(const a of [-15,14]){r(x+a,y-23,1,16,ink);r(x+a,y-23,5,4,a<0?red:jade)}
 }else if(type==='Monument'){
  for(let i=0;i<4;i++){r(x-11+i*2,y+2-i*3,23-i*4,3,ink);r(x-10+i*2,y+2-i*3,20-i*4,2,cream)}
  r(x-3,y-24,7,16,jade);r(x-2,y-22,2,13,'#6ebba2');oval(x,y-27,4,4,jade)
  line(x-7,y-28,x,y-18,jade,3);oval(x-7,y-29,3,4,gold)
 }else{
  const hotel=type==='Hôtel',stage=type==='Théâtre',museum=type==='Musée',h=hotel?26:17
  r(x-14,y-h,29,h+4,ink);r(x-13,y-h+1,27,h+1,stage?red:cream)
  for(let i=0;i<7;i++)r(x-16+i*2,y-h-i,33-4*i,1,i===0?ink:hotel||museum?jade:red)
  r(x-4,y-8,9,12,ink);r(x-2,y-7,5,10,stage?gold:wood)
  for(const a of [-11,-6,5,10]){
   if(museum){r(x+a,y-h+2,3,h-1,'#c59876');r(x+a,y-h+2,2,h-2,'#fffadc')}
   else for(let j=0;j<(hotel?3:1);j++){r(x+a,y-8-j*7,3,5,ink);r(x+a,y-7-j*7,2,3,gold)}
  }
  if(type==='Restaurant')for(let i=0;i<10;i++)r(x-15+i*3,y-15,3,5+i%2,i%2?cream:red)
  else if(stage){oval(x,y-15,7,4,ink);for(const a of [-4,1]){r(x+a,y-17,4,5,cream);r(x+a+1,y-16,2,1,ink)}}
  else if(hotel)for(const a of [-4,0,4])r(x+a,y-30,2,2,gold)
  else oval(x,y-20,2,2,gold)
 }
}
function festival({x,y},t){
 for(const a of [-19,19]){r(x+a,y-35,1,39,wood);line(x+a,y-34,x,y-27,dark,1)}
 for(let i=-4;i<=4;i++)oval(x+i*4,y-26-Math.abs(i)*1.5,2,3,i%2?gold:'#fc6559')
 for(let i=0;i<20;i++)r(x-20+(i*17)%40,y-35+(t*9+i*7)%41,2,2,[cream,gold,'#e3476d','#32b9a1'][i%4])
}
function cultureMap(s){
 for(const o of Cultura.sites(s)){
  if(Cultura.venues[o.type].theme)oval(o.x,o.y,90,90,'#ffd26224')
  cultureBuilding(o.type,o.x,o.y)
 }
}
