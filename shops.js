const Shops=(()=>{
 const E=Emporium,O=Officina,modal=$('shops'),body=$('shopBody')
 let tab,stamp,focusSite,chosen,draft
 function node(parent,tag,text,cls){
  const n=document.createElement(tag);parent.append(n)
  if(text!=null)n.textContent=text
  if(cls)n.className=cls
  return n
 }
 function card(title,wide=false){
  const b=node(body,'section',null,wide?'wide':'')
  node(b,'h3',title);return b
 }
 function note(b,t){return node(b,'p',t)}
 function btn(b,t,fn,off=false,primary=false){
  const e=node(b,'button',t,primary?'primary':'');e.onclick=fn;e.disabled=off;return e
 }
 function pick(b,title,options,value){
  const e=node(b,'select');e.setAttribute('aria-label',title)
  for(const [id,label] of options)e.add(new Option(label,id))
  if(value!=null)e.value=value
  return e
 }
 const prices=x=>Array.from({length:6},(_,i)=>{const n=E.base(x)-1+i;return [n,n+' pièces']})
 function front(b){
  const prev=c;c=$('shopArt').getContext('2d')
  try{
   const ink='#412b31',wood='#86442f',cream='#ffedbe',gold='#e6a759',trim=E.colors[b?.color??0]
   r(0,0,300,72,'#b76a48')
   for(let j=0;j<10;j++)for(let i=-1;i<20;i++)r(i*16+j%2*8,j*7,15,6,(i+j)%3?'#d58857':'#ce794f')
   r(0,61,300,11,'#aa856b');r(0,61,300,2,'#765349')
   for(let j=0;j<3;j++)for(let i=-1;i<16;i++)r(i*21+j%2*10,64+j*3,20,2,'#d7b783')
   r(23,0,254,62,ink);r(26,2,248,58,trim)
   for(const x of [33,196]){
    r(x,15,71,41,ink);r(x+2,18,67,35,'#ffd57e')
    r(x+3,18,65,33,'#f4b35e');r(x+4,18,63,29,'#ffe095')
    for(let i=0;i<2;i++){
     const l=b?.lots[i+(x===33?0:2)]
     if(l||!b){
      c.save();c.translate(x+18+i*34,50);c.scale(.74,.74)
      Lounge.furniture(l?.item||['shelf','lamp','fern','sofa'][i+(x===33?0:2)],0,0,trim);c.restore()
     }
    }
    r(x+34,16,3,38,wood);r(x-2,54,75,3,ink);r(x-2,54,75,1,gold)
    for(let i=0;i<10;i++){r(x+3+i,35-i,3,3,'#ffffff6b');r(x+42+i,39-i,2,2,'#ffffff6b')}
   }
   r(110,16,80,46,ink);r(113,18,74,43,wood)
   for(const x of [116,152]){
    r(x,23,32,35,ink);r(x+2,25,28,30,trim);r(x+4,27,24,17,'#7ba9a4')
    r(x+15,27,2,17,wood);r(x+4,34,24,2,wood)
    r(x+4,47,24,6,wood);r(x===116?142:155,46,3,3,cream)
   }
   r(106,60,88,4,ink);r(106,60,88,2,gold)
   for(let i=0;i<26;i++){
    const x=20+i*10,k=i%2?cream:trim
    r(x,4,10,14,k);r(x+1,18,8,2,k);r(x,13,10,2,'#482b3040')
   }
   r(86,1,128,20,ink);r(88,3,124,16,gold);r(89,4,122,14,'#173f42')
   c.fillStyle=cream;c.font='bold 10px Georgia';c.textAlign='center';c.fillText(b?.name||'La rue des artisans',150,14,115)
   for(const x of [14,285]){
    r(x-6,49,12,13,wood);r(x-8,48,16,3,ink)
    for(let i=-1;i<=1;i++){oval(x+i*5,42+Math.abs(i)*3,5,7,'#38643e');oval(x+i*5,40+Math.abs(i)*3,4,4,'#7b9f4b');r(x+i*5,39+Math.abs(i)*3,3,3,i?'#ffde72':'#ee633e')}
   }
   human(95,65,4);human(206,66,2)
  }finally{c=prev}
 }
 function chart(b,shop){
  const rows=shop.history.slice().reverse().map(v=>({...v,net:v.income-v.cost})),canvas=node(b,'canvas',null,'trend')
  canvas.width=600;canvas.height=144
  const ctx=canvas.getContext('2d'),peak=Math.max(1,...rows.flatMap(v=>[v.income,v.cost]))
  const low=Math.min(0,...rows.map(v=>v.net)),y=v=>116-(v-low)*96/(peak-low)
  const x=i=>36+i*538/Math.max(1,rows.length-1)
  ctx.font='13px sans-serif';ctx.fillStyle='#70453a'
  for(const n of new Set([peak,0,low])){
   ctx.fillStyle='#70453a';ctx.fillText(String(n),3,y(n)+3)
   ctx.fillStyle=n===0?'#ac8661':'#e2cbad';ctx.fillRect(32,y(n),553,1)
  }
  for(const [k,col] of [['income','#16716a'],['cost','#c14c2b'],['net','#414486']]){
   ctx.setLineDash(k==='net'?[5,4]:[])
   ctx.fillStyle=ctx.strokeStyle=col;ctx.lineWidth=3;ctx.beginPath()
   rows.forEach((v,i)=>ctx.lineTo(x(i),y(v[k])));ctx.stroke()
   rows.forEach((v,i)=>{ctx.beginPath();ctx.arc(x(i),y(v[k]),k==='net'?2.5:4,0,Math.PI*2);ctx.fill()})
  }
  ctx.fillStyle='#70453a';ctx.fillText('Jour '+rows[0].day,32,138)
  if(rows.length>1)ctx.fillText('Jour '+rows.at(-1).day,520,138)
  const tip=note(b,'')
  function show(i){const v=rows[i];tip.textContent='Jour '+v.day+' · Recettes '+v.income+' · Frais '+v.cost+' · Solde '+(v.income-v.cost)}
  show(rows.length-1)
  canvas.onpointermove=canvas.onpointerdown=e=>show(Math.max(0,Math.min(rows.length-1,Math.round((e.offsetX*600/canvas.clientWidth-36)*(rows.length-1)/538))))
 }
 function books(shop){
  const a=card('Depuis l’ouverture · '+shop.name,true)
  const summary=node(a,'div',null,'summary')
  for(const [label,n] of [['Recettes',shop.income],['Frais',shop.cost],['Solde',shop.income-shop.cost],['Ventes',shop.sales]]){
   const el=node(summary,'div');node(el,'span',label);node(el,'b',n,'amount')
  }
  note(a,'Le solde déduit le local et les salaires. Les matériaux et les achats personnels sont exclus.')
  const b=card('Activité sur 30 jours',true)
  note(b,'Recettes en vert · frais en rouge · solde en pointillés bleus')
  chart(b,shop)
  if(shop.receipts){
   const sales=card('Dernières ventes · '+shop.repeat+' achats de clients fidèles',true)
   for(const v of shop.receipts)note(sales,'J'+v.day+' · '+v.name+' · '+O.name(v.item)+' · '+v.price+' pièces'+(v.count>1?' · visite №'+v.count:''))
  }
 }
 function open(site){
  const b=E.mine(S,Persona.player)
  tab=b&&(!site||b.site===site)?1:0;focusSite=site;stamp='';chosen=null;draft=null
  $('shopNotice').textContent='';modal.showModal();update();modal.scrollTop=0
 }
 function update(){
  if(!modal.open)return
  const p=Persona.player,shop=E.mine(S,p),stores=E.all(S),d=day()
  if(!shop&&tab!==0&&!(tab===3&&p?.lastShop))tab=0
  const key=JSON.stringify([tab,d,E.hour(S),p?.uid,p?.coins,p?.workshop,S.fair?.version,stores,S.objects.length,p?.home,tab===2?Persona.reserved:null])
  if(key===stamp)return
  stamp=key
  const nav=$('shopTabs');nav.replaceChildren();body.replaceChildren()
  function go(i){tab=i;stamp='';focusSite=null;update();modal.scrollTop=0}
  ;['La rue','Vitrine','Gestion','Comptes'].forEach((t,i)=>{
   if(!i||shop||i===3&&p?.lastShop)btn(nav,t,()=>go(i),false,i===tab)
  })
  const hero=tab?shop:stores.find(b=>b.site===focusSite)||stores[0]
  $('shopTitle').textContent=(hero?.name||'Boutiques')+' · '+E.hour(S)+' h'+(p?' · '+p.coins+' pièces':'')
  front(hero)
  function send(kind,args={},b=shop){
   $('shopNotice').textContent=''
   Persona.send('store',{kind,site:b?.site,shop:b?.id,...args})
   if(!coop){save();update()}
  }
  if(!tab){
   if(p&&!shop){
    const b=card('Ouvrir mon commerce',true)
    const sites=E.sites(S,p)
    if(!sites.length)note(b,'Aucun local libre. Construis une boutique ou libère une devanture.')
    else{
     const site=pick(b,'Local',sites.map(o=>[o.id,(o.type==='Maison'?'Chez moi':'Boutique')+' №'+o.id]))
     btn(b,'Louer 7 jours · 5 pièces',()=>send('rent',{site:+site.value}),p.coins<5,true)
     btn(b,'Acheter · 30 pièces',()=>send('own',{site:+site.value}),p.coins<30)
     note(b,'Un commerce par personnage. L’achat concerne le local commercial uniquement.')
    }
   }else if(!p)note(card('Commerces de l’île',true),'Incarne un adulte pour ouvrir une boutique ou acheter une création.')
   if(!stores.length)note(card('La rue des artisans',true),'Aucune vitrine ouverte pour le moment.')
   for(const b of stores.sort((a,b)=>Number(b.site===focusSite)-Number(a.site===focusSite))){
    const box=card(b.name)
    box.style.borderTop='5px solid '+E.colors[b.color]
    note(box,(E.open(S,b)?'Ouvert':b.staffed?'Fermé':'Sans vendeur')+' · '+b.start+' h – '+b.end+' h · №'+b.site)
    if(!b.lots.length)note(box,'Vitrine vide')
    for(const l of b.lots){
     const row=node(box,'div',null,'shopLine')
     node(row,'span',O.name(l.item)+' · '+O.grades[l.grade])
     if(p&&b!==shop)btn(row,'Acheter · '+l.price+' pièces',()=>send('buy',{lot:l.id,price:l.price},b),!E.open(S,b)||p.coins<l.price||O.read(p).stock.length+Number(!!p.workshop?.order)>=12,true)
     else node(row,'b',l.price+' pièces')
    }
    if(b===shop)btn(box,'Ma vitrine',()=>go(1),false,true)
    if(!p)btn(box,'Voir la devanture',()=>{const o=S.objects.find(v=>v.id===b.site);if(o){modal.close();closePanel();camX=o.x;camY=o.y-10;z=2.5;resize()}})
   }
  }else if(tab===1){
   const box=card('Exposer une création · '+shop.lots.length+'/4',true),free=E.available(S,p)
   if(free.length&&shop.lots.length<4){
    const x=free.find(x=>x.id===chosen)||free[0]
    const item=pick(box,'Article',free.map(v=>[v.id,O.name(v.item)+' · '+O.grades[v.grade]]),x.id)
    item.onchange=()=>{chosen=+item.value;stamp='';update()}
    const price=pick(box,'Prix de vente',prices(x),E.base(x))
    btn(box,'Exposer',()=>send('list',{stock:x.id,price:+price.value}),false,true)
   }else note(box,free.length?'Vitrine complète.':'Fabrique un objet dans Atelier ou retire une création de la foire.')
   btn(box,'Mon atelier',()=>{modal.close();Life.open(false,8)})
   note(box,(shop.clerk?'Contrat jusqu’au jour '+(shop.contract-1)+' inclus.':'Engage un vendeur dans Gestion pour vendre en ton absence.'))
   for(const l of shop.lots){
    const b=card(O.name(l.item)+' · '+O.grades[l.grade])
    const price=pick(b,'Tarif '+O.name(l.item),prices(l),l.price)
    btn(b,'Modifier le prix',()=>send('price',{lot:l.id,price:+price.value}))
    btn(b,'Retirer',()=>send('remove',{lot:l.id}))
   }
  }else if(tab===2){
   const b=card('Enseigne et horaires')
   if(draft?.id!==shop.id)draft={id:shop.id,name:shop.name,color:shop.color,start:shop.start,end:shop.end}
   const input=node(node(b,'label','Enseigne '),'input');input.maxLength=26;input.value=draft.name
   const color=pick(b,'Couleur',E.tones.map((v,i)=>[i,v]),draft.color)
   const start=pick(b,'Ouverture',Array.from({length:24},(_,i)=>[i,i+' h']),draft.start)
   const end=pick(b,'Fermeture',Array.from({length:24},(_,i)=>[i+1,i+1+' h']),draft.end)
   const change=()=>{Object.assign(draft,{name:input.value,color:+color.value,start:+start.value,end:+end.value});front({...shop,...draft})}
   input.oninput=color.onchange=start.onchange=end.onchange=change
   btn(b,'Enregistrer',()=>{change();send('settings',draft)},false,true)
   const team=card('Vendeur')
   if(shop.clerk)note(team,S.people.find(v=>v.uid===shop.clerk)?.name+' · payé jusqu’au jour '+(shop.contract-1)+' inclus. Le vendeur prend le relais en ton absence, sauf si un joueur l’incarne ou s’il est indisponible.')
   else{
    const list=S.people.filter(v=>!Persona.reserved.includes(v.uid)&&E.eligible(S,v))
    if(list.length){
     const seller=pick(team,'Vendeur PNJ',list.map(v=>[v.uid,v.name+' · '+v.job]))
     btn(team,'Embaucher · 6 pièces',()=>send('hire',{target:+seller.value}),p.coins<6||!!shop.until&&shop.until<d+3,true)
    }else note(team,'Aucun vendeur disponible.')
    note(team,'Trois jours, aujourd’hui inclus. Salaire versé à l’embauche, sans renouvellement automatique.')
   }
   const lease=card(shop.until?'Location jusqu’au jour '+(shop.until-1)+' inclus':'Local acheté',true)
   if(shop.until){
    btn(lease,'Prolonger 7 jours · 5 pièces',()=>send('extend',{until:shop.until}),p.coins<5)
    btn(lease,'Acheter · 30 pièces',()=>send('purchase',{until:shop.until}),p.coins<30)
   }
   btn(lease,'Fermer définitivement',()=>{if(confirm('Libérer ce local sans remboursement et récupérer les invendus ?'))send('close')})
  }else books(shop||p.lastShop)
 }
 return {open,update,chart}
})()
