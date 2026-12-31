const Scientia=(()=>{
 const fields={teaching:'Enseignement',medicine:'Médecine',engineering:'Ingénierie',research:'Recherche'}
 const roles={teaching:'Professeur',medicine:'Médecin',engineering:'Ingénieur',research:'Chercheur',tutor:'Instituteur'}
 const codes=Object.keys(fields)
 const day=s=>1+Math.floor(s.time/50)
 const eligible=p=>!p.voyaging&&!p.legal&&!p.custody&&p.age>=18&&p.age<65&&p.factory==null&&!p.guard&&!p.builder&&p.health>=50
 const degree=k=>typeof k==='string'&&Object.hasOwn(fields,k)
 const label=p=>p.degree?'Diplôme · '+fields[p.degree]:p.course?fields[p.course]+' · '+p.credits+'/6 cours':p.education>=60?'Certificat d’études':p.campus?'École · élève':''
 function init(s){
  s.scientia??={focus:'auto',history:[],events:[]}
 }
 function plan(s,a,{reachable,elevation,soil}){
  const {kind,x,y}=a
  if(kind!=='lab'||!Number.isInteger(x)||!Number.isInteger(y))return {error:'Projet inconnu.'}
  if(s.aetas.age<5||!s.objects.some(o=>o.type==='Université'))return {error:'Université et Empire requis.'}
  if(s.objects.filter(o=>o.type==='Laboratoire').length>=4)return {error:'Quatre laboratoires au maximum.'}
  if(s.wood<18||s.stone<8)return {error:'Il faut 18 bois et 8 pierres.'}
  if(x<16||x>623||y<20||y>349||elevation(x,y)<14||!reachable({x,y})||soil(x,y).type===6||s.objects.some(o=>Math.abs(x-o.x)<32&&Math.abs(y-o.y)<23))return {error:'Choisis une clairière accessible.'}
  return {name:'Laboratoire',wood:18,stone:8}
 }
 function build(s,a,env){
  if(a.kind==='focus'){
   if(s.aetas.age<5||a.value!=='auto'&&!degree(a.value))return 'Filière indisponible.'
   s.scientia.focus=a.value
   return
  }
  const v=plan(s,a,env)
  if(v.error)return v.error
  s.wood-=v.wood;s.stone-=v.stone;env.add(v.name,a.x,a.y);env.record('Ouverture du laboratoire')
 }
 function daily(s,controlled=()=>false,remember=()=>{}){
  const data=s.scientia,d=day(s)
  if(data.history.at(-1)?.day===d)return
  const row={day:d,seats:0,pupils:0,waiting:0,teachers:0,places:0,students:0,graduates:0,posts:0,points:0,up:0,down:0}
  data.history.push(row);if(data.history.length>30)data.history.shift()
  const people=s.people.filter(p=>!p.voyaging)
  const sites=type=>s.objects.filter(o=>o.type===type)
  const schools=sites('École'),university=sites('Université')[0]
  for(const p of people){
   if(p.post&&p.age>=65)remember(p,'retirement',roles[p.post])
   if(!p.post)delete p.lastPost
   else p.lastPost=p.post
   delete p.post;delete p.campus;delete p.workplace;delete p.attended
  }
  if(s.aetas.age<2)return
  const pool=people.filter(p=>eligible(p)&&!controlled(p.uid)).sort((a,b)=>b.education-a.education||b.skill-a.skill||a.uid-b.uid)
  function assign(p,role,o){
   p.post=role;p.workplace=o.id;row.posts++
   if(p.lastPost!==role&&role!=='tutor')remember(p,'appointment',roles[role])
  }
  function recruit(role,o,limit){
   const ranked=pool.filter(p=>!p.post&&p.degree===role&&(role!=='medicine'||p.health>=55)).slice(0,limit)
   for(const p of ranked)assign(p,role,o)
   return ranked.length
  }
  for(const o of sites('Hôpital'))recruit('medicine',o,2)
  for(const o of [...sites('Forge'),...sites('Moulin')]){
   if(recruit('engineering',o,1)&&s.tools<8)s.tools++
  }
  for(const o of sites('Laboratoire')){
   const n=recruit('research',o,2)
   row.points+=n*(s.energy.off.includes(o.id)?1:4)
  }
  s.aetas.points+=row.points
  // Les instituteurs assurent la première rentrée avant les premiers diplômes.
  const tutors=pool.filter(p=>!p.course).sort((a,b)=>Number(!!a.degree)-Number(!!b.degree)||Number(a.lastPost==='tutor')-Number(b.lastPost==='tutor')||b.education-a.education)
  function staff(o){
   const n=recruit('teaching',o,2)
   if(n)return n
   const substitute=tutors.find(p=>!p.post)
   if(!substitute)return 0
   assign(substitute,'tutor',o)
   return 1
  }
  if(university)row.places=staff(university)*10
  const classes=schools.map(o=>{
   const n=staff(o)
   row.seats+=n*24
   return {o,free:n*24}
  })
  row.teachers=pool.filter(p=>p.post==='teaching'||p.post==='tutor').length
  const homes=new Map(sites('Maison').map(h=>[h.id,h]))
  const candidates=people.filter(p=>!p.post&&p.age>=6&&p.age<65&&!controlled(p.uid)&&p.factory==null&&!p.builder&&!p.guard)
  const queue=candidates.filter(p=>p.education<60||(!university&&p.education<100&&!p.course&&!p.degree)).sort((a,b)=>Number(a.age>=16)-Number(b.age>=16)||(b.schoolWait||0)-(a.schoolWait||0)||a.uid-b.uid)
  for(const p of queue){
   const h=homes.get(p.home)
   if(!h)continue
   const dist=c=>Math.hypot(c.o.x-h.x,c.o.y-h.y)
   const site=classes.filter(c=>c.free&&dist(c)<=130).sort((a,b)=>dist(a)-dist(b))[0]
   if(!site){row.waiting++;p.schoolWait=(p.schoolWait||0)+1;continue}
   site.free--;p.campus=site.o.id;row.pupils++;delete p.schoolWait
   const before=p.education
   p.education=Math.min(100,before+(p.age<16?8:3)+(s.aetas.known.includes('Instruction publique')?3:0)+(university?2:0))
   if(p.age>=16&&Math.floor(before/25)<Math.floor(p.education/25))p.skill++
   if(before<60&&p.education>=60)remember(p,'diploma','Certificat d’études')
  }
  const counts=Object.fromEntries(codes.map(k=>[k,0]))
  for(const p of people)if(p.degree||p.course)counts[p.degree||p.course]++
  const applicants=candidates.filter(p=>!p.campus&&p.education>=60&&p.age>=16&&!p.degree)
   .sort((a,b)=>(b.credits||0)-(a.credits||0)||b.education-a.education||a.uid-b.uid)
  for(const p of applicants.slice(0,row.places)){
   p.campus=university.id;row.students++
   if(!p.course){
    p.course=data.focus==='auto'?codes.slice().sort((a,b)=>counts[a]-counts[b])[0]:data.focus
    counts[p.course]++;p.credits=0
    remember(p,'enrol',fields[p.course])
   }
   p.education=Math.min(100,p.education+7)
   if(++p.credits===6){
    p.degree=p.course;delete p.course;delete p.credits;p.skill+=2;row.graduates++
    remember(p,'diploma',fields[p.degree])
    data.events.unshift([d,p.name,fields[p.degree],p.uid])
    data.events.length=Math.min(12,data.events.length)
   }
  }
  row.waiting+=Math.max(0,applicants.length-row.places)
 }
 function report(s,standing){
  const row=s.scientia.history.at(-1)
  if(!row||row.closed)return
  row.closed=true
  let sum=0,count=0
  for(const p of s.people)if(!p.voyaging&&p.age>=18){
   const level=standing(p)
   if(p.socialLevel!=null){
    if(level>p.socialLevel)row.up++
    if(level<p.socialLevel)row.down++
   }
   p.socialLevel=level
   if(p.degree&&p.salary){sum+=p.salary;count++}
  }
  row.pay=count?Math.round(sum*10/count)/10:0
 }
 function visit(s,p,route){
  const id=p.campus||p.workplace
  if(!id||p.attended||p.hunger>=95||p.health<40)return false
  const o=s.objects.find(o=>o.id===id)
  if(!o)return false
  if(Math.hypot(o.x-p.x,o.y-p.y)>5){
   p.path=route(p,o);p.task='En route · '+o.type
   return !!p.path.length
  }
  p.attended=true;p.wait=3
  p.task=p.campus?'Suit un cours':roles[p.post]+' · '+o.type
  return true
 }
 return {fields,roles,degree,label,init,plan,build,daily,report,visit}
})()
if(typeof module!=='undefined')module.exports=Scientia
