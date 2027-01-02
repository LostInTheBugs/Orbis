const Kitchen=(()=>{
 const C=Culina,E=Emporium,modal=$('kitchen'),body=$('kitchenBody')
 let tab,recipe,chosen,stamp
 const title=k=>C.recipes[k][0]
 const label=x=>title(x.recipe)+' · '+C.grades[x.grade]
 function node(parent,tag,text,cls){
  const n=document.createElement(tag);parent.append(n)
  if(text!=null)n.textContent=text
  if(cls)n.className=cls
  return n
 }
 function card(t,wide=false){
  const b=node(body,'section',null,wide?'wide':'');node(b,'h3',t);return b
 }
 function btn(b,t,fn,off=false,primary=false){
  const v=node(b,'button',t,primary?'primary':'');v.onclick=fn;v.disabled=off;return v
 }
 const note=(b,t)=>node(b,'p',t)
 function pick(b,t,rows,value){
  const e=node(b,'select');e.setAttribute('aria-label',t)
  for(const [id,name] of rows)e.add(new Option(name,id))
  if(value!=null)e.value=value
  return e
 }
 function art(k){
  const prev=c;c=$('kitchenArt').getContext('2d')
  try{
   const dark='#482f2b',cream='#fff0bb',oak='#935037',honey='#efac5a',green='#327053'
   r(0,0,300,72,dark)
   for(let j=0;j<7;j++)for(let i=0;i<38;i++)r(i*8,j*8,7,7,(i+j)%2?'#497c73':'#598d7e')
   for(const a of [9,224]){
    r(a,0,68,43,dark);r(a+2,0,64,40,oak)
    for(let i=0;i<5;i++){
     const x=a+5+i*12
     r(x,5+i%2*4,9,13,dark);r(x+1,6+i%2*4,7,11,['#ce5934',honey,green,cream,'#ac574c'][i])
     r(x-1,4+i%2*4,11,3,cream);r(x+2,10+i%2*4,5,4,'#ffe0a2')
    }
    r(a,21,68,3,dark);r(a,21,68,1,honey)
    for(let i=0;i<4;i++){const x=a+10+i*15;oval(x,35,7,6,dark);oval(x,34,6,6,i%2?honey:'#ca663c');r(x-4,27,9,3,cream)}
   }
   r(113,0,74,46,dark);r(116,0,68,44,'#ba6342')
   for(let j=0;j<6;j++)for(let i=0;i<5;i++)r(117+i*13,1+j*7,12,6,(i+j)%2?'#984734':'#aa5336')
   r(110,10,80,5,dark);r(110,10,80,2,honey)
   r(124,16,52,29,dark)
   for(let i=0;i<5;i++){oval(132+i*9,39,6,7+i%2*4,'#e55c27');oval(132+i*9,41,4,5+i%2*3,'#ffb839')}
   oval(150,29,17,9,'#292733');r(130,20,41,4,dark);r(134,20,33,2,'#a5abab');r(137,25,3,6,'#757883')
   for(let i=0;i<3;i++){r(141+i*8,13,2,6,'#ffefc59c');r(143+i*8,9,2,5,'#ffefc59c')}
   for(const x of [94,205]){
    r(x-1,0,2,16,dark);oval(x,22,10,10,dark);oval(x,22,9,9,'#c96939');oval(x,22,6,6,honey);r(x-5,17,3,4,cream)
   }
   for(let i=0;i<4;i++){r(0,43+i*8,300,7,i%2?'#b56540':'#d7834b');r(0,43+i*8,300,1,honey)}
   r(65,44,171,28,'#b04431')
   for(let i=0;i<17;i++)for(let j=0;j<3;j++)if((i+j)%2)r(65+i*10,44+j*10,10,10,'#f3a570')
   for(let i=0;i<3;i++){
    const x=94+i*56,id=(k+i+5)%6,y=55,z=i===1?25:19
    oval(x,y+3,z,10,dark);oval(x,y,z,10,cream);oval(x,y,z-3,8,'#c9ac75')
    oval(x,y,z-5,7,['#67994a','#e39632','#fbe6ab','#c67732','#ab3944','#c74d23'][id])
    for(let j=0;j<9;j++)oval(x+Math.round(Math.cos(j*2.4)*j*1.6),y+Math.round(Math.sin(j*2.4)*j*.67),2,1,[green,cream,honey][(j+id)%3])
   }
   for(const x of [33,266]){
    oval(x,57,20,8,dark);oval(x,55,18,7,honey)
    for(let j=0;j<4;j++){oval(x-11+j*7,52+j%2*3,5,5,j%2?'#be3c2c':'#f6b936');r(x-11+j*7,46+j%2*3,4,2,green)}
   }
  }finally{c=prev}
 }
 function open(i=0){
  tab=i;recipe=C.local(S);chosen=null;stamp=''
  $('kitchenNotice').textContent='';modal.showModal();update();modal.scrollTop=0
 }
 function update(){
  if(!modal.open)return
  const p=Persona.player,h=Persona.seat,w=p&&C.read(p),b=C.mine(S,p),d=day(),f=S.fair
  const home=p&&p.home===h.inside,room=p&&Domus.room(S,p.home)
  const key=JSON.stringify([tab,p?.uid,p?.bag.food,p?.coins,p?.energy<5,p?.dined,p?.foodVote,w,room?.version,h?.inside,h?.domus?.others,h?.domus?.guests,h?.domus?.present.map(v=>v.uid),h?.reserved,d,f?.version,S.dining,S.objects.length,E.hour(S)])
  if(key===stamp)return
  stamp=key;body.replaceChildren()
  const nav=$('kitchenTabs');nav.replaceChildren()
  $('kitchenTitle').textContent='Spécialité · '+title(C.local(S))
  const refresh=()=>{stamp='';update()}
  ;['Recettes','À table','Restaurants','Concours'].forEach((t,i)=>btn(nav,t,()=>{tab=i;refresh();modal.scrollTop=0},false,i===tab))
  const x=w?.dishes.find(v=>v.id===chosen)||w?.dishes[0]
  art(tab===0?recipe:x?.recipe??C.local(S))
  function send(kind,args={},site=b){
   $('kitchenNotice').textContent=''
   Persona.send('culina',{kind,site:site?.site,restaurant:site?.id,dish:x?.id,day:d,...args})
   if(!coop){save();update()}
  }
  function dish(box){
   if(!x){note(box,'Prépare un plat dans Recettes.');return}
   const el=pick(box,'Plat préparé',w.dishes.map(v=>[v.id,label(v)]),x.id)
   el.onchange=()=>{chosen=+el.value;refresh()}
  }
  function back(box){
   btn(box,'Rentrer chez moi',()=>{modal.close();Persona.send('walk',{site:p.home})},!p.home||!!h.goal||!!h.trip,true)
  }
  if(!p)note(card('Cuisine du village',true),'Incarne un adulte pour cuisiner, dîner ou exploiter un établissement.')
  if(tab===0){
   const a=card('Livre de recettes'),box=card(title(recipe))
   box.classList.add('spice')
   const [name,cost,level,flavor,food,health]=C.recipes[recipe]
   for(const [k,r] of C.recipes.entries()){
    const row=node(a,'div',null,'cuisineLine')
    btn(row,r[0],()=>{recipe=k;refresh()},false,k===recipe)
    node(row,'b',k===C.local(S)?'Locale':p&&!C.known(S,p,k)?r[2]+' XP':C.tastes[r[3]])
   }
   note(box,C.tastes[flavor]+' · '+cost+' vivres · 5 énergie')
   const q=p?C.quality(p,recipe):0
   note(box,'Faim −'+(food+4*q)+' · Santé +'+(health+q)+' · Énergie +'+(6+2*q))
   if(p){
    note(box,'Ton goût · '+C.tastes[C.taste(p)]+' · Expérience '+w.xp+' XP')
    note(box,'Prochain plat · '+C.grades[q]+' · '+w.levels[recipe]+' préparations')
    const bar=node(box,'progress');bar.max=4;bar.value=Math.min(w.levels[recipe],4)
    note(box,'Sac · '+p.bag.food+' vivres · Cuisine '+w.dishes.length+'/6')
    if(!home)back(box)
    else if(!C.known(S,p,recipe))note(box,'Recette à débloquer à '+level+' XP.')
    else btn(box,'Cuisiner',()=>send('cook',{recipe}),p.bag.food<cost||p.energy<5||w.dishes.length>=6,true)
    note(box,'Chaque plat donne 1 XP. La qualité augmente après deux puis quatre préparations du même plat.')
   }
  }else if(tab===1&&p){
   const a=card('Repas du foyer'),z=card('Invitations')
   dish(a)
   if(!home)back(a)
   else if(!Domus.placed(room,'table'))note(a,'Installe une table dans Domus.')
   else if(p.dined===d||room.meal===d)note(a,'Repas déjà servi aujourd’hui.')
   else if(x)btn(a,'Servir le dîner',()=>send('share'),false,true)
   note(a,'Le repas profite aux résidents et aux invités présents. Attends leur arrivée avant de servir.')
   if(room.last)note(a,'Jour '+room.last.day+' · '+room.last.title+' · '+room.last.count+' participants')
   const who=id=>S.people.find(v=>v.uid===id)?.name
   for(const id of h.domus.guests)note(z,who(id)+(h.domus.present.some(v=>v.uid===id)?' · à table':' · en route ou dans une autre pièce'))
   if(home&&x&&p.dined!==d&&room.meal!==d)for(const id of h.domus.others)btn(z,'Inviter '+who(id)+' à dîner',()=>send('invite',{target:id}))
   if(!h.domus.others.length)note(z,'Aucun autre joueur disponible sur cette île.')
   else if(!home||!x)note(z,'Rentre avec un plat préparé pour inviter un voisin.')
  }else if(tab===2){
   const info=card('À la carte · '+E.hour(S)+' h'+(p?' · '+p.coins+' pièces':''),true)
   if(p&&!b){
    const sites=C.venues(S)
    if(sites.length){
     const sel=pick(info,'Établissement',sites.map(o=>[o.id,o.type+' №'+o.id]))
     btn(info,'Reprendre · 12 pièces',()=>send('open',{site:+sel.value}),p.coins<12,true)
    }else note(info,'Aucun établissement libre. Construis un restaurant ou une taverne.')
   }
   if(!p&&!C.all(S).length)note(info,'Aucun établissement géré pour le moment.')
   for(const v of C.all(S)){
    const a=card(v.name,true)
    note(a,(C.active(S,v)?'Ouvert':'Fermé')+' · '+v.start+' h – '+v.end+' h · №'+v.site)
    if(!v.menu.length)note(a,'Aucun plat à la carte.')
    for(const l of v.menu){
     const row=node(a,'div',null,'cuisineLine')
     node(row,'b',label(l));node(row,'span',l.left+' portions')
     if(p&&b!==v)btn(row,'Déguster · '+l.price+' pièces',()=>send('order',{lot:l.id,price:l.price},v),!C.active(S,v)||p.dined===d||p.coins<l.price,true)
     else if(v===b){
      const tariff=pick(row,'Tarif '+title(l.recipe),[0,1,2,3].map(n=>[C.price(l)+n,C.price(l)+n+' pièces']),l.price)
      btn(row,'Modifier',()=>send('reprice',{lot:l.id,price:+tariff.value}))
     }else node(row,'span',l.price+' pièces')
    }
    if(v!==b)continue
    note(a,b.sales+' couverts · Recettes '+b.income+' · Frais '+b.cost+' · Solde '+(b.income-b.cost))
    if(b.last)note(a,'Dernier client · '+b.last.name+' · '+title(b.last.recipe))
    dish(a)
    if(x&&b.menu.length<4){
     const price=pick(a,'Prix par portion',[0,1,2,3].map(n=>[C.price(x)+n,C.price(x)+n+' pièces']))
     btn(a,'Ajouter 3 portions',()=>send('menu',{price:+price.value}),false,true)
    }
   }
   if(b){
    const staff=card('Équipe'),supply=card('Réserve · '+b.food+'/24 vivres')
    note(staff,'6 pièces par poste pour trois jours, aujourd’hui inclus. Le serveur te remplace en ton absence.')
    const list=S.people.filter(v=>!Persona.reserved.includes(v.uid)&&E.eligible(S,v))
    for(const [role,t] of [['chef','Cuisinier'],['waiter','Serveur']]){
     if(b[role])note(staff,t+' · '+S.people.find(v=>v.uid===b[role].uid)?.name+' jusqu’au jour '+(b[role].until-1)+' inclus')
     else if(list.length){
      const sel=pick(staff,t,list.map(v=>[v.uid,v.name]))
      btn(staff,'Embaucher · '+t,()=>send('hire',{role,target:+sel.value}),p.coins<6)
     }else note(staff,t+' · indisponible')
    }
    note(supply,'Le cuisinier prépare trois portions par jour de service si les réserves et la carte le permettent.')
    const sel=pick(supply,'Plat du jour',C.recipes.map((r,i)=>[i,r[0]+' · '+r[1]+' vivres']).filter(([i])=>C.known(S,p,i)),b.special)
    const n=pick(supply,'Dépôt',Array.from({length:Math.min(p.bag.food,24-b.food)+1},(_,i)=>[i,i+' vivres']))
    btn(supply,'Confier au chef',()=>send('supply',{food:+n.value,recipe:+sel.value}))
    btn(supply,'Cesser l’activité',()=>{if(confirm('Fermer sans remboursement ? Les portions seront perdues et les vivres reversés au village.'))send('close')})
   }
  }else if(tab===3){
   const a=card('Cuillère d’or',true)
   if(!f)note(a,'Le concours se tient pendant les foires.')
   else{
    note(a,'Un plat par cuisinier · 1 point de base, 3 par niveau de qualité, 2 pour la spécialité locale et 1 par vote.')
    if(p&&!f.courses?.some(v=>v.uid===p.uid)){
     dish(a);if(x)btn(a,'Présenter ce plat',()=>send('enter'),false,true)
    }
    for(const v of f.courses||[]){
     const row=node(a,'div',null,'cuisineLine')
     node(row,'b',v.name+' · '+label(v));node(row,'span',C.score(S,v)+' pts')
     if(p&&v.uid!==p.uid)btn(row,'Voter',()=>send('vote',{target:v.uid}),p.foodVote===d)
    }
   }
   const z=card('Palmarès',true),rows=S.fairHistory?.filter(v=>v.cuisine)||[]
   if(!rows.length)note(z,'Les résultats seront annoncés à la clôture de la foire.')
   for(const r of rows)note(z,'Jour '+r.day+' · '+r.cuisine.name+' · '+title(r.cuisine.recipe)+' · '+r.cuisine.score+' pts')
  }
 }
 return {open,update}
})()
