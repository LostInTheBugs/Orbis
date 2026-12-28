const Chat=(()=>{
 const box=$('chatWindow'),button=$('chatButton'),field=$('chatInput'),list=$('chatMessages'),tabs=[...$('chatTabs').children]
 let channel='island',home,rev,latest,seen={},draft={},busy=false
 const feedback=text=>$('chatFeedback').textContent=text
 const unread=k=>latest&&seen[k]!=null&&latest[k]!==seen[k]
 function update(){
  button.classList.toggle('unread',!!(unread('island')||unread('world')))
  for(const tab of tabs){
   const k=tab.dataset.channel
   tab.setAttribute('aria-pressed',String(k===channel))
   tab.textContent=(k==='island'?'Mon île':'Monde')+(unread(k)?' •':'')
  }
  $('chatScope').textContent=channel==='island'?'Visible sur ton île d’origine uniquement.':latest?.shared?'Partagé entre serveurs · synchronisation toutes les 10 s.':'Visible par les joueurs de ce serveur.'
 }
 function select(k){
  draft[channel]=field.value
  field.value=draft[k]||''
  channel=k;rev=undefined
  feedback('50 derniers messages · 240 caractères maximum.')
  list.textContent='Chargement…'
  update()
  field.focus()
 }
 function close(){box.close();button.hidden=false}
 function reset(){
  box.close();button.hidden=true;field.value='';list.replaceChildren()
  channel='island';draft={};seen={};latest=home=rev=undefined
 }
 function add(parent,tag,text){
  const node=document.createElement(tag);node.textContent=text;parent.append(node);return node
 }
 function render(rows){
  const stick=rev==null||list.scrollHeight-list.clientHeight-list.scrollTop<35
  list.replaceChildren()
  if(!rows.length)add(list,'p',channel==='island'?'Salue les habitants de ton île !':'Lance la discussion dans le monde !')
  for(const v of rows){
   const row=add(list,'article',''),head=add(row,'div','')
   row.classList.toggle('mine',v.mine)
   add(head,'b',v.author+(channel==='world'?' · '+v.node.slice(0,8):''))
   add(head,'time',v.pending?'En transit':new Date(v.at).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}))
   if(v.erase)add(head,'button','Retirer').onclick=async()=>{
    if(!confirm('Retirer ce message pour tout le canal ?'))return
    try{
     const r=await accounts.chat({channel,remove:v.key,node:v.node})
     feedback(r.error||'Message retiré.')
    }catch{feedback('Échec de suppression.')}
   }
   add(row,'p',v.text)
  }
  if(stick)list.scrollTop=list.scrollHeight
 }
 function receive(data,user){
  if(!data)return
  button.hidden=box.open
  field.disabled=$('chatForm').querySelector('button').disabled=user.role==='visitor'||busy
  if(!latest)seen={world:data.world,island:data.island}
  latest=data
  if(box.open&&channel===data.channel){
   if(data.rows)render(data.rows)
   home=data.home;rev=seen[channel]=data[channel]
   if(user.role==='visitor')feedback('Lecture seule pour les visiteurs.')
  }
  update()
 }
 $('chatForm').onsubmit=async e=>{
  e.preventDefault()
  const text=field.value.trim(),sent=channel
  if(!text||busy)return
  busy=true
  try{
   const r=await accounts.chat({channel:sent,text})
   if(!r.ok){feedback(r.error);return}
   draft[sent]=''
   if(channel===sent){field.value='';feedback('');list.scrollTop=list.scrollHeight}
  }catch{feedback('Connexion interrompue. Vérifie le fil avant de renvoyer.')}
  finally{busy=false;field.disabled=false;field.focus()}
 }
 button.onclick=()=>{box.show();button.hidden=true;select(channel)}
 $('closeChat').onclick=close
 for(const tab of tabs)tab.onclick=()=>select(tab.dataset.channel)
 box.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();close()}}
 return {receive,reset,query:()=>box.open?{channel,home,rev,shared:latest?.shared}:undefined}
})()
