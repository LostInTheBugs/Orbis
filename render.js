function paint(){
 terrain();c=land.getContext('2d')
 for(let p of S.fill){
 for(let y=p.y-18;y<=p.y+18;y++)for(let x=p.x-18;x<=p.x+18;x++){
 let h=18-round(hypot(x-p.x,y-p.y));if(h<0||elevation(x,y)>h*2)continue
 heights[y*640+x]=h*2;r(x,y,1,1,h<1?'#e1fff0':h<4?'#ffe39a':h<5?'#84af42':'#a2d24a')
 }}
 for(let j=0;j<2;j++)for(let {x,y} of S.roads)oval(x,y,6-j,5-j,j?'#f5d485':'#d6ac57')
 for(let {x,y} of S.roads)r(x+rnd(7)-3,y+rnd(6)-3,2,1,rnd(2)?'#ffe6a1':'#e5b467')
}
function draw(){
 const marker=coop&&focus&&!focus.type?online.position(focus):focus
 if(following&&marker){camX=marker.x;camY=marker.y-6}
 let X=round(view.width/2-camX),Y=round(view.height/2-camY),time=S.time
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
 for(let [x,y] of [[61,109],[78,115],[115,275],[536,265],[561,250],[547,89],[168,63],[474,72],[80,220]]){
 if(elevation(x,y)>-5)continue
 oval(x,y,13,5,'#58d4ce');oval(x,y,10,3,'#b3f3de');rock(x,y);r(x-7,y+1,14,2,'#69dfd4')
 }
 for(let [x,y] of [[225,170],[268,162],[307,141],[352,146],[391,212],[275,255],[215,226]]){
 r(x,y-5,21,2,wood);r(x,y-3,21,1,dark)
 for(let j=0;j<=20;j+=10){r(x+j,y-7,3,8,wood);r(x+j,y-7,3,2,'#ffd484')}
 }
 const visiblePeople=coop?S.people.map(online.position):S.people
 let items=[...S.objects,...visiblePeople].sort((a,b)=>a.y-b.y)
 for(let o of items){
 let {x,y,type,t}=o
 if(type=='Maison'){house(x,y,t);for(let i=0;i<3;i++){let v=(time*6+i*6+x)%18;oval(x+10+v*.45,y-36-v,1+Math.floor(v/6),2,'#fffae697')}}
 else if(type=='Champ')farm(x,y,1-(o.ready-time)/16)
 else if(type=='Moulin')mill(x,y,time)
 else if(type=='Forêt'){if(o.ready-time>42){r(x,y-6,2,7,wood);oval(x,y-7,4,3,green);oval(x-1,y-8,3,2,'#65ad36')}else tree(x,y,t)}
 else if(type=='Rocher')rock(x,y)
 else human(round(x),round(y),o.id,o.path.length?time:0,o.age<16)
 }
 for(let i=0;i<5;i++){
 let x=(time*9+i*13)%820-80,y=88+sin(time*.3+i)*8+i*3,b=round(sin(time*4+i)*2)
 line(x-4,y-b,x,y+1,'#fffada');line(x,y+1,x+4,y-b,'#fffada')
 }
 if(mouse&&!down&&selected){let {x,y}=mouse;oval(x,y,selected===5?18:10,6,'#fff9ce88');r(x-4,y,9,1,dark);r(x,y-4,1,9,dark)}
 if(marker){let {x,y}=marker;for(let i=0;i<5;i++)r(x-4+i,y-25+i,9-i*2,1,i?'#ffde45':dark)}
 if(coop)online.drawCursors()
 screenCtx.imageSmoothingEnabled=false;screenCtx.drawImage(view,0,0,world.width,world.height)
}
