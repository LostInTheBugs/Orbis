const world=$('world'), screenCtx=world.getContext('2d'), view=make(640,360), key='bellerive1'
const tips=['Clique sur un habitant ou un bâtiment pour découvrir son histoire.','Maison · 12 bois · 4 places. Choisis une clairière.','Champ · 6 bois · Produit des vivres.','Plante un arbre sur l’herbe. Il grandira en deux jours.','Clique ou fais glisser sur l’herbe. Les habitants y marchent plus vite.','Clique sur le rivage pour agrandir l’île.','Retire un arbre, un chemin ou un bâtiment. Un bâtiment rend la moitié du bois.']
let following=false,rate=1,selected=0,focus=null,camX=320,camY=180,z=1,scale,mouse,down,moved,timer,refresh,water=0
let S,island
const distance=(a,b)=>hypot(a.x-b.x,a.y-b.y)
const coop=location.pathname==='/coop' && location.protocol.startsWith('http')
function initial(saved){
 island=createIsland(saved,toast)
 S=island.state
}
const day=()=>island.day(),houses=()=>island.houses(),hit=p=>island.hit(p)
function tick(dt){
 island.tick(dt)
 if(focus&&!focus.type&&!S.people.includes(focus))closePanel()
}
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
function toast(msg){$('toast').textContent=msg;$('toast').style.display='block';clearTimeout(timer);timer=setTimeout(()=>$('toast').style.display='none',3200)}
function save(show=false){if(coop)return;try{localStorage.setItem(key,JSON.stringify(S));if(show)toast('Partie sauvegardée')}catch{toast('Sauvegarde locale indisponible')}}
function center(){following=false;camX=320;camY=180;z=1;resize()}
function zoom(f){z=Math.max(.65,Math.min(3,z*f));resize()}
function resize(){
 world.width=innerWidth;world.height=innerHeight
 scale=Math.min(innerWidth/590,(innerHeight-142)/303)*z
 if(innerWidth<800)scale=Math.max(scale,Math.min(innerWidth/390,innerHeight/300)*z)
 scale=Math.max(.5,scale)
 view.width=Math.ceil(innerWidth/scale);view.height=Math.ceil(innerHeight/scale)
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
function closePanel(){following=false; $("panel").classList.remove("profile");focus=null;refresh=null;$('panel').style.display='none'}
function panel(title,body){let el=$('panel');el.style.display='block';el.innerHTML='<button class="close" aria-label="Fermer" onclick="closePanel()">×</button><h2>'+title+'</h2>'+body}
function menu(){closePanel();panel('Orbis · Belle-Rive','<b>'+goal()+'</b><p>Chaque jour dure 50 secondes. Chaque habitant mange une ration et vieillit d’un an. À 16 ans, les jeunes travaillent. Dès 80 ans, les anciens peuvent nous quitter.</p><p>Avec 70 % de bonheur, 12 vivres après le repas et une place libre, une naissance coûte 4 vivres. Un champ donne 3 vivres par récolte.</p><p>Fais glisser la carte pour explorer. Utilise la molette pour zoomer, Espace pour la pause et Échap pour observer.</p>' + (coop?online.help():'<small>Sauvegarde automatique sur cet appareil.</small><button onclick="save(true);closePanel()">Sauvegarder</button><button onclick="restart()">Nouvelle partie</button>'))}
function restart(){if(coop)return;if(confirm('Remplacer la partie actuelle et repartir au jour 1 ?')){initial();paint();center();select(0);speed(1);save()}}
function goal(){return S.level<3?'Objectif · '+[12,20,30][S.level]+' habitants (+15 bois)':'Village prospère · Continue librement !'}
function logbook(){closePanel();panel('Journal du village','<b>'+goal()+'</b><hr>'+S.logs.map(m=>'<p>'+m+'</p>').join(''))}
function inspect(p){
 closePanel()
 let v=S.people.find(o=>{const pos=coop?online.position(o):o;return distance(p,{x:pos.x,y:pos.y-7})<10})
 if(v){focus=v;$("panel").classList.add("profile");panel(v.name+' · '+v.age+' ans','<p id="job">'+v.task+'</p><b>'+(v.age<16?'Enfant':'Adulte')+'</b><button onclick="locate('+v.id+')">Suivre</button>');refresh=()=>{v=focus;$("job").textContent=v.task;$("panel").querySelector("h2").textContent=v.name+" · "+v.age+" ans";$("panel").querySelector("b").textContent=v.age<16?"Enfant":"Adulte"};return}
 let o=hit(p)
 if(!o){toast('Clique sur un habitant ou un bâtiment.');return}
 focus=o;panel(o.type,{'Maison':'Quatre places pour les familles.<p>'+S.people.filter(a=>a.home===o.id).map(a=>a.name).join(', ')+'</p>',Champ:'Les villageois récoltent 3 vivres ici. Le blé repousse en 16 secondes.',Moulin:'Le moulin de Belle-Rive transforme le blé récolté en farine.',Forêt:'Les habitants y ramassent du bois. Les pommiers donnent aussi des fruits.',Rocher:'Un affleurement de granit.'}[o.type])
}
function locate(id){following=!following;if(following){z=2;resize()}$("panel").lastChild.textContent=following?"Arrêter le suivi":"Suivre"}
function select(i){selected=i;closePanel();[...$('bar').children].forEach((b,j)=>b.classList.toggle('on',i===j));$('hint').textContent=tips[i];$('hint').style.display=i?'block':'none';world.style.cursor=i?'crosshair':'grab'}
function clickMap(p){
 if(!selected)return inspect(p)
 if(coop)return online.enqueue({tool:selected,x:p.x,y:p.y})
 const error=island.act(selected,p)
 if(error)toast(error)
 else if(selected>=4)paint()
}
function speed(n){if(coop)return online.enqueue({rate:n});displayRate(n)}
function displayRate(n){rate=n;document.querySelectorAll('.time button').forEach((el,i)=>el.classList.toggle('on',[0,1,2,4][i]===n))}
document.querySelectorAll('i').forEach(i=>i.replaceWith(icon(i.dataset.icon,i.dataset.icon=='flag'?38:30)))
function button(parent,k,fn,label){let el=document.createElement('button');el.title=k;el.append(icon(k,label?40:32),document.createElement('span'));el.lastChild.textContent=label||'';el.onclick=fn;$(parent).append(el);return el}
labels.forEach((k,i)=>button('bar',k,()=>select(i),k).title=tips[i])
let counters=['Habitants','Vivres','Bois','Bonheur'].map((k,i)=>button('stats',k,()=>{closePanel();panel(k,[S.people.length+' habitants pour '+houses().length*4+' places. '+goal()+'<p>'+S.people.map(p=>p.name).join(', ')+'</p>','Chaque habitant consomme une ration par jour. Aménage des champs pour nourrir les familles.','Une maison coûte 12 bois et un champ 6. Les habitants ramassent le bois en forêt.','Des réserves abondantes rendent les habitants heureux. Les naissances nécessitent 70 % de bonheur.'][i])}))
function hud(){[S.people.length,S.food,S.wood,S.mood+'%'].forEach((v,i)=>counters[i].lastChild.textContent=v);$('day').textContent='Jour '+day();if(refresh)refresh()}
function point(e){return {x:round((e.clientX/innerWidth-.5)*view.width+camX),y:round((e.clientY/innerHeight-.5)*view.height+camY)}}
world.onpointerdown=e=>{if(e.button)return;world.setPointerCapture(e.pointerId);down=[e.clientX,e.clientY,camX,camY];moved=false}
world.onpointermove=e=>{mouse=point(e);if(!down)return;let dx=e.clientX-down[0],dy=e.clientY-down[1];if(hypot(dx,dy)>5)moved=true;if(moved&&selected===4){if(elevation(mouse.x,mouse.y)>=14)clickMap(mouse);return}if(moved){if(following)closePanel();camX=Math.max(0,Math.min(640,down[2]-dx/scale));camY=Math.max(0,Math.min(360,down[3]-dy/scale))}}
world.onpointerup=e=>{if(down&&!moved){clickMap(point(e));hud()}down=null}
world.onpointerleave=()=>mouse=null
world.onpointercancel=()=>down=null
world.oncontextmenu=e=>{e.preventDefault();select(0)}
world.onwheel=e=>{let p=point(e);zoom(e.deltaY>0?.9:1.1);let q=point(e);camX+=p.x-q.x;camY+=p.y-q.y}
window.onkeydown=e=>{if(e.code=='Space'){e.preventDefault();speed(rate?0:1)}if(e.key=='Escape')select(0)}
window.onresize=resize
if(!coop)try{S=JSON.parse(localStorage.getItem(key))}catch{}
initial(S)
paint();resize();select(0);displayRate(1);hud()
if(coop)online.connect()
window.onpagehide=()=>save()
setInterval(hud,400);setInterval(()=>save(),10000)
let last=performance.now()
function frame(now){let dt=Math.max(0,Math.min(.1,(now-last)/1000));last=now;water+=dt;if(!coop&&rate)tick(dt*rate);draw();requestAnimationFrame(frame)}
requestAnimationFrame(frame)

