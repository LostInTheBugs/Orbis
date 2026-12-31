const Societas=(()=>{
 const view=$('socialView'),body=$('socialBody'),tabs=[...$('socialTabs').children]
 const labels={food:'Vivres',wood:'Bois',stone:'Pierre'}
 let page='contacts',target='',data,serial=0,pending=false,last=Date.now(),talk=[],alertCount=0
 const status={online:'En ligne',away:'Absent',offline:'Hors ligne'}
 const activity=()=>{last=Date.now()}
 for(const type of ['pointerdown','keydown','pointermove'])window.addEventListener(type,activity)
 const add=(parent,tag,text='')=>{
  const el=document.createElement(tag);el.textContent=text;parent.append(el);return el
 }
 const title=text=>add(body,'h3',text)
 const note=text=>add(body,'p',text)
 const row=(text,description)=>{
  const box=add(body,'article'),b=add(box,'b',text)
  if(description)add(b,'small',description)
  return box
 }
 const btn=(el,text,fn,primary=false)=>{
  const b=add(el,'button',text);b.type='button';b.onclick=fn
  if(primary)b.className='primary'
  return b
 }
 function input(el,label,type='text',limit=240){
  const v=add(el,'input');v.type=type;v.required=true;v.placeholder=label;v.setAttribute('aria-label',label)
  if(type==='number'){v.min=1;v.max=limit;v.value=1}else v.maxLength=limit
  return v
 }
 function pick(el,options,label){
  const sel=add(el,'select');sel.setAttribute('aria-label',label)
  for(const [key,value] of options)sel.add(new Option(value,key))
  return sel
 }
 const result=text=>$('socialResult').textContent=text
 async function load(next=page,quiet=false){
  if(!view.open||quiet&&Terrarum.dragging)return
  const n=++serial
  if(next!==page){result('');view.scrollTop=0;page=next;body.replaceChildren()}
  const dest=page==='letters'?target:''
  try{
   const fresh=await accounts.social({op:'view',to:dest})
   if(next==='viae'&&n===serial){
    fresh.viae=await accounts.viae({op:'view'})
    if(fresh.viae.error)fresh.error=fresh.viae.error
   }
   if(n!==serial||!view.open)return
   if(fresh.error)return result(fresh.error)
   if(quiet&&Terrarum.dragging)return
   if(quiet&&body.childElementCount&&JSON.stringify(data)===JSON.stringify(fresh))return
   if(quiet&&view.querySelector('input:focus,select:focus')&&page!=='letters')return
   if(quiet&&page==='letters'&&body.querySelector('.mail')){
    data=fresh;thread(body.querySelector('.mail'));return
   }
   data=fresh;draw()
  }catch{result('Actualisation impossible.')}
 }
 async function travel(op,args){
  if(pending)return
  pending=true;serial++
  try{
   const r=await accounts.viae({op,...args})
   if(r.ok&&op==='message')Viae.clear()
   result(r.error||'')
   await load()
  }catch{result('Ouvre Viae pour vérifier la liaison.')}
  finally{pending=false}
 }
 async function act(op,params={},msg='Enregistré.'){
  if(pending)return
  pending=true;serial++
  try{
   const reply=await accounts.social({op,uid:data.hero?.uid,...params})
   result(reply.error||reply.warning||msg)
   if(reply.ok)await load()
  }catch{result('Connexion interrompue. Vérifie le résultat avant de recommencer.')}
  finally{pending=false}
 }
 function contacts(){
  const local=data.contacts.filter(v=>v.status!=='offline').length+1
  const total=local+data.remote.reduce((sum,n)=>sum+n.players.length,0)
  const me=row(accounts.user.name+' · '+(data.away?'Absent':'En ligne'),total+' connecté(s) dans le monde · '+local+' ici')
  btn(me,data.away?'Je suis de retour':'Passer absent',()=>act('away',{enabled:!data.away}))
  for(const [group,filter] of [['Mes amis',v=>v.friend==='yes'],['Invitations',v=>['waiting','sent'].includes(v.friend)],['Autres joueurs du serveur',v=>!v.friend]]){
   const list=data.contacts.filter(filter)
   if(!list.length)continue
   title(group)
   for(const v of list){
    const box=row(v.name+(v.unread?' · '+v.unread+' non lu(s)':''),status[v.status]+(v.hero?' · '+v.hero:''))
    const action=(op,label)=>btn(box,label,()=>act(op,{to:v.name}))
    if(!v.blocked){
     btn(box,'Écrire',()=>{target=v.name;load('letters')},true)
     if(!v.friend||v.friend==='waiting')action('friend',v.friend?'Accepter':'Ajouter')
     if(v.friend)action('remove',v.friend==='yes'?'Retirer':v.friend==='waiting'?'Refuser':'Annuler')
    }
    action(v.blocked?'unblock':'block',v.blocked?'Débloquer':'Bloquer')
   }
  }
  for(const n of data.remote){
   title('Serveur · '+n.id.slice(0,8))
   if(!n.players.length)note('Aucun joueur connecté.')
   for(const [name,away] of n.players)row(name,away?'Absent':'En ligne')
  }
  note('Le statut passe à absent après cinq minutes sans activité. Pour écrire à un autre serveur, ouvre Viae puis Courrier.')
 }
 function thread(list){
  const stay=list.scrollTop+list.clientHeight>=list.scrollHeight-20
  list.replaceChildren()
  if(!data.letters.length)add(list,'p','Aucun message pour le moment.')
  for(const l of data.letters){
   const box=add(list,'article')
   if(l.mine)box.className='me'
   add(box,'small',(l.mine?'Moi':target)+' · '+new Date(l.at).toLocaleString('fr-FR'))
   add(box,'span',l.text)
  }
  if(stay)list.scrollTop=list.scrollHeight
 }
 function mail(){
  const available=data.contacts.filter(v=>!v.blocked)
  if(!available.length)return note('Aucun correspondant disponible sur ce serveur.')
  const select=pick(body,available.map(v=>[v.name,v.name+(v.unread?' · '+v.unread+' non lu(s)':'')]),'Destinataire')
  if(!available.some(v=>v.name===target)){target=(available.find(v=>v.unread)||available[0]).name;load();return}
  select.value=target
  select.onchange=()=>{target=select.value;body.replaceChildren();load()}
  const list=add(body,'div');list.className='mail';thread(list)
  const form=add(body,'form'),text=input(form,'Message privé')
  add(form,'button','Envoyer').className='primary'
  form.onsubmit=e=>{e.preventDefault();act('message',{to:target,text:text.value},'Message envoyé.')}
  note('Les 100 derniers messages de cette conversation restent sur le serveur, y compris hors connexion.')
 }
 function exchange(h){
  title('Échanges directs')
  const peers=data.contacts.filter(v=>v.uid&&!v.blocked)
  if(!peers.length)note('Pour échanger, un autre joueur doit incarner un habitant de ton île.')
  else{
   const box=add(body,'article')
   const dest=pick(box,peers.map(v=>[v.name,v.name+' · '+v.hero]),'Partenaire')
   const good=pick(box,[['coins','Pièces'],...Object.entries(labels)],'Ressource')
   add(box,'span','Qté')
   const qty=input(box,'Quantité','number')
   const label=add(box,'span','Prix total'),price=input(box,'Prix total','number')
   price.min=0;price.value=0
   const send=btn(box,'Donner',()=>{
    const v=peers[dest.selectedIndex],cash=good.value==='coins'
    if(cash&&!confirm('Donner '+qty.value+' pièces à '+v.name+' ?'))return
    act(cash?'transfer':'offer',{to:v.name,recipient:v.uid,qty:+qty.value,good:good.value,price:+price.value},cash?'Don effectué.':'Offre valable deux minutes.')
   },true)
   good.onchange=()=>{const cash=good.value==='coins';price.hidden=label.hidden=cash;send.textContent=cash?'Donner':'Proposer'}
   good.onchange()
  }
  for(const v of data.trades){
   const box=row((v.incoming?'De ':'À ')+v.name,labels[v.good]+' × '+v.qty+' · '+v.price+' pièces')
   if(v.incoming)btn(box,'Accepter',()=>act('accept',{id:v.id}),true)
   btn(box,v.incoming?'Refuser':'Retirer',()=>act('reject',{id:v.id}))
  }
  title('Emplois du village')
  note('Commande des ressources pour les réserves du village. Le salaire est prélevé dès la publication et remboursé en cas d’annulation.')
  const box=add(body,'article'),good=pick(box,Object.entries(labels),'Marchandise')
  add(box,'span','Qté')
  const qty=input(box,'Quantité à livrer','number',12)
  add(box,'span','Salaire')
  const price=input(box,'Salaire','number')
  btn(box,'Publier',()=>act('post',{good:good.value,qty:+qty.value,price:+price.value}),true)
  for(const j of h.jobs){
   const local=j.author===accounts.user.name
   const box=row(j.author+' · '+labels[j.good]+' × '+j.qty,j.price+' pièces')
   btn(box,local?'Annuler':'Livrer',()=>act(local?'cancel':'fill',{id:j.id}))
  }
 }
 function town(h){
  title('Élection · jour '+h.next)
  note('Vote public. Ton choix remplace la voix automatique du personnage. Une seule voix par compte et par élection.')
  if(!h.candidates.length)note('Trois adultes sont nécessaires.')
  for(const v of h.candidates){
   const box=row(v.name,v.job+(v.law?' · '+Civitas.bloc(v.law).name+' · '+Civitas.law(v.law).name:''))
   if(!h.vote)btn(box,'Voter',()=>{if(confirm('Voter pour '+v.name+' ?'))act('vote',{candidate:v.uid})})
   else if(h.vote===v.uid)add(box,'b','Ton vote')
  }
  title('Logement')
  note('Location pour sept jours de jeu · 3 pièces. Achat définitif au prix du quartier. Les autres occupants conservent leur place.')
  for(const v of h.houses){
   const box=row('Maison '+v.id+(v.id===h.home?' · chez toi':''),v.mine?'Propriétaire':v.owner?'Déjà acquise':h.lease?.house===v.id&&h.lease.until>h.day?'Louée jusqu’au jour '+h.lease.until:'Logement partagé')
   if(!v.owner&&!h.owner){
    if(!(h.lease?.until>h.day))btn(box,'Louer',()=>act('rent',{house:v.id}))
    btn(box,'Acheter · '+v.price+' pièces',()=>{if(confirm('Acheter cette maison pour '+v.price+' pièces ?'))act('buy',{house:v.id,price:v.price})})
   }
  }
 }
 function guilds(h){
  const current=h.guilds.find(v=>v.members.includes(accounts.user.name))
  if(!current){
   const box=add(body,'form'),name=input(box,'Nom de la guilde', 'text',30)
   add(box,'button','Fonder').className='primary'
   box.onsubmit=e=>{e.preventDefault();act('create',{name:name.value})}
  }
  for(const g of h.guilds){
   title(g.name)
   const box=row(g.members.join(' · '),g.coins+' pièces · '+(g.hall?'Siège dans la maison '+g.hall:'Sans siège'))
   if(!current)btn(box,'Rejoindre',()=>act('join',{id:g.id}))
   if(current!==g)continue
   const qty=input(box,'Contribution','number')
   btn(box,'Contribuer',()=>act('donate',{qty:+qty.value}))
   if(g.members[0]===accounts.user.name&&!g.hall)btn(box,'Installer le siège chez moi · 20 pièces',()=>act('hall',{house:h.home}))
   btn(box,'Quitter',()=>{if(confirm('Quitter la guilde ? Si tu es le dernier membre, la trésorerie revient au village.'))act('leave')})
   note('Objectif collectif · '+g.progress+' / 5 commandes livrées'+(g.progress>=5?' · Objectif atteint !':''))
  }
 }
 function draw(){
  body.replaceChildren()
  for(const b of tabs)b.setAttribute('aria-pressed',String(b.dataset.page===page))
  if(page==='contacts')return contacts()
  if(page==='letters')return mail()
  if(page==='viae')return Viae.draw(data,{body,add,title,note,row,btn,input,pick,labels,result})
  const h=data.hero
  if(!h)return note('Incarne un habitant de ton île pour accéder à cette rubrique.')
  row(h.name+' · '+h.coins+' pièces',Object.entries(labels).map(([k,label])=>label+' '+h.bag[k]).join(' · '))
  if(page==='trade')exchange(h)
  else if(page==='town')town(h)
  else guilds(h)
 }
 function shortcut(next,tab){
  toggleVillage(false);closePanel()
  if(tab)Viae.open(tab)
  view.showModal();view.scrollTop=0;result('');load(next)
 }
 $('openLetters').onclick=()=>shortcut('letters')
 $('openWorld').onclick=()=>shortcut('viae','Ports')
 $('openColonies').onclick=()=>shortcut('viae','Colonies')
 $('openCivic').onclick=()=>$('civicBadge').click()
 $('openPeople').onclick=()=>Persona.active?$('openBook').click():villagers()
 $('socialOpen').onclick=()=>{$('closeChat').click();view.showModal();result('');load('contacts')}
 $('socialClose').onclick=()=>view.close()
 for(const b of tabs)b.onclick=()=>load(b.dataset.page)
 view.onclose=()=>{serial++;data=null;target='';body.replaceChildren()}
 setInterval(()=>{if(view.open&&!pending)load(page,true)},3000)
 function receive(msg){
  talk=msg.bubbles||[]
  alertCount=msg.alerts||0
  $('openLetters').classList.toggle('alert',alertCount>0)
  $('socialOpen').textContent='Societas'+(alertCount?' · '+alertCount:'')
 }
 function bubbles(){
  if(!talk.length)return
  c.save()
  c.font='bold 8px Trebuchet MS';c.textAlign='center'
  for(const line of talk){
   const p=S.people.find(v=>v.uid===line.uid)
   if(!p)continue
   const text=line.text.length>32?line.text.slice(0,31)+'…':line.text
   const w=Math.ceil(c.measureText(text).width)+10,x=round(p.x),y=round(p.y)-42
   r(x-w/2-1,y-1,w+2,15,dark);r(x-w/2,y,w,13,'#fff4d8')
   for(let i=0;i<4;i++)r(x-3+i,y+13+i,7-2*i,1,'#fff4d8')
   c.fillStyle=dark;c.fillText(text,x,y+9)
  }
  c.restore()
 }
 return {receive,bubbles,travel,reset(){$('compass').hidden=true;Viae.clear();view.close();talk=[];alertCount=0},get away(){return document.hidden||Date.now()-last>300000}}
})()
