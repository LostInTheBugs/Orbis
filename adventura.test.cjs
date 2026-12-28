const {test}=require('node:test')
const assert=require('node:assert/strict')
const {createIsland}=require('./engine.js')
function start(){
 const g=createIsland(),s=g.state,p=s.people[0]
 const send=(op,params={})=>g.control('local',{op,uid:p.uid,...params})
 assert.equal(send('play'),undefined)
 const h=()=>g.persona('local')
 function step(n=1){for(let i=0;i<n;i++)g.tick(.05*50/86400,365,12,.05)}
 function go(o){
  assert.equal(send('walk',{site:o.id}),undefined)
  for(let i=0;i<500&&h().goal;i++)step()
  assert.ok(!h().goal)
 }
 return {s,g,p,send,h,go,step}
}
test('Adventura · une pénurie génère un contrat payé une seule fois à la livraison',()=>{
 const {s,p,g,h,go,send,step}=start()
 s.food=0;s.civitas.treasury=20
 const first=h().offers[0]
 assert.equal(first.key,'food')
 assert.ok(send('accept',{place:'Maison',good:'wood'}))
 assert.equal(send('accept',{place:'Maison',good:'food',fee:10000}),undefined)
 assert.ok(send('deliver'))
 go(g.houses()[0])
 assert.equal(send('room',{x:40,y:91}),undefined)
 step(25)
 assert.equal(h().room.x,40)
 assert.ok(send('deliver'))
 p.bag.food=first.qty
 assert.equal(send('deliver'),undefined)
 assert.ok(send('deliver'))
 assert.equal(p.coins,first.fee)
 assert.equal(s.civitas.treasury,20-first.fee)
 assert.equal(p.adventure.rep,3)
 assert.equal(h().offers.length,0)
 const shop=g.add('Boutique',290,180)
 s.market.till=30;p.bag.wood=2
 assert.equal(send('accept',{place:'Boutique',good:'wood'}),undefined)
 const fee=p.adventure.job.fee
 go(shop)
 assert.equal(send('deliver'),undefined)
 assert.equal(s.market.till,30-fee)
 assert.equal(p.adventure.completed,2)
 assert.equal(createIsland(structuredClone(s)).state.people[0].adventure.rep,5)
})
test('Adventura · outils, pêche, voyage portuaire et progression',()=>{
 const {s,p,g,h,go,send,step}=start()
 assert.ok(send('craft',{item:'axe'}))
 p.bag.wood=3;p.bag.stone=1
 assert.equal(send('craft',{item:'axe'}),undefined)
 assert.equal(send('craft',{item:'rod'}),undefined)
 assert.ok(send('craft',{item:'rod'}))
 assert.equal(send('fish'),undefined)
 step(450)
 assert.equal(p.adventure.xp.fish,1)
 assert.equal(p.bag.food,2)
 assert.ok(send('fish'))
 assert.ok(send('sail',{route:'reef'}))
 go(g.add('Port',290,180))
 assert.equal(send('sail',{route:'reef'}),undefined)
 assert.ok(send('walk',{x:270,y:170}))
 step(180)
 assert.ok(!h().trip)
 assert.equal(p.adventure.xp.sail,1)
 assert.equal(p.bag.stone,2)
 assert.equal(p.bag.food,1)
 assert.ok(send('sail',{route:'reef'}))
 assert.equal(s.people.length,8)
})
