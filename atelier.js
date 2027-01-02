const Atelier=(()=>{
 const O=Officina
 let page,item,grade
 function reset(){page=0;item='shelf';grade=0}
 const orders=p=>S.people.filter(v=>v!==p&&v.workshop?.order).map(v=>({target:v.uid,name:v.name,...v.workshop.order}))
 const kids=p=>S.people.filter(v=>v.age<16&&S.family[v.uid]?.parents.includes(p.uid))
 function signature(p,h,reserved){
  return [S.fair?.version,p.workshop,p.bag,h.inside,!!h.goal,!!h.trip,Math.floor(p.energy),page===1?S.market.till:null,page===2?[orders(p),O.clients(S,p,day(),new Set(reserved))]:null,page===3?kids(p).map(v=>[v.uid,v.taught,v.workshop]):null]
 }
 function art(canvas,k){
  canvas.width=240;canvas.height=64
  const prev=c;c=canvas.getContext('2d')
  try{
   const dark='#382732',gold='#ffd589',wood='#99543d'
   r(0,0,240,64,dark)
   for(let i=0;i<20;i++){r(i*12,0,11,52,i%3?'#28595a':'#245154');r(i*12,0,1,52,'#3b7470')}
   for(const x of [6,79,156,227]){r(x,0,7,54,wood);r(x,0,2,54,'#d7894f');r(x+6,0,1,54,dark)}
   r(17,4,58,39,dark);r(19,6,54,35,'#83cbd2');oval(34,17,7,7,gold)
   for(let i=0;i<7;i++)oval(23+7*i,33,5,7+i%3*3,i%2?'#497c53':'#76a453')
   r(44,4,3,38,wood);r(18,21,56,3,wood);r(14,41,63,3,'#ecaa68')
   r(89,0,61,51,'#754239');r(91,1,57,50,'#ac6541')
   for(let i=0;i<8;i++)r(91,3+i*6,57,1,wood)
   oval(120,26,27,24,'#ffb93944')
   r(166,12,57,3,wood);r(166,11,57,1,gold)
   for(let i=0;i<4;i++){
    const x=172+i*13
    r(x,13,3,20,'#e0ad68');r(x-1,12,5,4,dark)
    if(i%2){r(x-4,17,11,6,dark);r(x-4,17,10,4,'#acc4ca')}
    else{r(x-2,27,7,12,'#b4d7d4');r(x,27,2,11,'#ebf3e7')}
   }
   r(0,51,240,13,'#663635');r(0,51,240,4,'#da8753');r(0,51,240,1,gold)
   for(const x of [8,62,168,216]){r(x,57,15,7,wood);r(x+5,58,4,2,gold)}
   for(let i=0;i<3;i++){r(27+i*3,48-3*i,35,3,wood);r(27+i*3,48-3*i,35,1,gold)}
   Lounge.furniture(k,120,50,'#447f83')
   for(let i=0;i<3;i++){r(188+i*7,42,6,9,dark);r(189+i*7,43,4,6,['#f69067',gold,'#75bbc0'][i])}
  }finally{c=prev}
 }
 function draw({p,h,reserved,el,note,card,button,pick,line,send,refresh,close}){
  const w=O.read(p),home=p.home&&h.inside===p.home
  const [trade,wood,stone]=O.recipes[item],q=O.quality(w,item)
  const act=(kind,args={})=>send('officina',{kind,...args})
  const top=card((w.pro?'Atelier professionnel':'Atelier personnel')+' · '+w.sales+' ventes',true)
  const nav=el(top,'div',null,'craftNav')
  ;['Fabriquer','Stock · '+w.stock.length+'/12','Commandes','Transmettre'].forEach((label,i)=>button(nav,label,()=>{page=i;refresh()},false,page===i))
  button(nav,'Boutiques',()=>{close();Shops.open()})
  button(nav,'Foire',()=>{close();FairView.open()})
  const go=(box,label,site)=>button(box,label,()=>{close();send('walk',{site})},!site||!!h.goal||!!h.trip,true)
  const choose=b=>{
   const sel=pick(b,'Modèle',O.items.map(k=>[k,O.trades[O.recipes[k][0]]+' · '+O.name(k)]),item)
   sel.onchange=()=>{item=sel.value;refresh()}
  }
  if(page===0){
   art(el(top,'canvas',null,'craftArt'),item)
   const b=card('Établi'),a=card('Maîtrise')
   choose(b)
   line(b,'Qualité',O.grades[q]);line(b,'Valeur au marché',O.price(item,q)+' pièces')
   line(b,'Bois du sac',p.bag.wood+' / '+wood)
   if(stone)line(b,'Pierre du sac',p.bag.stone+' / '+stone)
   if(!home)go(b,'Rentrer chez moi',p.home)
   else button(b,'Fabriquer · '+(w.pro?4:7)+' énergie',()=>act('make',{item}),p.bag.wood<wood||p.bag.stone<stone||p.energy<(w.pro?4:7),true)
   for(const [t,label] of O.trades.entries()){
    line(a,label,w.xp[t]+'/10')
    const bar=el(a,'progress');bar.max=10;bar.value=w.xp[t]
   }
   note(a,'Qualité soignée dès 4 points, exceptionnelle dès 8.'+(w.pro?' Bonus professionnel de 2 points.':''))
   if(!w.pro){
    button(b,'Atelier pro · 15 pièces',()=>act('upgrade'),!home||p.coins<15)
    note(b,'Bonus de 2 points pour la qualité et coût réduit à 4 points d’énergie.')
   }
  }else if(page===1){
   const shop=S.objects.find(o=>['Marché','Boutique'].includes(o.type)&&o.id===h.inside)
   const dest=S.objects.find(o=>['Marché','Boutique'].includes(o.type))
   note(top,'Caisse du marché · '+S.market.till+' pièces. Chaque vente rapporte un point de réputation.')
   if(!shop&&dest)go(top,'Rejoindre le commerce',dest.id)
   if(!dest)note(top,'Construis un marché ou une boutique pour vendre sur place.')
   if(!home)go(top,'Rentrer chez moi',p.home)
   if(!w.stock.length)note(top,'Tes créations et tes commandes livrées apparaîtront ici.')
   for(const {item:k,grade:g,id,maker,display} of w.stock){
    const b=card(O.name(k)+' · '+O.grades[g]),price=O.price(k,g)
    note(b,'Création de '+maker)
    if(display){note(b,display<0?'En chambre · Hospitium':'En vitrine · Emporium');continue}
    if(S.fair?.stalls.some(l=>l.uid===p.uid&&l.stockId===id)){note(b,'En vente à la foire');continue}
    button(b,'Ranger dans Domus',()=>act('install',{id}),!home||Object.hasOwn(Domus.room(S,p.home).items,k))
    button(b,'Vendre · '+price+' pièces',()=>act('sell',{id}),!shop||S.market.till<price)
   }
  }else if(page===2){
   const b=card('Ma commande'),o=w.order
   if(o){
    line(b,O.name(o.item),O.grades[o.grade])
    note(b,o.fee+' pièces réservées · expiration au jour '+o.until)
    button(b,'Annuler et récupérer mes pièces',()=>act('cancel',{id:o.id}))
   }else{
    choose(b)
    const sel=pick(b,'Qualité minimale',O.grades.map((v,i)=>[i,v]),grade)
    sel.onchange=()=>{grade=+sel.value;refresh()}
    const fee=O.price(item,grade)+2
    button(b,'Publier · '+fee+' pièces',()=>act('post',{item,grade}),p.coins<fee||w.stock.length>=12,true)
    note(b,'Les autres personnages de cette île ont trois jours pour livrer. Sans livraison, tes pièces te sont rendues.')
   }
   const a=card('Demandes de l’île')
   const requests=[...orders(p),...O.clients(S,p,day(),new Set(reserved))]
   if(!requests.length)note(a,'Aucune demande disponible pour le moment.')
   for(const req of requests){
    const x=w.stock.filter(z=>!z.display&&!S.fair?.stalls.some(l=>l.uid===p.uid&&l.stockId===z.id)&&z.item===req.item&&z.grade>=(req.grade||0)).sort((l,r)=>l.grade-r.grade)[0]
    line(a,req.name,O.name(req.item))
    note(a,req.uid?'Voisin · aujourd’hui':O.grades[req.grade]+' minimum · avant le jour '+req.until)
    if(x)button(a,'Livrer · '+req.fee+' pièces',()=>act(req.uid?'local':'deliver',{id:x.id,target:req.uid||req.target,order:req.id,day:day()}),false,true)
    else button(a,'Préparer · '+req.fee+' pièces',()=>{item=req.item;page=0;refresh()})
   }
  }else{
   const list=kids(p)
   note(top,'Un enfant de moins de 16 ans peut apprendre une spécialité que tu maîtrises mieux que lui. Une leçon par jour, partagée avec Famille, coûte 5 points d’énergie.')
   if(!home)go(top,'Rentrer chez moi',p.home)
   if(!list.length)note(top,'Tu n’as pas encore d’enfant de moins de 16 ans.')
   for(const v of list){
    const b=card(v.name+' · '+v.age+' ans')
    O.trades.forEach((label,t)=>{
     const n=O.read(v).xp[t]
     button(b,label+' · '+n+'/10',()=>act('teach',{trade:t,target:v.uid}),!home||w.xp[t]<=n||p.energy<5||v.taught===day())
    })
   }
  }
 }
 return {reset,draw,signature}
})()
