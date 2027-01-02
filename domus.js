const Domus=(()=>{
 // Le mobilier appartient à la maison. Les visites disparaissent à la déconnexion.
 const catalog={
  bed:['Lit',5,3,0],table:['Table',5,3,0],shelf:['Bibliothèque',8,4,0],
  fern:['Fougère',2,1,0],lamp:['Lampadaire',5,1,1],sofa:['Canapé',7,3,1],
  clock:['Horloge',8,2,2],toys:['Coffre à jouets',4,2,0],desk:['Pupitre',6,3,1],
  bunk:['Lits superposés',9,5,0],globe:['Globe',6,1,2],cradle:['Berceau',4,2,0]
 }
 const themes=['Miel','Lagune','Argile','Lavande']
 const fresh=()=>({version:0,colors:[0,1],items:{bed:0,table:5}})
 const room=(s,id)=>s.domus?.[id]||fresh()
 const extra=(s,id)=>s.domus?.[id]?.expanded?2:0
 const placed=(d,k)=>d.items[k]>=0
 function comfort(d,kid=false){
  if(!d)return 0
  const n=Object.values(d.items).filter(i=>i>=0).length
  return Math.min(6,Math.max(0,n-2))+(kid&&d.expanded?2:0)
 }
 function connect(s,{day,pilots,record}){
  const who=id=>s.people.find(p=>p.uid===id)
  const hosting=(uid,id)=>id!=null&&pilots.get(uid)?.inside===id&&who(uid)?.home===id
  function leave(h){
   delete h.visit;delete h.nursery;h.dest=null
   for(const g of pilots.values()){
    if(g.invitation?.from===h.uid)delete g.invitation
    if(g.visit?.from===h.uid){
     delete g.visit;delete g.nursery
     g.path=[];g.inside=g.site=g.dest=null;g.notice='Visite terminée.'
    }
   }
  }
  function check(h){
   const q=h.invitation
   if(q&&(q.until<=day()||!hosting(q.from,q.house)||q.dinner&&(!who(q.from)?.kitchen?.dishes.some(x=>x.id===q.dinner)||room(s,q.house).meal===day())))delete h.invitation
   if(!h.visit&&h.inside&&s.objects.some(o=>o.id===h.inside&&o.type==="Maison")&&who(h.uid)?.home!==h.inside){leave(h);h.inside=h.site=null}
   if(h.visit&&!hosting(h.visit.from,h.visit.house)){
    h.path=[];h.inside=h.site=h.dest=null;delete h.visit;delete h.nursery;h.notice='Visite terminée.'
   }
  }
  function report(p,h){
   check(h)
   const guests=[],others=[],present=[]
   for(const [uid,v] of pilots){
    if(uid===p.uid)continue
    if(v.visit?.from===p.uid)guests.push(uid)
    else if(!v.trip&&!v.visit&&!v.invitation&&who(uid)?.home!==p.home)others.push(uid)
    if(h.inside&&v.inside===h.inside&&!!v.nursery===!!h.nursery)present.push({uid,x:v.room?.x,y:v.room?.y})
   }
   return {guests,others,present,nursery:!!h.nursery,invitation:h.invitation}
  }
  function act(p,h,a,go){
   check(h)
   if(p.custody||p.voyaging)return 'Personnage indisponible.'
   if(a.kind==='accept'||a.kind==='decline'){
    const q=h.invitation
    if(!q||a.from!==q.from)return 'Invitation expirée.'
    if(a.kind==='decline'){delete h.invitation;h.notice='Invitation refusée.';return}
    const err=go(q.house,q)
    if(err)return err
    delete h.invitation
    return
   }
   const id=h.inside
   if(!id||!s.objects.some(o=>o.id===id&&o.type==='Maison'))return 'Entre dans la maison.'
   const d=room(s,id)
   if(a.kind==='room'){
    if(!d.expanded||p.home!==id&&h.visit?.house!==id)return 'Chambre indisponible.'
    h.nursery=!h.nursery;h.notice=h.nursery?'Chambre des enfants':'Pièce de vie';return
   }
   if(id!==p.home||a.house!==id)return 'Seuls les occupants peuvent gérer leur foyer.'
   if(a.kind==='invite'||a.kind==='end'){
    const guest=pilots.get(a.target)
    if(!guest||guest===h)return 'Choisis un autre personnage connecté.'
    if(a.kind==='end'){
     if(guest.visit?.from!==p.uid)return 'Visite terminée.'
     leave(guest);guest.path=[];guest.inside=guest.site=guest.dest=null;guest.notice='Visite terminée.';h.notice='Visite terminée.';return
    }
    check(guest)
    if(guest.trip||guest.invitation||guest.visit||who(a.target)?.home===id)return 'Personnage indisponible ou déjà chez lui.'
    guest.invitation={from:p.uid,house:id,until:day()+1}
    if(a.dinner&&p.kitchen?.dishes.some(x=>x.id===a.dinner))guest.invitation.dinner=a.dinner
    h.notice='Invitation envoyée à '+who(a.target).name+'.';return
   }
   if(a.version!==d.version)return 'Le foyer a changé. Vérifie le nouvel aménagement.'
   const pay=cost=>{p.coins-=cost;p.savings=Math.min(p.savings||0,p.coins);s.market.till+=cost;s.market.turnover+=cost}
   const item=a.item,own=typeof item==='string'&&Object.hasOwn(catalog,item)
   if(a.kind==='expand'){
    if(d.expanded||p.coins<20)return 'Une extension par maison · 20 pièces.'
    if(s.market.owners[id]&&s.market.owners[id]!==p.uid)return 'Seul le propriétaire peut agrandir cette maison privée.'
    pay(20);d.expanded=true;d.items.bunk=6
    h.notice='Chambre ouverte · deux places supplémentaires.'
    record('Maison №'+id+' · chambre des enfants aménagée.','family')
   }else if(a.kind==='color'){
    if(!Number.isInteger(a.color)||!themes[a.color])return 'Teinte inconnue.'
    d.colors[Number(!!h.nursery)]=a.color
    h.notice='Décor · '+themes[a.color]
   }else if(['buy','craft','move','store'].includes(a.kind)){
    if(!own||item==='bunk'&&!d.expanded)return 'Meuble indisponible.'
    const [label,cost,wood,stone]=catalog[item]
    if(a.kind==='store'){
     if(!placed(d,item))return 'Meuble déjà rangé.'
     d.items[item]=-1;h.notice=label+' · rangé'
    }else{
     const slot=a.slot
     if(!Number.isInteger(slot)||slot<0||slot>=6||h.nursery&&!d.expanded)return 'Emplacement invalide.'
     const pos=slot+(h.nursery?6:0)
     const occupied=Object.keys(d.items).find(k=>d.items[k]===pos)
     if(a.kind==='move'){
      if(!Object.hasOwn(d.items,item))return 'Meuble absent.'
      if(occupied)d.items[occupied]=d.items[item]
     }else{
      if(Object.hasOwn(d.items,item)||occupied)return 'Objet déjà acquis ou place occupée.'
      if(a.kind==='buy'){
       if(p.coins<cost)return 'Pièces insuffisantes.'
       pay(cost)
      }else{
       if(p.bag.wood<wood||p.bag.stone<stone)return 'Matériaux insuffisants dans ton sac.'
       p.bag.wood-=wood;p.bag.stone-=stone
      }
     }
     d.items[item]=pos;h.notice=label+' · en place'
    }
   }else if(['meal','read','game'].includes(a.kind)){
    const [title,needed]=({meal:['Repas partagé','table'],read:['Lecture','shelf'],game:['Jeu en famille','toys']})[a.kind]
    if(!placed(d,needed)||d[a.kind]===day())return 'Installe le meuble nécessaire. Une activité de chaque type par jour.'
    if(a.kind==='meal'&&p.dined===day())return 'Tu as déjà pris ton repas.'
    if(a.kind==='meal'&&p.bag.food<2)return 'Prévois 2 vivres dans ton sac.'
    if(a.kind==='meal')p.bag.food-=2
    const participants=s.people.filter(v=>(a.kind!=='meal'||v.dined!==day())&&!v.voyaging&&!v.custody&&(v.home===id||pilots.get(v.uid)?.inside===id))
    for(const v of participants){
     v.joy=Math.min(100,v.joy+(a.kind==='read'?2:5))
     if(a.kind==='meal'){v.dined=day();v.hunger=Math.max(0,v.hunger-25);v.energy=Math.min(100,v.energy+8)}
     if(a.kind==='read'&&v.age<16)v.education=Math.min(100,(v.education||0)+3)
     if(a.kind==='game'&&v!==p)p.bonds[v.uid]=v.bonds[p.uid]=Math.min(100,(p.bonds[v.uid]||0)+3)
    }
    d[a.kind]=day();d.last={title,day:day(),count:participants.length}
    h.notice=title+' · '+participants.length+' participants'
   }else return 'Action inconnue.'
   d.version++;(s.domus??={})[id]=d
  }
  return {act,report,leave,check}
 }
 return {catalog,themes,extra,comfort,room,placed,connect}
})()
if(typeof module!=='undefined')module.exports=Domus
