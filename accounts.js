const accounts=(()=>{
  let activeRole,info,session,user,invite='',storageKey,started=false
  const privileged=()=>['moderator','admin'].includes(user?.role)
  function remember(value){
    session=value
    try{
      if(value)sessionStorage.setItem(storageKey,value)
      else sessionStorage.removeItem(storageKey)
    }catch{}
  }
  async function send(url,body){
    const headers={'Content-Type':'application/json'}
    if(session)headers.Authorization='Bearer '+session
    const response=await fetch(url,{method:'POST',headers,body:JSON.stringify(body),signal:AbortSignal.timeout(12000)})
    if(!response.ok)throw Error('Connexion impossible. Réessaie.')
    return response.json()
  }
  function login(message=''){
    remember(null)
    user=null
    activeRole=null
    const form=$('authForm')
    const register=$('signup')
    $('villageName').textContent=info.name
    $('authError').textContent=message
    const available=!!invite||info.mode==='public'
    $('accessHint').textContent=!info.available?'Ce serveur est en mode autonome.':invite?
      'Invitation individuelle · Choisis ton pseudo et un mot de passe réservé à ce village.':
      available?(info.islands?'Crée ton compte pour recevoir ton île dans l’archipel.':'Les nouveaux comptes publics commencent comme visiteurs.'):'Nouveau joueur ? Demande un lien d’invitation à l’hébergeur.'
    if(location.protocol==='http:'&&location.hostname!=='127.0.0.1'&&location.hostname!=='localhost'){
      $('accessHint').textContent+=' HTTP en clair. Utilise uniquement un réseau de confiance et un mot de passe dédié.'
    }
    form.hidden=!info.available
    register.hidden=!available
    $('signup').classList.toggle('on',!!invite)
    $('signin').classList.toggle('on',!invite)
    if(invite)form.append(register,$('signin'))
    else form.append($('signin'),register)
    $('login').showModal()
    if(info.available)$('nickname').focus()
    form.onsubmit=async e=>{
      e.preventDefault()
      const action=e.submitter===register?'register':'login'
      $('authError').textContent='Connexion…'
      $('signin').disabled=register.disabled=true
      try{
        const result=await send('/auth',{action,name:$('nickname').value,password:$('pass').value,invite})
        if(result.error){$('authError').textContent=result.error;return}
        remember(result.token)
        user=result.user
        $('pass').value=''
        invite=''
        history.replaceState(null,'',location.pathname)
        $('login').close()
        begin()
      }catch(error){$('authError').textContent=error.message}
      finally{$('signin').disabled=register.disabled=false}
    }
  }
  function begin(){
    if(!started){started=true;online.connect()}
    else online.resume()
  }
  async function init(){
    $('login').oncancel=e=>e.preventDefault()
    $('login').showModal()
    try{
      const response=await fetch('/info')
      info=await response.json()
      if(info.protocol!==4)throw Error()
      storageKey='orbis-session-'+info.nodeId
      invite=location.hash.slice(1)
      try{session=sessionStorage.getItem(storageKey)}catch{}
      if(!invite&&session&&info.available){$('login').close();begin()}
      else login()
    }catch{
      $('authError').textContent='Serveur indisponible ou incompatible. Recharge la page.'
    }
  }
  function setUser(next,territory){
    const mode=next.role+String(territory?.writable)
    const changed=activeRole!==mode
    activeRole=mode
    user=next
    if(!changed)return
    closePanel()
    const readonly=user.role==='visitor'||territory?.writable===false
    if(readonly)select(0)
    document.querySelectorAll('#bar button:not(:first-child), .time button').forEach(el=>el.disabled=readonly)
    if(readonly&&!territory)toast('Mode visiteur · Observation uniquement')
  }
  function help(){
    return '<p><b>'+user.name+' · '+roleLabel(user.role)+'</b></p>'+
      (privileged()?'<button onclick="accounts.members()">Gérer les joueurs</button>':'')+
      '<button onclick="location.href=\'/atlas\'">Explorer Orbis Atlas</button><button onclick="accounts.logout()">Se déconnecter</button><button onclick="location.href=\'/solo\'">Retour en solo</button>'
  }
  async function members(change){
    try{
      const data=await send('/account',change?{action:'change',...change}:{action:'members'})
      if(data.error)return toast(data.error)
      closePanel()
      panel('Communauté','<div id="community"></div>')
      memberList($('community'),data.users,user.role,members)
    }catch(error){toast(error.message)}
  }
  async function logout(){
    try{
      await send('/account',{action:'logout'})
      remember(null)
      location.reload()
    }catch(error){toast(error.message)}
  }
  function expired(){
    closePanel()
    login('Session terminée. Reconnecte-toi ou contacte l’hébergeur.')
  }
  return {init,help,logout,members,expired,setUser,get session(){return session},get user(){return user}}
})()
