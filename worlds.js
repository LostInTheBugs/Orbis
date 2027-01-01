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
  #worldMaker #layouts{display:grid;grid-template-columns:repeat(4,1fr);margin:10px 0;gap:6px}
  #worldMaker #layouts button{padding:8px 3px;font-size:13px}
  @media(max-width:700px){#worldMaker #layouts{grid-template-columns:repeat(2,minmax(0,1fr))}#worldMaker #layouts button{white-space:normal}}
  #layouts button{flex:1;white-space:nowrap}
  #worldMaker p{margin:10px 0}
  #worldMaker canvas{display:block;width:100%;margin:12px auto;border-radius:10px;image-rendering:pixelated;background:#32b6be;max-height:45dvh;object-fit:contain}
  #worldMaker #preview{cursor:crosshair;max-height:none;max-width:80dvh;touch-action:manipulation;margin:8px auto}
  #wmLayers{display:flex;flex-wrap:wrap;gap:4px}
  #worldMaker #wmLayers button{flex:1;background:#f8efd3;padding:6px 9px}
  #worldMaker #wmLayers button[aria-pressed=true]{background:#1b5663;border-color:#153e49;color:#fff4d6;box-shadow:none}
  #wmProbe{font-weight:bold;font-size:14px;color:#164854;display:block;padding:7px 10px;background:#d6eadd;border-radius:8px}
  #wmLegend{display:flex;gap:4px 11px;flex-wrap:wrap;font-size:13px;margin:6px 0}
  #wmLegend i{display:inline-block;width:11px;height:11px;border:1px solid #0003;border-radius:3px;margin-right:4px}
  #wmDetails,#wmStock,#wmDescription{font-size:13px}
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
    <div class="line"><h2 id="wmTitle">Terra II · Géographie</h2><button id="wmClose" aria-label="Fermer">×</button></div>
    <div class="line"><p id="wmCurrent"></p><button id="wmBack" hidden>Revoir mon territoire</button></div>
    <div class="line" id="layouts"></div>
    <div class="line" id="seedControls"><label for="wmSeed">Graine</label><input id="wmSeed" maxlength="40" autocomplete="off"><button id="dice">Au hasard</button></div>
    <p id="wmDescription"></p>
    <div id="wmLayers"><button data-layer="landscape">Paysage</button><button data-layer="biomes">Biomes</button><button data-layer="fertility">Fertilité</button><button data-layer="access">Accès</button></div>
    <canvas id="preview" width="640" height="360" tabindex="0" aria-label="Explorer le terrain avec les flèches ou en touchant un point"></canvas>
    <div id="wmLegend"></div>
    <output id="wmProbe"></output>
    <p id="wmDetails"></p>
    <div id="wmError" role="alert"></div>
    <div class="line"><span id="wmStock"></span><button id="generate">Créer ce monde</button></div>`
  document.body.append(dialog)
  let layer='landscape',sheet,base,game,point
  const colors=['#154661','#a6cf54','#327849','#efb551','#e1f3fc','#928850','#7a7479','#42b9c9','#62af89','#185942','#d8cc71','#436e6a','#bcb7a1','#f5d992']
  const names=[...Terra.labels,'Rivage']
  const crop=['#88503d','#dea854','#a0c05e','#27845d']
  const access=['#bd6848','#46a98b','#605760']
  const area=$('preview')
  function legend(items){
    $('wmLegend').replaceChildren()
    for(const [color,name] of items){
      const label=document.createElement('span'),chip=document.createElement('i')
      chip.style.background=color
      label.append(chip,name)
      $('wmLegend').append(label)
    }
  }
  function drawLayer(){
    if(!base)return
    const ctx=area.getContext('2d')
    for(const el of $('wmLayers').children)el.setAttribute('aria-pressed',String(el.dataset.layer===layer))
    if(layer==='landscape'){
      ctx.putImageData(base,0,0)
      legend([])
    }else{
      const items=layer==='biomes'?colors.map((c,i)=>[c,names[i]]).filter((_,i)=>sheet.counts[i]):
        layer==='fertility'?crop.map((c,i)=>[c,['Sol impropre','2 vivres','3 vivres','4 vivres'][i]]):
        access.map((c,i)=>[c,['À relier','Accessible','Montagne'][i]])
      legend(items)
      for(let i=0;i<sheet.cells.length;i++){
        const {zone,access:ok,fertility:f}=sheet.cells[i]
        let color=colors[zone]
        if(zone!==0&&zone!==7){
          if(layer==='fertility')color=crop[f>=72?3:f>=45?2:f?1:0]
          if(layer==='access')color=access[zone===6?2:ok?1:0]
        }
        ctx.fillStyle=color;ctx.fillRect(i%160*4,Math.floor(i/160)*4,4,4)
      }
      ctx.fillStyle='#482f29';ctx.fillRect(313,173,14,14)
      ctx.fillStyle='#fff5cf';ctx.fillRect(316,176,8,8)
    }
    const {x,y}=point,s=game.soil(x,y),h=game.elevation(x,y)
    ctx.beginPath();ctx.arc(x,y,9,0,2*Math.PI)
    ctx.lineWidth=5;ctx.strokeStyle='#153647';ctx.stroke()
    ctx.lineWidth=2;ctx.strokeStyle='#fff7ca';ctx.stroke()
    $('wmProbe').textContent=[s.name,'X '+x+' · Y '+y,h>=2?(s.type===6?'Infranchissable':game.reachable(point)?'Accessible':'À relier'):'',Terra.offroad[s.zone]?'Hors route −'+(100-Terra.offroad[s.zone])+' %':'',s.fertility?'Fertilité '+s.fertility+' % · '+s.yield+' vivres par récolte':''].filter(Boolean).join(' · ')
  }
  for(const el of $('wmLayers').children)el.onclick=()=>{layer=el.dataset.layer;drawLayer()}
  area.onclick=e=>{
    const box=area.getBoundingClientRect()
    point={x:Math.min(639,Math.floor((e.clientX-box.left)*640/box.width)),y:Math.min(359,Math.floor((e.clientY-box.top)*360/box.height))}
    drawLayer()
  }
  area.onkeydown=e=>{
    const step=e.shiftKey?20:4
    const move={ArrowRight:[step,0],ArrowLeft:[-step,0],ArrowUp:[0,-step],ArrowDown:[0,step]}[e.key]
    if(!move)return
    e.preventDefault()
    point={x:Math.max(0,Math.min(639,point.x+move[0])),y:Math.max(0,Math.min(359,point.y+move[1]))}
    drawLayer()
  }
  let layout,previewSpec,scheduled,editing
  const viewer=()=>!admin&&coop
  function active(){return dialog.open}
  function preview(){
    clearTimeout(scheduled)
    const canvas=$('preview')
    const ctx=canvas.getContext('2d')
    const showExisting=!previewSpec||!editing
    game=showExisting?(admin?createIsland(structuredClone(S)):island):createIsland(null,undefined,previewSpec)
    const source=game.state
    sheet=Terra.survey(game)
    point={x:320,y:180}
    $('wmDescription').textContent=(showExisting?'Territoire actuel · ':'Aperçu · ')+(Terra.descriptions[source.terra?.layout]||'Belle-Rive classique')+' Sélectionne un point de la carte.'
    const prev=c
    const savedSeed=seed,savedLights=streetLights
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
        if(Maris.plans.some(p=>p.type===type))coastal(o,0,source)
      }
      base=ctx.getImageData(0,0,640,360)
      drawLayer()
      const trees=source.objects.filter(o=>o.type==='Forêt').length
      const stone=source.objects.filter(o=>o.type==='Rocher').length
      $('wmDetails').textContent=sheet.land+' % de terres · '+sheet.linked+' % des sols cultivables accessibles · '+sheet.rich+' % riches et accessibles · '+trees+' arbres · '+stone+' gisements'
      $('wmStock').textContent=viewer()?'Aperçu local · Seule l’administration du monde peut changer le terrain.':admin?'Une archive sera créée avant le changement.':'Tu pourras revenir au monde précédent.'
    }finally{
      land.getContext('2d').putImageData(original,0,0)
      heights.set(oldHeights)
      c=prev;seed=savedSeed;streetLights=savedLights
    }
  }
  function change(event){
    if(event)editing=true
    $('wmBack').hidden=!editing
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
    button.onclick=()=>{layout=id;editing=true;change()}
    $('layouts').append(button)
  }
  $('wmBack').onclick=()=>{
    editing=false
    layout=S.terra?.layout||'island'
    $('wmSeed').value=S.terra?.seed||Terra.randomSeed()
    change();preview()
  }
  $('wmSeed').oninput=change
  $('dice').onclick=()=>{$('wmSeed').value=Terra.randomSeed();editing=true;change()}
  $('wmClose').onclick=()=>dialog.close()
  dialog.onclose=()=>{clearTimeout(scheduled);game=base=sheet=null}
  $('generate').onclick=async()=>{
    if(!previewSpec||viewer())return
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
    editing=false
    layer='landscape'
    const spec=S.terra
    layout=spec?.layout||'island'
    $('wmCurrent').textContent=spec?'Monde actuel · '+Terra.layouts[layout]+' · '+spec.seed:'Monde actuel · Belle-Rive classique'
    $('wmSeed').value=spec?.seed||Terra.randomSeed()
    $('generate').hidden=viewer()
    change()
    preview()
    dialog.showModal()
  }
  if(!admin){
    $('terra').prepend(icon('Terre',25))
    $('climate').onclick=forecast
  }
  const timeLabel=sky=>String(Math.floor(sky.hours)).padStart(2,'0')+' h '+(S.realHour!=null?String(Math.round(sky.hours*60)%60).padStart(2,'0')+' ':'')+'· '+sky.weather
  function hud(){
    const sky=Terra.sky(S)
    $('climate').textContent='Natura · '+(S.natura.event?.name||Natura.seasons[Natura.season(S)])+(innerWidth>620?' · '+timeLabel(sky):S.realHour!=null?' · '+timeLabel(sky).split(' · ')[0]:'')
    Almanac.update()
    if(selected===5)$('hint').textContent='Terre · Rivage gratuit · Eau profonde 1 pierre · Stock '+(S.stone||0)
  }
  function forecast(){Almanac.open()}
  return {open,active,hud,forecast}
})()
