const Worlds=(()=>{
  const admin=!!$('dashboard')
  const style=document.createElement('style')
  style.textContent=`
  #terra,#climate{position:fixed;top:88px;padding:7px 12px 10px;font-size:13px;gap:8px}
  #terra{left:2%}#climate{right:2%}#coop{top:142px}
  #worldMaker{width:min(720px,94vw);max-height:92dvh;background:#fff2cf;color:#482f29;border:3px solid #482f29;border-radius:16px;box-shadow:0 5px #75422c,inset 0 4px #fffadf,inset 0 -4px #edba79;padding:20px;font:15px/1.4 "Trebuchet MS",Arial,sans-serif}
  #worldMaker::backdrop{background:#102e36aa;backdrop-filter:blur(4px)}
  #worldMaker .line{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
  #worldMaker h2{margin:0;font:700 26px Georgia}
  #worldMaker button,#worldMaker input{font:700 14px "Trebuchet MS",sans-serif;border:2px solid #9c6034;color:#482f29;border-radius:8px;padding:9px 13px;background:#ffe5a7;cursor:pointer}
  #worldMaker button:hover{background:#ffcf6d}
  #worldMaker button[aria-pressed=true],#worldMaker #generate{background:#ffbe50;border-color:#74391f;box-shadow:inset 0 -3px #eb8e31}
  #worldMaker input{background:#fffcf1;user-select:text;cursor:text;flex:1;min-width:100px}
  #worldMaker #layouts{margin:15px 0 10px;gap:6px}
  #layouts button{flex:1;white-space:nowrap}
  #worldMaker p{margin:10px 0}
  #worldMaker canvas{display:block;width:100%;margin:12px auto;border-radius:10px;image-rendering:pixelated;background:#32b6be;max-height:45dvh;object-fit:contain}
  #worldMaker #wmError{color:#a73524}
  #worldMaker [hidden]{display:none}
  #worldMaker #wmClose{padding:5px 10px;font-size:18px}
  #worldMaker #wmCurrent{font-weight:bold;overflow-wrap:anywhere}
  @media(max-width:920px){#terra,#climate{top:128px;padding:5px 9px 8px;font-size:12px}#coop{top:172px}#worldMaker{padding:14px}#worldMaker #layouts button{flex:1 1 43%}}
  @media(max-height:540px){#terra,#climate{top:90px;zoom:.78}#coop{top:137px}#worldMaker canvas{max-height:36dvh}}
  `
  document.head.append(style)
  const dialog=document.createElement('dialog')
  dialog.id='worldMaker'
  dialog.setAttribute('aria-labelledby','wmTitle')
  dialog.innerHTML=`
    <div class="line"><h2 id="wmTitle">Orbis Terra</h2><button id="wmClose" aria-label="Fermer">×</button></div>
    <p id="wmCurrent"></p>
    <div class="line" id="layouts"></div>
    <div class="line" id="seedControls"><label for="wmSeed">Graine</label><input id="wmSeed" maxlength="40" autocomplete="off"><button id="dice">Au hasard</button></div>
    <canvas id="preview" width="640" height="360"></canvas>
    <p id="wmDetails"></p>
    <div id="wmError" role="alert"></div>
    <div class="line"><span id="wmStock"></span><button id="generate">Créer ce monde</button></div>`
  document.body.append(dialog)
  let layout,previewSpec,scheduled
  const viewer=()=>!admin&&coop
  function active(){return dialog.open}
  function preview(){
    clearTimeout(scheduled)
    const canvas=$('preview')
    const ctx=canvas.getContext('2d')
    const showExisting=viewer()||!previewSpec
    const source=showExisting?S:createIsland(null,undefined,previewSpec).state
    const prev=c
    const savedSeed=seed
    const oldHeights=heights.slice()
    const original=land.getContext('2d').getImageData(0,0,640,360)
    try{
      if(!showExisting)paint(source)
      c=ctx
      r(0,0,640,360,'#32b6be')
      c.drawImage(land,0,0)
      for(const o of source.objects.slice().sort((a,b)=>a.y-b.y)){
        const {x,y,t,type}=o
        if(type==='Forêt')tree(x,y,t)
        if(type==='Rocher')rock(x,y)
        if(type==='Maison')house(x,y,t)
        if(type==='Champ')farm(x,y)
        if(type==='Moulin')mill(x,y,0)
        if(Aetas.plans.some(p=>p.type===type))civic(o)
        if(Maris.plans.some(p=>p.type===type))coastal(o,0)
      }
      const trees=source.objects.filter(o=>o.type==='Forêt').length
      const stone=source.objects.filter(o=>o.type==='Rocher').length
      $('wmDetails').textContent=trees+' arbres · '+stone+' gisements de granit · '+source.people.length+' habitants'
      $('wmStock').textContent=viewer()?'Le monde est géré par l’hébergeur.':admin?'Une archive sera créée avant le changement.':'Tu pourras revenir au monde précédent.'
    }finally{
      land.getContext('2d').putImageData(original,0,0)
      heights.set(oldHeights)
      c=prev;seed=savedSeed
    }
  }
  function change(){
    const value=$('wmSeed').value.trim()
    $('wmError').textContent=value?'':'Saisis une graine.'
    $('generate').disabled=!value
    previewSpec=value?Terra.recipe({layout,seed:value}):null
    for(const button of $('layouts').children)button.setAttribute('aria-pressed',String(button.dataset.layout===layout))
    clearTimeout(scheduled)
    scheduled=setTimeout(preview,120)
  }
  for(const [id,title] of Object.entries(Terra.layouts)){
    const button=document.createElement('button')
    button.textContent=title
    button.dataset.layout=id
    button.onclick=()=>{layout=id;change()}
    $('layouts').append(button)
  }
  $('wmSeed').oninput=change
  $('dice').onclick=()=>{$('wmSeed').value=Terra.randomSeed();change()}
  $('wmClose').onclick=()=>dialog.close()
  dialog.onclose=()=>clearTimeout(scheduled)
  $('generate').onclick=async()=>{
    if(!previewSpec||viewer())return
    preview()
    const question=admin?'Archiver la partie et remplacer '+($('islandPicker')?.selectedOptions[0]?.textContent||'le monde')+' ? Les comptes seront conservés.':
      'Remplacer la partie actuelle ? Elle deviendra ta seule sauvegarde précédente.'
    if(!confirm(question))return
    try{
      $('generate').disabled=true
      if(admin){
        if(!await request('generate',{terra:previewSpec,confirm:true},'Monde créé')){
          $('wmError').textContent='La création a échoué. Vérifie que tous les joueurs sont déconnectés et que le stockage est disponible.'
          return
        }
      }else createWorld(previewSpec)
      dialog.close()
    }catch(error){$('wmError').textContent=error.message}
    finally{$('generate').disabled=false}
  }
  function open(){
    if(!admin)closePanel()
    const spec=S.terra
    layout=spec?.layout||'island'
    $('wmCurrent').textContent=spec?'Monde actuel · '+Terra.layouts[layout]+' · '+spec.seed:'Monde actuel · Belle-Rive classique'
    $('wmSeed').value=spec?.seed||Terra.randomSeed()
    for(const id of ['layouts','seedControls','generate'])$(id).hidden=viewer()
    change()
    preview()
    dialog.showModal()
  }
  if(!admin){
    $('terra').prepend(icon('Terre',25))
    $('climate').onclick=forecast
  }
  const timeLabel=sky=>String(Math.floor(sky.hours)).padStart(2,'0')+' h · '+sky.weather
  function hud(){
    const sky=Terra.sky(S)
    $('climate').textContent=timeLabel(sky)
    if(selected===5)$('hint').textContent='Terre · Rivage gratuit · Eau profonde 1 pierre · Stock '+(S.stone||0)
  }
  function forecast(){
    closePanel()
    panel('Le temps à Belle-Rive','<b>'+timeLabel(Terra.sky(S))+'</b><p>Demain · '+Terra.sky({time:S.time+50,terra:S.terra}).weather+'</p><p>La pluie accélère la repousse du blé. La neige ralentit les déplacements. La nuit, les habitants rentrent se reposer.</p><p>Réserve de pierre · '+(S.stone||0)+'. Utilise Retirer sur un rocher pour en extraire 3.</p>')
  }
  return {open,active,hud,forecast}
})()
