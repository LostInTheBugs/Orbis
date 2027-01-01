const Senate=(()=>{
 let target,beneficiary
 function banner(el,n){
  el.width=330;el.height=90
  el.setAttribute('aria-label','Foedus II · '+n+' sièges occupés sur six')
  const ctx=el.getContext('2d')
  const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
  const sky=ctx.createLinearGradient(0,0,0,76)
  sky.addColorStop(0,'#1a415c');sky.addColorStop(1,'#e6a570')
  rect(0,0,330,90,sky)
  for(let i=0;i<42;i++)rect((i*71)%330,(i*17)%40,1,1,'#ffecaf')
  rect(0,59,330,31,'#286577')
  for(let i=0;i<45;i++)rect(i*43%330,61+i*7%26,8,1,'#6eb6b0')
  for(let i=0;i<6;i++){
   const x=17+i*54
   rect(x,29,2,46,'#ffdd8f')
   rect(x-1,27,4,4,'#ffdb79')
   rect(x+2,32,26,19,i<n?'#c45337':'#365164')
   for(let j=0;j<6;j++)rect(x+2+j,51+j,26-2*j,1,i<n?'#c45337':'#365164')
   if(i<n)for(let j=-4;j<=4;j++)rect(x+11+Math.abs(j),42+j,9-2*Math.abs(j),1,'#ffde82')
   rect(x-7,73,18,4,'#eed298');rect(x-10,77,24,4,'#ad7550')
  }
  ctx.textAlign='center';ctx.font='bold 14px Georgia';ctx.fillStyle='#ffedbd'
  ctx.fillText('F O E D U S   ·   I I',165,19)
 }
 function draw({root,element,m,name,current,send}){
  const d=m.league,me=current.home
  if(!d)return element('p','Lecture du conseil…')
  const g=d.own,inv=d.incoming,v=g?.vote
  const desk=element('div');desk.className='warRoom senate'
  const left=element('div',null,desk),right=element('div',null,desk)
  banner(element('canvas',null,left),g?.members.length||0)
  const note=(box,text)=>element('span',text,box)
  function card(box,text){
   const el=element('article',null,box);element('strong',text,el);return el
  }
  function act(box,label,kind,values=()=>({}),primary=false,warning){
   const b=element('button',label,box)
   b.disabled=!current.writable
   if(primary)b.className='primary'
   b.onclick=()=>{
    if(warning&&!confirm(warning))return
    b.disabled=true
    send({op:'league',kind,group:g?.id,...values()})
   }
  }
  function pick(box,label,list,selected,change){
   const el=element('select',null,box);el.setAttribute('aria-label',label)
   for(const id of list)el.add(new Option(name(id),id))
   if(list.includes(selected))el.value=selected
   el.onchange=()=>change(el.value)
   return el
  }
  const members=g?.members||inv?.members||[]
  const roll=element('div',null,left);roll.className='report'
  element('strong',members.length?'Conseil · '+members.length+'/6':'Fédérations politiques',roll)
  for(const id of members){
   const row=element('div',name(id),roll)
   element('b',v?v.yes.includes(id)?'Pour':v.no.includes(id)?'Contre':'En attente':id===me?'Toi':'Membre',row)
  }
  if(!members.length)element('small','Réunis deux à six îles de joueurs du même serveur. Une ambassade par île, une voix par membre.',roll)
  if(g)act(left,'Quitter le conseil','leave',undefined,false,'Quitter ce conseil et annuler les délibérations en cours ? À moins de deux membres, le conseil sera dissous.')
  if(!d.enabled)return note(right,'Conseils suspendus par l’administration du monde.')
  if(!m.plans[0].built){
   const box=card(right,'Construire une ambassade')
   note(box,'16 habitants · jour 10 · 12 bois et 3 pierres')
   act(box,'Construire','build',()=>({op:'build',index:0}),true)
   if(!inv)return
  }
  const defense='Une garde alliée disponible protège tes convois et donne +1 par manche en mission.'
  const trade='Les nouveaux trajets commerciaux entre membres durent 20 % de moins.'
  const explain=()=>{note(left,defense);note(left,trade)}
  if(inv){
   const box=card(right,'Invitation de '+name(inv.by))
   note(box,'Avant le jour '+inv.until+' de cette île · Défense '+(inv.defense?'active':'inactive')+' · Libre-échange '+(inv.trade?'actif':'inactif'))
   for(const yes of [true,false])act(box,yes?'Rejoindre le conseil':'Refuser','answer',()=>({token:inv.id,yes}),yes)
   return explain()
  }
  function invite(){
   const box=card(right,g?'Élargir le conseil':'Fonder une fédération')
   if(!d.candidates.length)return note(box,'Aucune autre île libre avec une ambassade pour le moment.')
   const el=pick(box,'Île à inviter',d.candidates,target,id=>target=id)
   act(box,g?'Proposer une admission':'Inviter',g?'propose':'found',()=>({to:el.value,type:'invite'}),true)
  }
  if(!g){explain();if(m.plans[0].built)invite();return}
  note(left,'Défense '+(g.defense?d.support?'· renfort actif':'· sans renfort':'· inactive')+'   /   Commerce '+(g.trade?'· actif':'· inactif'))
  if(g.invite){
   const box=card(right,'Invitation en attente')
   note(box,name(g.invite.to)+' · avant le jour '+g.invite.until+' de '+name(g.invite.by))
   if(g.invite.by===me)act(box,'Retirer l’invitation','cancel',()=>({token:g.invite.id}))
  }else if(v){
   const box=card(right,'Scrutin en cours')
   const text={defense:'la défense mutuelle',trade:'le libre-échange'}
   note(box,v.type==='aid'?'Chaque autre membre verse 4 bois à '+name(v.to)+' si tous acceptent.':v.type==='invite'?'Inviter '+name(v.to):(g[v.type]?'Abroger ':'Adopter ')+text[v.type])
   note(box,(v.type==='aid'?members.length:Math.floor(members.length/2)+1)+' voix requises · avant le jour '+v.until+' de '+name(v.by))
   if(!v.yes.includes(me)&&!v.no.includes(me))for(const yes of [true,false])act(box,yes?'Pour':'Contre','vote',()=>({token:v.id,yes}),yes)
   else note(box,'Ton vote est enregistré.')
   explain()
  }else{
   element('h3','Délibérations',right)
   element('small','Proposer vaut vote pour. Majorité absolue, sauf pour l’entraide. Délai de cinq jours sur l’île qui propose.',right)
   for(const [type,title,desc] of [['defense','Défense mutuelle',defense],['trade','Libre-échange',trade]]){
    const box=card(right,title)
    note(box,desc)
    if(type==='defense'&&!m.rules.defense)note(box,'Défense suspendue.')
    else act(box,g[type]?'Proposer l’abrogation':'Proposer le pacte','propose',()=>({type}),!g[type])
   }
   const box=card(right,'Entraide · unanimité')
   note(box,'Chaque autre membre donne 4 bois à cette île au dernier vote favorable.')
   const el=pick(box,'Bénéficiaire',members,beneficiary,id=>beneficiary=id)
   act(box,'Proposer l’aide','propose',()=>({type:'aid',to:el.value}))
   if(members.length<6)invite()
  }
  if(g.history.length){
   element('h3','Registre du conseil',left)
   for(const h of g.history)element('small','J'+h.day+' · '+h.text,left)
  }
 }
 return {draw}
})()
