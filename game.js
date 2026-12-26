const world=$('world'), screenCtx=world.getContext('2d'), view=make(640,360), key='bellerive1'
const names='Lison Marin Rose Hugo Alma Félix Iris Noé Louise Léon Jade Arthur Anna Jules Romy Oscar Nina Paul Mila Tom Alice Lucie Émile Léo Zoé Louis Inès Rémi Jeanne Éloi'.split(' ')
const labels=['Observer','Maison','Champ','Forêt','Route','Terre','Retirer']
const tips=['Clique sur un habitant ou un bâtiment pour découvrir son histoire.','Maison · 12 bois · 4 places. Choisis une clairière.','Champ · 6 bois · Produit des vivres.','Plante un arbre sur l’herbe. Il grandira en deux jours.','Clique ou fais glisser sur l’herbe. Les habitants y marchent plus vite.','Clique sur le rivage pour agrandir l’île.','Retire un arbre, un chemin ou un bâtiment. Un bâtiment rend la moitié du bois.']
let following=false,rate=1,selected=0,focus=null,camX=320,camY=180,z=1,scale,mouse,down,moved,timer,refresh,water=0
const distance=(a,b)=>hypot(a.x-b.x,a.y-b.y)
function add(type,x,y,t=0){let obj={type,x,y,t,id:++S.uid,born:S.time,ready:0};S.objects.push(obj);return obj}
function person(x,y,kid=false){
 let id=S.people.length
 S.people.push({x,y,id,name:(names.find(n=>!S.people.some(v=>v.name===n))||names[id%names.length])+(id>=names.length?' '+(1+Math.floor(id/names.length)):''),age:kid?0:18+rnd(28),task:'Explore le village',wait:id*.24,path:[],home:houses()[Math.floor(id/4)]?.id})
}
const ofType=k=>S.objects.filter(o=>o.type===k),houses=()=>ofType('Maison'),day=()=>1+Math.floor(S.time/50)
function initial(){
 terrain();seed=41;S={time:0,uid:0,food:36,wood:28,mood:88,people:[],objects:[],roads:[],fill:[],logs:['Jour 1 · Huit habitants ont fondé Belle-Rive.'],level:0}
 for(let [x,y,t] of [[256,160,0],[334,137,1],[371,214,0]])add('Maison',x,y,t)
 add('Moulin',405,131);add('Champ',405,164);add('Champ',417,196);add('Champ',371,169)
 for(let [x,y,u,v] of [[181,190,258,179],[255,161,258,179],[258,179,308,186],[308,186,333,150],[333,150,334,137],[333,150,405,135],[308,186,375,185],[375,185,417,203],[375,185,367,227],[367,227,371,214],[367,227,292,246],[292,246,252,226],[252,226,258,179],[417,203,467,232]])road(x,y,u,v)
 for(let i=0;i<470;i++){
 let x=109+rnd(423),y=64+rnd(230)
 if(elevation(x,y)<24||hypot((x-322)*.61,y-180)<79||S.objects.some(o=>distance(o,{x,y})<(o.type=='Forêt'?14:34))||S.roads.some(p=>distance(p,{x,y})<15))continue
 add(rnd(10)?'Forêt':'Rocher',x,y,[0,0,1,1,2,3][rnd(6)])
 }
 for(let [x,y,t] of [[222,154,3],[283,149,0],[309,123,1],[344,217,3],[235,214,1],[282,239,3],[387,238,0],[196,180,0],[464,223,1]])add('Forêt',x,y,t)
 for(let [x,y] of [[271,182],[311,195],[326,156],[353,186],[401,205],[237,186],[346,231],[286,219]])person(x,y)
}
function road(x,y,u,v){let n=Math.ceil(hypot(x-u,y-v)/3)||1;for(let i=0;i<=n;i++)S.roads.push({x:round(x+(u-x)*i/n),y:round(y+(v-y)*i/n)})}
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
function record(msg){S.logs.unshift('Jour '+day()+' · '+msg);S.logs.length=Math.min(35,S.logs.length);toast(msg)}
function save(show=false){try{localStorage.setItem(key,JSON.stringify(S));if(show)toast('Partie sauvegardée')}catch{toast('Sauvegarde locale indisponible')}}
function choose(arr){return arr[Math.floor(Math.random()*arr.length)]}
function route(a,b){
 let path=[],p={x:a.x,y:a.y}
 for(let i=1;i<=30;i++)if(elevation(p.x+(b.x-p.x)*i/30,p.y+(b.y-p.y)*i/30)<2){
 let index=o=>round(o.y/4)*160+round(o.x/4),start=index(a),end=index(b),q=[start],prev=new Map([[start,null]])
 for(let j=0;j<q.length&&!prev.has(end);j++)for(let k of [q[j]-160,q[j]+160,q[j]-1,q[j]+1]){
 if(!prev.has(k)&&elevation(k%160*4,Math.floor(k/160)*4)>=2){prev.set(k,q[j]);q.push(k)}
 }
 if(!prev.has(end))return []
 for(let k=end;k!=start;k=prev.get(k))path.unshift({x:k%160*4,y:Math.floor(k/160)*4})
 break}
 path.push({x:b.x,y:b.y});return path
}
function work(p){
 let ready=S.objects.filter(o=>o.ready<=S.time&&!S.people.some(v=>v.target===o.id)),f=ready.filter(o=>o.type=='Champ'),trees=ready.filter(o=>o.type=='Forêt')
 let o=p.age<16?null:(p.id%2===0||S.food<18?choose(f):null)||choose(trees)||choose(f)
 if(Math.random()<.24)o=null
 let dest=o||choose(S.roads)||choose(houses())
 p.path=route(p,dest)
 p.target=p.path.length?o?.id:null
 p.task=o?.type=='Champ'?'Va récolter du blé':o?'Va ramasser du bois':p.age<16?'Joue dehors':'Se promène'
}
function tick(dt){
 let old=day();S.time+=dt
 if(day()!=old){
 S.food-=S.people.length
 S.mood=Math.max(0,Math.min(100,S.mood+(S.food<0?-18:S.food<10?-3:3)))
 if(S.food<0){S.food=0;record('Les réserves sont vides. Plante un champ !')}
 for(let p of S.people){p.age+=1;if(p.age===16)record(p.name+' commence à travailler.')}
 let elder=S.people.find(p=>p.age>=80)
 if(elder&&S.people.length>4){
 S.people.splice(elder.id,1)
 if(focus===elder)closePanel()
 S.people.forEach((v,i)=>{v.id=i;v.home=houses()[Math.floor(i/4)].id})
 record( elder.name+' nous a quittés à '+elder.age+' ans.')
 }
 if(S.mood>=70&&S.food>=12&&S.people.length<houses().length*4){
 let h=houses()[Math.floor(S.people.length/4)]
 person(h.x,h.y+4,true);S.food-=4;record('Bienvenue à '+S.people.at(-1).name+' ! Une naissance au village.')
 }
 if(S.people.length>=[12,20,30][S.level]){S.level++;S.wood+=15;record('Cap de '+S.people.length+' habitants atteint ! +15 bois')}
 save()
 }
 for(let p of S.people){
 p.wait-=dt;if(p.wait>0)continue
 if(p.path.length){
 let b=p.path[0],d=distance(p,b),step=dt*(S.roads.some(a=>distance(a,p)<6)?18:11)
 if(d<=step){p.x=b.x;p.y=b.y;p.path.shift();if(!p.path.length){p.wait=2;p.task=p.target?'Travaille sur place':'Se repose'}}else{p.x+=(b.x-p.x)*step/d;p.y+=(b.y-p.y)*step/d}
 }else{
 let o=S.objects.find(a=>a.id===p.target)
 if(o){if(o.type=='Champ'){S.food+=3;o.ready=S.time+16}else{S.wood+=2;o.ready=S.time+42;if(o.t==3)S.food+=2}
 p.target=null;p.task='Rentre à la maison';let h=S.objects.find(a=>a.id===p.home)||houses()[0];p.path=route(p,{x:h.x,y:h.y+2})}
 else work(p)
 }
 }}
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
 if(following&&focus){camX=focus.x;camY=focus.y-6}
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
 let items=[...S.objects,...S.people].sort((a,b)=>a.y-b.y)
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
 if(focus){let {x,y}=focus;for(let i=0;i<5;i++)r(x-4+i,y-25+i,9-i*2,1,i?'#ffde45':dark)}
 screenCtx.imageSmoothingEnabled=false;screenCtx.drawImage(view,0,0,world.width,world.height)
}
function closePanel(){following=false; $("panel").classList.remove("profile");focus=null;refresh=null;$('panel').style.display='none'}
function panel(title,body){let el=$('panel');el.style.display='block';el.innerHTML='<button class="close" aria-label="Fermer" onclick="closePanel()">×</button><h2>'+title+'</h2>'+body}
function menu(){closePanel();panel('Orbis · Belle-Rive','<b>'+goal()+'</b><p>Chaque jour dure 50 secondes. Chaque habitant mange une ration et vieillit d’un an. À 16 ans, les jeunes travaillent. Dès 80 ans, les anciens peuvent nous quitter.</p><p>Avec 70 % de bonheur, 12 vivres après le repas et une place libre, une naissance coûte 4 vivres. Un champ donne 3 vivres par récolte.</p><p>Fais glisser la carte pour explorer. Utilise la molette pour zoomer, Espace pour la pause et Échap pour observer.</p><small>Sauvegarde automatique sur cet appareil.</small><button onclick="save(true);closePanel()">Sauvegarder</button><button onclick="restart()">Nouvelle partie</button>')}
function restart(){if(confirm('Remplacer la partie actuelle et repartir au jour 1 ?')){initial();paint();center();select(0);speed(1);save()}}
function goal(){return S.level<3?'Objectif · '+[12,20,30][S.level]+' habitants (+15 bois)':'Village prospère · Continue librement !'}
function logbook(){closePanel();panel('Journal du village','<b>'+goal()+'</b><hr>'+S.logs.map(m=>'<p>'+m+'</p>').join(''))}
function inspect(p){
 closePanel()
 let v=S.people.find(o=>distance(p,{x:o.x,y:o.y-7})<10)
 if(v){focus=v;$("panel").classList.add("profile");panel(v.name+' · '+v.age+' ans','<p id="job">'+v.task+'</p><b>'+(v.age<16?'Enfant':'Adulte')+'</b><button onclick="locate('+v.id+')">Suivre</button>');refresh=()=>{$("job").textContent=v.task;$("panel").querySelector("h2").textContent=v.name+" · "+v.age+" ans";$("panel").querySelector("b").textContent=v.age<16?"Enfant":"Adulte"};return}
 let o=hit(p)
 if(!o){toast('Clique sur un habitant ou un bâtiment.');return}
 focus=o;panel(o.type,{'Maison':'Quatre places pour les familles.<p>'+S.people.filter(a=>a.home===o.id).map(a=>a.name).join(', ')+'</p>',Champ:'Les villageois récoltent 3 vivres ici. Le blé repousse en 16 secondes.',Moulin:'Le moulin de Belle-Rive transforme le blé récolté en farine.',Forêt:'Les habitants y ramassent du bois. Les pommiers donnent aussi des fruits.',Rocher:'Un affleurement de granit.'}[o.type])
}
function locate(id){following=!following;if(following){z=2;resize()}$("panel").lastChild.textContent=following?"Arrêter le suivi":"Suivre"}
function hit(p){return S.objects.slice().sort((a,b)=>b.y-a.y).find(o=>Math.abs(p.x-o.x)<(o.type=='Champ'?21:15)&&p.y>=o.y- (o.type=='Moulin'?42:o.type=='Rocher'?10:27)&&p.y<=o.y+3)}
function select(i){selected=i;closePanel();[...$('bar').children].forEach((b,j)=>b.classList.toggle('on',i===j));$('hint').textContent=tips[i];$('hint').style.display=i?'block':'none';world.style.cursor=i?'crosshair':'grab'}
function clickMap(p){
 if(!selected)return inspect(p)
 let {x,y}=p,h=elevation(x,y),k=labels[selected]
 if(selected===5){
 if(x<19||x>620||y<19||y>340||h< -10||h>12)return toast('Choisis le bord de l’eau.')
 S.fill.push(p);paint();return}
 if(selected===6){
 let o=hit(p)
 if(!o){S.roads=S.roads.filter(a=>distance(a,p)>9);paint();return}
 if(o.type=='Moulin')return toast('Le moulin est protégé.')
 if(o.type=='Maison'&&houses().length*4-4<S.people.length)return toast('Ces habitants ont besoin de leur maison.')
 S.objects=S.objects.filter(a=>a!==o)
 if(o.type=='Maison'){S.wood+=6;S.people.forEach((v,i)=>v.home=houses()[Math.floor(i/4)].id)}
 if(o.type=='Champ')S.wood+=3
 return}
 if(h<14)return toast('Choisis une zone herbeuse.')
 if(selected===4){if(S.roads.every(a=>distance(a,p)>2)){road(x,y,x,y);paint()}return}
 if(S.objects.some(a=>Math.abs(a.x-x)<(selected==3?8:18)+(a.type=='Forêt'?9:17)&&Math.abs(a.y-y)<(selected==3?13:24)))return toast('Il manque de la place ici.')
 let cost=[0,12,6,0][selected]
 if(S.wood<cost)return toast('Il manque du bois.')
 S.wood-=cost;let obj=add(k,x,y,selected==3?choose([0,1,3]):0)
 if(selected==3)obj.ready=S.time+142
 else record(k+' · Construction terminée !')
}
function speed(n){rate=n;document.querySelectorAll('.time button').forEach((el,i)=>el.classList.toggle('on',[0,1,2,4][i]===n))}
document.querySelectorAll('i').forEach(i=>i.replaceWith(icon(i.dataset.icon,i.dataset.icon=='flag'?38:30)))
function button(parent,k,fn,label){let el=document.createElement('button');el.title=k;el.append(icon(k,label?40:32),document.createElement('span'));el.lastChild.textContent=label||'';el.onclick=fn;$(parent).append(el);return el}
labels.forEach((k,i)=>button('bar',k,()=>select(i),k).title=tips[i])
let counters=['Habitants','Vivres','Bois','Bonheur'].map((k,i)=>button('stats',k,()=>{closePanel();panel(k,[S.people.length+' habitants pour '+houses().length*4+' places. '+goal()+'<p>'+S.people.map(p=>p.name).join(', ')+'</p>','Chaque habitant consomme une ration par jour. Aménage des champs pour nourrir les familles.','Une maison coûte 12 bois et un champ 6. Les habitants ramassent le bois en forêt.','Des réserves abondantes rendent les habitants heureux. Les naissances nécessitent 70 % de bonheur.'][i])}))
function hud(){[S.people.length,S.food,S.wood,S.mood+'%'].forEach((v,i)=>counters[i].lastChild.textContent=v);$('day').textContent='Jour '+day();if(refresh)refresh()}
function point(e){return {x:round((e.clientX/innerWidth-.5)*view.width+camX),y:round((e.clientY/innerHeight-.5)*view.height+camY)}}
world.onpointerdown=e=>{if(e.button)return;world.setPointerCapture(e.pointerId);down=[e.clientX,e.clientY,camX,camY];moved=false}
world.onpointermove=e=>{mouse=point(e);if(!down)return;let dx=e.clientX-down[0],dy=e.clientY-down[1];if(hypot(dx,dy)>5)moved=true;if(moved&&selected===4){if(elevation(mouse.x,mouse.y)>=14)clickMap(mouse);return}if(moved){if(following)closePanel();camX=Math.max(0,Math.min(640,down[2]-dx/scale));camY=Math.max(0,Math.min(360,down[3]-dy/scale))}}
world.onpointerup=e=>{if(down&&!moved){clickMap(point(e));hud()}down=null}
world.onpointercancel=()=>down=null
world.oncontextmenu=e=>{e.preventDefault();select(0)}
world.onwheel=e=>{let p=point(e);zoom(e.deltaY>0?.9:1.1);let q=point(e);camX+=p.x-q.x;camY+=p.y-q.y}
window.onkeydown=e=>{if(e.code=='Space'){e.preventDefault();speed(rate?0:1)}if(e.key=='Escape')select(0)}
window.onresize=resize
try{S=JSON.parse(localStorage.getItem(key))}catch{}
if(!S)initial()
paint();resize();select(0);speed(1);hud()
window.onpagehide=()=>save()
setInterval(hud,400);setInterval(()=>save(),10000)
let last=performance.now()
function frame(now){let dt=Math.max(0,Math.min(.1,(now-last)/1000));last=now;water+=dt;if(rate)tick(dt*rate);draw();requestAnimationFrame(frame)}
requestAnimationFrame(frame)

