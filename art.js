const $=id=>document.getElementById(id), make=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
let c,seed=5
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const rnd=n=>Math.floor(random()*n), round=Math.round, {sin,cos,hypot}=Math
function r(x,y,w,h,k){c.fillStyle=k;c.fillRect(round(x),round(y),round(w),round(h))}
function oval(x,y,a,b,k){for(let j=-b;j<=b;j++){let i=round(a*Math.sqrt(1-j*j/(b*b+.2)));r(x-i,y+j,i*2+1,1,k)}}
function line(x,y,u,v,k,w=1){let n=Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v)))||1;for(let i=0;i<=n;i++)r(x+(u-x)*i/n,y+(v-y)*i/n,w,w,k)}
const dark='#492e2a',wood='#925336',gold='#ffc643',cream='#fff0b0',green='#24543b',shade='#27574555'
const land=make(640,360), heights=new Int8Array(640*360)
const elevation=(x,y)=>x>=0&&x<640&&y>=0&&y<360?heights[Math.floor(y)*640+Math.floor(x)]:-100
function terrain(){
 c=land.getContext('2d')
 for(let y=0;y<360;y+=2)for(let x=0;x<640;x+=2){
 let u=x-320,v=y-179,a=Math.atan2(v*1.8,u)
 let d=132-hypot(u*.54,v)+7*sin(5*a)+5*cos(8*a)+3*sin(13*a)+2*cos(x*.17+y*.13)+sin(y*.43-x*.2)
 d=Math.min(d,hypot((x-452)*.68,y-168)-21+3*sin(x*.21+y*.13))
 for(let i of [0,1,640,641])heights[y*640+x+i]=Math.floor(d)
 }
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
 let colors=t==2?['#88602a','#ce842a','#eda934','#ffdc56']:['#23593b','#328239','#63ad32','#a0d637']
 for(let [a,b,s] of [[0,-15,10],[-6,-13,6],[6,-14,6],[0,-21,8],[-5,-19,6],[5,-20,5]]){
 oval(x+a,y+b,s,s-1,colors[0]);oval(x+a,y+b-1,s-1,s-2,colors[1]);oval(x+a-1,y+b-3,s-2,s-4,colors[2]);r(x+a-3,y+b-s+1,4,2,colors[3]);r(x+a-4,y+b-s+3,2,1,colors[3])
 }
 if(t==3)for(let [a,b] of [[-7,-15],[3,-22],[6,-12],[-3,-21]]){r(x+a,y+b,3,3,'#b53526');r(x+a,y+b,2,2,'#ff6541')}
}
function rock(x,y){oval(x,y,9,3,shade);oval(x,y-3,7,5,'#505364');oval(x,y-4,6,4,'#94949a');oval(x-2,y-6,4,2,'#ced0c1');r(x+2,y-4,3,3,'#727581');r(x-8,y-2,4,3,'#717180')}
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
function human(x,y,id,time=0,kid=false){
 let b=y-(kid?0:3),s=round(sin(time*12)),color=['#e55735','#368ecc','#b95aaa','#f29726','#249879'][id%5]
 oval(x,y,5,2,shade);r(x-3,y-3,2,4+s,dark);r(x+1,y-3,2,4-s,dark)
 r(x-4,b-6,8,y-b+5,dark);r(x-3,b-5,6,y-b+3,color);r(x-4,b-4,1,2,cream)
 r(x-4,b-12,8,8,dark);r(x-3,b-10,6,5,id%4==2?'#d78b55':'#ffce87');r(x-2,b-8,1,2,dark);r(x+1,b-8,1,2,dark)
 r(x-3,b-12,6,3,id%3?'#81422c':'#d48231');r(x-3,b-12,3,1,'#ffb451')
 if(id%3==0){r(x-5,b-11,10,2,wood);r(x-3,b-14,6,3,gold);r(x-5,b-11,10,1,cream)}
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

