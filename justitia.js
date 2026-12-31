const Justitia=(()=>{
 const codes={
  repair:{name:'Réparation',fine:3,days:0,help:2},
  balance:{name:'Équilibre',fine:5,days:1,help:1},
  strict:{name:'Fermeté',fine:8,days:2,help:0}
 }
 const day=s=>1+Math.floor(s.time/50)
 const sites=(s,type)=>s.objects.filter(o=>o.type===type&&!s.energy.off.includes(o.id))
 const zone=(s,id)=>s.urban.zones[id]||'residential'
 const pending=f=>!f.closed
 const locked=(s,uid)=>s.justice.cases.some(f=>pending(f)&&f.uid===uid)
 function init(s){
  s.justice??={code:'balance',seq:0,cases:[],history:[],log:[]}
 }
 function order(s,a){
  if(s.aetas.age<3||typeof a.value!=='string'||!Object.hasOwn(codes,a.value))return 'Code pénal indisponible.'
  s.justice.code=a.value
 }
 function log(s,text){
  const list=s.justice.log
  list.unshift('J'+day(s)+' · '+text);list.length=Math.min(10,list.length)
 }
 function open(s,target,type='Vol',official=null){
  const j=s.justice
  const f={id:++j.seq,day:day(s),type,home:target.id,zone:zone(s,target.id),code:j.code,status:'Enquête'}
  if(official)f.official=official.uid
  j.cases.unshift(f)
  return f.id
 }
 function close(s,f,status){
  const p=s.people.find(v=>v.summons===f.id)
  if(p)delete p.summons
  f.status=status;f.closed=day(s)
  log(s,'Dossier '+f.id+' · '+status)
 }
 function investigate(s,id,seconds){
  const f=s.justice.cases.find(v=>v.id===id)
  if(!f||f.closed||f.uid)return
  if(seconds>8)return close(s,f,'Sans suite · intervention tardive')
  const adults=s.people.filter(p=>p.age>=18&&!p.voyaging&&!p.custody&&!p.rehab&&!p.guard&&!p.legal&&!locked(s,p.uid))
  const suspects=adults.filter(p=>p.home!==f.home&&p.uid!==s.civitas.chief)
  const p=f.official?adults.find(p=>p.uid===f.official):suspects[(f.day*13+f.id)%suspects.length]
  if(!p)return close(s,f,'Sans suspect')
  const witnesses=s.people.filter(v=>v.home===f.home&&!v.voyaging&&v.age>=18).length
  f.witnesses=witnesses;f.delay=Math.round(seconds*10)/10
  f.proof=Number(seconds<=6)+Number(seconds<=3)+Number(witnesses>=2)+Number(!!f.official)
  if(!f.proof)return close(s,f,'Indices insuffisants')
  p.summons=f.id
  f.uid=p.uid;f.name=p.name;f.status='Interpellation';f.hearing=day(s)+1
  log(s,'Interpellation · '+p.name+' · '+f.type)
 }
 function pressure(s,people){
  const n=Math.max(1,people.length)
  return Math.min(100,Math.round(100*people.filter(p=>p.unemployed||p.hunger>=95||p.joy<40).length/n))
 }
 function report(s,homes,people,env){
  const d=day(s),risk=pressure(s,people)
  const official=s.people.find(p=>p.uid===s.civitas.chief&&!p.voyaging&&!p.custody&&!p.legal&&!p.guard&&!locked(s,p.uid))
  const scandal=d%11===0&&official&&s.civitas.treasury>=30&&(s.civitas.trust<60||s.civitas.treasury>=people.length*5)
  if(!scandal&&d%3!==0&&!(risk>=30&&d%3===1))return
  const stressed=new Set(people.filter(p=>p.unemployed||p.hunger>=95||p.joy<40).map(p=>p.home))
  const pool=homes.filter(h=>stressed.has(h.id))
  const options=pool.length&&d%3!==0?pool:homes
  const target=scandal&&homes.find(h=>h.id===official.home)||options[(d*17+7)%options.length]
  if(scandal){
   s.civitas.trust=Math.max(0,s.civitas.trust-8)
   log(s,'Scandale · soupçon de corruption à la mairie')
   env.record?.('Scandale municipal · ouverture d’une enquête')
  }
  return {target,id:open(s,target,scandal?'Corruption':'Vol',scandal?official:null)}
 }
 function release(s,p,remember){
  delete p.custody
  p.rehab=day(s)+3;p.task='Retour au village';p.wait=0
  log(s,p.name+' · début de réinsertion')
  remember(p,'release')
 }
 function judge(s,f,p,team,controlled,remember){
  f.judge=team.judge.name;f.lawyer=team.lawyer.name
  // La défense peut contester une identification sans témoin indépendant.
  f.challenged=!f.official&&f.witnesses<2&&team.lawyer.education>=60
  if(f.proof-Number(f.challenged)<2)return close(s,f,'Relaxe')
  const law=codes[f.code],repeat=!!p.convictions
  const jail=sites(s,'Prison').find(o=>s.people.filter(v=>v.custody?.site===o.id).length<6)
  const days=jail&&!controlled(p.uid)&&(repeat||f.official||f.code==='strict')?law.days:0
  const fine=Math.max(0,Math.min(law.fine,Math.floor(p.coins||0)-2))
  p.coins-=fine;s.civitas.treasury+=fine
  f.fine=fine;f.days=days;p.convictions=(p.convictions||0)+1
  const entry={day:day(s),type:f.type,fine,days}
  ;(p.record??=[]).unshift(entry);p.record.length=Math.min(p.record.length,8)
  remember(p,'sentence',f.type)
  if(f.official){
   s.justice.scandalUntil=day(s)+3
   if(s.civitas.chief===p.uid)s.civitas.next=Math.min(s.civitas.next,day(s)+1)
  }
  if(days){
   p.custody={site:jail.id,until:day(s)+days}
   p.x=jail.x;p.y=jail.y;p.path=[];p.target=null;p.task='En détention'
   delete p.outing
  }else p.rehab=day(s)+3
  p.training=law.help
  close(s,f,'Condamnation · '+fine+' pièces'+(days?' · '+days+' j de prison':''))
 }
 function interview(s,p,route){
  if(!p.summons||p.questioned===p.summons)return false
  const station=s.objects.find(o=>o.type==='Commissariat')
  if(!station)return false
  p.path=route(p,station);p.questioned=p.summons
  p.task='Interpellation · audition au commissariat'
  return true
 }
 function daily(s,controlled=()=>false,remember=()=>{}){
  const j=s.justice,d=day(s)
  if(j.last===d)return
  j.last=d
  for(const p of s.people){
   delete p.legal;delete p.court
   if(p.custody&&(d>=p.custody.until||!s.objects.some(o=>o.id===p.custody.site)))release(s,p,remember)
   if(p.rehab&&d>=p.rehab){
    p.skill+=p.training||0;p.joy=Math.min(100,p.joy+4)
    delete p.rehab;delete p.training
    log(s,p.name+' · réinsertion terminée')
   }
  }
  if(s.aetas.age<3&&!j.cases.length)return
  const pool=s.people.filter(p=>p.age>=18&&p.age<65&&!p.voyaging&&!p.custody&&!p.guard&&!p.builder&&!controlled(p.uid)&&p.health>=50&&p.uid!==s.civitas.chief&&!locked(s,p.uid)&&p.factory==null)
   .sort((a,b)=>b.education-a.education||b.skill-a.skill||a.uid-b.uid)
  const teams=[]
  for(const o of sites(s,'Tribunal')){
   if(pool.length<2)break
   const judge=pool.shift(),lawyer=pool.shift()
   judge.legal='Juge';lawyer.legal='Avocat';judge.court=lawyer.court=o.id
   teams.push({judge,lawyer})
  }
  for(const f of j.cases.slice().reverse()){
   if(f.closed)continue
   if(d-f.day>7){close(s,f,'Prescription');continue}
   if(!f.uid||d<f.hearing)continue
   const p=s.people.find(v=>v.uid===f.uid&&!v.voyaging)
   if(!p){close(s,f,'Personne absente');continue}
   if(!teams.length){f.status='En attente du tribunal';continue}
   judge(s,f,p,teams.shift(),controlled,remember)
  }
  j.cases=j.cases.filter(f=>d-f.day<30)
 }
 function summary(s){
  const j=s.justice,d=day(s)
  if(j.scandalUntil>d)s.civitas.trust=Math.max(0,s.civitas.trust-12)
  if(s.aetas.age<3||j.history.at(-1)?.day===d)return
  j.history.push({day:d,pressure:pressure(s,s.people.filter(p=>!p.voyaging)),crime:j.cases.filter(f=>f.day===d).length,verdicts:j.cases.filter(f=>f.closed===d&&f.judge).length})
  if(j.history.length>30)j.history.shift()
 }
 return {init,codes,order,interview,open,investigate,report,daily,summary,locked,sites}
})()
if(typeof module!=='undefined')module.exports=Justitia
