const Maris=(()=>{
  const survey=typeof module==='undefined'?Exploratio:require('./exploratio.js')
  const plans=[
    {type:'Port',pop:10,day:3,wood:14,stone:0,use:'Une barque rapporte 3 poissons par jour. À placer sur la plage.'},
    {type:'Chantier naval',pop:12,day:5,wood:20,stone:3,requires:'Port',use:'Lance des expéditions et arme un navire marchand. À placer près du port.'},
    {type:'Phare',pop:16,day:9,wood:18,stone:6,requires:'Chantier naval',use:'Réduit de moitié les traversées et double la récolte de spécialités.'}
  ]
  const goods={food:'Vivres',wood:'Bois',stone:'Pierres',amber:'Ambre',pearl:'Perles',coral:'Corail',wheat:'Blé',flour:'Farine',loaves:'Pains',boards:'Planches',furniture:'Meubles',ore:'Minerai',iron:'Fer',hardware:'Outils forgés',wool:'Laine',yarn:'Fil',garments:'Habits',charge:'Unités électriques'}
  const rare=['amber','pearl','coral']
  const lots={food:8,wood:6,stone:3,amber:1,pearl:1,coral:1,wheat:4,flour:3,loaves:6,boards:3,furniture:2,ore:4,iron:3,hardware:3,wool:4,yarn:3,garments:4,charge:30}
  const find=(s,type)=>s.objects.find(o=>o.type===type)
  const day=s=>1+Math.floor(s.time/50)
  function unlock(s,log){
    for(const plan of plans){
      if(s.maris.plans.includes(plan.type))continue
      if((s.people.length>=plan.pop&&day(s)>=plan.day)||find(s,plan.type)){
        s.maris.plans.push(plan.type)
        log?.('Nouveau plan disponible · '+plan.type)
      }
    }
  }
  function init(s,hash){
    s.maris??={plans:[],native:rare[hash%3],routes:0,expedition:null,cargo:[]}
    for(const k of rare)s[k]??=0
    s.stone??=0;s.charge??=0
    unlock(s)
  }
  function reason(s,plan){
    if(find(s,plan.type))return 'Déjà construit'
    if(!s.maris.plans.includes(plan.type))return plan.pop+' habitants et jour '+plan.day+' requis'
    if(plan.requires&&!find(s,plan.requires))return 'Prérequis · '+plan.requires
    if(s.wood<plan.wood||s.stone<plan.stone)return 'Réserves insuffisantes'
  }
  function site(s,plan,p,{elevation,reachable,soil}){
    const {x,y}=p,h=elevation(x,y)
    if(x<14||y<28||x>625||y>348||h<2||!reachable(p)||soil(x,y).type===6)return
    if(s.objects.some(a=>Math.abs(a.x-x)<(a.type==='Forêt'?14:27)&&Math.abs(a.y-y)<20))return
    if(plan.type==='Chantier naval'){
      const port=find(s,'Port')
      return port&&h>=12&&Math.hypot(port.x-x,port.y-y)<=110?{}:undefined
    }
    if(h>14)return
    for(const [a,b] of [[0,1],[1,0],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
      const u=x+18*a,v=y+18*b
      if(u>0&&u<640&&v>0&&v<360&&elevation(u,v)<0&&soil(u,v).type!==7)return {dx:a,dy:b}
    }
  }
  function build(s,index,p,api){
    const plan=plans[index]
    const error=reason(s,plan)
    if(error)return error
    const location=site(s,plan,p,api)
    if(!location)return index===1?'Choisis un terrain libre à moins de 110 unités du port.':'Choisis une plage libre reliée au village, face à la mer.'
    s.wood-=plan.wood;s.stone-=plan.stone
    Object.assign(api.add(plan.type,p.x,p.y),location)
    api.record(plan.type+' · Construction terminée !')
  }
  function remove(s,o){
    if(plans.some(p=>p.requires===o.type&&find(s,p.type)))return 'Retire d’abord le bâtiment qui en dépend.'
    if(o.type==='Chantier naval'&&(s.maris.survey?.trip||s.maris.expedition||s.maris.cargo.length))return 'Attends le retour des navires.'
    const plan=plans.find(p=>p.type===o.type)
    if(plan){s.wood+=Math.floor(plan.wood/2);s.stone+=Math.floor(plan.stone/2)}
  }
  const duration=s=>(find(s,'Phare')?20:40)*(s.aetas?.known.includes('Navigation côtière')?.75:1)
  function explore(s,log){
    if(!find(s,'Chantier naval'))return 'Un chantier naval est nécessaire.'
    if(s.maris.expedition||s.maris.survey?.trip)return 'Une expédition est déjà en mer.'
    if(s.food<5||s.wood<3)return 'Il faut 5 vivres et 3 bois.'
    s.food-=5;s.wood-=3
    s.maris.expedition={start:s.time,end:s.time+duration(s)}
    log('La goélette part explorer les alentours.')
  }
  function tick(s,newDay,log,elapsed=0){
    survey.tick(s,elapsed,log)
    const m=s.maris
    if(newDay){
      unlock(s,log)
      if(find(s,'Port')){s.food+=3;s.fish+=3}
      if(find(s,'Chantier naval'))s[m.native]+=find(s,'Phare')?2:1
    }
    if(m.expedition&&s.time>=m.expedition.end){
      m.expedition=null
      const k=rare[(rare.indexOf(m.native)+1+m.routes%2)%3]
      m.routes++;s[k]+=2
      log((m.routes===1?'Île sauvage découverte · ':'Retour de voyage · ')+goods[k]+' +2')
    }
    while(m.cargo.length&&m.cargo[0].end<=s.time){
      const delivery=m.cargo.shift()
      const market=typeof module==='undefined'?Mercatura:require('./mercatura.js')
      market.trade(s,delivery.kind,delivery.qty,true)
      s[delivery.kind]+=delivery.qty
      log('Cargaison livrée · '+goods[delivery.kind]+' +'+delivery.qty)
    }
  }
  return {plans,goods,rare,lots,find,init,reason,site,build,remove,duration,explore,tick}
})()
if(typeof module!=='undefined')module.exports=Maris
