const Diary=(()=>{
 const dialog=$('anima')
 let id,key
 function portrait(p){
  const prev=c
  c=$('portrait').getContext('2d')
  r(0,0,32,32,'#7cd6df')
  oval(25,6,4,4,'#ffe992');oval(5,8,7,1,'#fffae0')
  oval(26,23,20,10,'#629746')
  oval(7,29,30,11,'#99c957')
  r(0,28,32,4,'#e6b062');r(4,24,2,1,'#fffada');r(28,25,2,1,'#ff6953')
  human(16,28,p.id,0,p.age<16,p.look)
  c=prev
 }
 function update(){
  if(!dialog.open)return
  const p=S.people.find(v=>v.uid===id),m=S.anima[id]
  if(!p||!m){dialog.close();return}
  $('reflection').textContent='« '+Anima.thought(p,m)+' »'
  const stamp=JSON.stringify([p.uid,p.id,day(),p.job,p.home,p.skill,m])
  if(key===stamp)return
  key=stamp
  portrait(p)
  $('lifeName').textContent=p.name+' · '+p.age+(p.age===1?' an':' ans')
  $('lifeRole').textContent=p.job+(p.age>=16?' · Niveau '+(1+Math.floor(p.skill/3)):'')+' · '+p.joy+' % de bonheur · '+p.coins+' pièces'+(S.civitas.chief===id?' · Chef du village':S.civitas.council.includes(id)?' · Conseil':'')
  $('traits').replaceChildren()
  for(const name of m.traits){
   const el=document.createElement('span')
   el.textContent=name
   $('traits').append(el)
  }
  $('aspire').textContent='Rêve · '+Anima.dreams[m.dream]+(m.achieved?' ✓ au jour '+m.achieved:'')+'   ·   Métier préféré · '+m.wish
  const children=Object.values(S.family).filter(v=>v.parents.includes(id)).length
  $('relations').textContent=[S.hamlets[p.home]?.name||$('islandName').textContent,p.partner?'En couple avec '+S.family[p.partner].name:'',children?children+(children===1?' enfant':' enfants'):''].filter(Boolean).join(' · ')
  $('memoirs').replaceChildren()
  for(const [d,event,value] of m.history){
   const row=document.createElement('div'),date=document.createElement('b')
   date.textContent='Jour '+d
   const verb=Anima.texts[event]
   const elide=verb.endsWith(' de')&&/^[aeiouyéèêëàâîïôùû]/i.test(value)
   const gap=['change','danger','goal'].includes(event)?' · ':' '
   row.append(date,elide?verb.slice(0,-1)+'’'+value:verb+(value?gap+value:''))
   $('memoirs').append(row)
  }
 }
 function open(uid){
  id=uid;key=null
  if(!dialog.open)dialog.showModal()
  update();$('memoirs').scrollTop=0;dialog.scrollTop=0
 }
 function step(delta){
  const i=S.people.findIndex(p=>p.uid===id)
  const next=S.people[(i+delta+S.people.length)%S.people.length]
  if(next){profile(next.uid);open(next.uid)}
 }
 $('leaveLife').onclick=()=>dialog.close()
 $('prevLife').onclick=()=>step(-1)
 $('nextLife').onclick=()=>step(1)
 $('trace').onclick=()=>{dialog.close();profile(id);locate()}
 return {open,update,get active(){return dialog.open}}
})()
