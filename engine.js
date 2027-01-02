const Lodging=typeof module==='undefined'?Hospitium:require('./hospitium.js')
const Kitchens=typeof module==='undefined'?Culina:require('./culina.js')
const Stores=typeof module==='undefined'?Emporium:require('./emporium.js')
const Fairs=typeof module==='undefined'?Nundinae:require('./nundinae.js')
const Workshops=typeof module==='undefined'?Officina:require('./officina.js')
const Homes=typeof module==='undefined'?Domus:require('./domus.js')
const Kin=typeof module==='undefined'?Familia:require('./familia.js')
const Careers=typeof module==='undefined'?Career:require('./career.js')
const Archives=typeof module==='undefined'?Historia:require('./historia.js')
const Faith=typeof module==='undefined'?Religio:require('./religio.js')
const Courts=typeof module==='undefined'?Justitia:require('./justitia.js')
const Arts=typeof module==='undefined'?Cultura:require('./cultura.js')
const Education=typeof module==='undefined'?Scientia:require('./scientia.js')
const Rescue=typeof module==='undefined'?Sanitas:require('./sanitas.js')
const Transit=typeof module==='undefined'?Mobilitas:require('./mobilitas.js')
const Bank=typeof module==='undefined'?Pecunia:require('./pecunia.js')
const Factory=typeof module==='undefined'?Industria:require('./industria.js')
const Power=typeof module==='undefined'?Energia:require('./energia.js')
const Water=typeof module==='undefined'?Aqua:require('./aqua.js')
const Urban=typeof module==='undefined'?Urbanus:require('./urbanus.js')
const Economy=typeof module==='undefined'?Mercatura:require('./mercatura.js')
const Politics=typeof module==='undefined'?Civitas:require('./civitas.js')
const Psyche=typeof module==='undefined'?Anima:require('./anima.js')
const Ecology=typeof module==='undefined'?Natura:require('./natura.js')
const Civil=typeof module==='undefined'?Aetas:require('./aetas.js')
const Marine=typeof module==='undefined'?Maris:require('./maris.js')
const Geography=typeof module==='undefined'?Terra:require('./terra.js')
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
function createIsland(saved, notify=()=>{},options={layout:"island",seed:"Belle-Rive"}){
 const {round,hypot}=Math
 const spec=saved?saved.terra:Geography.recipe(options)
 const region=spec?Geography.map(spec):null
 const heights=new Int16Array(640*360)
 const elevation=(x,y)=>x>=0&&x<640&&y>=0&&y<360?heights[Math.floor(y)*640+Math.floor(x)]:-100

 let S
 function terrain(){
   if(region)heights.set(region.height)
   else baseTerrain(heights)
 }
 function soil(x,y){
   const h=elevation(x,y)
   const i=Math.floor(x)+640*Math.floor(y)
   const type=region?(region.height[i]<14&&h>=14?1:region.biome[i]):1
   const fertility=h<14?0:region?(region.height[i]<14?55:region.fertility[i]):60
   const zone=region?.zones&&region.height[i]>=14?region.zones[i]:type
   return {type,zone,name:h<0?(type===7?'Eau douce':'Mer'):h<14?'Rivage':Geography.labels[zone],
     fertility,yield:fertility>=72?4:fertility>=45?3:fertility>0?2:0}
 }
 const index=o=>round(o.y/4)*160+round(o.x/4)
 const walk=(x,y)=>elevation(x,y)>=2&&region?.biome[Math.floor(x)+640*Math.floor(y)]!==6
 const network=new Uint8Array(160*90)
 function connections(){
   network.fill(0)
   const q=[index({x:320,y:180})]
   network[q[0]]=1
   for(let j=0;j<q.length;j++){
     const v=q[j]
     for(const k of [v-160,v+160,v-1,v+1]){
       if(!network[k]&&walk(k%160*4,Math.floor(k/160)*4)){network[k]=1;q.push(k)}
     }
   }
 }
 const reachable=o=>!region||network[index(o)]===1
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
function add(type,x,y,t=0){let obj={type,x,y,t,id:++S.uid,born:S.time,ready:0};S.objects.push(obj);if(type==='Banque')Bank.init(S);return obj}
function person(x,y,kid=false){
 let id=S.people.length
 S.people.push({x,y,id,uid:++S.personId,name:(names.find(n=>!S.people.some(v=>v.name===n))||names[id%names.length])+(id>=names.length?' '+(1+Math.floor(id/names.length)):''),age:kid?0:18+rnd(28),task:'Explore le village',wait:id*.24,path:[],home:houses()[Math.floor(id/4)]?.id})
}
const ofType=k=>S.objects.filter(o=>o.type===k),houses=()=>ofType('Maison'),day=()=>1+Math.floor(S.time/50)
function initial(){
 terrain();connections();S={terra:spec,stone:6,personId:0,seed:Geography.hash(spec.seed),time:0,uid:0,food:36,wood:28,mood:88,people:[],objects:[],roads:[],fill:[],logs:['Jour 1 · Huit habitants ont fondé Belle-Rive.'],level:0}
 for(let [x,y,t] of [[256,160,0],[334,137,1],[371,214,0]])add('Maison',x,y,t)
 add('Moulin',405,131);add('Champ',405,164);add('Champ',417,196);add('Champ',371,169)
 for(let [x,y,u,v] of [[216,190,258,179],[255,161,258,179],[258,179,308,186],[308,186,333,150],[333,150,334,137],[333,150,405,135],[308,186,375,185],[375,185,417,203],[375,185,367,227],[367,227,371,214],[367,227,292,246],[292,246,252,226],[252,226,258,179],[417,203,417,226]])road(x,y,u,v)
 for(let i=0;i<920;i++){
 let x=22+rnd(596),y=39+rnd(291)
 const {type,zone}=soil(x,y)
 if((zone===8||zone===12||zone===10)&&rnd(4)!==0)continue
 if(type===6||type===3&&rnd(5)!==0||type===1&&rnd(3)===0)continue
 if((Math.abs(x-225)<40&&Math.abs(y-185)<26)||elevation(x,y)<18||hypot((x-322)*.61,y-180)<79||S.objects.some(o=>distance(o,{x,y})<(o.type=='Forêt'?14:34))||S.roads.some(p=>distance(p,{x,y})<15))continue
 const stone=type===3||rnd(type===5?2:10)===0
 add(stone?'Rocher':'Forêt',x,y,zone===11||type===4?1:zone===9?4:[0,0,1,1,2,3][rnd(6)])
 }
 for(let [x,y,t] of [[222,154,3],[283,149,0],[309,123,1],[344,217,3],[235,214,1],[282,239,3],[387,238,0],[420,232,1]])if(elevation(x,y)>12)add('Forêt',x,y,t)
 for(const [x,y] of [[300,210],[349,128],[278,157]]){
   if(!S.objects.some(o=>o.type==='Rocher'&&reachable(o)&&distance(o,{x,y})<60))add('Rocher',x,y)
 }
 for(let [x,y] of [[271,182],[311,195],[326,156],[353,186],[401,205],[237,186],[346,231],[286,219]])person(x,y)
}
function road(x,y,u,v){let n=Math.ceil(hypot(x-u,y-v)/3)||1;for(let i=0;i<=n;i++)S.roads.push({x:round(x+(u-x)*i/n),y:round(y+(v-y)*i/n)})}

 function record(msg,category,peer){Archives.remember(S,day(),msg,category,peer);S.logs.unshift('Jour '+day()+' · '+msg);S.logs.length=Math.min(35,S.logs.length);notify(msg)}

 function choose(arr){return arr[Math.floor(random()*arr.length)]}
let roadList,roadCount
const nearby=new Map(),detours=new Map()
function roadAt(p){
 if(roadList!==S.roads||roadCount!==S.roads.length){
  roadList=S.roads;roadCount=S.roads.length;nearby.clear()
  for(const a of S.roads){
   const cell=Math.floor(a.x/16)+64*Math.floor(a.y/16)
   for(const k of [cell-65,cell-64,cell-63,cell-1,cell,cell+1,cell+63,cell+64,cell+65]){
    if(!nearby.has(k))nearby.set(k,[])
    nearby.get(k).push(a)
   }
  }
 }
 return nearby.get(Math.floor(p.x/16)+64*Math.floor(p.y/16))?.find(a=>(a.x-p.x)**2+(a.y-p.y)**2<36)
}
function route(a,b){return controlled(a.uid)?direct(a,b):Transit.route(S,a,b,direct,walk)}
function direct(a,b){
 let path=[],p={x:a.x,y:a.y}
 const steps=Math.ceil(distance(a,b)/2)
 for(let i=1;i<=steps;i++)if(!walk(p.x+(b.x-p.x)*i/steps,p.y+(b.y-p.y)*i/steps)){
 let start=index(a),end=index(b),q=[start],prev=new Map([[start,null]])
 const key=start*20000+end
 if(detours.has(key))return [...detours.get(key),{x:b.x,y:b.y}]
 for(let j=0;j<q.length&&!prev.has(end);j++)for(let k of [q[j]-160,q[j]+160,q[j]-1,q[j]+1]){
 if(!prev.has(k)&&walk(k%160*4,Math.floor(k/160)*4)){prev.set(k,q[j]);q.push(k)}
 }
 if(!prev.has(end))return []
 for(let k=end;k!=start;k=prev.get(k))path.unshift({x:k%160*4,y:Math.floor(k/160)*4})
 if(detours.size>=600)detours.delete(detours.keys().next().value)
 detours.set(key,path.slice())
 break}
 path.push({x:b.x,y:b.y});return path
}
const jobs=['Agriculteur','Bûcheron','Agriculteur','Mineur','Pêcheur','Artisan','Agriculteur','Bûcheron']
const clamp=n=>Math.max(0,Math.min(100,n))
function identity(p,parents=[]){
 p.education??=0
 p.coins??=0
 p.job??=p.age<16?'Enfant':jobs[(p.uid-1)%jobs.length]
 p.energy??=95
 p.hunger??=0
 p.health??=100
 p.joy??=S.mood
 p.skill??=0
 p.bonds??={}
 S.family[p.uid]??={name:p.name,parents}
}
function relatives(p){
 const set=new Set([p.uid])
 for(const id of set)for(const parent of S.family[id]?.parents||[])set.add(parent)
 return set
}
const age=()=>Civil.ages[S.aetas.age]
const beds=id=>age().beds+Homes.extra(S,id)
const spaces=()=>houses().reduce((n,o)=>n+beds(o.id),0)
const capacity=()=>Math.min(S.populationLimit||360,S.aetas.caps?.population??1000,spaces())-(S.reserved||0)
const research=name=>Civil.research(S,name,record)
function availableHouse(){
 return houses().find(h=>S.people.filter(p=>p.home===h.id).length<beds(h.id))
}
function settlements(){
 for(const home of houses()){
   if(distance(home,{x:320,y:180})<125)continue
   const residents=S.people.filter(p=>p.home===home.id)
   if(!S.hamlets[home.id]&&residents.length<=2){
     const pair=S.people.filter(p=>!(p.lease?.until>day()||p.deed===p.home)&&p.partner&&p.home!==home.id&&!S.hamlets[p.home]&&
       S.people.some(v=>!(v.lease?.until>day()||v.deed===v.home)&&v.uid===p.partner&&v.home!==home.id&&!S.hamlets[v.home])).sort((a,b)=>soul.pioneer(b)-soul.pioneer(a))[0]
     if(pair){
       const mate=S.people.find(v=>v.uid===pair.partner)
       pair.home=mate.home=home.id
       const founding=S.natura.settled.includes(home.id)&&S.natura.settled.find(id=>S.hamlets[id])
       const name=founding?S.hamlets[founding].name:['Les Pins','Port-Saule','Val Fleuri','Les Dunes'][Object.keys(S.hamlets).length]||'Hameau '+home.id
       S.hamlets[home.id]={name,sent:0}
       for(const v of [pair,mate])soul.remember(v,founding?'move':'settle',name)
       record(pair.name+' et '+mate.name+(founding?' rejoignent ':' fondent ')+name+'.')
     }
   }
   const hamlet=S.hamlets[home.id]
   if(hamlet&&!hamlet.autonomous&&residents.some(p=>p.age>=16)&&S.tools>0){
     S.tools--;S.food+=3;hamlet.sent+=3
   }
 }
}

const endOfLife=p=>p.age>=(p.longevity||80)
function lifeDay(){
 const lineage=new Map()
 const kinOf=p=>{
   if(!lineage.has(p))lineage.set(p,relatives(p))
   return lineage.get(p)
 }
 const well=Civil.has(S,'Puits'),castle=Civil.has(S,'Château')
 const adults=S.people.filter(p=>p.age>=18&&!endOfLife(p)&&!p.voyaging&&!p.custody)
 // Alterner la priorité des repas quand les réserves sont basses.
 for(let i=0;i<S.people.length;i++){
   const p=S.people[(i+day())%S.people.length]
   const fed=S.food>=1
   if(fed)S.food--
   p.hunger=fed?0:100
   p.health=clamp(p.health+(fed?5+3*well:-16)-(p.energy<15?6:0))
   const others=S.people.filter(v=>v!==p&&(v.x-p.x)**2+(v.y-p.y)**2<5625)
   if(others.length){
     const friend=choose(others)
     soul.meet(p,friend)
   }
   const company=Object.values(p.bonds).reduce((a,b)=>a+Math.sign(b),0)
   p.joy=clamp(round(.5*p.joy+.3*p.health+.2*p.energy+(fed?6+5*castle:-32)+Math.min(5,company)+(p.partner?3:0)+Homes.comfort(S.domus?.[p.home],p.age<16)))
 }
 for(const p of adults){
   if(p.proposal?.until<=day())delete p.proposal
   if(p.partner||guided(p)||p.singleUntil>day())continue
   const kin=kinOf(p)
   let mate,bestBond=-1,bestScore=-Infinity,bestDistance=Infinity
   candidates:for(const v of adults){
     if(v.partner||v===p||guided(v)||v.singleUntil>day())continue
     const bond=p.bonds[v.uid]||0
     if(bond<0||bond<bestBond)continue
     for(const id of kinOf(v))if(kin.has(id))continue candidates
     const score=soul.affinity(p,v),d=(p.x-v.x)**2+(p.y-v.y)**2
     if(bond===bestBond&&(score<bestScore||score===bestScore&&d>=bestDistance))continue
     mate=v;bestBond=bond;bestScore=score;bestDistance=d
   }
   if(!mate)continue
   p.partner=mate.uid;mate.partner=p.uid
   soul.remember(p,'love',mate.name);soul.remember(mate,'love',p.name)
   record(p.name+' et '+mate.name+' forment un couple.')
 }
 S.mood=round(S.people.reduce((sum,p)=>sum+p.joy,0)/S.people.length)
 if(S.food===0)record('Les réserves sont vides. Plante un champ !')
}
function fishingSpot(p){
 let best,near=Infinity
 for(let y=8;y<356;y+=8)for(let x=8;x<636;x+=8){
   const h=elevation(x,y)
   if(h<2||h>8||!reachable({x,y})||!walk(x,y))continue
   const d=distance(p,{x,y})
   if(d<near&&[[-10,0],[10,0],[0,-10],[0,10]].some(([a,b])=>elevation(x+a,y+b)<0)){
     near=d;best={x,y}
   }
 }
 return best
}
function work(p){
 if(p.energy<soul.threshold(p)){p.task='Reprend des forces';p.wait=5;return}
 if(p.guard&&p.watchDay!==day()&&S.food>S.people.length){
   p.watchDay=day()
   const post=Marine.find(S,['Caserne','Tour de garde','Port'][p.corps||0])||Marine.find(S,'Caserne')
   if(post){
    p.path=route(p,post)
    p.task='Patrouille · '+post.type
    if(p.path.length)return
   }
 }
 const mind=soul.mind(p)
 if(mind.plan==='visit'&&p.lastVisit!==day()){
   p.lastVisit=day()
   const friend=S.people.find(v=>v.uid===mind.visit)
   if(friend){
     p.path=route(p,friend)
     p.task='Va voir '+friend.name
     if(p.path.length)return
   }
 }
 const busy=new Set(S.people.map(v=>v.target))
 const ready=p.age<16?[]:S.objects.filter(o=>reachable(o)&&o.ready<=S.time&&!busy.has(o.id))
 const nearest=type=>ready.filter(o=>o.type===type).sort((a,b)=>distance(a,p)-distance(b,p))[0]
 const field=nearest('Champ'),tree=nearest('Forêt')
 let o
 if(p.age>=16){
   const plan=soul.mind(p).plan
   if(plan==='harvest'||S.food<S.people.length*2)o=field
   if(!o&&plan==='timber')o=tree
   if(!o&&plan==='shelter'){
     const home=S.objects.find(h=>h.id===p.home)
     if(home&&distance(p,home)>15){
       p.path=route(p,home);p.task='Se met à l’abri';return
     }
   }
   if(!o&&p.job==='Berger')o=nearest('Bergerie')
   if(!o&&p.job==='Forestier')o=nearest('Pépinière')
   if(!o&&p.job==='Pêcheur'&&plan!=='shelter'){
     const spot=fishingSpot(p)
     if(spot){p.path=route(p,spot);p.target=-1;p.task='Va pêcher';return}
   }
   if(!o&&p.job==='Mineur')o=nearest('Rocher')
   if(!o&&p.job==='Artisan'&&S.wood>=16&&S.stone>=1&&S.tools<8)o=nearest('Moulin')
   o??=p.job==='Agriculteur'?field||tree:tree||field
 }
 const dest=o||choose(S.roads.filter(reachable))||choose(houses())
 p.path=route(p,dest)
 p.target=p.path.length?o?.id:null
 p.task=({'Bergerie':'Va traire le troupeau','Pépinière':'Va reboiser la forêt','Champ':'Va récolter du blé','Forêt':'Va ramasser du bois','Rocher':'Va extraire du granit','Moulin':'Va fabriquer des outils'})[o?.type]||(p.age<16?'Joue dehors':'Se promène')
}
function produce(p,o,sky){
 const kind=o?.type||'Pêche'
 const trade={Bergerie:'Berger',Pépinière:'Forestier',Champ:'Agriculteur','Forêt':'Bûcheron',Rocher:'Mineur',Moulin:'Artisan','Pêche':'Pêcheur'}[kind]
 const expert=p.job===trade
 if(expert)p.skill++
 const effort=soul.mind(p).plan
 const bonus=(expert&&p.skill%3===0?1:0)+Number(effort==='harvest'&&kind==='Champ'||effort==='timber'&&kind==='Forêt')
 if(kind==='Bergerie'||kind==='Pépinière')nature.tend(o)
 else if(kind==='Moulin'){
   if(S.wood>=16&&S.stone>=1&&S.tools<8){S.wood-=2;S.stone--;const count=Civil.has(S,"Forge")?4:2;S.tools+=count;S.crafted+=count;o.ready=S.time+24}
 }else if(kind==='Pêche'){const catchSize=3+Ecology.fish(S)+bonus+2*Civil.knows(S,"Filets");S.food+=catchSize;S.fish+=catchSize}
 else if(kind==='Champ'){S.food+=(soil(o.x,o.y).yield||3)+Ecology.crop(S)+bonus+Civil.has(S,"Grenier")+Civil.knows(S,"Semis");o.ready=S.time+(sky.weather==='Pluie'?10:16)}
 else{
   const tool=S.tools>(Object.keys(S.hamlets).length?1:0)?1:0
   S.tools-=tool
   const uses=S.natura.uses
   uses[o.id]=(uses[o.id]||0)+1
   const exhausted=uses[o.id]>=(kind==='Rocher'?10:5)
   if(exhausted)delete uses[o.id]
   if(kind==='Rocher'){S.stone=(S.stone||0)+1+tool+bonus;o.ready=S.time+(exhausted?186:36)}
   else{S.wood+=2+tool+bonus;o.ready=S.time+(exhausted?192:42);if(o.t==3)S.food+=2}
 }
 p.target=null;p.task='Rentre à la maison'
 const h=S.objects.find(a=>a.id===p.home)||houses()[0]
 p.path=route(p,{x:h.x,y:h.y+2})
}

// Le soleil suit l'heure du monde. Les trajets ont leur propre cadence, les récoltes restent bornées.
function schedule(p,hour){
 const shift=(p.uid%4)*.25,kid=p.age<16
 const start=(kid?8:7)+shift,end=(kid?16:17)+shift
 if(hour<start-1||hour>=(kid?20:22)+shift)return {phase:'sleep',label:'Nuit · repos à la maison'}
 if(hour<start)return {phase:'breakfast',label:'Matin · petit déjeuner'}
 if(hour>=12+shift&&hour<13+shift)return {phase:'lunch',label:'Midi · pause déjeuner'}
 if(hour>=end)return {phase:'leisure',label:'Soirée · famille et loisirs'}
 return {phase:kid?'play':'work',label:kid?'Journée · jeux et apprentissage':'Journée · travail'}
}
function visitShop(p,phase){
 if(phase==='leisure'&&assembly.demonstrate(p,route))return true
 if(phase==='leisure'&&Faith.visit(S,p,route))return true
 if(Arts.visit(S,p,phase,route))return true
 if(p.shopDay===day()&&p.shopPhase===phase)return false
 const dest=Economy.destination(S,p,day(),phase)
 if(!dest)return false
 p.shopDay=day();p.shopPhase=phase
 p.path=route(p,dest)
 p.task=phase==='work'?'En service · '+dest.type:dest.type==='Taverne'?'Retrouve ses amis à la taverne':'Fait ses achats au marché'
 return p.path.length>0
}
function routine(p,phase){
 if((phase==='work'||phase==='leisure')&&visitShop(p,phase))return
 if(phase==='work'&&(!p.nextShift||S.time>=p.nextShift)){
  p.nextShift=S.time+8
  work(p)
  return
 }
 const home=S.objects.find(o=>o.id===p.home)||houses()[0]
 const meal=phase==='breakfast'||phase==='lunch'
 if(phase==='sleep'||meal){
  if(distance(home,p)>5){
   p.path=route(p,home)
   p.task=meal?'Rentre pour le repas':'Rentre pour la nuit'
   if(!p.path.length)p.wait=3
  }else{
   p.task=meal?(phase==='lunch'?'Déjeune en famille':'Prend son petit déjeuner'):'Dort à la maison'
   p.wait=5
  }
  return
 }
 const working=phase==='work'
 if(!working&&p.lastOuting!==day()){
  const other=S.people.find(v=>v!==p&&v.lastOuting!==day()&&(v.age<16)===(p.age<16)&&distance(p,v)<25)
  if(other){
   soul.meet(p,other)
   p.lastOuting=other.lastOuting=day()
  }
 }
 const partner=!working&&p.partner&&S.people.find(v=>v.uid===p.partner)
 const dest=partner&&random()<.3?partner:choose(S.roads.filter(a=>(a.x-p.x)**2+(a.y-p.y)**2<3025&&reachable(a)))||home
 p.path=route(p,dest)
 p.task=working?(p.guard?'Patrouille dans le village':'Prépare son travail'):phase==='play'?'Joue avec les enfants':dest===partner?'Retrouve '+partner.name:'Se promène au village'
 if(!p.path.length)p.wait=4
}
// Le joueur occupe une place temporaire. Seul le sac appartient à la sauvegarde.
 const seats=new Map(),pilots=new Map(),residents=new Set()
 const guided=p=>p.familyManual||p.founderHero||residents.has(p.uid)||controlled(p.uid)
 const controlled=uid=>pilots.has(uid)
 const goods={food:'vivres',wood:'bois',stone:'pierre'}
 const resource=type=>type==='Champ'?'food':type==='Forêt'?'wood':type==='Rocher'?'stone':null
 const packSize=p=>p.bag.food+p.bag.wood+p.bag.stone
 function release(owner){
  const seat=seats.get(owner)
  if(!seat)return
  const p=S.people.find(v=>v.uid===seat.uid)
  if(p){p.task='Reprend sa routine';p.path=[];p.wait=0;p.target=null;delete p.phase;delete p.nextShift}
  rooms.leave(seat)
  pilots.delete(seat.uid);seats.delete(owner);Stores.staff(S,controlled);Kitchens.service(S,controlled);Lodging.staff(S,controlled)
 }
 // Les offres et tous les prix sont déterminés par le village.
 const recipes={axe:['Hache',2,1],pick:['Pioche',1,2],rod:['Canne à pêche',1,0],coat:['Veste de travail',0,0,4]}
 function offers(p){
  const a=p.adventure,needs={food:Math.max(1,S.people.length*2),wood:24,stone:12}
  const keys=Object.keys(needs).sort((x,y)=>S[x]/needs[x]-S[y]/needs[y])
  const jobs=[]
  function job(place,key,qty,group){
   const fee=Math.min(8,S.market.prices[key]*qty+1+Math.floor(a.rep/10))
   const fund=group==='town'?S.civitas.treasury:S.market.till
   if(group==='shop'&&fund<fee)return
   jobs.push({place,key,qty,group,fee:Math.min(fee,Math.floor(fund)),day:day()})
  }
  if(a.town!==day())job('Maison',keys[0],keys[0]==='stone'?1:2,'town')
  if(a.shop!==day())for(const [place,key] of [['Boulangerie','food'],['Boutique','wood'],['Taverne','food'],['Marché','stone']]){
   if(Marine.find(S,place))job(place,key,2,'shop')
  }
  return jobs
 }
 function improve(p,key){
  const a=p.adventure
  a.xp[key]++
  if(a.xp[key]%3===0)p.skill++
 }
 function journey(p,h,a,o){
  const stats=p.adventure
  if(a.op==='accept'){
   const job=offers(p).find(j=>j.place===a.place&&j.key===a.good)
   if(!job||stats.job)return 'Offre indisponible. Actualise ton carnet.'
   stats.job=job;h.notice='Mission acceptée · '+job.qty+' '+goods[job.key]+' → '+job.place
  }else if(a.op==='cancel'){
   stats.job=null;h.notice='Mission rendue disponible.'
  }else if(a.op==='deliver'){
   const j=stats.job
   if(!j||!o||h.inside!==o.id||(j.group==='town'?o.id!==p.home:o.type!==j.place))return 'Rends-toi sur le lieu de livraison.'
   if(p.bag[j.key]<j.qty)return 'Le sac ne contient pas encore la quantité demandée.'
   const fund=j.group==='town'?S.civitas:S.market,k=j.group==='town'?'treasury':'till'
   if(fund[k]<j.fee)return 'La caisse est insuffisante. Tu peux conserver ou abandonner la mission.'
   fund[k]-=j.fee;p.coins+=j.fee;p.bag[j.key]-=j.qty;S[j.key]+=j.qty
   stats[j.group]=day();stats.job=null;stats.rep+=j.group==='town'?3:2
   stats.completed++
   h.notice='Livraison accomplie · +'+j.fee+' pièces · réputation '+stats.rep
   record(p.name+' livre '+j.qty+' '+goods[j.key]+' pour '+(j.group==='town'?'le village':j.place)+'.')
  }else if(a.op==='craft'){
   if(typeof a.item!=='string'||!Object.hasOwn(recipes,a.item)||stats.gear.includes(a.item))return 'Équipement indisponible.'
   const [label,wood,stone,cost=0]=recipes[a.item]
   if(p.bag.wood<wood||p.bag.stone<stone||p.coins<cost)return 'Matériaux ou pièces insuffisants.'
   if(cost&&(!o||o.type!=='Boutique'||h.inside!==o.id||S.market.cloth<1))return 'Entre dans une boutique avec des vêtements en stock.'
   if(cost){S.market.cloth--;S.market.till+=cost;S.market.turnover+=cost;S.market.sold++;p.coins-=cost;p.savings=Math.min(p.savings||0,p.coins)}
   p.bag.wood-=wood;p.bag.stone-=stone;stats.gear.push(a.item);h.notice=label+' · équipé'
  }else if(a.op==='fish'){
   if(!stats.gear.includes('rod'))return 'Fabrique une canne à pêche.'
   if(stats.fished===day())return 'Pêche terminée pour aujourd’hui.'
   if(packSize(p)>=12||p.energy<8)return 'Libère le sac et garde 8 points d’énergie.'
   const spot=fishingSpot(p)
   if(!spot)return 'Aucun rivage accessible.'
   if(distance(p,spot)>6){
    const path=route(p,spot)
    if(!path.length)return 'Rivage inaccessible.'
    Object.assign(h,{site:null,inside:null,talk:null,path,notice:'En route vers le rivage…',casting:true});return
   }
   const n=Math.min(12-packSize(p),2+Math.min(3,Math.floor(stats.xp.fish/3)))
   p.bag.food+=n;S.fish+=n;p.energy-=8;stats.fished=day();improve(p,'fish');h.notice='Pêche · +'+n+' vivres'
  }else if(a.op==='sail'){
   if(!o||o.type!=='Port'||h.inside!==o.id||!['cove','reef'].includes(a.route))return 'Rejoins le port.'
   if(stats.sailed===day())return 'Prochaine sortie demain.'
   if(!p.bag.food)return 'Prévois un vivre pour la traversée.'
   p.bag.food--;stats.sailed=day()
   h.trip={route:a.route,progress:0};p.task='En mer';h.notice='En mer · cap sur '+(a.route==='cove'?'la crique':'le récif')
  }else if(a.op==='room'){
   if(!h.inside||!Number.isInteger(a.x)||!Number.isInteger(a.y))return 'Entre dans un bâtiment.'
   h.dest={x:Math.min(228,Math.max(12,a.x)),y:Math.min(100,Math.max(85,a.y))}
  }
 }
 function persona(owner){
  const seat=seats.get(owner)
  if(!seat)return null
  const p=S.people.find(v=>v.uid===seat.uid)
  if(!p){release(owner);return null}
  return {domus:rooms.report(p,seat),reserved:[...residents,...pilots.keys()],room:seat.room,trip:seat.trip,offers:offers(p),uid:seat.uid,inside:seat.inside,notice:seat.notice,goal:seat.path.at(-1),talk:seat.talk,site:seat.site}
 }
 function arrive(p,h){
  if(h.casting){
   h.casting=false
   const error=journey(p,h,{op:'fish'})
   if(error)h.notice=error
   return
  }
  const o=S.objects.find(v=>v.id===h.site)
  const friend=S.people.find(v=>v.uid===h.talk)
  p.task='Explore le village'
  if(friend&&distance(p,friend)<=24){
   h.notice=friend.name+' · '+friend.job+' · Comment vas-tu ?'
   p.task='Discute avec '+friend.name
  }else if(o&&distance(p,o)<=18){
   if(resource(o.type)){h.notice=o.type+' · Prêt à travailler';return}
   h.room={x:120,y:91};h.dest=null;h.inside=o.id;p.task='À l’intérieur · '+o.type;h.notice=Lodging.stamp(S,p,o)||o.type
  }else{h.talk=null;h.site=null;h.notice='Choisis un lieu ou un habitant.'}
 }
 function pilotStep(p,h,elapsed){
  if(h.visit)rooms.check(h)
  if(h.inside&&!S.objects.some(o=>o.id===h.inside)){h.inside=h.site=null;h.notice='Le bâtiment a disparu.'}
  if(h.trip){
   h.trip.progress=Math.min(1,h.trip.progress+elapsed/8)
   if(h.trip.progress===1){
    const k=h.trip.route==='cove'?'food':'stone',n=Math.min(12-packSize(p),k==='food'?3:2)
    p.bag[k]+=n;p.adventure.rep++;improve(p,'sail')
    h.notice='Retour au port · +'+n+' '+goods[k]+' · réputation +1'
    h.trip=null;p.task='De retour au port'
   }
   return
  }
  if(h.inside&&h.dest){
   const d=distance(h.dest,h.room),step=elapsed*85
   if(d<=step){
    h.room=h.dest;h.dest=null
    const site=S.objects.find(o=>o.id===h.inside)
    h.notice=site.type==='Maison'?(h.nursery?'Chambre des enfants':'Pièce de vie'):h.room.x<75?(['Maison','Auberge','Hôtel'].includes(site.type)?'Lit · reprends des forces':'Comptoir · '+site.type):h.room.x>160?'Table · '+packSize(p)+' unités dans le sac':'Cheminée · profite du feu.'
   }else for(const k of ['x','y'])h.room[k]+=(h.dest[k]-h.room[k])*step/d
  }
  let step=elapsed*(p.energy<10?18:36)
  while(step>0&&h.path.length){
   const b=h.path[0],d=distance(p,b)
   if(d>step){p.x+=(b.x-p.x)*step/d;p.y+=(b.y-p.y)*step/d;return}
   p.x=b.x;p.y=b.y;h.path.shift();step-=d
   if(!h.path.length){
    const friend=h.talk&&S.people.find(v=>v.uid===h.talk)
    if(friend&&distance(p,friend)>24&&h.attempts++<3)h.path=route(p,friend)
    if(!h.path.length)arrive(p,h)
   }
  }
 }
 function control(owner,a,account=owner,visit=null){
  if(a.op==='createHero'){
   const error=Careers.validate(S,a)
   if(error)return error
   if(!Careers.jobs.includes(a.job)||seats.has(owner)||S.people.some(v=>v.founderHero))return 'Un personnage créé peut vivre sur cette île à la fois.'
   const home=availableHouse()
   if(!home||S.people.length>=capacity())return 'Aucune place disponible dans le village.'
   if(S.food<12+2*S.people.length)return 'Garde deux jours de réserve et 12 vivres pour le voyage.'
   person(home.x,home.y+4)
   const hero=S.people.at(-1)
   Object.assign(hero,{name:a.name.trim(),age:18,home:home.id,job:a.job,look:Careers.style(a),founderHero:true})
   identity(hero);soul.init(hero,'arrival');S.food-=12
   record(hero.name+' rejoint le village · '+hero.job,'people')
   return control(owner,{op:'play',uid:hero.uid},account)
  }
  if(a.op==='leave'){release(owner);return}
  if(a.op==='play'){
   const p=S.people.find(v=>v.uid===a.uid)
   if(!p||p.age<18)return 'Choisis un habitant adulte.'
   if(p.custody)return 'En détention jusqu’au jour '+p.custody.until+'.'
   if(S.maris.survey?.trip?.crew.some(c=>c.uid===p.uid))return 'En expédition avec la capitainerie.'
   if(p.voyaging)return 'En voyage. Ouvre Viae pour rentrer.'
   if(p.heirOf)return 'Cette personne est réservée pour une succession.'
   if(controlled(p.uid))return 'Cet habitant est déjà incarné.'
   release(owner)
   const h={uid:p.uid,path:[],notice:'Clique sur la carte ou déplace-toi avec les flèches ou ZQSD.'}
   delete p.fairTrip;delete p.parcel;delete p.dinnerTrip;delete p.shopTrip
   seats.set(owner,h);pilots.set(p.uid,h)
   p.adventure??={xp:{food:0,wood:0,stone:0,fish:0,sail:0},gear:[],rep:0,completed:0}
   Stores.staff(S,controlled);Kitchens.service(S,controlled);Lodging.staff(S,controlled)
   p.adventure.balance??=p.coins
   p.bag??={food:0,wood:0,stone:0}
   p.path=[];p.target=null;p.wait=0;p.task='Explore le village'
   return
  }
  const h=seats.get(owner),p=S.people.find(v=>v.uid===h?.uid)
  if(!p||a.uid!==p.uid)return 'Sélectionne ton personnage.'
  if(h.trip)return 'Traversée en cours.'
  if(['craft','accept','cancel','deliver','room','sail','fish'].includes(a.op)){
   if(h.path.length)return 'Attends la fin du trajet.'
   return journey(p,h,a,S.objects.find(v=>v.id===h.site))
  }
  if(a.op==='walk'){
   const o=a.site!=null&&S.objects.find(v=>v.id===a.site)
   if(o&&o.type==='Maison'&&o.id!==p.home&&visit?.house!==o.id)return 'Attends une invitation pour entrer chez un voisin.'
   const friend=a.talk!=null&&S.people.find(v=>v.uid===a.talk&&v!==p)
   const dest=o||friend||a
   const {x,y}=dest
   if(!Number.isFinite(x)||!Number.isFinite(y)||x<0||x>=640||y<0||y>=360||!walk(x,y))return 'Choisis un endroit sur la terre ferme.'
   const path=route(p,{x,y})
   if(!path.length)return 'Aucun chemin praticable.'
   rooms.leave(h);if(visit)h.visit=visit
   h.casting=false;h.path=path;h.attempts=0;h.inside=null;h.site=o?.id;h.talk=friend?.uid
   h.notice='En route'+(o?' · '+o.type:friend?' · '+friend.name:'…');p.task=h.notice
   return
  }
  if(a.op==='outside'){
   rooms.leave(h);h.casting=false;h.site=h.inside=h.talk=null;h.path=[];arrive(p,h);return
  }
  if(a.op==='eat'){
   if(!p.bag.food)return 'Pas de vivres dans le sac.'
   if(p.hunger<1&&p.energy>=99)return 'Tu es déjà en pleine forme.'
   p.bag.food--;p.hunger=clamp(p.hunger-35);p.energy=clamp(p.energy+18);h.notice='Repas pris dans ton sac.'
   return
  }
  if(h.path.length)return 'Attends la fin du trajet.'
  if(a.op==='inn')return Lodging.act(S,p,h,a,{controlled,residents,record,direct,walk})
  if(a.op==='culina')return Kitchens.act(S,p,h,a,{pilots,rooms,controlled,residents,record})
  if(a.op==='store')return Stores.act(S,p,h,a,{controlled,residents,record})
  if(a.op==='fair')return Fairs.act(S,p,h,a)
  if(a.op==='officina')return Workshops.act(S,p,h,a,{day:day(),controlled,residents,record})
  if(a.op==='domus')return rooms.act(p,h,a,(site,q)=>control(owner,{op:'walk',uid:p.uid,site},account,q))
  if(a.op==='family')return Kin.actions(S,p,h,a,{day,record,soul,controlled,residents})
  if(['customize','profession','lesson','saving','rent','buyHouse','errand','dropErrand','assist','stand','rally','ballot'].includes(a.op)){
   if(p.custody||p.voyaging)return 'Personnage indisponible.'
   return Careers.act(S,p,h,a,{day:day(),beds:age().beds,assembly,account,record,soul,distance})
  }
  if(a.op==='chat'){
   const v=S.people.find(v=>v.uid===h.talk)
   if(!v||distance(p,v)>28)return 'Cette personne s’est éloignée.'
   if(p.lastChat!==day()){soul.meet(p,v);p.lastChat=day()}
   const reply=a.topic==='village'?(S.food<2*S.people.length?'Il faut remplir le grenier.':S.people.length>=capacity()?'On manque de maisons.':'Les réserves tiennent bon.') :
    a.topic==='job'?'Mon métier ? '+v.job+'. '+(v.service?'Je travaille aussi au service du village.':'Je me perfectionne chaque jour.') :
    v.hunger>65?'J’ai un petit creux.':v.energy<30?'Je rêve de mon lit…':(v.bonds[p.uid]||0)<0?'Pas maintenant, merci.':'Quel plaisir de te voir, '+p.name+' !'
   h.notice=v.name+' · « '+reply+' »'
   return
  }
  const o=S.objects.find(v=>v.id===h.site)
  if(!o||distance(p,o)>18)return 'Approche-toi d’abord.'
  const k=resource(o.type)
  if(a.op==='work'&&k){
   const stats=p.adventure,tool=stats.gear.includes(k==='wood'?'axe':k==='stone'?'pick':'')
   const cost=12-(tool?4:0)-(stats.gear.includes('coat')?2:0)-Math.min(3,Math.floor(stats.xp[k]/3))
   if(p.energy<cost)return 'Repose-toi ou mange avant de travailler.'
   if(packSize(p)>=12)return 'Sac plein · dépose tes ressources ou vends-les.'
   if(o.ready>S.time||S.people.some(v=>v.target===o.id))return 'Ressource en repos ou réservée. Choisis Récolter pour en trouver une autre.'
   const before=S[k]
   produce(p,o,Geography.sky(S))
   const qty=Math.min(2+Number(tool),S[k]-before,12-packSize(p))
   p.path=[];p.task='Travaille · '+o.type;p.energy-=cost;improve(p,k)
   p.bag[k]+=qty;S[k]-=qty
   h.notice='Sac +'+qty+' '+goods[k]+' · Village +'+(S[k]-before)
   return
  }
  if(h.inside!==o.id)return 'Entre dans le bâtiment.'
  if(a.op==='rest'&&(o.id===p.home||o.type==='Auberge'||o.type==='Hôtel')){
   if(p.energy>=99)return 'Tu es déjà reposé.'
   if(S.inns?.[o.id]){
    const room=Lodging.roomOf(S.inns[o.id],p)
    if(!room||room.stay.rest===day())return 'Réserve une chambre. Un repos par nuit.'
    room.stay.rest=day()
   }else if(o.id!==p.home){
    if(p.coins<2)return 'La nuitée coûte 2 pièces.'
    p.coins-=2;S.market.till+=2;S.market.turnover+=2
   }
   p.energy=100;h.notice='Bien reposé · énergie 100 %';p.savings=Math.min(p.savings||0,p.coins)
   return
  }
  if(a.op==='give'&&['Maison','Entrepôt','Marché'].includes(o.type)){
   const n=packSize(p)
   for(const g of Object.keys(goods)){S[g]+=p.bag[g];p.bag[g]=0}
   h.notice=n+' unités déposées dans les réserves.';return
  }
  if(o.type==='Marché'&&typeof a.good==='string'&&Object.hasOwn(goods,a.good)){
   const g=a.good,m=S.market,price=m.prices[g]
   if(a.op==='sell'){
    if(!p.bag[g]||S.civitas.treasury<price)return 'Sac vide ou trésor insuffisant.'
    S.civitas.treasury-=price;p.coins+=price;p.bag[g]--;S[g]++
    h.notice='Vente · +'+price+' pièces';return
   }
   if(a.op==='buy'){
    if(packSize(p)>=12||p.coins<price)return 'Sac plein ou solde insuffisant.'
    if(S[g]<=(g==='food'?2*S.people.length:g==='wood'?12:3))return 'Stock réservé au village.'
    S[g]--;p.bag[g]++;p.coins-=price;p.savings=Math.min(p.savings||0,p.coins)
    S.civitas.treasury+=price;m.turnover+=price;m.sold++
    h.notice='Achat · +1 '+goods[g];return
   }
  }
  return 'Action indisponible ici.'
 }
function tick(dt,years=1,realHour=null,elapsed=dt){
 S.realHour=realHour
 const live=realHour!=null,travel=live?dt*216:dt
 let old=day();S.time+=dt
 if(day()!=old){
  const before=S.people.map(p=>p.job)
  nature.daily()
  S.people.forEach((p,i)=>{
   if(before[i]!==p.job)soul.remember(p,'change',before[i]+' → '+p.job)
  })
 }
 const sky=Geography.sky(S)
 nature.move(travel)
 if(day()!=old){
 Fairs.close(S,record)
 S.aging=(S.aging||0)+1/years
 const birthday=S.aging>=1-1e-9
 if(birthday)S.aging=0
 if(birthday)for(const p of S.people){
   if(p.voyaging)continue
   p.age++
   if(p.age===16){if((p.mentor?.job==='Berger'&&!ofType('Bergerie').length)||(p.mentor?.job==='Forestier'&&!ofType('Pépinière').length))delete p.mentor;p.job=p.mentor?.job||soul.mind(p).wish;p.skill=p.mentor?.skill||0;soul.mind(p).since=day();soul.remember(p,'job',p.job);record(p.name+' commence à travailler · '+p.job)}
 }
 Civil.daily(S)
 lifeDay()
 let deaths=0
 for(const elder of S.people.filter(p=>!p.voyaging&&endOfLife(p))){
 if(S.people.length<=4)break
 if(elder.bag)for(const k of Object.keys(goods))S[k]+=elder.bag[k]
 for(const [owner,h] of seats)if(h.uid===elder.uid)release(owner)
 Workshops.refund(elder)
 Kin.beforeDeath(S,elder,residents,record)
 Bank.succession(S,elder)
 Factory.inherit(S,elder)
 Economy.inherit(S,elder)
 deaths++;S.sanitas.deaths++;S.sanitas.years+=elder.age
 S.family[elder.uid].died=day()
 for(const p of S.people){
   if(p.partner===elder.uid||S.family[p.uid].parents.includes(elder.uid)||S.family[elder.uid].parents.includes(p.uid))soul.remember(p,'loss',elder.name)
   if(p.partner===elder.uid)delete p.partner
   delete p.bonds[elder.uid]
 }
 delete S.anima[elder.uid]
 S.people.splice(elder.id,1)

 S.people.forEach((v,i)=>{v.id=i})
 record( elder.name+' nous a quittés à '+elder.age+' ans.')
 }
 settlements()
 soul.daily(houses(),age().beds)
 Power.daily(S)
 Courts.daily(S,controlled,soul.remember)
 Factory.prepare(S,controlled)
 Education.daily(S,controlled,soul.remember)
 Arts.daily(S,controlled)
 Faith.daily(S,controlled)
 const paidJobs=Economy.employ(S,day())
 assembly.daily()
 Bank.collect(S)
 Economy.daily(S,day(),controlled,paidJobs,age().beds)
 Education.report(S,Economy.standing)
 Urban.daily(S,true,true)
 Water.daily(S)
 Rescue.daily(S,{direct,walk,controlled,record},deaths)
 Courts.summary(S)
 Transit.daily(S)
 Bank.report(S)
 Urban.expand(S,{day:day(),capacity:capacity(),elevation,reachable,soil,add,record})
 S.mood=round(S.people.reduce((sum,p)=>sum+p.joy,0)/S.people.length)
 const availableParents=new Map(S.people.map(v=>[v.uid,v]))
 const couples=S.people.filter(p=>{
  const mate=availableParents.get(p.partner)
  return mate&&p.uid<mate.uid&&mate.partner===p.uid&&p.age>=18&&mate.age>=18&&
   !p.voyaging&&!mate.voyaging&&!p.custody&&!mate.custody&&p.health>=50&&mate.health>=50&&
   (p.project||!guided(p)&&!guided(mate))
 })
 const planned=couples.filter(p=>p.project).sort((a,b)=>a.project-b.project)

 let births=0,arrivals=0
 for(let n=0;n<age().growth&&couples.length&&S.mood>=70&&S.food>=12&&S.people.length<capacity();n++){
 let h=availableHouse()
 const parent=couples.splice(planned.length?couples.indexOf(planned.shift()):rnd(couples.length),1)[0]
 for(const id of [parent.home,availableParents.get(parent.partner).home]){
  if(Homes.extra(S,id)&&S.people.filter(v=>v.home===id).length<beds(id)){h=houses().find(o=>o.id===id);break}
 }
 person(h.x,h.y+4,true)
 S.people.at(-1).home=h.id
 identity(S.people.at(-1),[parent.uid,parent.partner])
 const mate=S.people.find(p=>p.uid===parent.partner)
 const baby=S.people.at(-1)
 births++
 S.family[baby.uid].born=day()
 const requested=!!parent.project
 delete parent.project;delete mate.project
 soul.init(baby,'born')
 for(const v of [parent,mate]){soul.remember(v,'child',baby.name);soul.mind(v).parent=true}
 const teacher=[parent,mate].sort((a,b)=>b.skill-a.skill)[0]
 if(teacher.skill>=4&&S.personId%3!==0)S.people.at(-1).mentor={job:teacher.job,skill:Math.min(10,Math.floor(teacher.skill/4))*(Civil.has(S,'Académie')?2:1)}
 S.food-=4;record(requested?'Naissance de '+baby.name+' · '+parent.name+' et '+mate.name+' accueillent un enfant.':'Bienvenue à '+baby.name+' ! Une naissance au village.',requested?'family':undefined)
 }
 // Un village isolé peut finir par ne compter qu’une seule lignée.
 const shortage=deaths>births&&births<age().growth&&S.mood>=70&&S.food>=S.people.length+12
 if((shortage||!S.people.some(v=>v.partner))&&S.people.length<capacity()&&availableHouse()&&S.people.filter(p=>p.age>=16).length>0){
   const h=availableHouse()
   person(h.x,h.y+4)
   const newcomer=S.people.at(-1)
   arrivals++
   newcomer.home=h.id
   identity(newcomer);soul.init(newcomer,'arrival')
   record(newcomer.name+' arrive du continent et rejoint le village.')
 }
 Urban.census(S,day())
 Civil.advance(S,record)
 Stores.daily(S,controlled,record)
 Kitchens.daily(S,controlled)
 Lodging.daily(S,controlled,record,direct)
 Workshops.daily(S,day())
 Careers.daily(S,day())
 Archives.sample(S,day(),{births,deaths,arrivals})
 if(S.people.length>=[12,20,30][S.level]){S.level++;S.wood+=15;record('Cap de '+S.people.length+' habitants atteint ! +15 bois')}

 }
 if(S.inns)Lodging.staff(S,controlled)
 if(S.travellers?.length)Lodging.move(S,travel,direct)
 if(S.dining)Kitchens.service(S,controlled,true)
 if(S.shops)Stores.staff(S,controlled)
 if(!S.fair&&Fairs.next(S,day())===day())Fairs.open(S,day(),{walk,reachable,controlled,residents,record})
 Marine.tick(S,day()!==old,record,elapsed)
 Urban.advance(S,travel,controlled)
 Rescue.advance(S,travel)
 const traffic=Transit.advance(S,travel,roadAt)
 const pavedSpeed=Civil.knows(S,'Routes royales')?30:24
 const snow=sky.weather==='Neige'&&!Civil.has(S,'Murailles')
 for(let p of S.people){
 if(p.voyaging)continue
 if(p.custody){p.task='En détention';continue}
 const resting=p.task==='Dort à la maison'||p.task==='Reprend des forces'
 p.energy=clamp(p.energy+dt*(resting?6:p.path.length?-1.35:-.25))
 p.hunger=clamp(p.hunger+dt*1.65)
 if(controlled(p.uid)){pilotStep(p,pilots.get(p.uid),elapsed);continue}
 if(live){
   const {phase}=schedule(p,realHour)
   if(phase!==p.phase){
    p.phase=phase;delete p.dinnerTrip;delete p.shopTrip;p.path=[];p.target=null;p.wait=0
   }
 }else if(p.phase){delete p.phase;delete p.nextShift;p.wait=0}
 p.wait-=travel;if(p.wait>0)continue
 if(!live&&sky.night>.7&&!p.target&&!p.path.length){
   const home=S.objects.find(o=>o.id===p.home)||houses()[0]
   if(distance(home,p)<5){
     p.task='Dort à la maison'
     p.wait=.6
   }else{
     p.task='Rentre pour la nuit'
     p.path=route(p,home)
   }
   continue
 }
 if(p.path.length){
 if(p.path[0].via&&traffic.ride(p))continue
 const lane=roadAt(p)
 const ground=soil(p.x,p.y)
 const terrainSpeed=ground.type===5?.78:lane?1:(Geography.offroad[ground.zone]||100)/100
 let b=p.path[0],d=distance(p,b),step=travel*traffic.speed(p,lane)*(p.haul&&S.industry.firms[p.factory]?.cargo&&(!live||p.phase==='work')?1.5:1)*(p.health<50||p.hunger>=95?.72:1)*(snow?.84:1)*terrainSpeed*(lane?.paved?pavedSpeed:lane?18:11)
 while(b.lane&&d<=step&&p.path.length>1){
   p.x=b.x;p.y=b.y;step-=d;p.path.shift();b=p.path[0];d=distance(p,b)
   if(!b.lane){step=0;break}
 }
 if(d<=step){p.x=b.x;p.y=b.y;p.path.shift();if(!p.path.length){p.wait=live?4+p.uid%6:2;p.task=p.target?'Travaille sur place':live&&p.phase==='play'?'Joue dehors':'Se repose';if(p.dinnerTrip)Kitchens.arrive(S,p,residents);else if(p.shopTrip)Stores.arrive(S,p,route,residents);else if(p.fairTrip)Fairs.arrive(S,p,residents,route);else delete p.parcel;if(p.prayer)Faith.arrive(S,p,soul.remember);if(p.outing)Arts.arrive(S,p,soul.remember)}}else{p.x+=(b.x-p.x)*step/d;p.y+=(b.y-p.y)*step/d}
 }else{
 let o=S.objects.find(a=>a.id===p.target)
 if(o||p.target===-1)produce(p,o,sky)
 else{p.target=null;if(S.dining&&(!live||p.phase!=='sleep')&&Kitchens.visit(S,p,route,residents))continue;if(S.fair&&(!live||p.phase!=='sleep')&&Fairs.visit(S,p,route,sky.hours))continue;if(S.shops&&(!live||p.phase!=='sleep')&&Stores.visit(S,p,route,residents))continue;if(p.summons&&Courts.interview(S,p,route))continue;if((!live||p.phase==='work')&&Urban.construct(S,p,route))continue;if((!live||p.phase==='work')&&Factory.dispatch(S,p,route))continue;if((!live||p.phase==='work'||p.phase==='play')&&Education.visit(S,p,route))continue;if(live)routine(p,p.phase);else if(!visitShop(p,sky.hours>=16?'leisure':'work'))work(p)}
 }
 }}

 function hit(p){return S.objects.slice().sort((a,b)=>b.y-a.y).find(o=>Math.abs(p.x-o.x)<(o.type=='Champ'?21:15)&&p.y>=o.y- (o.type=='Moulin'?42:o.type=='Rocher'?10:27)&&p.y<=o.y+3)}

 function act(selected,p){
 if(!Number.isInteger(selected)||selected<1||selected>9+Civil.plans.length||!Number.isInteger(p?.x)||!Number.isInteger(p?.y))return 'Action invalide.'
 let {x,y}=p;if(x<0||x>=640||y<0||y>=360)return 'Hors de la carte.';let h=elevation(x,y),k=labels[selected]
 if(selected>=7&&selected<=9)return Marine.build(S,selected-7,p,{add,record,soil,reachable,elevation})
 if(selected===5){
 if(x<19||x>620||y<19||y>340||h>12)return 'Choisis le bord de l’eau.'
 if(h< -10){
   if(!(S.stone>0))return 'Extrais de la pierre avec Retirer.'
   S.stone--
 }
 S.fill.push({x,y});raise(p);connections();detours.clear();return}
 if(selected===6){
 let o=hit(p)
 if(!o&&Transit.onBusRoute(S,p))return 'Retire d’abord la ligne de bus dans Mobilitas.'
 if(!o){S.roads=S.roads.filter(a=>distance(a,p)>9);return}
 if(S.inns?.[o.id])return 'Ferme d’abord cet établissement dans Hospitium.'
 if(S.dining?.[o.id])return 'Ferme d’abord cet établissement dans Culina.'
 if(S.shops?.[o.id])return 'Ferme d’abord la boutique dans Emporium.'
 if(Factory.chains.some((r,i)=>S.industry.firms[i]&&(o.type==='Marché'||r.sites.includes(o.type)&&o.type!=='Forêt'&&ofType(o.type).length===1)))return 'Ferme d’abord l’entreprise dans Mercatura.'
 if(o.type==='Chantier'){
  delete S.urban.sites[o.id]
  for(const v of S.people)if(v.builder===o.id){delete v.builder;v.path=[];v.wait=0}
  S.wood+=6
 }
 if(o.type==='Banque'&&(S.people.some(v=>v.loan)||Object.values(S.industry.firms).some(f=>f.partner)))return 'Crédits ou participations en cours.'
 if(o.type==='Maison'&&S.people.some(v=>v.loan?.chain===-1&&v.loan.asset===o.id))return 'Maison sous hypothèque.'
 const refund=Civil.plans.find(t=>t.type===o.type)
 if(refund)S.wood+=Math.floor(refund.wood/2)
 const blocked=Marine.remove(S,o)
 if(blocked)return blocked
 if(o.type==='Rocher'){
   S.stone=(S.stone||0)+3
   record('Granit extrait · +3 pierres')
 }
 if(o.type=='Moulin')return ('Le moulin est protégé.')
 if(o.type==='Maison'&&(S.society?.guilds.some(g=>g.hall===o.id)||S.people.some(v=>v.home===o.id&&(v.lease?.until>day()||v.deed===o.id))))return 'Logement protégé ou siège de guilde.'
 if(o.type=='Maison'&&spaces()-beds(o.id)<S.people.length+(S.reserved||0))return ('Ces habitants ont besoin de leur maison.')
 if(o.type==='Caserne')for(const v of S.people)delete v.guard
 nature.remove(o.type)
 delete S.natura.uses[o.id]
 S.natura.settled=S.natura.settled.filter(id=>id!==o.id)
 S.objects=S.objects.filter(a=>a!==o)
 if(o.type=='Maison'){if(S.domus)delete S.domus[o.id];S.wood+=6;delete S.hamlets[o.id];delete S.urban.zones[o.id];delete S.urban.vacant[o.id];for(const v of S.people)if(v.home===o.id)v.home=availableHouse().id}
 if(o.type=='Champ')S.wood+=3
 return}
 if(h<14)return ('Choisis une zone herbeuse.')
 const site=soil(x,y)
 if(site.type===6)return 'Le sommet est trop escarpé.'
 if(!reachable(p))return 'Relie cette terre au village avec l’outil Terre.'
 if(selected>=10){
   const plan=Civil.plans[selected-10]
   const error=Civil.reason(S,plan)
   if(error)return error
   if(S.objects.some(a=>Math.abs(a.x-x)<(a.type==='Forêt'?17:selected>=37?26:28)&&Math.abs(a.y-y)<(selected>=37?18:21)))return 'Il manque de la place ici.'
   S.wood-=plan.wood;S.stone-=plan.stone
   add(plan.type,x,y)
   record(plan.type+' · Construction terminée !')
   return
 }
 if(selected===4){if(S.roads.every(a=>distance(a,p)>2)){S.roads.push({x,y});}return}
 if(S.objects.some(a=>Math.abs(a.x-x)<(selected==3?8:18)+(a.type=='Forêt'?9:17)&&Math.abs(a.y-y)<(selected==3?13:24)))return ('Il manque de la place ici.')
 let cost=[0,12,6,0][selected]
 if(S.wood<cost)return ('Il manque du bois.')
 S.wood-=cost;let obj=add(k,x,y,selected==3?choose([0,1,3]):0)
 if(selected==3)obj.ready=S.time+142
 else record(k+' · Construction terminée !')
}

 function govern(){
   const a=S.aetas
   for(const t of [Civil.techs[a.affinity],...Civil.techs]){
     if(!Civil.reason(S,t)){research(t.name);break}
   }
   const needHome=S.people.length>=capacity()-1&&S.people.length<Math.min(S.aetas.caps?.population??1000,S.populationLimit>360?S.populationLimit:250)
   const tool=needHome?1:ofType('Champ').length<4?2:0
   const next=[2,0,1,4,5,3,8,7,6,11,10,9,13,12,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30].find(i=>(i<27||Civil.plans.slice(0,27).every(t=>Civil.has(S,t.type)))&&!Civil.has(S,Civil.plans[i].type)&&!Civil.reason(S,Civil.plans[i]))
   if(!tool&&S.religio.origin&&day()%7===0&&S.wood>=44&&S.stone>=14&&!ofType('Temple').length){
    for(let y=80;y<=280;y+=16)for(let x=112;x<=540;x+=16){
     if(!Rescue.build(S,{kind:'temple',x,y},{elevation,reachable,soil,add,record}))return true
    }
   }
   const choice=tool||(next!==undefined?10+next:0)
   if(!choice||S.wood<(choice===1?12:6))return false
   for(const step of [6,2])for(let y=72;y<=292;y+=step)for(let x=112;x<=540;x+=step){
     if(!act(choice,{x,y}))return true
   }
   // Sur une petite île, le village autonome peut dégager une parcelle boisée.
   const forest=ofType('Forêt'),others=S.objects.filter(o=>o.type!=='Forêt')
   if(forest.length<6&&choice<37)return false
   let site,cut=[]
   search:for(let y=52;y<310;y+=3)for(let x=64;x<580;x+=3){
     const p={x,y}
     if(elevation(x,y)<14||!reachable(p)||soil(x,y).type===6)continue
     const civic=choice>=10
     if(others.some(o=>Math.abs(o.x-x)<(choice>=37?26:civic?28:35)&&Math.abs(o.y-y)<(choice>=37?18:civic?21:24)))continue
     const trees=forest.filter(o=>Math.abs(o.x-x)<(civic?17:27)&&Math.abs(o.y-y)<(civic?21:24))
     if(choice>=37&&forest.length-trees.length<5&&trees.length||trees.length>4||site&&trees.length>=cut.length)continue
     site=p;cut=trees
     if(!cut.length)break search
   }
   if(!site)return false
   S.objects=S.objects.filter(o=>!cut.includes(o))
   for(const tree of cut)delete S.natura.uses[tree.id]
   act(choice,site)
   return true
 }
 if(saved){
 S=saved
 S.seed??=41
 S.personId??=0
 for(const p of S.people)p.uid??=++S.personId
 terrain()
 S.fill.forEach(raise)
 connections()
 }else initial()
 S.populationLimit??=360
 S.hamlets??={}
 S.family??={}
 S.tools??=0
 S.crafted??=0
 S.fish??=0
 Marine.init(S,Geography.hash(S.terra?.seed||"Belle-Rive"))
 Civil.init(S,soil)
 const soul=Psyche.connect(S,day,record,Geography.hash)
 for(const p of S.people){identity(p);soul.init(p)}
 for(const child of Object.values(S.family)){
   for(const id of child.parents)if(S.anima[id])S.anima[id].parent=true
 }
 const nature=Ecology.connect(S,{seed:Geography.hash(S.terra?.seed||'Belle-Rive'),day,soil,reachable,walk,add,record,act,distance})
 S.natura.uses??={}
 Factory.init(S)
 Bank.init(S)
 Economy.init(S)
 Urban.init(S)
 Water.init(S)
 Power.init(S)
 Transit.init(S)
 Rescue.init(S)
 Education.init(S);Arts.init(S)
 const assembly=Politics.connect(S,day,record,soul)
 const rooms=Homes.connect(S,{day,pilots,record})
 if(typeof module!=='undefined'||typeof coop!=='undefined'&&!coop){Stores.staff(S,controlled);Kitchens.service(S,controlled);Lodging.staff(S,controlled)}
 Archives.init(S,day())
 return {state:S,residents,beds,welcome:partners=>Lodging.welcome(S,partners,direct),bank:a=>Bank.order(S,a,controlled),industry:a=>Factory.order(S,a,controlled),preview:a=>Urban.plan(S,a,{elevation,reachable,soil}),waterPreview:a=>Water.plan(S,a,{elevation,reachable,soil}),powerPreview:a=>Power.plan(S,a,{elevation,reachable,soil}),transportPreview:a=>Transit.plan(S,a,{walk,reachable,roadAt}),responseMap:k=>Rescue.coverage(S,k,{direct,walk,controlled}),healthPreview:a=>Rescue.plan(S,a,{elevation,reachable,soil}),studyPreview:a=>Education.plan(S,a,{elevation,reachable,soil}),culturePreview:a=>Arts.plan(S,a,{elevation,reachable,soil}),urban:a=>a.op==='historia'?Archives.monument(S,a,{elevation,reachable,soil,add,record}):a.op==='cultura'?Arts.build(S,a,{elevation,reachable,soil,add,record}):a.op==='scientia'?Education.build(S,a,{elevation,reachable,soil,add,record}):a.op==='sanitas'?Rescue.build(S,a,{elevation,reachable,soil,add,record}):a.op==='mobilitas'?Transit.build(S,a,{walk,reachable,roadAt,add,record,direct}):a.op==='energia'?Power.build(S,a,{elevation,reachable,soil,add,record}):a.op==='aqua'?Water.build(S,a,{elevation,reachable,soil,add,record}):a.op==='build'?Urban.build(S,a,{elevation,reachable,soil,add,record}):Urban.order(S,a,record),politics:assembly.action,candidates:assembly.candidates,vote:assembly.vote,control,release,controlled,persona,schedule,add,propose:assembly.propose,policy:nature.policy,capacity,age,research,govern,record,explore:()=>Marine.explore(S,record),tick,act,day,hit,houses,soil,reachable,elevation}
}
if(typeof module!=='undefined')module.exports={createIsland}
