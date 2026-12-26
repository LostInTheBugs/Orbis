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
  return {id,owner,slot,rate,revision:0,game:createIsland(world,undefined,spec),...position(slot)}
}

function chart(t){
  if(t.preview)return t.preview
  let pixels=''
  for(let y=2;y<360;y+=6)for(let x=2;x<640;x+=6){
    const h=t.game.elevation(x,y)
    pixels+=h< -8?'0':h<0?'1':h<14?'2':String(2+t.game.soil(x,y).type)
  }
  return t.preview=pixels
}

function archipelago(saved,users,enabled){
  const capital=territory({world:saved?.world,rate:saved?.rate},{layout:'island',seed:randomSeed()})
  const all=[capital,...(saved?.islands||[]).map(row=>territory(row))]
  function provision(user){
    if(!enabled||byOwner(user.id))return false
    const slot=all.length
    const id=randomUUID()
    const layout=['island','archipelago','island','continent'][(slot-1)%4]
    const t=territory({id,owner:user.id,slot},{layout,seed:'Orbis-'+id.slice(0,12)})
    t.game.state.logs[0]='Jour 1 · Huit habitants ont fondé le village.'
    all.push(t)
    return true
  }
  const byOwner=id=>all.find(t=>t.owner===id)
  const find=id=>all.find(t=>t.id===id)
  for(const user of users)provision(user)
  function snapshot(){
    const row=t=>({world:t.game.state,rate:t.rate})
    return {...row(capital),...(all.length>1?{islands:all.slice(1).map(t=>({...row(t),id:t.id,owner:t.owner,slot:t.slot}))}:{})}
  }
  function describe(t,accounts,clients,preview=false){
    const owner=accounts.find(u=>u.id===t.owner)
    const name=owner?.name||'la colonie'
    const prefix=/^[aeiouyàâéèêëîïôöûü]/i.test(name)?'Île d’':'Île de '
    return {id:t.id,name:t.owner?prefix+name:'Belle-Rive',
      x:t.x,y:t.y,population:t.game.state.people.length,day:t.game.day(),rate:t.rate,
      players:[...clients.values()].filter(p=>p.isle===t.id).length,
      ...(preview?{pixels:chart(t)}:{})}
  }
  return {capital,all,find,byOwner,provision,snapshot,describe}
}
module.exports={archipelago,position}
