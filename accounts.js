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
    $('inviteCode').value=invite
    $('accessHint').textContent=!info.available?'Ce serveur est en mode autonome.':invite?
      'Invitation reçue. Choisis un pseudo et un mot de passe réservé à ce village.':
      'Un code est nécessaire pour créer un compte. Pour te connecter, laisse le code vide.'
    if(location.protocol==='http:'&&location.hostname!=='127.0.0.1'&&location.hostname!=='localhost'){
      $('accessHint').textContent+=' HTTP en clair. Utilise uniquement un réseau de confiance et un mot de passe dédié.'
    }
    $('originChoice').hidden=!info.personal
    form.hidden=!info.available
    register.hidden=!info.available
    $('signup').classList.toggle('on',!!invite)
    $('signin').classList.toggle('on',!invite)
    if(invite)form.append(register,$('signin'))
    else form.append($('signin'),register)
    $('login').showModal()
    if(info.available)$('nickname').focus()
    form.onsubmit=async e=>{
      e.preventDefault()
      const action=e.submitter===register?'register':'login'
      const code=$('inviteCode').value.trim().split('#').at(-1)
      if(action==='register'&&!code){
        $('authError').textContent='Entre le code ou le lien reçu pour créer ton compte.'
        $('inviteCode').focus()
        return
      }
      $('authError').textContent='Connexion…'
      $('signin').disabled=register.disabled=true
      try{
        const result=await send('/auth',{action,citizen:action==='register'&&$('originMode').value==='citizen',name:$('nickname').value,password:$('pass').value,invite:action==='register'?code:''})
        if(result.error){$('authError').textContent=result.error;return}
        remember(result.token)
        user=result.user
        $('pass').value=''
        $('inviteCode').value=invite=''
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
    const citizen=!!next.citizenOf&&territory?.playable
    $('compass').hidden=false
    $('openCivic').hidden=!territory
    $('openPeople').hidden=citizen
    for(const id of ['openWorld','openColonies','openLetters'])$(id).hidden=!territory||next.role==='visitor'
    $('resident').hidden=!citizen
    if(citizen){
      const uid=territory.resident
      $('resident').onclick=()=>uid?Persona.play(uid):toast('Aucun habitant disponible pour le moment.')
      $('resident').title='Mon personnage · '+(S.people.find(p=>p.uid===uid)?.name||'Citoyen')
    }
    const mode=next.role+String(territory?.writable)
    const changed=activeRole!==mode
    activeRole=mode
    user=next
    if(!changed)return
    closePanel()
    const readonly=user.role==='visitor'||territory?.writable===false
    if(readonly)select(0)
    document.querySelectorAll('#bar button:not(:first-child)').forEach(el=>el.disabled=readonly)
    if(readonly&&!territory)toast('Mode visiteur · Observation uniquement')
  }
  function help(){
    return '<p><b>'+user.name+' · '+roleLabel(user.role)+'</b></p>'+
      '<button onclick="accounts.profile()">Mon profil · Invitations</button>'+
      (user.role==='admin'?'<button onclick="location.href=\'/monde\'">Administrer le monde</button>':'')+
      (privileged()?'<button onclick="accounts.members()">Gérer les joueurs</button>':'')+
      '<button onclick="location.href=\'/atlas\'">Explorer Orbis Atlas</button><button onclick="accounts.logout()">Se déconnecter</button><button onclick="location.href=\'/solo\'">Retour en solo</button>'
  }
  async function profile(){
    try{
      const data=await send('/account',{action:'profile'})
      if(!user||!data.user)return
      closePanel()
      const i=data.invitation
      panel('Mon profil','<b>'+data.user.name+' · '+roleLabel(data.user.role)+'</b>'+
        (i?'<p>Ton code personnel peut servir à dix personnes. Il reste <b>'+i.remaining+' invitation'+(i.remaining>1?'s':'')+'</b>.</p><input readonly id="myCode" aria-label="Mon code personnel"><button id="copyCode">Copier le code</button><button id="copyLink">Copier le lien</button><small id="copied"></small>':
         data.user.role==='admin'?'<p>Crée tes invitations dans l’administration du monde.</p><button onclick="location.href=\'/monde\'">Administrer le monde</button>':'<p>Les invitations sont réservées aux joueurs.</p>'))
      if(!i)return
      if(typeof data.welcome==='boolean'){
        const button=document.createElement('button')
        button.textContent=data.welcome?'Fermer l’accueil des citoyens':'Accueillir des citoyens sur mon île'
        button.onclick=async()=>{
          if(!data.welcome&&!confirm('Autoriser les prochains inscrits avec ton code à incarner un adulte de ton île ? Fermer ensuite l’accueil ne retirera pas les citoyens déjà inscrits.'))return
          try{
            const r=await send('/account',{action:'welcome',enabled:!data.welcome})
            if(r.error)return toast(r.error)
            await profile()
          }catch(e){toast(e.message)}
        }
        $('panel').append(button)
      }
      $('myCode').value=i.code
      $('myCode').onclick=()=>$('myCode').select()
      for(const id of ['copyCode','copyLink']){
        $(id).disabled=!i.remaining
        $(id).onclick=async()=>{
          const text=id==='copyCode'?i.code:location.origin+'/coop#'+i.code
          try{await navigator.clipboard.writeText(text);$('copied').textContent='Copié !'}
          catch{prompt('Copie ton invitation',text)}
        }
      }
    }catch(error){toast(error.message)}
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
  return {viae:body=>send('/account',{...body,action:'viae'}),social:body=>send('/account',{...body,action:'social'}),chat:body=>send('/account',{...body,action:'chat'}),init,help,profile,logout,members,expired,setUser,get session(){return session},get user(){return user}}
})()
