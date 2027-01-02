const Maris=require('./maris.js')
const {createIsland}=require('./engine.js')
const {randomUUID}=require('node:crypto')
const {randomSeed}=require('./terra.js')

// Les emplacements sont conservés dans la sauvegarde, indépendamment des connexions.
function position(n){
  if(!n)return {x:0,y:0}
  const ring=Math.ceil((Math.sqrt(1+4*n/3)-1)/2)
  let k=n-1-3*(ring-1)*ring
  let q=ring,r=0
  for(const [a,b] of [[-1,1],[-1,0],[0,-1],[1,-1],[1,0],[0,1]]){
    const steps=Math.min(k,ring)
    q+=steps*a;r+=steps*b;k-=steps
  }
  return {x:q+r/2,y:r}
}

function territory({id='port',owner=null,world,rate=1,slot=0},spec){
  const game=createIsland(world,undefined,spec)
  return {id,owner,slot,rate,revision:0,residents:game.residents,game,...position(slot)}
}

function chart(t){
  if(t.preview)return t.preview
  let pixels=''
  const habitats=new Map()
  for(let y=2;y<360;y+=6)for(let x=2;x<640;x+=6){
    const h=t.game.elevation(x,y)
    const soil=t.game.soil(x,y)
    pixels+=h< -8?'0':h<0?'1':h<14?'2':String(2+soil.type)
    if(h>=14&&soil.zone>1)habitats.set(soil.zone,1+(habitats.get(soil.zone)||0))
  }
  t.habitats=[...habitats].sort((a,b)=>b[1]-a[1]).slice(0,2).map(([z])=>z)
  return t.preview=pixels
}

function archipelago(saved,users,enabled){
  const capital=territory({world:saved?.world,rate:saved?.rate},{layout:'island',seed:randomSeed()})
  const all=[capital,...(saved?.islands||[]).map(row=>territory(row))]
  function provision(user){
    if(user.citizenOf){
      const home=byOwner(user.citizenOf)
      if(home&&user.resident)home.residents.add(require('./familia.js').successor(home.game.state,user.resident))
      return false
    }
    if(!enabled||byOwner(user.id))return false
    const slot=all.length
    const id=randomUUID()
    const choice=mundus.state.rules.newLayout
    const layout=choice&&choice!=='rotation'?choice:['island','archipelago','island','continent'][(slot-1)%4]
    const t=territory({id,owner:user.id,slot},{layout,seed:'Orbis-'+id.slice(0,12)})
    t.game.state.logs[0]='Jour 1 · Huit habitants ont fondé le village.'
    mundus.applyLimits(t)
    all.push(t)
    return true
  }
  const byOwner=id=>all.find(t=>t.owner===id)
  const find=id=>all.find(t=>t.id===id)
  function discover(home){
    if(!enabled||!home?.game.state.maris.routes)return
    if(!home.reef||home.reef.slot!==all.length){
      const seed='Atoll-'+home.id.slice(-28)
      const wild=home.reef=territory({id:'reef',slot:all.length,rate:0},{seed,layout:'small'})
      const s=wild.game.state
      s.objects=s.objects.filter(o=>['Forêt','Rocher'].includes(o.type))
      Object.assign(s,{people:[],anima:{},roads:[],logs:['Une île déserte, refuge des oiseaux de mer.'],family:{},wood:0,stone:0,food:0,wild:true})
    }
    return home.reef
  }
  const offers=saved?.offers||[],pacts=saved?.pacts||[]
  const connected=(link,id)=>link.from===id||link.to===id
  const between=(link,a,b)=>connected(link,a)&&connected(link,b)
  const yard=t=>!!Maris.find(t.game.state,'Chantier naval')
  function report(t,accounts){
    const labels=all.filter(o=>o!==t).map(o=>({id:o.id,name:describe(o,accounts,new Map()).name,
      ready:o===capital||yard(o),native:o.game.state.maris.native,specialty:o.game.state.industry.specialty,allied:pacts.some(p=>between(p,t.id,o.id))}))
    return {partners:labels,offers:offers.filter(o=>connected(o,t.id))}
  }
  function commerce(t,a){
    const {command,to,give,take,id}=a
    const s=t.game.state
    const offer=offers.find(o=>o.id===id&&connected(o,t.id))
    const other=find(offer?(offer.from===t.id?offer.to:offer.from):to)
    if(!other||other===t)return 'Destination inconnue.'
    const b=other.game.state
    const pact=pacts.find(p=>between(p,t.id,other.id))
    if(command==='cancel'&&offer){
      offers.splice(offers.indexOf(offer),1)
      t.game.record('Proposition retirée.')
      other.game.record('Une proposition a été retirée.')
      return
    }
    if(command==='leave'&&pact){
      pacts.splice(pacts.indexOf(pact),1)
      mundus.deal(t,other,'leave')
      for(const row of [t,other])row.game.record('Fin d’une alliance maritime.')
      return
    }
    if(!yard(t)||other!==capital&&!yard(other))return 'Un chantier naval est nécessaire sur chaque île.'
    const isOffer=command==='trade'||command==='ally'
    if(!isOffer&&(command!=='accept'||!offer||offer.to!==t.id))return 'Proposition expirée.'
    if(isOffer&&offers.some(o=>between(o,t.id,other.id)))return 'Une proposition existe déjà.'
    const alliance=isOffer?command==='ally':offer.alliance
    if(alliance&&(pact||other===capital))return 'Alliance indisponible.'
    const out=isOffer?give:offer.take,incoming=isOffer?take:offer.give
    const valid=k=>typeof k==='string'&&Object.hasOwn(Maris.lots,k)
    if(!alliance){
      if(!valid(out)||!valid(incoming)||out===incoming)return 'Choisis deux marchandises différentes.'
      if(s[out]<Maris.lots[out])return 'Stock insuffisant.'
    }
    if(isOffer&&other!==capital){
      offers.push({from:t.id,to:other.id,id:randomUUID(),alliance,...(alliance?{}:{give,take})})
      t.game.record('Proposition envoyée.')
      other.game.record('Nouvelle proposition · ouvre Maris.')
      return
    }
    if(alliance){
      pacts.push({from:t.id,to:other.id})
      for(const row of [t,other])row.game.record('Alliance conclue · voyages commerciaux plus rapides.')
    }else{
      const reserve=other===capital?({food:2*b.people.length,wood:18,stone:6}[incoming]||0):0
      if(b[incoming]<Maris.lots[incoming]+reserve)return 'Le partenaire ne peut pas fournir ce lot.'
      if(s.maris.cargo.length||(other!==capital&&b.maris.cargo.length))return 'Un navire marchand est encore en mer.'
      const market=require('./mercatura.js')
      market.trade(s,out,Maris.lots[out],false);market.trade(b,incoming,Maris.lots[incoming],false)
      s[out]-=Maris.lots[out];b[incoming]-=Maris.lots[incoming]
      for(const [row,kind] of [[t,incoming],[other,out]]){
        const w=row.game.state
        if(row===capital){w[kind]+=Maris.lots[kind];market.trade(w,kind,Maris.lots[kind],true);continue}
        w.maris.cargo.push({from:row===t?other.id:t.id,kind,qty:Maris.lots[kind],start:w.time,end:w.time+Maris.duration(w)*(pact ? .5 : 1)})
        imperium.voyage(row,row===t?other:t,w.maris.cargo.at(-1))
        row.game.record('Échange conclu · navire marchand en mer.')
      }
    }
    if(alliance)imperium.log(t,other,'Alliance maritime')
    mundus.deal(t,other,alliance?'ally':'trade')
    if(offer)offers.splice(offers.indexOf(offer),1)
  }
  function clearDeals(id){
    for(const list of [offers,pacts])for(let i=list.length-1;i>=0;i--)if(connected(list[i],id))list.splice(i,1)
  }

  const mundus=require('./mundus.cjs').connect(saved?.mundus,{all,find,territory,commerce,offers,pacts,between,enabled})
  for(const user of users)provision(user)
  const imperium=require('./imperium.cjs').connect(saved?.imperium,{all,find,territory,mundus,discover,enabled})
  function snapshot(){
    const row=t=>({world:t.game.state,rate:t.rate})
    return {...row(capital),imperium:structuredClone(imperium.state),mundus:structuredClone(mundus.state),...(enabled?{offers:[...offers],pacts:[...pacts]}:{}),...(all.length>1?{islands:all.slice(1).map(t=>({...row(t),id:t.id,owner:t.owner,slot:t.slot}))}:{})}
  }
  function describe(t,accounts,clients,preview=false,home){
    const owner=accounts.find(u=>u.id===t.owner)
    const name=owner?.name||'la colonie'
    const prefix=/^[aeiouyàâéèêëîïôöûü]/i.test(name)?'Île d’':'Île de '
    const nation=imperium.culture(t),s=t.game.state
    return {id:t.id,...imperium.describe(t,home),nation,chief:s.family[s.civitas.chief]?.name,age:t.game.age().name,mood:s.mood,
      opinion:home?mundus.opinion(home,t):0,allied:home?mundus.ally(home,t):false,
      name:s.placeName||(nation?nation.name:t.id==='reef'?'Atoll des Brumes':t.owner?prefix+name:'Belle-Rive'),
      x:t.x,y:t.y,population:t.game.state.people.length,day:t.game.day(),rate:t.rate,
      players:[...clients.values()].filter(p=>p.isle===t.id).length,
      ...(preview?{pixels:chart(t),layout:s.terra?.layout,habitats:t.habitats}:{})}
  }
  return {imperium,mundus,commerce,report,discover,clearDeals,capital,all,find,byOwner,provision,snapshot,describe}
}
module.exports={archipelago,position}
