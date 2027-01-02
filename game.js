const world=$('world'), screenCtx=world.getContext('2d'), view=make(640,360), key='bellerive1'
const tips=['Clique sur un habitant ou un bâtiment pour découvrir son histoire.','Maison · 12 bois · 4 places. Choisis une clairière.','Champ · 6 bois · Produit des vivres.','Plante un arbre sur l’herbe. Il grandira en deux jours.','Clique ou fais glisser sur l’herbe. Les habitants y marchent plus vite.','Clique sur le rivage pour agrandir l’île.','Retire un arbre, un chemin ou un bâtiment. Un bâtiment rend la moitié du bois.']
let following=false,rate=1,selected=0,focus=null,camX=320,camY=180,z=1,scale,mouse,down,moved,timer,refresh,water=0
let S,island
const distance=(a,b)=>hypot(a.x-b.x,a.y-b.y)
const coop=location.pathname==='/coop' && location.protocol.startsWith('http')
function initial(saved){
 island=createIsland(saved,toast,saved?undefined:{layout:'island',seed:Terra.randomSeed()})
 S=island.state
}
const day=()=>island.day(),houses=()=>island.houses(),hit=p=>island.hit(p)
function tick(dt){
 const districts=S.urban.districts
 island.tick(dt)
 if(S.urban.districts!==districts)paint()
 if(focus&&!focus.type&&!S.people.includes(focus))closePanel()
}
function toast(msg){$('toast').textContent=msg;$('toast').style.display='block';clearTimeout(timer);timer=setTimeout(()=>$('toast').style.display='none',3200)}
function save(show=false){if(coop)return;try{localStorage.setItem(key,JSON.stringify(S));if(show)toast('Partie sauvegardée')}catch{toast('Sauvegarde locale indisponible')}}
function center(){following=false;camX=320;camY=180;z=1;resize()}
function zoom(f){if(!Persona.active&&coop&&Ocean.enabled&&z*f<.64&&!Worlds.active()){Ocean.open();return}z=Math.max(.65,Math.min(7,z*f));resize()}
function resize(){
 world.width=innerWidth;world.height=innerHeight
 const wide=['archipelago','continent','magna','twins','fjords','delta'].includes(S.terra?.layout)
 scale=Math.min(innerWidth/(wide?652:590),S.terra?(innerHeight-172)/(wide?352:330):(innerHeight-142)/303)*z
 if(innerWidth<800)scale=Math.max(scale,Math.min(innerWidth/390,innerHeight/300)*z)
 scale=Math.max(.5,scale)
 view.width=Math.ceil(innerWidth/scale);view.height=Math.ceil(innerHeight/scale)
}
function closePanel(){following=false; $("panel").classList.remove("profile");focus=null;refresh=null;$('panel').style.display='none'}
function panel(title,body){let el=$('panel');el.style.display='block';el.innerHTML='<button class="close" aria-label="Fermer" onclick="closePanel()">×</button><h2>'+title+'</h2>'+body}
let clockMode='classic',yearDays=1
function menu(){closePanel();panel('Orbis · '+$('islandName').textContent,'<b>'+goal()+'</b><p>Un jour dure '+(clockMode==='classic'?'50 secondes à vitesse normale':clockMode==='hour'?'une heure':'24 heures')+'. Chaque habitant mange une ration par jour et vieillit d’un an tous les '+yearDays+' jours. À 16 ans, les jeunes travaillent. Dès 80 ans, les anciens peuvent nous quitter.</p><p>Avec 70 % de bonheur, 12 vivres après le repas et une place libre, une naissance coûte 4 vivres. Un champ donne 2 à 4 vivres selon le sol. Observe une parcelle pour vérifier sa fertilité.</p><p>Fais glisser la carte pour explorer. Utilise la molette pour zoomer, '+(coop?'temps géré par le serveur':'Espace pour la pause')+' et Échap pour observer.</p>' + (coop?online.help():'<small>Sauvegarde automatique sur cet appareil.</small><button onclick="save(true);closePanel()">Sauvegarder</button><button onclick="restart()">Nouvelle partie</button><button onclick="restoreSolo()">Revenir au monde précédent</button>'))}
function toggleVillage(open){
 $('villageTools').hidden=!open
 $('villageMenu').setAttribute('aria-expanded',String(open))
 if(open)closePanel()
}
$('villageMenu').onclick=()=>toggleVillage($('villageTools').hidden)
document.addEventListener('click',event=>{
 if(!event.target.closest('#villageMenu'))toggleVillage(false)
})
document.addEventListener('keydown',event=>{if(event.key==='Escape')toggleVillage(false)})
function restart(){if(!coop)Worlds.open()}
function createWorld(spec){
 const next=createIsland(null,toast,spec)
 try{
   localStorage.setItem(key+'-previous',JSON.stringify(S))
   localStorage.setItem(key,JSON.stringify(next.state))
 }catch{throw Error('Sauvegarde impossible. La partie actuelle est conservée.')}
 island=next;S=next.state
 paint();center();select(0);speed(1);hud()
}
function restoreSolo(){
 if(coop)return
 try{
   const value=localStorage.getItem(key+'-previous')
   if(!value)return toast('Aucune partie précédente.')
   if(!confirm('Revenir à la partie précédente ? Les deux sauvegardes seront échangées.'))return
   const next=createIsland(JSON.parse(value),toast)
   const old=JSON.stringify(S)
   localStorage.setItem(key+'-previous',old)
   try{localStorage.setItem(key,value)}catch(err){localStorage.setItem(key+'-previous',value);throw err}
   island=next;S=next.state;paint();center();select(0);speed(1);hud()
 }catch{toast('Restauration impossible.')}
}
function goal(){return S.level<3?'Objectif · '+[12,20,30][S.level]+' habitants (+15 bois)':Ages.goal()}
function logbook(){closePanel();panel('Journal du village','<button onclick="Annals.open()">Historia · Archives de l’île</button><b>'+goal()+'</b><hr>'+S.logs.map(m=>'<p>'+m+'</p>').join(''))}
function villagers(){
 closePanel()
 panel('Les habitants','<small>'+S.people.length+' habitants · '+island.capacity()+' places</small><p>'+goal()+'</p><label>Habitants visibles <select id="crowd"><option value="15">15</option><option value="40">40</option><option value="80">80</option><option value="0">Tous</option></select></label><div id="roster"></div>')
 if(!coop||!Ocean.readonly&&accounts.user?.role!=='visitor'){
  const hero=S.people.find(v=>v.founderHero)
  const b=document.createElement('button');b.id='newHero'
  b.textContent=hero?'Retrouver '+hero.name:'Créer mon personnage'
  b.onclick=()=>hero?Persona.play(hero.uid):Life.open(true)
  $('roster').before(b)
  for(const v of S.people.filter(p=>p.legacyFrom&&!p.founderHero&&!p.heirOf&&!p.citizenLegacy)){
   const heir=document.createElement('button')
   heir.textContent='Prendre la relève · '+v.name
   heir.onclick=()=>Persona.play(v.uid)
   $('roster').before(heir)
  }
 }
 $('crowd').value=String(Crowd.limit)
 $('crowd').onchange=()=>Crowd.set(Number($('crowd').value))
 for(const p of S.people){
   const b=document.createElement('button')
   b.textContent=p.name+' · '+(p.spiritual||p.legal||p.artist||Scientia.roles[p.post]||p.job)+(p.guard?' · Garde':'')+(p.uid===S.civitas.chief?' · Chef du village':'')
   b.onclick=()=>profile(p.uid)
   $('roster').append(b)
 }
}
function profile(uid){
 const p=S.people.find(v=>v.uid===uid)
 if(!p)return
 closePanel();focus=p
 $('panel').classList.add('profile')
 panel('','<div id="trade"></div><div id="fortune"></div><button id="incarnate">Incarner</button><p id="job"></p><small id="routine"></small><div id="criminalRecord"></div><button id="biography">Anima · Carnet de vie <span>↗</span></button><div id="needs"></div><div id="kin"></div><div class="lifeActions"><button onclick="locate()">Suivre</button><button onclick="villagers()">Habitants</button></div>')
 $('incarnate').style.display=p.age>=18&&(!coop||!Ocean.readonly&&accounts.user?.role!=='visitor')?'flex':'none'
 $('incarnate').textContent='Incarner '+p.name
 $('incarnate').onclick=()=>Persona.play(uid)
 $('biography').onclick=()=>Diary.open(uid)
 const fields=[['Faim','hunger','#c17432'],['Énergie','energy','#438b84'],['Santé','health','#669439'],['Bonheur','joy','#c48a16']]
 for(const [label,key,color] of fields){
   const row=document.createElement('div')
   row.innerHTML='<span>'+label+'</span><meter min="0" max="100" aria-label="'+label+'" id="life-'+key+'" style="--ink:'+color+'"></meter><small></small>'
   $('needs').append(row)
 }
 let previous
 refresh=()=>{
   const v=focus
   $('panel').querySelector('h2').textContent=v.name+' · '+v.age+' ans'
   $('trade').textContent=(v.spiritual||v.legal||v.artist||Scientia.roles[v.post]||v.job)+(Scientia.label(v)?' · '+Scientia.label(v):'')+(v.onCall?' · Garde médicale':'')+(v.retiredCare?' · Accompagnement senior':'')+(v.ill?' · Brumite':'')+' · Instruction '+(v.education||0)+' %'+(v.mentor?' · Héritage '+v.mentor.job+' +'+v.mentor.skill:'')+(v.age>=16?' · Niveau '+(1+Math.floor(v.skill/3)):'')
   const deeds=Object.values(S.market.owners).filter(owner=>owner===v.uid).length
   $('fortune').textContent=v.coins+' pièces dont '+(v.savings||0)+' en banque'+(v.age>=18?' · '+Mercatura.classes[Mercatura.standing(v)]+(v.unemployed?' · Sans emploi depuis '+v.unemployed+' j':v.salary?' · Salaire '+v.salary+' · Impôt '+(v.tax||0):'')+(v.rent?' · Loyer −'+v.rent:'')+(v.received?' · Loyers +'+v.received:'')+(v.moved?' · Déménagement J'+v.moved:''):'')+(deeds?' · Propriétaire de '+deeds+' maison(s)':'')+(v.service?' · '+v.service:'')+(v.loan?' · Crédit '+Pecunia.label(v.loan.chain)+' · reste '+v.loan.due+' pièces'+(v.loan.late?' · retard '+v.loan.late+' j':''):'')+Industria.chains.map((r,i)=>S.industry.firms[i]?.partner===v.uid?' · Investisseur · '+r.name:'').join('')+(v.factory!=null?' · '+(v.haul?'Transport':'Atelier')+' · '+Industria.chains[v.factory].name:'')+Industria.chains.map((r,i)=>S.industry.firms[i]?.owner===v.uid?' · Propriétaire · '+r.name:'').join('')
   $('job').textContent=v.task+(v.transit?' · '+({bus:'En bus',rail:'En train',car:'En voiture',truck:'En camion',horse:'À cheval',cart:'En charrette',wait:'À l’arrêt'})[v.transit]:'')
   const record=$('criminalRecord')
   $('incarnate').disabled=!!v.custody||!!v.heirOf
   const expanded=record.firstChild?.open
   record.replaceChildren()
   if(v.age>=18){
    const details=document.createElement('details'),title=document.createElement('summary')
    title.textContent='Casier · '+(v.convictions||0)+' condamnation'+(v.convictions>1?'s':'')+(v.custody?' · Libération J'+v.custody.until:v.rehab?' · Réinsertion jusqu’à J'+v.rehab:'')
    details.append(title)
    for(const f of v.record||[]){const item=document.createElement('small');item.textContent='J'+f.day+' · '+f.type+' · '+f.fine+' pièces · '+f.days+' j de prison';details.append(item)}
    details.open=!!expanded;record.append(details)
   }
   $('routine').textContent=[S.realHour==null?'':island.schedule(v,S.realHour).label,v.age>=18&&v.opinion?Civitas.bloc(v.opinion).name+' · '+Civitas.law(v.opinion).name:'',v.age>=18&&S.religio.origin?Religio.label(v):''].filter(Boolean).join(' · ')
   for(const [,key] of fields){
     const m=$('life-'+key)
     m.value=Math.round(v[key]);m.nextSibling.textContent=m.value+' %'
   }
   const children=Object.keys(S.family).filter(id=>S.family[id].parents.includes(uid)).map(Number)
   const social=Object.entries(v.bonds)
   const groups=[['Couple',v.partner?[v.partner]:[]],['Parents',S.family[uid].parents],['Enfants',children],
     ['Amis',social.filter(([id,n])=>n>=8&&+id!==v.partner).map(([id])=>+id)],
     ['Rivaux',social.filter(([,n])=>n<0).map(([id])=>+id)]]
   const key=JSON.stringify([groups,S.people.length,S.family,S.hamlets,v.home])
   if(previous===key)return
   previous=key
   $('kin').replaceChildren()
   const home=document.createElement('small')
   home.textContent='Foyer · '+(S.hamlets[v.home]?.name||$('islandName').textContent)
   $('kin').append(home)
   for(const [title,ids] of groups){
     if(!ids.length)continue
     const line=document.createElement('div')
     line.textContent=title+' · '
     for(const id of ids){
       const entry=S.family[id]
       if(!entry)continue
       const b=document.createElement('button')
       b.textContent=entry.name+(entry.died?' †':entry.abroad?' ↗':'')
       b.disabled=!!entry.died||!!entry.abroad
       b.onclick=()=>profile(id)
       line.append(b)
     }
     $('kin').append(line)
   }
 }
 refresh()
}
function economy(){
 closePanel()
 panel('Le grenier','<div id="stores"></div><p>Chaque habitant mange une ration par jour. Au moulin, l’artisan échange deux bois et une pierre contre deux outils. Mineurs et bûcherons s’en servent pour rapporter une unité de plus.</p>')
 refresh=()=>{
   $('stores').textContent=S.food+' vivres · '+S.wood+' bois · '+(S.stone||0)+' pierres · '+S.tools+' outils'
   const stats=document.createElement('p')
   stats.textContent='Depuis la fondation · '+S.fish+' poissons pêchés et '+S.crafted+' outils fabriqués.'
   $('stores').append(stats)
   for(const h of Object.values(S.hamlets)){
     const line=document.createElement('p')
     line.textContent=h.name+' · '+h.sent+' vivres livrés au village'
     $('stores').append(line)
   }
 }
 refresh()
}

function inspect(p){
 closePanel()
 const animal=S.natura.animals.find(a=>distance(p,{x:a.x,y:a.y-6})<7)
 if(animal)return Almanac.inspectAnimal(animal)
 let v=drawnPeople.find(o=>distance(p,{x:o.x,y:o.y-7})<10&&S.people.some(v=>v.uid===o.uid))
 if(v)return profile(v.uid)
 let o=hit(p)
 if(!o){
   const site=island.soil(p.x,p.y)
   const access=site.fertility&&!island.reachable(p)?' · À relier au village':''
   toast(site.name+(site.fertility?' · Fertilité '+site.fertility+' % · '+site.yield+' vivres par récolte':'')+access)
   return
 }
 if(o.type==='Stèle')return Annals.read(o)
 if(o.type==='Chantier'){
  const job=S.urban.sites[o.id]
  if(job)return toast('Chantier · '+Math.floor(job.progress*100)+' % · '+(S.family[job.worker]?.name||'En attente d’un adulte disponible'))
 }
 if(Object.hasOwn(Cultura.venues,o.type)){
  const v=Cultura.venues[o.type],worker=S.people.find(p=>p.venue===o.id),row=S.culture.history.at(-1)
  const status=S.energy.off.includes(o.id)?'Hors tension':v.role?worker?worker.name+' · '+v.role:'En attente de personnel':'Fondé au jour '+(1+Math.floor(o.born/50))
  return toast(o.type+' · '+status+' · '+(v.theme?((row?.day===day()&&row.entries[o.id])||0)+' / '+v.capacity+' sorties':v.capacity+' lits'))
 }
 if(o.type==='Laboratoire')return toast('Laboratoire · '+S.people.filter(p=>p.workplace===o.id).length+' / 2 chercheurs · '+(S.energy.off.includes(o.id)?1:4)+' savoirs par chercheur et par jour')
 if(o.type==='Temple')return toast(Religio.label(o)+' · Niveau '+Religio.rank(o)+' · '+o.devotion+' jours de service')
 if(Sanitas.types.includes(o.type))return toast(o.type+' · '+({fire:'Intervention à 240 unités',police:'Patrouille à 180 unités',pharmacy:(S.energy.off.includes(o.id)?2:6)+' remèdes par jour',seniors:'12 places à 110 unités',court:'1 audience par jour avec juge et avocat',jail:'6 places'})[Sanitas.kinds[o.type]])
 if(Urbanus.furniture.includes(o.type))return toast(o.type+' · Aménagement public')
 if(Aetas.plans.some(plan=>plan.type===o.type))return Ages.open(Aetas.plans.find(plan=>plan.type===o.type).age)
 if(Maris.plans.some(plan=>plan.type===o.type))return Harbour.open()
 const lot=o.type==='Maison'&&Urbanus.survey(S).find(h=>h.id===o.id)
 focus=o;panel(o.type==='Maison'?Urbanus.names[Urbanus.survey(S).find(h=>h.id===o.id).tier]:o.type,{'Maison':(lot?Urbanus.zones[lot.zone]+' · '+lot.ageDays+' j'+(lot.empty?' · Vide depuis '+lot.empty+' j':'')+'<br>':'')+(S.hamlets[o.id]?.name||$('islandName').textContent)+' · '+island.beds(o.id)+' places · confort +'+Domus.comfort(S.domus?.[o.id])+'<p>'+S.people.filter(a=>a.home===o.id).map(a=>a.name).join(', ')+'</p>',Champ:'Fertilité '+island.soil(o.x,o.y).fertility+' %. Une récolte donne '+(island.soil(o.x,o.y).yield+Natura.crop(S)+Aetas.knows(S,'Semis')+Aetas.has(S,'Grenier'))+' vivres hors bonus de métier. Repousse en 16 secondes, ou 10 sous la pluie.',Moulin:'L’artisan fabrique '+(Aetas.has(S,'Forge')?4:2)+' outils avec deux bois et une pierre. Clique sur les vivres pour voir le stock.',Forêt:(o.ready-S.time>42?'Jeune pousse ou parcelle au repos. ':'')+'Les habitants y ramassent du bois. Les pommiers donnent aussi des fruits.',Rocher:(o.ready-S.time>36?'Gisement au repos. ':'')+'Utilise Retirer pour extraire 3 pierres. Une pierre permet de créer un îlot en eau profonde.'}[o.type])
}
function locate(){following=!following;if(following){z=2;resize()}$("panel").querySelector(".lifeActions button").textContent=following?"Arrêter le suivi":"Suivre"}
let templeFaith=null,cultureTool=false,studyTool=false,medical=false,transport=false,electric=false,design=null,waterTool=null,pipeStart=null,waterData,waterLayer
function select(i){Annals.cancel();templeFaith=null;cultureTool=studyTool=medical=transport=electric=false;waterTool=pipeStart=waterData=null;design=null;selected=i;closePanel();[...$('bar').children].forEach((b,j)=>b.classList.toggle('on',i===j));$('hint').textContent=(i===1?tips[i].replace('4 places',island.age().beds+' places'):i>=10?Aetas.plans[i-10].type+' · Choisis une clairière':tips[i]||Maris.plans[i-7].type+' · Choisis un emplacement en vert');$('hint').style.display=i?'block':'none';world.style.cursor=i?'crosshair':'grab'}
function clickMap(p){
 if(S.inns&&!selected&&!waterTool&&!design&&!Annals.event){
  const inn=S.objects.find(o=>S.inns[o.id]&&Math.abs(o.x+15-p.x)<=8&&p.y>=o.y-25&&p.y<=o.y-10)
  if(inn)return StayView.open(inn.id)
 }
 if(S.shops&&!selected&&!waterTool&&!design&&!Annals.event){
  const shop=S.objects.find(o=>S.shops[o.id]&&Math.abs(o.x-p.x)<=13&&p.y>=o.y-14&&p.y<=o.y-5)
  if(shop)return Shops.open(shop.id)
 }
 if(S.fair&&!selected&&!waterTool&&!design&&!Annals.event&&FairView.places(S).some(o=>Math.abs(p.x-o.x)<17&&p.y>=o.y-29&&p.y<=o.y+2))return FairView.open()
 if(Persona.active)return Persona.go(p)
 if(Annals.event)return Annals.place(p)
 if(waterTool){
  if(['pipe','line','bus','rail'].includes(waterTool)&&!pipeStart){
   pipeStart={x:p.x,y:p.y};$('hint').textContent=transport?'Choisis le second arrêt à 40–240 unités · Observer pour annuler':'Choisis l’arrivée à 120 unités maximum · Observer pour annuler';return
  }
  const action={command:'urban',op:cultureTool?'cultura':studyTool?'scientia':medical?'sanitas':transport?'mobilitas':electric?'energia':'aqua',kind:waterTool,faith:templeFaith,...(pipeStart||p),x2:p.x,y2:p.y}
  const error=(cultureTool?island.culturePreview:studyTool?island.studyPreview:medical?island.healthPreview:transport?island.transportPreview:electric?island.powerPreview:island.waterPreview)(action).error
  if(error)return toast(error)
  if(coop)online.enqueue(action)
  else{island.urban(action);paint();save()}
  select(0);return
 }
 if(design){
  const action={command:'urban',op:'build',kind:design,x:p.x,y:p.y}
  const error=island.preview(action).error
  if(error)return toast(error)
  if(coop)online.enqueue(action)
  else{island.urban(action);paint();save()}
  select(0);return
 }
 if(!selected)return inspect(p)
 if(coop)return online.enqueue({tool:selected,x:p.x,y:p.y})
 const error=island.act(selected,p)
 if(error)toast(error)
 else if(selected>=7)select(0)
 else if(selected>=4)paint()
}
function speed(n){if(coop)return toast('Temps géré par le serveur');displayRate(n)}
function displayRate(n){
 rate=n
 if(coop){
   const clock=document.querySelector('.time')
   clock.querySelectorAll('button').forEach(b=>{b.disabled=true;b.style.display='none'})
   $('serverRate').textContent=n?(clockMode==='classic'?'×'+n:clockMode==='hour'?'1 h/j':'24 h/j'):'Pause'
   return
 }
 document.querySelectorAll('.time button').forEach((el,i)=>el.classList.toggle('on',[0,1,2,4][i]===n))}
document.querySelectorAll('i').forEach(i=>i.replaceWith(icon(i.dataset.icon,i.dataset.icon=='flag'?38:30)))
function button(parent,k,fn,label){let el=document.createElement('button');el.title=k;el.append(icon(k,label?40:32),document.createElement('span'));el.lastChild.textContent=label||'';el.onclick=fn;$(parent).append(el);return el}
labels.forEach((k,i)=>button('bar',k,()=>select(i),k).title=tips[i])
let counters=['Habitants','Vivres','Bois','Bonheur'].map((k,i)=>button('stats',k,()=>{if(i===0)return villagers();if(i===1)return economy();closePanel();panel(k,[null,null,'Une maison coûte 12 bois et un champ 6. Les habitants ramassent le bois en forêt.','Des réserves abondantes rendent les habitants heureux. Les naissances nécessitent 70 % de bonheur.'][i])}))
function hud(){Persona.update();StayView.update();Kitchen.update();Shops.update();FairView.update();Worlds.hud();[S.people.length,S.food,S.wood,S.mood+'%'].forEach((v,i)=>counters[i].lastChild.textContent=v);$('day').textContent='Jour '+day();if(refresh)refresh();Harbour.update();Ages.update();MarketView.update();UrbanView.update();Diary.update();Council.update()}
function point(e){return {x:round((e.clientX/innerWidth-.5)*view.width+camX),y:round((e.clientY/innerHeight-.5)*view.height+camY)}}
const photoMode=on=>{
 select(0);toggleVillage(false);document.body.classList.toggle('photo',on)
 $('photoControls').hidden=!on
}
$('photoMode').onclick=()=>photoMode(true)
$('photoExit').onclick=()=>photoMode(false)
$('photoHide').onclick=()=>$('photoControls').hidden=true
$('photoSave').onclick=()=>{
 draw()
 const a=document.createElement('a')
 a.download='Orbis-J'+day()+'.png';a.href=world.toDataURL('image/png');a.click()
}
world.onpointerdown=e=>{if(e.button)return;world.setPointerCapture(e.pointerId);down=[e.clientX,e.clientY,camX,camY];moved=false}
world.onpointermove=e=>{mouse=point(e);if(!down)return;let dx=e.clientX-down[0],dy=e.clientY-down[1];if(hypot(dx,dy)>5)moved=true;if(moved&&selected===4){if(elevation(mouse.x,mouse.y)>=14)clickMap(mouse);return}if(moved){if(following)closePanel();camX=Math.max(0,Math.min(640,down[2]-dx/scale));camY=Math.max(0,Math.min(360,down[3]-dy/scale))}}
world.onpointerup=e=>{if(down&&!moved){if(document.body.classList.contains('photo'))$('photoControls').hidden=!$('photoControls').hidden;else{clickMap(point(e));hud()}}down=null}
world.onpointerleave=()=>mouse=null
world.onpointercancel=()=>down=null
world.oncontextmenu=e=>{e.preventDefault();select(0)}
function zoomAt(e,f){
 const p=point(e);zoom(f);if(Ocean.active)return;const q=point(e)
 camX=Math.max(0,Math.min(640,camX+p.x-q.x))
 camY=Math.max(0,Math.min(360,camY+p.y-q.y))
 mouse=point(e)
}
world.onwheel=e=>{e.preventDefault();zoomAt(e,Math.exp(Math.max(-.25,Math.min(.25,-e.deltaY*.0018))))}
const touches=new Map()
function spacing(){
 const [a,b]=touches.values()
 return hypot(a.clientX-b.clientX,a.clientY-b.clientY)
}
world.addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch')touches.set(e.pointerId,e)
 if(touches.size>=2){down=null;moved=true}
})
world.addEventListener('pointermove',e=>{
 if(!touches.has(e.pointerId))return
 if(touches.size!==2){touches.set(e.pointerId,e);return}
 const before=spacing()
 touches.set(e.pointerId,e)
 const [a,b]=touches.values()
 if(before>8)zoomAt({clientX:(a.clientX+b.clientX)/2,clientY:(a.clientY+b.clientY)/2},spacing()/before)
})
for(const event of ['pointerup','pointercancel','lostpointercapture'])world.addEventListener(event,e=>touches.delete(e.pointerId))
window.onkeydown=e=>{if(document.body.classList.contains('photo')){if(e.key==='Escape')photoMode(false);return}if($('lifeBook').open||$('archives').open||$('city').open||$('chatWindow').open||$('socialView').open||Persona.active)return;if($('login').open||Worlds.active()||Ocean.active||Harbour.active||Ages.active||Almanac.active||Diary.active||Council.active)return;if(e.code=='Space'){e.preventDefault();speed(rate?0:1)}if(e.key=='Escape')select(0)}
window.onresize=resize
if(!coop)try{S=JSON.parse(localStorage.getItem(key))}catch{}
initial(S)
paint();resize();select(0);displayRate(1);hud()
if(coop)accounts.init()
window.onpagehide=()=>save()
setInterval(hud,400);setInterval(()=>save(),10000)
let last=performance.now()
function frame(now){Persona.keys(now);let dt=Math.max(0,Math.min(.1,(now-last)/1000));last=now;water+=dt;if(!coop&&rate&&!Worlds.active())tick(dt*rate);draw();requestAnimationFrame(frame)}
requestAnimationFrame(frame)

