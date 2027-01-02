const Natura=(()=>{
 const seasons=['Printemps','Été','Automne','Hiver']
 const notes=['Les récoltes donnent un vivre de plus. Les troupeaux accueillent leurs petits.',
  'La pêche rapporte un poisson de plus. Le soleil peut assécher les champs.',
  'Les récoltes donnent un vivre de plus. Les arbres se ressèment.',
  'Un vivre de moins par récolte et par prise. Une ration supplémentaire pour quatre habitants.']
 const events=['Sécheresse','Incendie','Inondation','Tempête']
 const season=s=>Math.floor(s.time/300)%4
 const crop=s=>[1,0,1,-1][season(s)]-(s.natura.event?.name==='Sécheresse'?1:0)
 const fish=s=>[0,1,0,-1][season(s)]-(s.natura.event?.name==='Tempête'?1:0)
 function connect(s,{seed,day,soil,reachable,walk,add,record,act,distance}){
  const fresh=!s.natura
  const n=s.natura??={seed,animals:[],serial:0,event:null,history:[],families:true,settled:[],planted:0}
  function random(limit){
   n.seed=(Math.imul(n.seed,1664525)+1013904223)>>>0
   return Math.floor(n.seed/4294967296*limit)
  }
  const pick=list=>list[random(list.length)]
  const all=type=>s.objects.filter(o=>o.type===type)
  const find=type=>s.objects.find(o=>o.type===type)
  const valid=p=>walk(p.x,p.y)&&reachable(p)&&soil(p.x,p.y).fertility>0
  function report(msg){
   record(msg)
   n.history.unshift('J'+day()+' · '+msg)
   n.history.length=Math.min(5,n.history.length)
  }
  function birth(species,site,domestic=false,born=day()){
   const {x,y}=site
   n.animals.push({species,x,y,domestic,id:++n.serial,born,rest:random(5),dir:1})
  }
  if(fresh){
   const trees=all('Forêt').filter(valid)
   for(let i=0;i<8;i++){
    const site=pick(trees)||{x:320,y:180}
    birth(i<4?'Cerf':'Mouflon',site,false,day()-8)
   }
  }
  function move(dt){
   const pen=find('Bergerie')
   for(const a of n.animals){
    if(a.rest>0){a.rest-=dt;continue}
    if(!a.to){
     const center=a.domestic&&pen?pen:{x:[280,405,340,235][season(s)],y:[146,160,222,193][season(s)]}
     const near=a.domestic&&pen
     let best=Infinity
     for(let i=0;i<8;i++){
      const p=near?{x:center.x+random(29)-14,y:center.y+random(13)-3}:
        {x:Math.round(a.x)+random(91)-45,y:Math.round(a.y)+random(61)-30}
      if(!valid(p))continue
      const length=distance(a,p)
      let clear=true
      for(let j=1;j<length;j++){
       if(!walk(a.x+(p.x-a.x)*j/length,a.y+(p.y-a.y)*j/length)){clear=false;break}
      }
      const score=distance(p,center)+random(95)
      if(clear&&score<best){best=score;a.to=p}
     }
     if(!a.to){a.rest=3;continue}
     a.dir=a.to.x>=a.x?1:-1
    }
    const step=dt*(a.domestic?4:a.species==='Cerf'?8:6),d=distance(a,a.to)
    if(d<=step){
     a.x=a.to.x;a.y=a.to.y;delete a.to;a.rest=2+random(7)
    }else{
     a.x+=(a.to.x-a.x)*step/d;a.y+=(a.to.y-a.y)*step/d
    }
   }
  }
  function plant(){
   const trees=all('Forêt')
   if(trees.length>=110)return
   for(let i=0;i<24;i++){
    const origin=pick(trees)||{x:320,y:180}
    const p={x:origin.x+random(61)-30,y:origin.y+random(41)-20}
    if(!valid(p)||soil(p.x,p.y).fertility<35||distance(p,{x:320,y:180})<105||
      s.roads.some(r=>distance(r,p)<13)||s.objects.some(o=>distance(o,p)<(o.type==='Forêt'?15:30)))continue
    add('Forêt',p.x,p.y,random(4)).ready=s.time+142
    n.planted++
    return
   }
  }
  function livestock(){
   const pen=find('Bergerie')
   if(!pen)return
   const flock=n.animals.filter(a=>a.domestic)
   if(flock.length<2){
    const wild=n.animals.filter(a=>a.species==='Mouflon'&&!a.domestic)
    if(wild.length>=4){
     for(const a of wild.slice(0,2))Object.assign(a,{x:pen.x,y:pen.y+3,domestic:true,to:null})
     report('Deux mouflons rejoignent la bergerie.')
    }
   }else if(day()%4===0&&flock.length<8&&s.food>=s.people.length+3){
    s.food-=3
    birth('Mouflon',pen,true)
    report('Naissance à la bergerie.')
   }
  }
  function jobs(){
   for(const [type,job] of [['Bergerie','Berger'],['Pépinière','Forestier']]){
    const employee=s.people.find(p=>p.job===job)
    if(!find(type)||employee)continue
    const worker=s.people.find(p=>!p.founderHero&&!p.adventure?.changed&&p.age>=16&&p.job==='Bûcheron')||s.people.find(p=>!p.founderHero&&!p.adventure?.changed&&p.age>=16&&p.job==='Agriculteur')
    if(worker){
     worker.former={job:worker.job,skill:worker.skill}
     worker.job=job;worker.skill=0
     report(worker.name+' devient '+job+'.')
    }
   }
  }
  function remove(type){
   if(type==='Bergerie')for(const a of n.animals)a.domestic=false
   const job=type==='Bergerie'?'Berger':type==='Pépinière'?'Forestier':null
   if(job)for(const p of s.people)if(p.job===job){
    Object.assign(p,p.former||{job:'Agriculteur',skill:0});delete p.former
   }
  }
  function incident(name){
   let target,detail
   if(name==='Incendie'){
    target=pick(all('Forêt').filter(o=>o.ready<=s.time))
    if(!target)return
    const help=all('Poste de secours').some(o=>distance(o,target)<=150)
    if(help){
     s.urban.rescues++
     target.ready=s.time+42+10
     n.event={name,contained:true,detail:'Feu maîtrisé · la forêt est protégée.',x:target.x,y:target.y}
     report('Incendie maîtrisé par les secours.')
     return
    }
    const exposed=new Set(all('Maison').filter(o=>distance(o,target)<60).map(o=>o.id))
    for(const p of s.people)if(!p.voyaging&&exposed.has(p.home))p.joy=Math.max(0,p.joy-6)
    const days=find('Puits')?1:4
    target.ready=s.time+days*50+42
    detail='Repousse en '+days+' j. · '+exposed.size+' logement(s) touché(s) par les fumées.'
   }else if(name==='Inondation'){
    target=all('Champ').sort((a,b)=>a.y-b.y).pop()
    if(!target)return
    target.ready=Math.max(target.ready,s.time+(find('Aqueduc')?12:50))
    detail=find('Aqueduc')?'L’aqueduc évacue la crue en 12 s.':'Un champ est submergé pour la journée.'
   }else if(name==='Tempête'){
    detail='Un poisson de moins par prise aujourd’hui.'
   }else{
    if(find('Puits')||s.aetas.known.includes('Irrigation')){report('Les cultures résistent à la sécheresse.');return}
    detail='Un vivre de moins par récolte aujourd’hui.'
   }
   if(target)for(const p of s.people)if(p.target===target.id)p.target=null
   n.event={name,detail,x:target?.x??320,y:target?.y??180}
   report(name+' · '+detail)
  }
  function settle(){
   if(!n.families||day()<12||day()%6||s.people.length<15||s.wood<60||s.mood<70)return
   const outposts=all('Maison').filter(o=>n.settled.includes(o.id))
   if(outposts.length>=3||!s.people.some(p=>p.partner&&!s.hamlets[p.home]))return
   const origin=outposts[0]
   const trees=all('Forêt').filter(t=>reachable(t)&&distance(t,{x:320,y:180})>95)
   if(origin){
    for(let y=origin.y-96;y<=origin.y+96;y+=3)for(let x=origin.x-96;x<=origin.x+96;x+=3){
     const p={x,y}
     if(!valid(p)||distance(p,origin)>100||distance(p,{x:320,y:180})<125||
       !trees.some(t=>distance(t,p)<55)||s.roads.some(r=>distance(r,p)<10))continue
     if(!act(1,p)){
      n.settled.push(s.uid)
      report('Une autre famille rejoint le hameau forestier.')
      return
     }
    }
    return
   }
   for(const tree of trees){
    for(const dx of [-32,32,0,-42,42,-12,12])for(const dy of [-26,26,0,-32,32]){
     const p={x:tree.x+dx,y:tree.y+dy}
     if(distance(p,{x:320,y:180})<125||s.roads.some(r=>distance(r,p)<10))continue
     if(act(1,p))continue
     n.settled.push(s.uid)
     report('Une famille construit en lisière de forêt.')
     return
    }
   }
  }
  function daily(){
   n.event=null
   const k=season(s)
   if((day()-1)%6===0){
    report(seasons[k]+' · Les troupeaux changent de pâturage.')
    for(const species of ['Cerf','Mouflon']){
     const group=n.animals.filter(a=>a.species===species&&!a.domestic)
     if(group.length>=2&&group.length<9&&k===0)birth(species,pick(group))
     if(group.length>4&&(group.length>9||day()-group[0].born>48))n.animals.splice(n.animals.indexOf(group[0]),1)
    }
   }
   if(k===3)s.food=Math.max(0,s.food-Math.floor(s.people.length/4))
   if((k===0||k===2)&&day()%3===0)plant()
   if(day()>6&&day()%6===3){
    const name=k===1?(random(2)?'Sécheresse':'Incendie'):k===3?'Tempête':k===2?'Inondation':(random(2)?'Incendie':'Inondation')
    incident(name)
   }
   livestock();jobs();settle()
  }
  function tend(o){
   if(o.type==='Bergerie'){
    s.food+=2*n.animals.filter(a=>a.domestic).length
    o.ready=s.time+35
   }else{
    plant()
    const tree=all('Forêt').find(t=>t.ready>s.time+42)
    if(tree)tree.ready=Math.max(s.time+42,tree.ready-50)
    o.ready=s.time+45
   }
  }
  function policy(enabled){
   if(typeof enabled!=='boolean')return 'Décision inconnue.'
   n.families=enabled
   report(enabled?'Les familles peuvent fonder un hameau.':'Les nouvelles installations autonomes sont suspendues.')
  }
  return {move,daily,tend,remove,policy}
 }
 return {seasons,notes,events,season,crop,fish,connect}
})()
if(typeof module!=='undefined')module.exports=Natura
