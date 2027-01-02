const Historia=(()=>{
 const categories={family:'Famille',era:'Fondations et âges',discovery:'Découvertes',people:'Figures et population',pact:'Diplomatie',war:'Conflits',stone:'Monuments'}
 function category(text){
  if(/fondé |^Fondation |Nouvel âge|^Indépendance/i.test(text))return 'era'
  if(/découverte|^Ouverture du laboratoire|^Expédition/i.test(text))return 'discovery'
  if(/prend la tête|se présente ·|^Cap de |^Élection|^Révolte/i.test(text))return 'people'
  if(/^(Militia|Raid|Pirates|Convoi protégé|Rivalité territoriale)/i.test(text))return 'war'
  if(/^(Foedus|Alliance|Fin d’une alliance|Traité|Pacte|Accord|Rupture|Frontière)/i.test(text))return 'pact'
 }
 function remember(s,day,text,type=category(text),peer){
  const h=s.historia
  if(!h||!type)return
  const last=h.events.at(-1)
  if(last?.day===day&&last.text===text&&last.peer===peer)return
  h.events.push({id:++h.seq,day,text,type,...(peer?{peer}:{})})
  if(h.events.length>240){
   const i=h.events.findIndex(e=>e.type!=='era'&&e.type!=='discovery')
   h.events.splice(i<0?1:i,1)
  }
 }
 function figure(s,id,day,role){
  const h=s.historia
  if(!s.family[id]||h.figures.some(f=>f.id===id&&f.day===day&&f.role===role))return
  h.figures.push({id,day,role})
  if(h.figures.length>120)h.figures.shift()
 }
 function sample(s,day,demography){
  const h=s.historia
  const row=s.bank.history[0]
  const point={day,total:s.people.length,treasury:s.civitas.treasury,food:s.food}
  if(demography)point.demography=demography
  if(row?.day===day)Object.assign(point,{money:row.money,gdp:row.gdp})
  if(h.rows.at(-1)?.day===day)Object.assign(h.rows.at(-1),point)
  else h.rows.push(point)
  if(h.rows.length>180)h.rows.shift()
  const e=s.civitas.election
  if(e?.day===day&&s.civitas.chief)figure(s,s.civitas.chief,day,'Élection')
  for(const p of s.people)if(!s.family[p.uid]?.origin&&s.anima[p.uid]?.achieved===day&&s.anima[p.uid].dream===0){
   figure(s,p.uid,day,'Maîtrise · '+p.job)
   remember(s,day,p.name+' réalise son rêve de maîtrise · '+p.job,'people')
  }
 }
 function init(s,day){
  if(s.historia)return
  const h=s.historia={seq:0,events:[],figures:[],rows:[],since:day}
  const rows=new Map()
  for(const {day,total} of s.urban.census)rows.set(day,{day,total})
  for(const {day,gdp,money} of s.bank.history)rows.set(day,{...rows.get(day),day,gdp,money})
  h.rows=[...rows.values()].sort((a,b)=>a.day-b.day).slice(-180)
  const records=[]
  for(const [d,text] of s.civitas.history||[]){
   if(typeof text==='string'&&Number.isInteger(d)&&d>0&&d<=day&&category(text))records.push({day:d,text})
  }
  for(const line of s.logs.slice().reverse()){
   const m=/^Jour (\d+) · (.+)$/.exec(line)
   if(m&&Number(m[1])>0&&Number(m[1])<=day)records.push({day:Number(m[1]),text:m[2].startsWith('Huit habitants ont fondé')?'Huit habitants ont fondé le village.':m[2]})
  }
  const seen=new Set()
  for(const row of records.sort((a,b)=>a.day-b.day)){
   const key=row.day+'/'+row.text
   if(!seen.has(key))remember(s,row.day,row.text)
   seen.add(key)
  }
  if(day>1)remember(s,day,'Ouverture des archives · '+s.people.length+' habitants · '+s.aetas.known.length+' recherches acquises','era')
  const e=s.civitas.election
  if(e?.results?.length)figure(s,e.results[0].id,e.day,'Élection')
  for(const [id,m] of Object.entries(s.anima)){
   if(s.family[id]?.origin)continue
   for(const [d,kind] of m.history||[])if(kind==='elected'&&d<=day)figure(s,Number(id),d,'Élection')
   if(m.dream===0&&m.achieved&&m.achieved<day)figure(s,Number(id),m.achieved,'Maîtrise')
  }
  h.figures.sort((a,b)=>a.day-b.day)
  sample(s,day)
 }
 function relatives(s,id){
  const family=s.family,parents=family[id]?.parents||[]
  const children=Object.keys(family).map(Number).filter(k=>family[k].parents.includes(id))
  const ancestors=new Set([id])
  for(const key of ancestors)for(const parent of family[key]?.parents||[])ancestors.add(parent)
  const dynasty=[...new Set(s.historia.figures.filter(f=>f.role==='Élection'&&ancestors.has(f.id)).map(f=>f.id))]
  return {parents,children,dynasty}
 }
 function monument(s,a,{add,elevation,soil,reachable,record}){
  const e=s.historia.events.find(v=>v.id===a.event)
  if(!e||e.type==='stone')return 'Événement indisponible.'
  const stones=s.objects.filter(v=>v.type==='Stèle')
  if(stones.length>=6||stones.some(v=>v.event===e.id))return 'Six stèles maximum, une par événement.'
  if(s.stone<4||s.wood<2)return 'Prévois 4 pierres et 2 bois.'
  const {x,y}=a
  if(!Number.isFinite(x)||!Number.isFinite(y)||x<20||x>620||y<30||y>340||elevation(x,y)<14||soil(x,y).type===6||!reachable({x,y}))return 'Choisis une clairière accessible.'
  if(s.objects.some(o=>Math.abs(o.x-x)<21&&Math.abs(o.y-y)<18))return 'Il manque de la place ici.'
  s.stone-=4;s.wood-=2
  Object.assign(add('Stèle',x,y),{event:e.id,inscription:e.text+(e.peer?' · '+e.peer:''),when:e.day})
  record('Stèle élevée en mémoire du jour '+e.day,'stone')
 }
 return {categories,init,sample,remember,relatives,monument}
})()
if(typeof module!=='undefined')module.exports=Historia
