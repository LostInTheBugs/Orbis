const MarketView=(()=>{
 const view=$('marketView')
 let stamp
 function add(el,tag,text){
  const node=document.createElement(tag)
  node.textContent=text;el.append(node);return node
 }
 const fmt=v=>v.toLocaleString('fr-FR')
 function graph(){
  const canvas=$('marketChart'),ctx=canvas.getContext('2d')
  const rows=S.market.history.slice().reverse(),k=$('marketSeries').value
  ctx.clearRect(0,0,640,242)
  ctx.font='23px Trebuchet MS';ctx.fillStyle='#755134'
  if(!rows.length){ctx.fillText('Premier relevé au prochain jour',16,112);return}
  const low=Math.min(0,...rows.map(v=>v[k])),high=Math.max(1,...rows.map(v=>v[k]))
  const x=i=>84+528*i/Math.max(1,rows.length-1)
  const y=v=>183-146*(v-low)/(high-low)
  for(const n of [low,(low+high)/2,high]){
   ctx.fillText(fmt(Math.round(n)),2,y(n)+7,76)
   ctx.strokeStyle='#e2c99a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(84,y(n));ctx.lineTo(620,y(n));ctx.stroke()
  }
  ctx.fillText('J'+rows[0].day,84,224);ctx.fillText('J'+rows.at(-1).day,538,224)
  ctx.beginPath();rows.forEach((v,i)=>ctx.lineTo(x(i),y(v[k])))
  ctx.strokeStyle='#177167';ctx.lineWidth=5;ctx.stroke()
  ctx.lineTo(x(rows.length-1),184);ctx.lineTo(84,184);ctx.fillStyle='#258c7530';ctx.fill()
  ctx.fillStyle='#b84826';ctx.beginPath();ctx.arc(x(rows.length-1),y(rows.at(-1)[k]),7,0,Math.PI*2);ctx.fill()
 }
 function bankGraph(){
  const k=$('bankSeries').value,rows=S.bank.history.slice().reverse()
  const ctx=$('bankChart').getContext('2d')
  ctx.clearRect(0,0,580,196)
  const points=rows.map(d=>d[k])
  $('bankTrend').textContent=rows.length?'J'+rows[0].day+' → J'+rows.at(-1).day+' · '+fmt(points[0])+' → '+fmt(points.at(-1)):'Premier bilan au prochain jour'
  if(!rows.length)return
  const low=Math.min(...points),high=Math.max(...points)
  const x=i=>115+449*i/Math.max(1,rows.length-1)
  const y=v=>low===high?98:165-135*(v-low)/(high-low)
  ctx.font='23px Trebuchet MS';ctx.fillStyle='#755134'
  for(const n of new Set([low,(low+high)/2,high])){
   ctx.fillText(fmt(n),0,y(n)+7,104);ctx.fillStyle='#d5bc8d';ctx.fillRect(112,y(n),456,2);ctx.fillStyle='#755134'
  }
  ctx.beginPath();points.forEach((v,i)=>ctx.lineTo(x(i),y(v)))
  ctx.strokeStyle='#167367';ctx.lineWidth=5;ctx.stroke()
  ctx.beginPath();ctx.arc(x(points.length-1),y(points.at(-1)),8,0,Math.PI*2);ctx.fillStyle='#bc532a';ctx.fill()
 }
 function banking(){
  const bank=S.bank,has=Pecunia.active(S)
  $('bankHead').textContent='Pecunia · '+(has?'Banque et économie · '+bank.cash+' pièces de réserve':'Économie · Banque à construire')
  if(!$('pecunia').open)return
  const locked=coop&&(Ocean.readonly||accounts.user?.role==='visitor')
  const facts=$('bankFacts'),offers=$('financeOffers'),list=$('loanList'),stats=Pecunia.metrics(S)
  facts.replaceChildren();offers.replaceChildren();list.replaceChildren()
  for(const [name,n] of [['Masse monétaire',stats.money],['PIB estimé',stats.gdp],['Gini',stats.gini],['Livrets',stats.deposits]])add(add(facts,'div',name),'b',fmt(n))
  $('bankRate').textContent='Crédit '+stats.rate+' % · Livret '+bank.saving+' %'
  $('bankHealth').textContent=stats.count+(stats.count===1?' prêt · ':' prêts · ')+stats.debt+' pièces dues · '+stats.late+' en retard · '+bank.defaults+' défauts · '+bank.loss+' pièces perdues'
  bankGraph()
  function action(box,title,data){
   const b=add(box,'button',title)
   b.disabled=locked
   b.onclick=()=>{
    if(locked)return
    if(coop)online.enqueue({command:'bank',...data})
    else{
     const error=island.bank(data)
     $('bankMessage').textContent=error||''
     if(!error)save()
    }
    stamp=null;update()
   }
  }
  if(!has){
   const b=add(offers,'button','Voir le plan · Banque au Royaume')
   b.onclick=()=>{view.close();Ages.open(4)}
  }else{
   if(!bank.enabled)add(offers,'div','Nouveaux prêts suspendus.')
   else if(bank.cash<30)add(offers,'div','Réserves insuffisantes pour prêter 30 pièces.')
   for(let i=-1;i<Industria.chains.length;i++){
    const q=Pecunia.quote(S,i,island.controlled),f=S.industry.firms[i]
    if(q){
     const box=add(offers,'article',Pecunia.label(i)+' · '+S.people.find(v=>v.uid===q.uid).name)
     add(box,'small','Apport '+q.down+' · prêt '+q.amount+' à '+q.rate+' % variable · 2 pièces par jour')
     action(box,i===-1?'Acheter le logement':'Financer l’ouverture',{op:'loan',...q})
    }
    if(!f)continue
    const investor=Pecunia.investor(S,i,island.controlled)
    if(investor||f.partner){
     const box=add(offers,'article',Pecunia.label(i)+' · Capital')
     if(f.partner)add(box,'small',(S.family[f.partner]?.name||'Associé')+' détient 25 % des parts.')
     else{
      add(box,'small',investor.name+' apporte 12 pièces pour 25 % des parts.')
      action(box,'Associer '+investor.name,{op:'invest',chain:i,owner:f.owner,uid:investor.uid})
     }
    }
   }
   if(!offers.childElementCount)add(offers,'div','Aucune offre disponible.')
   add(list,'small','L’emprunteur conserve au moins 6 pièces. Le logement exige un marché et un apport variable selon le quartier. Pour créer une entreprise, il faut 12 pièces et les bâtiments indiqués dans Industria. Un seul prêt par adulte en emploi.')
  }
  for(const p of S.people.filter(v=>v.loan)){
   const l=p.loan
   const row=add(list,'div',p.name+' · '+Pecunia.label(l.chain)+' · '+l.due+' pièces restantes'+(l.late?' · '+l.late+'/5 retards':''))
   if(l.late)row.style.color='#a23b22'
  }
  $('bankEvents').replaceChildren()
  for(const [d,msg] of bank.events)add($('bankEvents'),'div','J'+d+' · '+msg)
  $('localBank').hidden=coop
 }
 $('bankSeries').onchange=bankGraph
 $('pecunia').ontoggle=()=>{
  if(!$('pecunia').open)return
  $('localBase').value=S.bank.base;$('localSaving').value=S.bank.saving;$('localLend').checked=S.bank.enabled
  banking()
 }
 $('localBank').onsubmit=e=>{
  e.preventDefault()
  if(coop)return
  const error=Pecunia.policy(S,{base:+$('localBase').value,saving:+$('localSaving').value,enabled:$('localLend').checked})
  $('bankMessage').textContent=error||'Taux enregistrés.'
  if(!error){save();banking()}
 }
 function industry(){
  const state=S.industry,root=$('workshops')
  const locked=coop&&(Ocean.readonly||accounts.user?.role==='visitor')
  const who=id=>S.people.find(p=>p.uid===id)?.name||'—'
  $('industryHead').textContent='Industria · '+Object.keys(state.firms).length+(Object.keys(state.firms).length===1?' entreprise':' entreprises')+' · Spécialité de l’île · '+Industria.chains[state.specialty].name
  if(!$('industrial').open)return
  root.replaceChildren()
  function order(i,op,owner,enabled){
   if(locked)return
   const action={command:'industry',chain:i,op,owner,enabled}
   if(coop)online.enqueue(action)
   else{
    const error=island.industry(action)
    if(error)toast(error)
    else save()
   }
   stamp=null;update()
  }
  for(const [i,r] of Industria.chains.entries()){
   const f=state.firms[i],special=i===state.specialty
   const box=add(root,'article','')
   const header=add(box,'div','')
   const canvas=make(44,40),prev=c
   c=canvas.getContext('2d')
   try{civic({x:22,y:33,type:i===0?'Boulangerie':i===2?'Mine de fer':r.sites[1]})}finally{c=prev}
   header.append(canvas)
   add(header,'b',r.name+(special?' ★':''))
   add(header,'small',r.price+' p. / unité')
   const stocks=add(box,'div','')
   stocks.className='stockline'
   for(const k of [r.raw,r.mid,r.out]){
    const cell=add(stocks,'span',Maris.goods[k])
    add(cell,'b',fmt(S[k]))
   }
   add(box,'small','Lot de '+(r.batch+Number(special))+' · '+r.sites.join(' → '))
   if(f){
    add(box,'strong',who(f.owner)+' · '+f.cash+' pièces en caisse')
    const crew=add(box,'div','')
    crew.className='crew'
    add(crew,'small','Atelier · '+who(f.staff?.[0]))
    const driver=S.people.find(v=>v.uid===f.staff?.[1])
    if(driver){
     const track=add(crew,'button','Suivre · '+driver.name)
     track.title='Suivre le transporteur'
     track.onclick=()=>{view.close();profile(driver.uid);locate()}
    }else add(crew,'small','Transport · —')
    add(box,'small',f.status+' · '+f.delivered+' livrées au total')
    const results=add(box,'div','Recettes '+f.sales+' − charges '+f.cost)
    results.className='result'
    add(results,'b',(f.profit>0?'+':'')+f.profit+' p.').style.color=f.profit<0?'#ab3826':'#166155'
    const borrower=S.people.find(p=>p.uid===f.owner&&p.loan?.chain===i)
    if(borrower)add(box,'small','Crédit professionnel en cours · '+borrower.loan.due+' pièces dues')
    if(f.cash<7)add(box,'strong','Risque de faillite demain').style.color='#ab3826'
    const actions=add(box,'div','')
    actions.className='businessActions'
    const reserve=add(actions,'button',f.reserve?'Libérer le lot':'Réserver un lot')
    reserve.title='Conserver '+r.batch+' unités pour le commerce maritime'
    reserve.disabled=locked;reserve.setAttribute('aria-pressed',String(!!f.reserve))
    reserve.onclick=()=>order(i,'reserve',f.owner,!f.reserve)
    const b=add(actions,'button','Liquider')
    b.disabled=locked||!!borrower
    b.onclick=()=>{if(confirm('Fermer cette entreprise et rendre la caisse à son propriétaire ?'))order(i,'close',f.owner)}
   }else{
    const {candidate,missing,error}=Industria.inspect(S,i,island.controlled)
    add(box,'strong',error||candidate.name+' · '+candidate.coins+' pièces')
    if(!locked&&Pecunia.quote(S,i,island.controlled)){
     const credit=add(box,'button','Voir le prêt · Pecunia')
     credit.onclick=()=>{$('pecunia').open=true;$('pecunia').scrollIntoView()}
    }
    if(missing.length){
     const t=Aetas.plans.find(plan=>plan.type===missing[0])
     const b=add(box,'button',t?'Voir le plan · '+t.type:'Placer un champ')
     b.disabled=!t&&locked
     b.onclick=()=>{view.close();if(t)Ages.open(t.age);else select(2)}
    }else{
     const b=add(box,'button','Ouvrir · 36 pièces')
     b.disabled=locked||!!error
     b.onclick=()=>order(i,'open',candidate.uid)
    }
   }
  }
  $('businessLog').replaceChildren()
  for(const [d,msg] of state.events.slice(0,5))add($('businessLog'),'div','J'+d+' · '+msg)
 }
 $('industrial').ontoggle=()=>{if(view.open)industry()}
 function update(){
  if(!view.open||!S.market)return
  const m=S.market,now=[S.bank.cash,S.bank.base,S.bank.saving,S.bank.enabled,JSON.stringify(S.industry),...Industria.keys.map(k=>S[k]),day(),S.uid,S.objects.length,S.food,S.wood,S.stone,m.till,m.imports,m.exports,S.people.length].join('/')
  if(stamp===now)return
  stamp=now
  $('marketCaption').textContent=$('islandName').textContent+' · Jour '+day()+' · '+S.people.length+' habitants · Trésor public '+fmt(S.civitas.treasury)+' pièces'
  industry()
  banking()
  const facts=$('marketFacts')
  facts.replaceChildren()
  const balance=S.people.reduce((s,p)=>s+p.coins,0)
  for(const [name,n] of [['Ventes du jour',fmt(m.turnover)+' p.'],['Inflation',(m.inflation>0?'+':'')+m.inflation+' %'],['Avoirs des habitants',fmt(balance)+' p.'],['Foyers achetés',Object.keys(m.owners).length+' / '+houses().length]])add(add(facts,'div',name),'b',n)
  $('prices').replaceChildren()
  for(const [k,name] of Object.entries({bread:'Pain',cloth:'Vêtements',food:'Vivres',wood:'Bois',stone:'Pierres'})){
   const row=add($('prices'),'tr','')
   for(const v of [name,fmt(m[k]??S[k]),m.prices[k]])add(row,'td',v)
  }
  $('marketNotice').textContent=!m.history.length?'Tarifs de départ · premières ventes au prochain jour de jeu.':!Aetas.has(S,'Marché')?'Construis le marché au Bourg pour ouvrir les ventes.':m.shortage?m.shortage+' demandes sans stock.':m.sold+' articles vendus · '+m.visitors+' voyageurs'
  $('marketSummary').textContent='Ce jour · '+m.imports+' unités importées, '+m.exports+' exportées. '+m.history.length+' jours enregistrés.'
  $('shopList').replaceChildren()
  for(const t of Aetas.plans.filter((v,i)=>i===4||i>=16&&i<=22)){
   const b=add($('shopList'),'button',''),prev=c,canvas=make(44,44)
   c=canvas.getContext('2d')
   try{civic({x:22,y:36,type:t.type})}finally{c=prev}
   b.append(canvas)
   const owned=Aetas.has(S,t.type)
   add(add(b,'span',t.type),'small',owned?'En service':Aetas.ages[t.age].name)
   b.classList.toggle('built',owned)
   b.title=t.use
   b.onclick=()=>{view.close();Ages.open(t.age)}
  }
  $('marketEvents').replaceChildren()
  for(const [d,text] of m.events)add($('marketEvents'),'p','Jour '+d+' · '+text)
  if(!m.events.length)$('marketEvents').textContent='Aucun événement pour le moment.'
  graph()
 }
 $('marketButton').onclick=()=>{select(0);stamp=null;view.showModal();view.scrollTop=0;update()}
 $('marketSeries').onchange=graph
 $('marketClose').onclick=()=>view.close()
 return {update}
})()
