const Almanac=(()=>{
 const dialog=$('nature')
 let last,seen=0
 const label=a=>a.domestic?'Mouflon domestiqué':a.species
 function inspectAnimal(a){
  const age=day()-a.born
  panel(label(a),'<b>'+age+' jour'+(age===1?'':'s')+'</b><p>'+(a.domestic?'Vit à la bergerie.':a.to?'En route vers un pâturage.':'Broute dans la prairie.')+'</p><button id="herdInfo">Ouvrir Natura</button>')
  $('herdInfo').onclick=open
 }
 function panorama(k){
  const previous=c
  c=$('habitat').getContext('2d')
  r(0,0,310,62,['#98dfed','#75ceed','#ffcd88','#bbd8ed'][k])
  oval(231,18,11,11,'#fff6b8')
  for(const x of [25,131,271]){
   oval(x,12,17,3,'#fff8df');oval(x+3,10,8,4,'#fff8df')
  }
  for(let x=0;x<310;x++){
   r(x,26+7*sin(x/25),1,45,'#578677')
   r(x,33+4*cos(x/23),1,37,['#6ea744','#a1b040','#b57335','#9bbdc3'][k])
   r(x,45+5*sin(x/34),1,25,['#acd850','#cbda57','#edaa46','#eff8ef'][k])
  }
  for(const x of [4,20,37,93,105,183,196,275,296,310])tree(x,44+round(sin(x)*3),k===2?2:x%2)
  civic({type:'Bergerie',x:158,y:45})
  fauna({species:'Cerf',dir:1,x:58,y:53},0)
  fauna({species:'Cerf',dir:-1,x:78,y:57,born:1},0)
  fauna({species:'Mouflon',dir:-1,x:223,y:48},0)
  fauna({species:'Mouflon',dir:1,x:246,y:53},0)
  c=previous
 }
 function open(){
  select(0);last=null;dialog.showModal();dialog.scrollTop=0;update()
 }
 const groups=[['Cerfs',a=>a.species==='Cerf'],['Mouflons',a=>!a.domestic&&a.species==='Mouflon'],['Élevage',a=>a.domestic]]
 for(const [,match] of groups){
  const b=document.createElement('button')
  b.onclick=()=>{
   const herd=S.natura.animals.filter(match)
   if(!herd.length)return
   const a=herd[seen++%herd.length]
   dialog.close();camX=a.x;camY=a.y;z=2.7;resize();toast(label(a)+' · '+(day()-a.born)+' j')
  }
  $('herds').append(b)
 }
 const plans=Aetas.plans.filter(t=>['Bergerie','Pépinière'].includes(t.type))
 for(const t of plans){
  const b=document.createElement('button')
  b.onclick=()=>{dialog.close();select(10+Aetas.plans.indexOf(t))}
  $('nursery').append(b)
 }
 $('autonomy').onclick=()=>{
  const enabled=!S.natura.families
  if(coop)online.enqueue({command:'families',enabled})
  else island.policy(enabled)
  update()
 }
 $('natureExit').onclick=()=>dialog.close()
 function update(){
  if(!dialog.open)return
  const n=S.natura,k=Natura.season(S),sky=Terra.sky(S)
  const locked=coop&&(Ocean.readonly||accounts.user?.role==='visitor')
  const key=JSON.stringify([day(),Math.floor(sky.hours),S.uid,S.objects.length,S.wood,S.stone,n.families,locked,n.history])
  if(key===last)return
  last=key
  panorama(k)
  $('natureTitle').textContent='Natura · '+Natura.seasons[k]
  $('weatherNow').textContent='Jour '+day()+' · '+Math.floor(sky.hours)+' h · '+sky.weather+' · '+((day()-1)%6+1)+'/6 de la saison · Tendance demain, '+Terra.sky({time:S.time+50,terra:S.terra}).weather.toLowerCase()
  $('seasonTrack').innerHTML=Natura.seasons.map((name,i)=>'<span class="'+(k===i?'current':'')+'">'+name+'</span>').join('')
  $('seasonNote').textContent=Natura.notes[k]+' La pluie accélère la repousse du blé.'
  $('natureAlert').textContent=n.event?n.event.name+' · '+n.event.detail:''
  groups.forEach(([name,match],i)=>{
    const b=$('herds').children[i],count=n.animals.filter(match).length
    b.disabled=!count;b.textContent=name+' · '+count+(count?' ↗':'')
    b.title='Repérer un animal sur la carte'
  })
  const trees=S.objects.filter(o=>o.type==='Forêt')
  $('woodlands').textContent=trees.length+' arbres, dont '+trees.filter(o=>o.ready-S.time>42).length+' en repousse. La bergerie domestique deux mouflons et fournit du lait. La pépinière accélère le reboisement.'
  plans.forEach((t,i)=>{
    const b=$('nursery').children[i],reason=Aetas.reason(S,t)
    b.textContent=t.type+' · '+(reason||t.wood+' bois · '+t.stone+' pierres')
    b.disabled=!!locked||!!reason
  })
  $('pioneers').textContent=n.settled.length+'/3 maisons fondées. Dès le jour 12, un couple peut bâtir en forêt pour 12 bois si le village compte au moins 15 habitants, 60 bois et 70 % de bonheur.'
  $('autonomy').textContent=locked?'Observation uniquement':n.families?'Suspendre les installations':'Autoriser les installations'
  $('autonomy').disabled=!!locked
  $('natureLog').replaceChildren()
  for(const line of n.history){
   const p=document.createElement('p');p.textContent=line;$('natureLog').append(p)
  }
 }
 return {open,update,inspectAnimal,get active(){return dialog.open}}
})()
