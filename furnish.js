const Furnish=(()=>{
 let slot,item,page
 function reset(){slot=1;item='shelf';page=0}
 function draw({p,h,el,note,card,button,pick,line,send,refresh,close}){
  if(!h?.domus||!p.home||h.inside!==p.home){
   const b=card('Mon foyer',true)
   note(b,'Entre chez toi pour aménager les pièces, partager un repas ou recevoir des amis.')
   if(p.home)button(b,'Rentrer chez moi',()=>{close();send('walk',{site:p.home})},!!h?.goal||!!h?.trip,true)
   return
  }
  const {nursery,guests,others}=h.domus,d=Domus.room(S,p.home),cat=Domus.catalog
  const sendHome=(kind,args={})=>send('domus',{house:p.home,version:d.version,kind,...args})
  const pos=slot+(nursery?6:0),there=Object.keys(d.items).find(k=>d.items[k]===pos)
  if(item==='bunk'&&!d.expanded)item='shelf'
  const box=card((nursery?'Chambre des enfants':'Pièce de vie')+' · Maison №'+p.home,true)
  const nav=el(box,'div',null,'salonNav')
  ;['Aménager','Foyer','Inviter'].forEach((label,i)=>button(nav,label,()=>{page=i;refresh()},false,i===page))
  if(d.expanded)button(nav,nursery?'Voir le séjour':'Voir la chambre',()=>sendHome('room'))
  const canvas=el(box,'canvas',null,'salon')
  canvas.width=240;canvas.height=112
  const ghost=!page&&!there?item:null
  Lounge.paint(canvas,d,nursery,Lounge.occupants(p,h),page?-1:slot,ghost)
  const choose=i=>{page=0;slot=i;refresh()}
  canvas.onclick=e=>choose(Math.min(5,Math.floor(e.offsetX*6/canvas.clientWidth)))
  if(!page){
   const slots=el(box,'div',null,'places')
   for(let i=0;i<6;i++)button(slots,String(i+1),()=>choose(i),false,i===slot)
   const b=card('Place '+(slot+1)+' · '+(there?cat[there][0]:'Aperçu'))
   const select=pick(b,'Mobilier',Object.keys(cat).filter(k=>k!=='bunk'||d.expanded).map(k=>[k,cat[k][0]+(Object.hasOwn(d.items,k)?(d.items[k]<0?' · rangé':d.items[k]<6?' · séjour':' · chambre'):'')]),item)
   select.onchange=()=>{item=select.value;refresh()}
   const [label,cost,wood,stone]=cat[item]
   if(there)button(b,'Ranger '+cat[there][0],()=>sendHome('store',{item:there}))
   if(Object.hasOwn(d.items,item)){
    if(there!==item)button(b,there?(d.items[item]<0?'Remplacer':'Échanger'):'Placer ici',()=>sendHome('move',{item,slot}),false,true)
   }else if(there)note(b,'Libère cette place ou choisis une place vide.')
   else{
    button(b,'Acheter · '+cost+' pièces',()=>sendHome('buy',{item,slot}),p.coins<cost,true)
    button(b,'Fabriquer · '+wood+' bois'+(stone?' + '+stone+' pierre':''),()=>sendHome('craft',{item,slot}),p.bag.wood<wood||p.bag.stone<stone)
   }
   note(b,'Sac · '+p.bag.wood+' bois et '+p.bag.stone+' pierre')
   const a=card('Décor · '+Domus.themes[d.colors[+nursery]])
   Domus.themes.forEach((name,color)=>button(a,name,()=>sendHome('color',{color}),false,color===d.colors[+nursery]))
   line(a,'Bonheur par jour','+'+Domus.comfort(d))
   if(!d.expanded){
    const owner=S.market.owners[p.home]
    if(owner&&owner!==p.uid)note(a,'Seul le propriétaire peut agrandir cette maison.')
    else button(a,'Chambre · 20 pièces',()=>sendHome('expand'),p.coins<20,true)
    note(a,'Deux places supplémentaires et des lits superposés.')
   }else line(a,'Moins de 16 ans','+'+Domus.comfort(d))
  }else if(page===1){
   const b=card('Une fois par jour')
   for(const [kind,title,needs] of [['meal','Repas · 2 vivres','table'],['read','Lecture','shelf'],['game','Jeu en famille','toys']]){
    const hint=d[kind]===day()?'Déjà fait':!Domus.placed(d,needs)?cat[needs][0]+' à installer':kind==='meal'&&p.bag.food<2?'Sac insuffisant':''
    button(b,title+(hint?' · '+hint:''),()=>sendHome(kind),!!hint,!hint)
   }
   const a=card('Vie de la maison')
   line(a,'Résidents',S.people.filter(v=>v.home===p.home).length+' / '+island.beds(p.home))
   note(a,'Un repas redonne de l’énergie, la lecture instruit les enfants et le jeu renforce les liens.')
   if(d.last)note(a,'Jour '+d.last.day+' · '+d.last.title+' · '+d.last.count+' participants')
  }else{
   const a=card('Recevoir chez moi',true)
   const name=uid=>S.people.find(v=>v.uid===uid)?.name||'Voisin'
   note(a,'Ton invitation expire demain. La visite se termine quand tu quittes la maison.')
   for(const target of guests)button(a,'Terminer la visite de '+name(target),()=>sendHome('end',{target}))
   for(const target of others)button(a,'Inviter '+name(target),()=>sendHome('invite',{target}),false,true)
   if(!others.length)note(a,'Aucun autre joueur disponible sur cette île.')
  }
 }
 return {reset,draw}
})()
