const Exploratio=(()=>{
 const defaults={fog:true,range:0,frequency:20,severity:25,players:null,npc:null}
 const roles=['Explorateur','Cartographe','Navigateur']
 const winds=['N','NE','E','SE','S','SO','O','NO']
 const names=['Île des Brumes','Les Trois Veilles','Anse des Astros','Atoll de Jade','Îlots du Levant','Banc de Nacre','Havre des Pins','Falaises de Sel']
 const relics=['Phare englouti','Observatoire antique','Mosaïque marine','Dolmen des vents']
 const rare=['amber','pearl','coral'],labels=['ambre','perles','corail']
 function valid(r){
  return typeof r?.fog==='boolean'&&['range','frequency','severity','players','npc'].every(k=>{
   const n=r[k]
   if(n===null&&['players','npc'].includes(k))return true
   return Number.isInteger(n)&&n>=0&&n<=(k==='range'?100000:100)
  })
 }
 function limit(r,t,colonies){
  const max=r?.[/^(nation|colony|colonia)-/.test(t.id)?'npc':'players']
  return max!=null&&Object.values(colonies).filter(c=>c.parent===t.id).length>=max
 }
 function coasts(s,nations=[]){
  let seed=0
  for(const c of s.terra?.seed||'Orbis')seed=(seed*31+c.charCodeAt(0))>>>0
  const known=s.maris.survey?.known||[]
  return winds.map((w,i)=>{
   const key='wind-'+i,miles=60+i*55,found=known.includes(key)
   return {key,miles,name:names[(seed+i)%8],label:w+' · '+miles+' milles · '+(found?names[(seed+i)%8]:'Horizon inconnu'),index:i}
  }).concat(nations.map(({id,name},i)=>({key:id,name,miles:100+i*30,label:(known.includes(id)?name:'Voiles inconnues')+' · '+(100+i*30)+' milles',nation:true})))
 }
 function plan(miles,safe,r=defaults){
  const legs=Math.ceil(miles/100)
  return {food:5+legs+(safe?4:0),wood:3+Math.floor(legs/3),duration:15+legs*5+(safe?10:0),risk:safe?Math.floor(r.frequency/2):r.frequency}
 }
 function order(s,a,dest,r=defaults,unavailable=()=>false,random=Math.random){
  const m=s.maris
  if(!s.objects.some(o=>o.type==='Chantier naval'))return 'Construis un chantier naval.'
  if(a.op==='build'){
   if(m.survey)return 'Capitainerie déjà construite.'
   if(s.people.length<16||s.wood<12||s.stone<4)return 'Il faut 16 habitants, 12 bois et 4 pierres.'
   s.wood-=12;s.stone-=4
   m.survey={known:[],journal:[],relics:[]}
   return
  }
  const b=m.survey
  if(a.op!=='sail'||!dest||typeof a.safe!=='boolean'||!b||b.trip||m.expedition)return 'Vérifie le cap et la disponibilité du chantier.'
  if(r.range&&dest.miles>r.range)return 'Cap hors de portée.'
  const q=plan(dest.miles,a.safe,r)
  if(s.food<q.food||s.wood<q.wood)return 'Provisions insuffisantes.'
  const crew=s.people.filter(p=>p.age>=18&&!p.voyaging&&!p.custody&&!p.guard&&!unavailable(p.uid)).slice(0,3)
  if(crew.length<3)return 'Trois adultes disponibles sont nécessaires.'
  s.food-=q.food;s.wood-=q.wood
  const storm=random()*100<q.risk,wreck=storm&&random()*100<r.severity
  const duration=q.duration+(storm?15:0)
  b.trip={...dest,storm,wreck,duration,left:duration,crew:crew.map((p,i)=>{
   p.voyaging=true;p.task=roles[i]
   return {uid:p.uid,name:p.name,role:roles[i]}
  })}
 }
 function tick(s,elapsed,log){
  const b=s.maris.survey,t=b?.trip
  if(!t||(t.left-=elapsed)>0)return
  delete b.trip
  for(const member of t.crew){
   const p=s.people.find(p=>p.uid===member.uid)
   if(p){delete p.voyaging;p.task='Retour au port'}
  }
  let text='Naufrage · équipage secouru, cargaison perdue'
  if(!t.wreck){
   const first=!b.known.includes(t.key)
   if(first)b.known.push(t.key)
   const i=t.index??t.miles,k=i%3,n=t.storm?1:first?3:1
   s[rare[k]]+=n
   text=(t.storm?'Tempête · ':'')+t.name+' · +'+n+' '+labels[k]
   if(first&&t.index!=null&&i%2===1){
    const relic=relics[Math.floor(i/2)%4]
    if(!b.relics.includes(relic)){b.relics.push(relic);text+=' · '+relic}
   }
   if(first&&t.nation)b.contact=t.key
  }
  b.journal.unshift(text);b.journal.length=Math.min(8,b.journal.length)
  log(text)
 }
 return {defaults,valid,limit,coasts,plan,order,tick,winds}
})()
if(typeof module!=='undefined')module.exports=Exploratio
