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
   const underway=m.expedition||m.cargo.length
   $('fleetInfo').textContent=(locked?'Observation uniquement · ':'')+'Spécialité · '+Maris.goods[m.native]+
     (yard?' · '+Maris.rare.map(k=>Maris.goods[k]+' '+S[k]).join(' · '):'')+
     (underway?' · '+[m.expedition,...m.cargo].filter(Boolean).map(v=>(v.kind?'Marchand':'Exploration')+' '+Math.ceil(v.end-S.time)+' s').join(' · '):'')+
     (m.routes?' · '+m.routes+' expédition(s) achevée(s)':'')
   $('expedition').disabled=!!locked||!yard||!!m.expedition||S.wood<3||S.food<5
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
