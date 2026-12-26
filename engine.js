// La simulation ne dépend ni du navigateur, ni de l’horloge, ni du rendu.
const names='Lison Marin Rose Hugo Alma Félix Iris Noé Louise Léon Jade Arthur Anna Jules Romy Oscar Nina Paul Mila Tom Alice Lucie Émile Léo Zoé Louis Inès Rémi Jeanne Éloi'.split(' ')
const labels=['Observer','Maison','Champ','Forêt','Route','Terre','Retirer']

function baseTerrain(heights) {
 const {hypot,sin,cos}=Math
 for(let y=0;y<360;y+=2)for(let x=0;x<640;x+=2){
 let u=x-320,v=y-179,a=Math.atan2(v*1.8,u)
 let d=132-hypot(u*.54,v)+7*sin(5*a)+5*cos(8*a)+3*sin(13*a)+2*cos(x*.17+y*.13)+sin(y*.43-x*.2)
 d=Math.min(d,hypot((x-452)*.68,y-168)-21+3*sin(x*.21+y*.13))
 for(let i of [0,1,640,641])heights[y*640+x+i]=Math.floor(d)
 }
}
function createIsland(saved, notify=()=>{}){
 const {round,hypot}=Math
 const heights=new Int8Array(640*360)
 const elevation=(x,y)=>x>=0&&x<640&&y>=0&&y<360?heights[Math.floor(y)*640+Math.floor(x)]:-100

 let S
 function terrain(){baseTerrain(heights)}
 function raise(p){
 for(let y=p.y-18;y<=p.y+18;y++)for(let x=p.x-18;x<=p.x+18;x++){
 const h=18-round(hypot(x-p.x,y-p.y))
 if(h>=0)heights[y*640+x]=Math.max(elevation(x,y),2*h)
 }}
 function random(){
 S.seed=(Math.imul(S.seed,1664525)+1013904223)>>>0
 return S.seed/4294967296
 }
 const rnd=n=>Math.floor(random()*n)
 const distance=(a,b)=>hypot(a.x-b.x,a.y-b.y)
function add(type,x,y,t=0){let obj={type,x,y,t,id:++S.uid,born:S.time,ready:0};S.objects.push(obj);return obj}
function person(x,y,kid=false){
 let id=S.people.length
 S.people.push({x,y,id,uid:++S.personId,name:(names.find(n=>!S.people.some(v=>v.name===n))||names[id%names.length])+(id>=names.length?' '+(1+Math.floor(id/names.length)):''),age:kid?0:18+rnd(28),task:'Explore le village',wait:id*.24,path:[],home:houses()[Math.floor(id/4)]?.id})
}
const ofType=k=>S.objects.filter(o=>o.type===k),houses=()=>ofType('Maison'),day=()=>1+Math.floor(S.time/50)
function initial(){
 terrain();S={personId:0,seed:41,time:0,uid:0,food:36,wood:28,mood:88,people:[],objects:[],roads:[],fill:[],logs:['Jour 1 · Huit habitants ont fondé Belle-Rive.'],level:0}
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

 function record(msg){S.logs.unshift('Jour '+day()+' · '+msg);S.logs.length=Math.min(35,S.logs.length);notify(msg)}

 function choose(arr){return arr[Math.floor(random()*arr.length)]}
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
 if(random()<.24)o=null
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

 S.people.forEach((v,i)=>{v.id=i;v.home=houses()[Math.floor(i/4)].id})
 record( elder.name+' nous a quittés à '+elder.age+' ans.')
 }
 if(S.mood>=70&&S.food>=12&&S.people.length<houses().length*4){
 let h=houses()[Math.floor(S.people.length/4)]
 person(h.x,h.y+4,true);S.food-=4;record('Bienvenue à '+S.people.at(-1).name+' ! Une naissance au village.')
 }
 if(S.people.length>=[12,20,30][S.level]){S.level++;S.wood+=15;record('Cap de '+S.people.length+' habitants atteint ! +15 bois')}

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

 function hit(p){return S.objects.slice().sort((a,b)=>b.y-a.y).find(o=>Math.abs(p.x-o.x)<(o.type=='Champ'?21:15)&&p.y>=o.y- (o.type=='Moulin'?42:o.type=='Rocher'?10:27)&&p.y<=o.y+3)}

 function act(selected,p){
 if(!Number.isInteger(selected)||selected<1||selected>6||!Number.isInteger(p?.x)||!Number.isInteger(p?.y))return 'Action invalide.'
 let {x,y}=p;if(x<0||x>=640||y<0||y>=360)return 'Hors de la carte.';let h=elevation(x,y),k=labels[selected]
 if(selected===5){
 if(x<19||x>620||y<19||y>340||h< -10||h>12)return ('Choisis le bord de l’eau.')
 S.fill.push({x,y});raise(p);return}
 if(selected===6){
 let o=hit(p)
 if(!o){S.roads=S.roads.filter(a=>distance(a,p)>9);return}
 if(o.type=='Moulin')return ('Le moulin est protégé.')
 if(o.type=='Maison'&&houses().length*4-4<S.people.length)return ('Ces habitants ont besoin de leur maison.')
 S.objects=S.objects.filter(a=>a!==o)
 if(o.type=='Maison'){S.wood+=6;S.people.forEach((v,i)=>v.home=houses()[Math.floor(i/4)].id)}
 if(o.type=='Champ')S.wood+=3
 return}
 if(h<14)return ('Choisis une zone herbeuse.')
 if(selected===4){if(S.roads.every(a=>distance(a,p)>2)){S.roads.push({x,y});}return}
 if(S.objects.some(a=>Math.abs(a.x-x)<(selected==3?8:18)+(a.type=='Forêt'?9:17)&&Math.abs(a.y-y)<(selected==3?13:24)))return ('Il manque de la place ici.')
 let cost=[0,12,6,0][selected]
 if(S.wood<cost)return ('Il manque du bois.')
 S.wood-=cost;let obj=add(k,x,y,selected==3?choose([0,1,3]):0)
 if(selected==3)obj.ready=S.time+142
 else record(k+' · Construction terminée !')
}

 if(saved){
 S=saved
 S.seed??=41
 S.personId??=0
 for(const p of S.people)p.uid??=++S.personId
 terrain()
 S.fill.forEach(raise)
 }else initial()
 return {state:S,tick,act,day,hit,houses}
}
if(typeof module!=='undefined')module.exports={createIsland}
