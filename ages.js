const Ages=(()=>{
 const dialog=$('ages')
 let page,last
 function goal(){
   const next=Aetas.ages[S.aetas.age+1]
   if(S.aetas.age>=S.aetas.caps?.age)return 'Plafond du monde · '+Aetas.ages[S.aetas.caps.age].name
   if(!next)return 'Empire · Tous les âges sont acquis.'
   const missing=[]
   if(next.pop>S.people.length)missing.push((next.pop-S.people.length)+(next.pop-S.people.length===1?' habitant de plus':' habitants de plus'))
   if(next.day>day())missing.push('attendre le jour '+next.day)
   if(next.pop>Math.min(S.populationLimit,S.aetas.caps?.population??1000))missing.push('plafond de l’île insuffisant')
   else if(next.pop>island.capacity()){
     const count=Math.ceil((next.pop-island.capacity())/island.age().beds)
     missing.push('construire '+count+(count===1?' maison':' maisons'))
   }
   return next.name+' · '+missing.join(' · ')
 }
 function open(index=S.aetas.age){
   select(0)
   page=index
   last=null
   dialog.showModal()
   dialog.scrollTop=0
   update()
 }
 function update(){
   const a=S.aetas
   const label='Aetas · '+island.age().name
   if($('ageBadge').textContent!==label)$('ageBadge').textContent=label
   $('ageBadge').classList.toggle('on',selected>=10)
   if(!dialog.open)return
   const locked=coop&&(Ocean.readonly||accounts.user?.role==='visitor')
   const key=JSON.stringify([page,a,locked,S.populationLimit,S.people.length,day(),S.wood,S.stone,S.uid,S.objects.length])
   if(key===last)return
   last=key
   $('ageStock').textContent='Jour '+day()+' · '+S.people.length+'/'+island.capacity()+' habitants · '+S.wood+' bois · '+S.stone+' pierres'+(locked?' · Observation':'')
   $('ageGoal').textContent=goal()+(a.caps?.research!=null?' · Recherches '+a.known.length+'/'+a.caps.research:'')
   for(const [i,b] of [...$('eras').children].entries()){
     b.className=i<=a.age?'owned':''
     b.setAttribute('aria-pressed',i===page)
   }
   const era=Aetas.ages[page]
   $('agePlans').textContent=era.name+' · '+era.beds+' places par maison'+(page===5?' · '+Math.min(S.populationLimit||360,a.caps?.population??1000)+' habitants maximum':'')
   $('blueprints').replaceChildren()
   if(page===0)$('blueprints').textContent='Maisons et champs sont disponibles dans la barre du bas.'
   for(const [i,t] of Aetas.plans.entries()){
     if(t.age!==page)continue
     const b=document.createElement('button'),canvas=make(44,44),prev=c
     c=canvas.getContext('2d');civic({type:t.type,x:22,y:37});c=prev
     const reason=Aetas.reason(S,t)
     b.innerHTML='<b>'+t.type+'</b><small>'+t.use+'</small><strong>'+(reason||'Placer')+' · '+t.wood+' bois · '+t.stone+' pierres</strong>'
     b.prepend(canvas)
     b.disabled=!!locked||!!reason
     if(Aetas.has(S,t.type))b.className='owned'
     b.onclick=()=>{dialog.close();select(10+i)}
     $('blueprints').append(b)
   }
   const techs=Aetas.techs.filter(t=>t.age===page)
   const affinity=Aetas.techs[a.affinity]
   $('researchTitle').textContent='Recherches · '+era.name+' · '+a.points+' savoirs'+(techs.length?' · '+techs.filter(t=>Aetas.knows(S,t.name)).length+'/'+techs.length+' acquis':'')
   $('affinity').textContent=!techs.length?'Aucune recherche pour cet âge.':
     affinity.age===page?'Affinité de l’île · '+affinity.name+' coûte 2 savoirs de moins.':''
   $('branches').replaceChildren()
   for(const t of techs){
     const b=document.createElement('button'),reason=Aetas.reason(S,t)
     b.disabled=!!locked||!!reason
     b.className=Aetas.knows(S,t.name)?'owned':''
     b.innerHTML='<b>'+t.name+'</b><small>'+t.use+'</small><strong></strong>'
     b.querySelector('strong').textContent=(reason||'Apprendre')+(b.className?'':' · '+Aetas.cost(S,t)+' savoirs')
     b.onclick=()=>{
       if(coop)online.enqueue({command:'research',tech:t.name})
       else island.research(t.name)
       update()
     }
     const parent=Aetas.techs.find(v=>v.name===t.requires)
     if(parent&&!Aetas.knows(S,parent.name)){
       const hint=document.createElement('small')
       hint.textContent='Prérequis · '+parent.name+' ('+Aetas.ages[parent.age].name+')'
       b.append(hint)
     }
     $('branches').append(b)
   }
 }
 for(const [i,t] of Aetas.ages.entries()){
   const b=document.createElement('button')
   b.innerHTML=t.name+'<small>'+t.pop+' hab. · J'+t.day+'</small>'
   b.onclick=()=>{page=i;update()}
   $('eras').append(b)
 }
 $('ageBadge').onclick=()=>open()
 $('ageExit').onclick=()=>dialog.close()
 return {update,open,goal,get active(){return dialog.open}}
})()
