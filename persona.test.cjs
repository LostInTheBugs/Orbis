const {test}=require('node:test')
const assert=require('node:assert/strict')
const {createIsland}=require('./engine.js')
function setup(){
 const g=createIsland(),s=g.state,p=s.people[0]
 const send=(op,params={})=>g.control('local',{op,uid:p.uid,...params})
 const go=o=>{
  assert.equal(send('walk',{site:o.id}),undefined)
  for(let i=0;i<500&&g.persona('local').goal;i++)g.tick(.05*50/86400,365,12,.05)
  assert.ok(!g.persona('local').goal)
 }
 assert.equal(send('play'),undefined)
 return {g,s,p,send,go}
}
test('Persona · contrôle exclusif, trajet en temps réel, autonomie et sauvegarde',()=>{
 const {g,s,p,go,send}=setup()
 assert.ok(g.control('autre',{op:'play',uid:p.uid}))
 assert.ok(g.control('autre',{op:'walk',uid:p.uid,x:300,y:180}))
 assert.ok(send('walk',{x:0,y:0}))
 assert.ok(send('walk',{x:Infinity,y:123}))
 s.people[2].age=15
 assert.ok(send('play',{uid:s.people[2].uid}))
 go(g.houses()[0])
 assert.equal(g.persona('local').inside,p.home)
 assert.ok(s.time<.01)
 const copy=createIsland(structuredClone(s))
 assert.equal(copy.controlled(p.uid),false)
 g.release('local')
 assert.equal(g.persona('local'),null)
 g.tick(.1)
 assert.notEqual(p.task,'Reprend sa routine')
})
test('Persona · récolte bornée, sac, transactions et protection des réserves',()=>{
 const {g,s,p,go,send}=setup()
 const field=s.objects.find(o=>o.type==='Champ')
 assert.ok(send('work'))
 go(field)
 for(const q of s.people)q.target=null
 assert.equal(send('work'),undefined)
 assert.equal(p.bag.food,2)
 assert.ok(send('work'))
 assert.equal(createIsland(structuredClone(s)).state.people[0].bag.food,2)
 const market=g.add('Marché',290,180)
 go(market)
 s.civitas.treasury=20
 const price=s.market.prices.food
 assert.ok(send('sell',{good:'toString'}))
 assert.equal(send('sell',{good:'food'}),undefined)
 assert.equal(s.civitas.treasury,20-price)
 assert.equal(p.coins,price)
 s.food=2*s.people.length
 assert.ok(send('buy',{good:'food'}))
 s.food++
 assert.equal(send('buy',{good:'food'}),undefined)
 assert.equal(p.coins,0)
 assert.equal(send('eat'),undefined)
 assert.equal(p.bag.food,1)
 assert.equal(send('give'),undefined)
 assert.equal(p.bag.food,0)
})
test('Persona · les dialogues ne multiplient pas les effets sociaux',()=>{
 const {g,s,p,send}=setup(),v=s.people[1]
 v.x=p.x;v.y=p.y
 assert.equal(send('walk',{talk:v.uid}),undefined)
 g.tick(.01)
 assert.equal(send('chat',{topic:'job'}),undefined)
 const bond=p.bonds[v.uid]
 assert.ok(bond)
 assert.equal(send('chat',{topic:'village'}),undefined)
 assert.equal(p.bonds[v.uid],bond)
})
test('Persona · après cinq secondes sans synchronisation, le serveur rend le personnage autonome',async t=>{
 const fs=require('node:fs'),path=require('node:path')
 const folder=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'orbis-persona-'))
 const server=require('./server.cjs').host({folder,port:0,firstInvite:true})
 await require('node:events').once(server,'listening')
 t.after(async()=>{await new Promise(ok=>server.close(ok));fs.rmSync(folder,{recursive:true})})
 const post=async(route,payload,token)=>(await fetch('http://127.0.0.1:'+server.address().port+'/'+route,{
  method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(payload)
 })).json()
 const {token}=await post('auth',{action:'register',name:'Lise',password:'test-persona-local',invite:server.firstInvite.split('#')[1]})
 assert.ok(token)
 const play={op:'play',uid:1,command:'persona'}
 const sync=(...actions)=>post('sync',{actions},token)
 assert.equal((await sync(play)).persona.uid,1)
 assert.match((await sync({tool:1,x:225,y:185})).error,/civilisation/)
 await new Promise(resolve=>setTimeout(resolve,5350))
 assert.equal((await sync()).persona,null)
 assert.equal((await sync(play)).persona.uid,1)
})
