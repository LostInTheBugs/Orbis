const Kinship=(()=>{
 let focus,selected,section
 const labels={couple:'Former un couple',marry:'Se marier',child:'Accueillir un enfant'}
 const get=id=>S.people.find(v=>v.uid===id)
 function reset(){focus=selected=null;section=0}
 function signature(p,reserved){
  return [reserved,p.heir,p.partner,p.married,p.project,p.proposal,p.dateDay,p.bonds[selected||p.partner],
   S.people.filter(v=>v.proposal?.to===p.uid).map(v=>[v.uid,v.proposal.kind,v.proposal.until]),S.people.length]
 }
 function draw({p,reserved,el,note,card,button,pick,line,send,refresh}){
  const cmd=(kind,target)=>send('family',{kind,target})
  const name=id=>S.family[id]?.name||'Inconnu'
  const title=v=>v.name+' №'+v.uid+' · '+v.age+' ans'
  const mate=get(p.partner)
  const codes=['Foyer','Arbre','Transmission']
  const nav=el($('lifeBody'),'div',null,'familyNav')
  codes.forEach((text,i)=>{
   const b=button(nav,text,()=>{section=i;refresh()},false,i===section)
   b.setAttribute('aria-pressed',String(i===section))
  })
  function portrait(box,id){
   const v=get(id),canvas=el(box,'canvas')
   canvas.width=34;canvas.height=27;canvas.setAttribute('aria-hidden','true')
   const prev=c
   try{
    c=canvas.getContext('2d')
    r(0,0,34,27,v?'#90cfc3':'#d6c6a9')
    oval(26,6,4,4,'#ffe7a0');oval(16,28,25,9,v?'#78a24a':'#a89879')
    if(v)human(17,24,v.id,0,v.age<16,v.look)
    else {r(13,9,8,14,'#897560');r(14,7,6,15,'#f9dfad');r(11,21,12,2,'#76614c');r(16,11,2,6,'#ae8052')}
   }finally{c=prev}
  }
  if(section===1){
   const box=card('Arbre de '+name(focus||p.uid),true)
   const id=focus||p.uid,f=S.family[id],v=get(id)
   const tree=el(box,'div',null,'familyTree')
   function branch(label,ids){
    const row=el(tree,'div',null,'branch')
    el(row,'small',label)
    if(!ids.length)el(row,'span','Aucun nom enregistré')
    for(const k of ids){
     const n=get(k),info=S.family[k]
     const b=button(row,'',()=>{focus=k;refresh()},false,k===id)
     b.setAttribute('aria-label',name(k)+' №'+k)
     portrait(b,k)
     el(b,'strong',name(k))
     el(b,'span',n?n.age+' ans':info?.died?'† J'+info.died:'Ailleurs')
    }
   }
   branch('Parents',f.parents)
   branch(v?.partner?'Couple':'Personne',[id,...(v?.partner?[v.partner]:[])])
   branch('Enfants',Familia.children(S,id))
   note(box,['№'+id,f.born?'Naissance au jour '+f.born:'',v?.married?'Mariage au jour '+v.married:'',f.died?'Décès au jour '+f.died:'',f.successor?'Relève · '+name(f.successor):''].filter(Boolean).join(' · '))
   if(id!==p.uid)button(box,'Revenir à moi',()=>{focus=null;refresh()})
   return
  }
  if(section===2){
   const box=card('Patrimoine')
   line(box,'Bourse',p.coins+' pièces')
   const houses=Object.keys(S.market.owners).filter(k=>S.market.owners[k]===p.uid)
   line(box,'Maisons',houses.length?houses.map(k=>'№'+k).join(', '):'Aucune')
   line(box,'Entreprises',Object.values(S.industry.firms).filter(f=>f.owner===p.uid).length)
   if(p.legacyFrom)note(box,'Tu as pris la relève de '+name(p.legacyFrom)+'.')
   for(const row of p.legacies||[])line(box,'J'+row.day+' · '+name(row.from),'+'+row.coins+' p.')
   note(box,'Après les dettes, les enfants présents se partagent les pièces. Sans enfant sur l’île, le partenaire hérite, puis le village à défaut de partenaire.')
   const choice=card('Qui incarner ensuite ?')
   note(choice,'Réserve un descendant adulte encore libre. Ce choix ne modifie pas le partage des biens.')
   const ids=Familia.descendants(S,p.uid)
   const list=S.people.filter(v=>ids.has(v.uid)&&!reserved.includes(v.uid)&&Familia.available(S,v,p))
   if(p.heir){
    line(choice,'Relève',name(p.heir))
    button(choice,'Retirer mon choix',()=>cmd('heir',null))
   }
   if(list.length){
    const sel=pick(choice,'Descendant',list.map(v=>[v.uid,title(v)]),p.heir)
    button(choice,'Désigner',()=>cmd('heir',+sel.value),false,true)
   }else if(!p.heir)note(choice,'Aucun descendant adulte disponible sur cette île.')
   return
  }
  for(const v of S.people.filter(v=>v.proposal?.to===p.uid&&v.proposal.until>day())){
   const inbox=card('Demande de '+v.name,true)
   note(inbox,labels[v.proposal.kind]+' · avant le jour '+v.proposal.until)
   button(inbox,'Accepter',()=>cmd(v.proposal.kind,v.uid),false,true)
   button(inbox,'Refuser',()=>cmd('refuse',v.uid))
  }
  const box=card(mate?p.married?'Mariage · jour '+p.married:'Vie de couple':'Rencontres')
  if(p.proposal?.until>day()){
   note(box,labels[p.proposal.kind]+' · réponse de '+name(p.proposal.to)+' attendue avant le jour '+p.proposal.until+'.')
   button(box,'Retirer la demande',()=>cmd('withdraw',null))
  }
  let who=mate
  if(!mate){
   const list=S.people.filter(v=>v!==p&&!v.partner&&!v.custody&&!v.voyaging&&v.age>=18&&Familia.unrelated(S,p.uid,v.uid)).sort((a,b)=>(p.bonds[b.uid]||0)-(p.bonds[a.uid]||0))
   who=list.find(v=>v.uid===selected)||list[0]
   if(who){
    selected=who.uid
    const sel=pick(box,'Adulte célibataire',list.map(v=>[v.uid,title(v)]),selected)
    sel.onchange=()=>{selected=+sel.value;refresh()}
   }else note(box,'Aucun adulte célibataire sans ancêtre commun connu.')
  }
  if(who){
   const bond=p.bonds[who.uid]||0
   line(box,who.name,'Lien '+bond)
   const bar=el(box,'progress');bar.max=16;bar.value=Math.max(0,bond)
   if(!mate&&(reserved.includes(who.uid)||who.founderHero))note(box,'Parlez-vous au village pour développer ce lien.')
   else button(box,'Passer du temps ensemble',()=>cmd('meet',who.uid),p.dateDay===day()||bond<0)
   if(!mate){
    note(box,'Lien de 8 pour former un couple, 16 pour se marier.')
    button(box,'Former un couple',()=>cmd('couple',who.uid),bond<8,false)
   }else{
    if(!p.married)button(box,'Se marier · lien 16',()=>cmd('marry',who.uid),bond<16,true)
    button(box,p.project?'Annuler le projet':'Projet d’enfant',()=>cmd(p.project?'cancelChild':'child',who.uid),false,true)
    if(p.project)note(box,'Projet en attente depuis le jour '+p.project+'.')
    note(box,'Au matin, il faut une place, 70 % de bonheur, 12 vivres et deux parents disponibles en bonne santé. Une naissance coûte 4 vivres.')
    button(box,'Se séparer',()=>{if(confirm('Se séparer de '+mate.name+' et annuler le projet en cours ?'))cmd('separate',mate.uid)})
   }
  }
  const kids=Familia.children(S,p.uid),school=card('Enfants · '+kids.length)
  if(!kids.length)note(school,'Les enfants du foyer apparaîtront ici. L’arbre permet de visiter les autres générations.')
  for(const id of kids){
   const v=get(id)
   line(school,name(id),v?v.age+' ans':S.family[id].died?'Décédé':'Ailleurs')
   if(!v)continue
   if(v.age<16){
    note(school,'Instruction '+v.education+' %'+(v.mentor?' · '+v.mentor.job+' +'+v.mentor.skill:''))
    button(school,'Enseigner à '+v.name,()=>cmd('teach',id),p.coins<1||p.energy<5||v.taught===day(),true)
   }else note(school,v.job+' · savoir-faire '+v.skill)
  }
  if(kids.some(id=>get(id)?.age<16))note(school,'Une leçon par enfant et par jour · 1 pièce et 5 points d’énergie. Le métier appris débute à 16 ans.')
  button(school,'Voir mon arbre',()=>{section=1;focus=null;refresh()})
 }
 return {draw,reset,signature}
})()
