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
window.onkeydown=e=>{if($('login').open)return;if(e.code=='Space'){e.preventDefault();speed(rate?0:1)}if(e.key=='Escape')select(0)}
window.onresize=resize
if(!coop)try{S=JSON.parse(localStorage.getItem(key))}catch{}
initial(S)
paint();resize();select(0);displayRate(1);hud()
if(coop)accounts.init()
window.onpagehide=()=>save()
setInterval(hud,400);setInterval(()=>save(),10000)
let last=performance.now()
function frame(now){let dt=Math.max(0,Math.min(.1,(now-last)/1000));last=now;water+=dt;if(!coop&&rate)tick(dt*rate);draw();requestAnimationFrame(frame)}
requestAnimationFrame(frame)

