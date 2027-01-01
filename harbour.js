const Harbour=(()=>{
 const dialog=$('harbour')
 let reports,reportKey='',timer,markers=[],source
 const lot=k=>Maris.lots[k]+' '+Maris.goods[k].toLowerCase()
 function message(text){
   if(!dialog.open)return
   clearTimeout(timer)
   $('marineNotice').textContent=text
   timer=setTimeout(()=>$('marineNotice').textContent='',4500)
 }
 let settings,deskKey
 function dispatch(op){
   const a={command:'survey',op,key:$('heading').value,safe:$('course').value==='safe'}
   if(coop)return online.enqueue(a)
   const dest=Exploratio.coasts(S).find(d=>d.key===a.key)
   const error=Exploratio.order(S,a,dest,undefined,island.controlled)
   message(error||(op==='build'?'Capitainerie ouverte !':'L’équipage appareille.'))
   update()
 }
 $('surveyPanel').ontoggle=()=>update()
 $('buildSurvey').onclick=()=>dispatch('build')
 $('sendCrew').onclick=()=>dispatch('sail')
 $('course').onchange=$('heading').onchange=()=>update()
 function compass(b,dest){
   const c=$('windRose').getContext('2d')
   const map=c.canvas
   map.style.cursor=b.trip?'default':'pointer'
   map.onclick=e=>{
    if(S.maris.survey?.trip)return
    const rect=map.getBoundingClientRect()
    const x=(e.clientX-rect.left)*510/rect.width,y=(e.clientY-rect.top)*180/rect.height
    const i=Exploratio.winds.findIndex((w,n)=>Math.hypot(x-255-194*Math.sin(n*Math.PI/4),y-90+62*Math.cos(n*Math.PI/4))<29)
    if(i>=0){$('heading').value='wind-'+i;update()}
   }
   const sea=c.createLinearGradient(0,0,510,180)
   sea.addColorStop(0,'#103945');sea.addColorStop(1,'#226568')
   c.fillStyle=sea;c.fillRect(0,0,510,180)
   c.strokeStyle='#ffffff21'
   for(let i=0;i<510;i+=20){c.beginPath();c.moveTo(i,0);c.lineTo(i,180);c.stroke()}
   for(let i=0;i<180;i+=20){c.beginPath();c.moveTo(0,i);c.lineTo(510,i);c.stroke()}
   c.textAlign='center';c.font='bold 14px Georgia'
   c.setLineDash([4,5])
   for(let i=0;i<8;i++){
     const a=i*Math.PI/4,x=255+Math.sin(a)*194,y=90-Math.cos(a)*62
     const seen=b.known.includes('wind-'+i),chosen=dest.key==='wind-'+i
     c.strokeStyle=chosen?'#ffd774':'#c5eddb6e';c.lineWidth=chosen?3:1
     c.beginPath();c.moveTo(255,90);c.lineTo(x,y);c.stroke()
     c.fillStyle=seen?'#8fcd9b':'#163b48'
     c.beginPath();c.ellipse(x,y,26,13,0,0,7);c.fill();c.stroke()
     c.fillStyle=seen?'#133e46':chosen?'#ffd774':'#f3f1cd'
     c.fillText(Exploratio.winds[i]+(seen?'':' ?'),x,y+5)
   }
   c.fillStyle='#edb859';c.fillRect(237,99,36,5)
   c.fillStyle='#fff0c8';c.beginPath();c.moveTo(255,68);c.lineTo(255,96);c.lineTo(238,96);c.fill()
   c.fillStyle='#fa9961';c.beginPath();c.moveTo(258,73);c.lineTo(258,96);c.lineTo(273,96);c.fill()
 }
 function desk(locked,yard){
   const b=S.maris.survey,t=b?.trip,r=settings?.rules||Exploratio.defaults
   $('buildSurvey').hidden=!!b
   $('buildSurvey').disabled=!!locked||!yard||S.people.length<16||S.wood<12||S.stone<4
   $('surveyDesk').hidden=!b
   $('surveyHint').textContent=!b?'Dès 16 habitants, ajoute la capitainerie au chantier naval pour envoyer trois adultes cartographier les horizons.':!yard?'Reconstruis le chantier naval pour reprendre la mer.':'Huit horizons à explorer'+(Ocean.enabled?' · Pour relever un port fédéré, ouvre Monde → Ports.':'')
   if(!b)return
   const sel=$('heading'),safe=$('course').value==='safe'
   const key=JSON.stringify([b.known,b.journal,settings,sel.value,t?.key])
   if(deskKey!==key){
    const choices=Exploratio.coasts(S,settings?.nations),old=sel.value
    sel.replaceChildren(...choices.map(d=>new Option(d.label,d.key)))
    if(choices.some(p=>p.key===old))sel.value=old
    compass(b,t||choices.find(d=>d.key===sel.value))
    $('finds').textContent=b.known.length+(b.known.length===1?' carte':' cartes')+' · Vestiges '+b.relics.length+'/4'+(b.relics.length?' · '+b.relics.join(', '):'')
    $('surveyJournal').replaceChildren(...b.journal.map(m=>{const el=document.createElement('li');el.textContent=m;return el}))
    deskKey=key
   }
   $('surveyOrders').hidden=!!t
   $('crewLog').textContent=t?(t.storm?'Tempête en mer':'En mer')+' · '+Math.ceil(t.left)+' s · '+t.crew.map(c=>c.role+' · '+c.name).join(' / '):''
   if(t)return
   const d=Exploratio.coasts(S,settings?.nations).find(v=>v.key===sel.value)
   const q=Exploratio.plan(d.miles,safe,r),far=r.range>0&&d.miles>r.range
   $('voyageCost').textContent=far?'Hors de portée · maximum '+r.range+' milles':q.food+' vivres · '+q.wood+' bois · '+q.duration+' s · Tempête '+q.risk+' % · Naufrage si tempête '+r.severity+' %'
   $('sendCrew').disabled=!!locked||!yard||far||!!S.maris.expedition||S.wood<q.wood||S.food<q.food
 }
 function open(){
   closePanel()
   select(0)
   $('marineNotice').textContent=''
   update(true)
   dialog.showModal()
 }
 function command(action){
   if(coop)online.enqueue(action)
   else if(action.command==='explore')message(island.explore()||'La goélette quitte le port.')
   update()
 }
 function guides(){
   if(source!==island||markers.tool!==selected){
     source=island
     markers=[]
     markers.tool=selected
     const plan=Maris.plans[selected-7]
     for(let y=28;y<350;y+=4)for(let x=14;x<626;x+=4){
       if(Maris.site(S,plan,{x,y},island))markers.push({x,y})
     }
   }
   for(const p of markers)r(p.x-2,p.y-2,4,4,'#0c87569c')
   if(mouse){
     const valid=Maris.site(S,Maris.plans[selected-7],mouse,island)
     oval(mouse.x,mouse.y,9,5,valid?'#c3ff5a':'#d74836')
   }
 }
 function update(force=false){
   const m=S.maris
   $('maris').classList.toggle('on',selected>=7&&selected<=9)
   $('maris').title='Constructions maritimes · '+m.plans.length+'/3 plans débloqués'
   if(!dialog.open&&!force)return
   const locked=coop&&(Ocean.readonly||accounts.user?.role==='visitor')
   $('marineStats').textContent=S.people.length+' habitants · Jour '+day()+' · '+S.wood+' bois · '+S.stone+' pierres · '+S.food+' vivres'
   const yard=Maris.find(S,'Chantier naval')
   Maris.plans.forEach((plan,i)=>{
     const row=$('plans').children[i]
     const built=Maris.find(S,plan.type)
     const ready=m.plans.includes(plan.type)
     const problem=Maris.reason(S,plan)
     const state=row.querySelector('strong')
     state.className=ready?'ready':''
     const missing=[]
     if(S.people.length<plan.pop)missing.push((plan.pop-S.people.length)+' hab.')
     if(day()<plan.day)missing.push((plan.day-day())+' j')
     state.textContent=built?'En service':!ready?plan.pop+' hab. · Jour '+plan.day+' · Il manque '+missing.join(' et '):(problem||'Plan débloqué')
     const button=row.querySelector('button')
     button.disabled=!!problem||!!locked
     button.textContent=built?'Construit':ready?'Placer':'Verrouillé'
   })
   if($('surveyPanel').open)desk(locked,yard)
   const underway=m.expedition||m.cargo.length
   $('fleetInfo').textContent=(locked?'Observation uniquement · ':'')+'Spécialité · '+Maris.goods[m.native]+
     (yard?' · '+Maris.rare.map(k=>Maris.goods[k]+' '+S[k]).join(' · '):'')+
     (underway?' · '+[m.expedition,...m.cargo].filter(Boolean).map(v=>(v.kind?'Marchand':'Exploration')+' '+Math.ceil(v.end-S.time)+' s').join(' · '):'')+
     (m.routes?' · '+m.routes+' expédition(s) achevée(s)':'')
   $('expedition').disabled=!!locked||!yard||!!m.survey?.trip||!!m.expedition||S.wood<3||S.food<5
   $('seeMap').hidden=!Ocean.enabled
   $('commerce').hidden=!!locked||!Ocean.enabled||!yard
   if(!$('commerce').hidden)partnerInfo()
 }
 function partnerInfo(){
   const p=reports?.partners.find(row=>row.id===$('partner').value)
   $('barter').disabled=!p?.ready||$('outLot').value===$('inLot').value||!!S.maris.cargo.length
   $('pact').hidden=!p||p.id==='port'
   $('pact').disabled=!p?.ready&&!p?.allied
   $('pact').textContent=p?.allied?'Quitter l’alliance':'Proposer une alliance'
   $('barter').textContent=p?.id==='port'?'Échanger avec le port':'Proposer un échange'
   $('dealHelp').textContent=!p?'Recherche des autres ports…':!p.ready?'Ce village ne possède pas encore de chantier naval.':
     (p.allied?'Alliés · Traversée deux fois plus rapide. ':'')+(p.id==='port'?'Belle-Rive accepte immédiatement si ses réserves le permettent.':'Le destinataire doit accepter. Les stocks sont vérifiés au moment de l’accord.')
 }
 function receive(data){
   if(data.survey)settings=data.survey
   if(data.error)message(data.error)
   else if(dialog.open&&data.state.logs?.[0]!==S.logs[0])message(data.state.logs[0])
   if(!data.maritime)return
   reports=data.maritime
   const key=JSON.stringify(reports)
   if(key===reportKey)return
   reportKey=key
   const select=$('partner'),old=select.value
   select.replaceChildren()
   for(const p of reports.partners)select.add(new Option(p.name+' · '+Maris.goods[p.native]+(Industria.chains[p.specialty]?' · '+Industria.chains[p.specialty].name:''),p.id))
   if(reports.partners.some(p=>p.id===old))select.value=old
   $('proposals').replaceChildren()
   for(const o of reports.offers){
     const incoming=o.to===data.territory.id
     const p=reports.partners.find(row=>row.id===(incoming?o.from:o.to))
     if(!p)continue
     const row=document.createElement('article')
     row.textContent=p.name+' · '+(o.alliance?'Alliance':(incoming?'Recevoir '+lot(o.give)+' contre '+lot(o.take):'Envoyer '+lot(o.give)+' contre '+lot(o.take)))
     for(const kind of incoming?['accept','cancel']:['cancel']){
       const b=document.createElement('button')
       b.textContent=kind==='accept'?'Accepter':incoming?'Refuser':'Annuler'
       b.onclick=()=>command({command:kind,id:o.id})
       row.append(b)
     }
     $('proposals').append(row)
   }
   partnerInfo()
 }
 for(const [i,plan] of Maris.plans.entries()){
   const article=document.createElement('article')
   const canvas=make(44,44),prev=c
   c=canvas.getContext('2d');coastal({type:plan.type,x:21,y:36,dx:0,dy:0},0);c=prev
   const desc=document.createElement('div')
   desc.innerHTML='<b>'+plan.type+'</b><small>'+plan.use+'</small><small>'+plan.wood+' bois'+(plan.stone?' · '+plan.stone+' pierres':'')+'</small><strong></strong>'
   const b=document.createElement('button')
   b.onclick=()=>{dialog.close();select(7+i)}
   article.append(canvas,desc,b);$('plans').append(article)
 }
 for(const k of Object.keys(Maris.goods)){
   $('outLot').add(new Option(lot(k),k));$('inLot').add(new Option(lot(k),k))
 }
 $('inLot').value='wood'
 for(const id of ['partner','outLot','inLot'])$(id).onchange=partnerInfo
 $('maris').onclick=open
 $('marineClose').onclick=()=>dialog.close()
 $('expedition').onclick=()=>command({command:'explore'})
 $('seeMap').onclick=()=>{dialog.close();Ocean.open()}
 $('pact').onclick=()=>{
   const to=$('partner').value
   command({command:reports.partners.find(row=>row.id===to).allied?'leave':'ally',to})
 }
 $('barter').onclick=()=>command({command:'trade',to:$('partner').value,give:$('outLot').value,take:$('inLot').value})
 return {open,update,receive,guides,get active(){return dialog.open}}
})()
