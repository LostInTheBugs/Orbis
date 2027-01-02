const FairView=(()=>{
 const N=Nundinae,O=Officina,inks=['#c34638','#197676','#e79827','#814671']
 let stamp,stockId,color,margin
 function places(s){
  const f=s.fair
  if(!f)return []
  const list=f.stalls.length?f.stalls:[{color:1}]
  return f.points.slice(0,list.length).map((pt,i)=>({...pt,kiosk:list[i],guest:i===0&&f.guest}))
 }
 function stand(x,y,l,t,guest){
  const shade=inks[l.color],post='#70392a',ivory='#ffedb9'
  oval(x,y,16,4,'#35221950')
  r(x-14,y-20,28,17,'#5d3830')
  for(const a of [-13,11]){r(x+a,y-20,3,20,post);r(x+a,y-20,1,18,'#e5a159')}
  r(x-12,y-19,24,12,'#96523e')
  r(x-1,y-36,2,12,post);r(x,y-35,9,5,shade);r(x+8,y-35+Math.round(Math.sin(t*4)),3,4,shade)
  for(let i=0;i<7;i++){
   const k=i%2?ivory:shade
   for(let j=0;j<7;j++)r(x-14+i*4+(i-3)*j/7,y-28+j,j>3?5:4,1,k)
   r(x-17+i*5,y-21,5,3,k);r(x-16+i*5,y-18,3,1,k)
  }
  r(x-14,y-7,29,6,post);r(x-15,y-8,31,2,'#ffb960')
  r(x-10,y-5,21,3,shade)
  if(!l.sold)for(let i=-1;i<=1;i++){
   const u=x+i*7
   oval(u,y-11,3,3,['#e9b151','#79ae58','#df6c41'][i+1]);r(u-1,y-14,2,2,ivory)
  }
  else{r(x-6,y-15,13,6,ivory);r(x-4,y-13,9,2,shade)}
  if(guest){
   const u=x+Math.round(11*Math.sin(t*.6))
   human(u,y+7,5,t)
   r(u-5,y-10,11,3,'#824775');r(u-3,y-12,7,2,'#ac7395');r(u-5,y-10,11,1,'#ffda80')
  }
 }
 function banner(f){
  const prev=c;c=$('fairArt').getContext('2d')
  try{
   r(0,0,300,66,'#8bd2d6');oval(244,14,12,12,'#fff1a3')
   for(const x of [22,110,184,275]){oval(x,14,18,3,'#fff4cd');oval(x-4,12,9,5,'#fff4cd')}
   for(let i=0;i<19;i++){oval(i*18,39,14,12+i%4*3,'#56855a');oval(i*18,35,12,10+i%4*3,'#8ba858')}
   r(0,41,300,25,'#a9b953');oval(150,60,173,13,'#e5ae61')
   for(let i=0;i<32;i++)r((i*73)%300,52+i%12,4,1,'#ffce87')
   for(let j=0;j<3;j++)for(let i=0;i<100;i++){
    const y=2+Math.round(Math.sin(Math.PI*i/100)*10),x=j*100+i
    r(x,y,1,1,'#613c35')
    if(i%12===6)for(let n=0;n<6;n++)r(x-3+n/2,y+n,7-n,1,inks[(j+Math.floor(i/12))%4])
   }
   for(let i=0;i<4;i++){
    const x=34+i*76,l=f?.stalls[i]||{color:i}
    stand(x,49,l,0);human(x-21,54,i+4,0)
    if(l.item){c.save();c.translate(x,42);c.scale(.48,.48);Lounge.furniture(l.item,0,0,'#2d7b87');c.restore()}
    human(x+16,60,i+2,0,i===2)
   }
  }finally{c=prev}
 }
 function node(box,tag,text,cls){
  const n=document.createElement(tag);if(cls)n.className=cls
  if(text!=null)n.textContent=text
  box.append(n);return n
 }
 function button(box,label,fn,off=false,primary=false){
  const b=node(box,'button',label,primary?'primary':'');b.disabled=off;b.onclick=fn
 }
 function select(box,label,items,value,change){
  const el=node(box,'select');el.setAttribute('aria-label',label)
  for(const [k,v] of items)el.add(new Option(v,k))
  el.value=value;el.onchange=()=>{change(+el.value);stamp='';update()}
 }
 function open(){
  stamp='';stockId=null;color=0;margin=0
  $('fairNotice').textContent='';$('fairBook').showModal();update();$('fairBook').scrollTop=0
 }
 function update(){
  const f=S.fair,d=day(),next=N.next(S,d+(f?1:0))
  const infoText=f?'En cours · '+f.venue:next?'Prochaine · jour '+next:'Foires suspendues'
  if($('menuFair').dataset.info!==infoText)$('menuFair').dataset.info=infoText
  if(!$('fairBook').open)return
  const p=Persona.player,w=p&&O.read(p),rules=S.fairRules||N.defaults
  const key=JSON.stringify([d,f?.version,p?.uid,p?.coins,p?.fairVote,w,rules])
  if(key===stamp)return
  stamp=key
  const body=$('fairBody');body.replaceChildren();banner(f)
  const card=(title,wide=false)=>{
   const a=node(body,'section',null,wide?'wide':'');node(a,'h3',title);return a
  }
  const note=(a,t)=>node(a,'p',t)
  const send=(kind,params)=>{Persona.send('fair',{kind,day:d,...params});if(!coop){save();update()}}
  const info=card(f?'Jour '+d+' · '+f.venue+' · '+f.visits+(f.visits>1?' visites · ':' visite · ')+f.sales+(f.sales>1?' ventes · ':' vente · ')+f.total+' pièces':next?'Prochaine foire · jour '+next:'Foires suspendues',true)
  if(next)note(info,'Tous les '+rules.every+' jours de jeu'+(f?' · Prochaine édition au jour '+next:' · Prépare ton stock dans Atelier.'))
  if(f){
   const {x,y}=f.points[0]
   if(f.guest)note(info,'Délégation de '+f.guest)
   if(p)button(info,'Aller à la foire',()=>{$('fairBook').close();Persona.send('walk',{x,y})},false,true)
   else{
    button(info,'Voir la place',()=>{$('fairBook').close();closePanel();camX=x;camY=y-10;z=2.4;resize()},false,true)
    note(info,'Incarne un adulte pour acheter, ouvrir un étal et voter.')
   }
  }
  if(p){
   note(info,p.coins+' pièces · Réputation commerciale '+N.rep(p)+' · '+(p.ribbons||0)+' rubans')
   button(info,'Mon atelier',()=>{$('fairBook').close();Life.open(false,8)})
  }
  if(p&&f&&!f.stalls.some(l=>l.uid===p.uid)){
   const box=card('Mon étal',true)
   const free=w.stock.filter(x=>!x.display)
   if(!free.length)note(box,'Fabrique un objet dans ton atelier pour participer au concours.')
   else{
    const x=free.find(v=>v.id===stockId)||free[0]
    select(box,'Création',free.map(v=>[v.id,O.name(v.item)+' · '+O.grades[v.grade]]),x.id,v=>stockId=v)
    select(box,'Toile',N.colors.map((v,i)=>[i,v]),color,v=>color=v)
    select(box,'Prix',[-1,0,2].map(n=>[n,N.fee(x,n)+' pièces']),margin,v=>margin=v)
    button(box,'Ouvrir mon étal',()=>send('list',{stockId:x.id,color,margin}),false,true)
    box.style.borderLeft='6px solid '+inks[color]
   }
  }
  if(f){
   note(info,'Concours · 1 point de participation, 3 par niveau de qualité, 2 pour une vente et 1 par vote. Ruban à la clôture.')
   for(const l of f.stalls){
    const mine=p&&l.uid===p.uid,b=card(l.name+' · '+O.name(l.item))
    b.style.borderTop='5px solid '+inks[l.color]
    note(b,O.grades[l.grade]+' · '+(l.uid?N.score(l)+' pts · '+l.votes+(l.votes>1?' votes':' vote'):'Étal invité'))
    if(l.sold)note(b,'Vendu à '+l.sold+' · '+l.price+' pièces')
    else if(!p||mine)note(b,l.price+' pièces')
    else button(b,'Acheter · '+l.price+' pièces',()=>send('buy',{id:l.id}),p.coins<l.price||w.stock.length+Number(!!w.order)>=12,true)
    if(p&&!mine&&l.uid)button(b,'Voter',()=>send('vote',{id:l.id}),p.fairVote===d)
    if(mine&&!l.sold&&l.stockId)button(b,'Retirer mon objet',()=>send('withdraw',{id:l.id}))
   }
  }
  const contest=card('Concours de cuisine',true)
  button(contest,'Culina · plats et résultats',()=>{$('fairBook').close();Kitchen.open(3)})
  const history=card('Palmarès',true)
  if(!S.fairHistory?.length)note(history,'Les résultats seront annoncés à la fin de la première foire.')
  for(const row of S.fairHistory||[])note(history,'Jour '+row.day+' · '+(row.winner?row.winner+' · '+O.name(row.model)+' · '+row.points+' pts':'Sans lauréat')+' · '+row.sales+' ventes · '+row.total+' pièces')
 }
 return {places,stand,open,update}
})()
