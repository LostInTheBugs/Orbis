const Religio=(()=>{
 const paths={
  dawn:{name:'Veilleurs de l’Aube',law:'school',festival:'Nuit des étoiles',color:'#7054a0'},
  tide:{name:'Voie des Marées',law:'care',festival:'Fête des eaux',color:'#226c91'},
  grove:{name:'Cercle des Racines',law:'bread',festival:'Fête des semences',color:'#357255'},
  ember:{name:'Gardiens de la Braise',law:'works',festival:'Veillée des forges',color:'#ad4931'}
 }
 const kinds=Object.keys(paths)
 const day=s=>1+Math.floor(s.time/50)
 const valid=k=>typeof k==='string'&&Object.hasOwn(paths,k)
 const label=p=>paths[p.faith]?.name||'Sans croyance'
 const rank=o=>o.devotion>=60?3:o.devotion>=20?2:1
 const sites=s=>s.objects.filter(o=>o.type==='Temple'&&!s.energy.off.includes(o.id))
 const free=p=>!p.custody&&!p.voyaging
 function init(s){
  s.religio??={policy:'open',history:[],events:[],known:[]}
 }
 function note(s,text){
  const list=s.religio.events
  list.unshift('J'+day(s)+' · '+text);list.length=Math.min(8,list.length)
 }
 function learn(s,k){
  if(!valid(k)||s.religio.known.includes(k))return
  s.religio.known.push(k);note(s,'Nouvelle tradition · '+paths[k].name)
 }
 function followers(s,k){return s.people.filter(p=>free(p)&&p.faith===k)}
 function order(s,a,env){
  const v=s.religio
  if(s.aetas.age<2)return 'Bourg requis.'
  if(a.kind==='belief'){
   if(!['open','secular'].includes(a.value))return 'Règle inconnue.'
   v.policy=a.value;return
  }
  if(a.kind!=='rite'||!valid(a.value)||!v.known.includes(a.value))return 'Tradition inconnue.'
  if(v.policy!=='open'||v.feast?.day===day(s)||s.civitas.treasury<10)return 'Célébration indisponible.'
  const site=sites(s).find(o=>o.faith===a.value)
  if(!site)return 'Temple alimenté requis.'
  s.civitas.treasury-=10
  v.feast={day:day(s),site:site.id}
  for(const p of followers(s,a.value))p.joy=Math.min(100,p.joy+5)
  const text=paths[a.value].festival
  env.record(text);note(s,text)
 }
 function daily(s,controlled=()=>false){
  const v=s.religio,d=day(s)
  if(v.last===d)return
  v.last=d
  for(const p of s.people){delete p.spiritual;delete p.shrine}
  if(s.aetas.age<2)return
  const people=s.people.filter(free)
  const adults=people.filter(p=>p.age>=18)
  if(!v.origin&&adults.length>=3){
   const seed=Array.from(String(s.terra?.seed||'Orbis')).reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,0)
   v.origin=kinds[(seed+adults.length)%kinds.length]
   learn(s,v.origin)
  }
  for(const p of adults){
   if(p.faith)learn(s,p.faith)
   if(!p.faith&&p.faith!==null){
    const traits=s.anima[p.uid]?.traits||[]
    p.faith=(p.uid%5===0||traits.includes('Solitude')&&p.uid%2===0)?null:v.origin
   }
  }
  const temples=sites(s)
  const pool=adults.filter(p=>p.age<65&&p.health>=50&&!p.guard&&!p.post&&!p.campus&&!p.builder&&!p.legal&&!p.artist&&p.factory==null&&!controlled(p.uid))
  for(const o of temples){
   const p=pool.find(p=>!p.spiritual&&p.faith===o.faith)
   if(!p)continue
   p.spiritual='Prêtre';p.shrine=o.id
   const before=rank(o)
   o.devotion=(o.devotion||0)+1
   if(rank(o)>before)note(s,'Temple agrandi · '+paths[o.faith].name+' · niveau '+rank(o))
  }
  const school=s.objects.find(o=>['École','Université'].includes(o.type))
  const thinker=school&&pool.filter(p=>!p.spiritual).sort((a,b)=>b.education-a.education)[0]
  if(thinker){thinker.spiritual='Philosophe';thinker.shrine=school.id;s.aetas.points++}
  const counts=Object.fromEntries(kinds.map(k=>[k,followers(s,k).length]))
  v.history.push({day:d,counts,total:people.length,pilgrims:0})
  if(v.history.length>30)v.history.shift()
 }
 function visit(s,p,route){
  if(!p.faith||p.prayed===day(s)||!free(p)||p.hunger>=95)return false
  const v=s.religio,feast=v.feast?.day===day(s)
  if(!feast&&(p.uid+day(s))%4)return false
  const o=sites(s).find(o=>o.faith===p.faith)
  if(!o)return false
  p.prayed=day(s);p.path=route(p,o)
  if(!p.path.length)return false
  p.prayer=o.id;p.task='Se rend au temple · '+label(p)
  return true
 }
 function arrive(s,p,remember){
  const o=sites(s).find(o=>o.id===p.prayer)
  delete p.prayer
  if(p.prayed!==day(s)||!o||o.faith!==p.faith||Math.hypot(p.x-o.x,p.y-o.y)>5)return
  p.joy=Math.min(100,p.joy+rank(o))
  p.task='Se recueille · '+label(p)
  if(s.religio.feast?.day===day(s)&&s.religio.feast.site===o.id)remember(p,'rite',paths[o.faith].festival)
 }
 function exchange(s,partners){
  const v=s.religio,row=v.history.at(-1),d=day(s)
  if(!row||row.day!==d||v.exchange===d||!s.objects.some(o=>o.type==='Port'))return
  v.exchange=d
  const temples=sites(s)
  for(const b of partners){
   const source=b.game.state
   if(!source.religio?.origin||!source.objects.some(o=>o.type==='Port'))continue
   const k=source.religio.origin
   learn(s,k)
   const site=temples.find(o=>o.faith===k)
   if(!site)continue
   const n=Math.min(4*rank(site),Math.floor(followers(source,k).length/4),24-row.pilgrims)
   if(n<1)continue
   row.pilgrims+=n
   if(d%4===0){
    const p=s.people.find(p=>free(p)&&p.age>=18&&!p.spiritual&&p.faith&&p.faith!==k&&s.anima[p.uid]?.traits.includes('Curiosité')&&p.converted==null)
    if(p){row.counts[p.faith]=Math.max(0,row.counts[p.faith]-1);row.counts[k]++;p.faith=k;p.converted=d;note(s,p.name+' rejoint '+label(p))}
   }
   if(row.pilgrims>=24)break
  }
  if(row.pilgrims)note(s,row.pilgrims+' pèlerins accueillis au port')
 }
 return {init,paths,kinds,label,valid,rank,sites,order,daily,visit,arrive,exchange}
})()
if(typeof module!=='undefined')module.exports=Religio
