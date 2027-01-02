const online = (()=>{
  const queue=[]
  let cursors=[]
  let origins=new Map(), renderStart=0
  function position(v){
    const from=origins.get(v.uid)
    if(!from)return v
    const t=Math.min(1,(performance.now()-renderStart)/180)
    return {...v,x:from.x+(v.x-from.x)*t,y:from.y+(v.y-from.y)*t}
  }
  const color=id=>['#e74b38','#3288e8','#ab50c9','#f69624','#1aa780'][(id-1)%5]
  function drawCursors(){
    for(const {x,y,slot} of cursors){
      for(let j=0;j<10;j++){
        r(x,y+j,1+j,1,dark)
        if(j>2&&j<9)r(x+1,y+j,j-2,1,color(slot))
      }
      r(x+4,y+9,3,3,dark)
      r(x+5,y+8,1,3,color(slot))
    }
  }
  let destination,here,version=-1, connected=false, badge, lastLog
  const help=()=>accounts.user?accounts.help():'<p>Connexion en cours…</p>'
  function travel(id){
    destination=id
    queue.length=0
    closePanel()
  }
  function resume(){
    destination=here=undefined
    Ocean.reset()
    version=-1
    queue.length=0
    sync()
  }
  function enqueue(action){
    if(Ocean.readonly&&!(accounts.user?.citizenOf&&action.command==='persona')||destination!==here||accounts.user?.role==='visitor')return toast('Observation uniquement')
    if(!connected)return toast('En attente du serveur…')
    if(queue.length>=24)return toast('Patiente un instant…')
    queue.push(action)
  }
  function apply({persona,state,players,peers,slot,rate,version:next,error,savingError}){
    origins=connected?new Map(S.people.map(v=>[v.uid,position(v)])):new Map()
    renderStart=performance.now()
    if(state.objects){
      initial(state)
      paint()
    }else{
      const {ready,...changes}=state
      Object.assign(S,changes)
      S.objects.forEach((o,i)=>o.ready=ready[i])
    }
    if(focus){
      const target=focus.type?S.objects.find(o=>o.id===focus.id):S.people.find(p=>p.uid===focus.uid)
      if(target)focus=target
      else closePanel()
    }
    if(error&&$('council').open)$('politicalNotice').textContent=error
    if(error&&$('city').open)$('cityNotice').textContent=error
    else if(error&&$('council').open)$('civicMessage').textContent=error
    else if(error&&$('innBook').open)$('innNotice').textContent=error
    else if(error&&$('kitchen').open)$('kitchenNotice').textContent=error
    else if(error&&$('shops').open)$('shopNotice').textContent=error
    else if(error&&$('fairBook').open)$('fairNotice').textContent=error
    else if(error&&$('lifeBook').open)Life.error(error)
    else if(error&&$('missions').open)$('bookStatus').textContent=error
    else if(error)toast(error)
    else if(lastLog && lastLog!==S.logs[0])toast(S.logs[0])
    lastLog=S.logs[0]
    version=next
    connected=true
    cursors=peers
    badge.style.borderLeft='9px solid '+color(slot)
    badge.textContent=savingError?'Échec de sauvegarde':'Coop · '+players+(players>1?' joueurs':' joueur')
    Persona.receive(persona)
    displayRate(rate)
    hud()
  }
  async function sync(){
    const actions=queue.splice(0)
    try{
      const response=await fetch('/sync',{
        method:'POST',signal:AbortSignal.timeout(4500),
        headers:{'Content-Type':'application/json',Authorization:'Bearer '+accounts.session},
        body:JSON.stringify({actions,version,away:Societas.away,chat:Chat.query(),archiveSeq:S.historia?.seq,mindDay:day(),pointer:mouse,isle:destination,mapOpen:Ocean.active,chart:Ocean.load,marine:Harbour.active})
      })
      if(response.status===403){
        connected=false
        queue.length=0
        Persona.receive(null)
        badge.textContent='Déconnecté'
        Ocean.reset()
        $("harbour").close();Life.close();Annals.cancel();$("archives").close();$("anima").close();$("council").close();$("city").close()
        Chat.reset();Societas.reset()
        accounts.expired()
        return
      }
      if(!response.ok)throw Error()
      const data=await response.json()
      if(data.full){
        connected=false
        queue.length=0
        badge.textContent='Village complet'
        badge.onclick=()=>{if(confirm('Quitter la file et se déconnecter ?'))accounts.logout()}
        setTimeout(sync,3000)
        return
      }
      badge.onclick=menu
      const next=data.territory?.id
      if(next!==here){
        connected=false
        lastLog=null
        queue.length=0
        Life.close();Annals.cancel();$("archives").close();$("anima").close();$("council").close()
        here=destination=next
        closePanel()
      }
      accounts.setUser(data.user,data.territory)
      Chat.receive(data.chat,data.user)
      Societas.receive(data)
      document.title='Orbis · '+data.name
      Harbour.receive(data)
      clockMode=data.clock||'classic';yearDays=data.years||1
      apply(data)
      Ocean.update(data)
      if(selected>=7&&actions.some(a=>a.tool===selected)&&!data.error&&Maris.find(S,(selected>=10?Aetas.plans[selected-10]:Maris.plans[selected-7]).type))select(0)
    }catch{
      // Une requête perdue a pu être appliquée. Ne jamais la rejouer à l’aveugle.
      if(actions.length||queue.length)toast('Connexion perdue. Vérifie tes dernières actions.')
      connected=false
      queue.length=0
      version=-1
      cursors=[]
      Persona.receive(null)
      badge.textContent='Reconnexion…'
    }
    setTimeout(sync,connected?180:1200)
  }
  function connect(){
    badge=document.createElement('button')
    badge.id='coop'
    badge.className='box'
    badge.textContent='Connexion…'
    badge.onclick=menu
    document.body.append(badge)
    window.addEventListener('hashchange',()=>location.reload())
    sync()
  }
  return {travel,connect,enqueue,help,resume,drawCursors,position}
})()
