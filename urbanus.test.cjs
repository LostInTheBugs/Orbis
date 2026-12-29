const {test}=require('node:test')
const assert=require('node:assert/strict')
const {createIsland}=require('./engine.js')
const U=require('./urbanus.js')
test('Urbanus · immeubles, couverture, soins, études et limites des services',()=>{
 const g=createIsland(),s=g.state,p=s.people[0],h=g.houses().find(h=>h.id===p.home)
 assert.equal(U.survey(s)[0].tier,0)
 for(const p of s.people)p.coins=40
 assert.equal(U.survey(s)[0].tier,2)
 const isolated={...p,uid:999,home:999,health:55,joy:30}
 s.people.push(isolated);s.objects.push({id:999,x:2,y:2,type:'Maison'})
 Object.assign(p,{health:55,joy:30,education:24})
 const skill=p.skill
 for(const type of U.services)g.add(type,h.x,h.y)
 g.add('Hôpital',h.x,h.y)
 U.daily(s)
 assert.deepEqual([p.health,p.joy,p.education,p.skill],[64,36,27,skill+1])
 assert.equal(isolated.health,55);assert.equal(isolated.joy,30)
 assert.ok(U.survey(s)[0].cover.every(Boolean))
 assert.equal(U.survey(s).at(-1).density,1)
})
test('Urbanus · pavage tarifé une fois, croissance volontaire, ancienne sauvegarde et reprise',()=>{
 const g=createIsland(),s=g.state
 delete s.urban
 for(const p of s.people)delete p.education
 const city=createIsland(s)
 assert.equal(s.urban.auto,false);assert.equal(s.people[0].education,0)
 s.stone=100;s.wood=80
 const price=U.paving(s).stone
 assert.ok(city.urban({op:'pave',price}))
 s.aetas.age=2
 assert.ok(city.urban({op:'pave',price:0}))
 assert.equal(city.urban({op:'pave',price}),undefined)
 assert.equal(s.stone,100-price)
 assert.ok(city.urban({op:'pave',price}))
 assert.equal(city.urban({op:'auto',enabled:true}),undefined)
 const copy=createIsland(structuredClone(s)).state
 assert.ok(copy.urban.auto&&copy.roads.every(o=>o.paved))
 const opts={day:3,capacity:8,elevation:()=>25,reachable:()=>true,soil:()=>({type:1}),add:city.add,record:()=>{}}
 s.roads=[{x:110,y:190}];s.objects=s.objects.filter(o=>o.type==='Maison')
 const stone=s.stone
 assert.ok(U.expand(s,opts))
 assert.equal(city.houses().length,5)
 assert.equal(s.stone,stone-4);assert.equal(s.wood,56)
 assert.equal(s.urban.districts,1)
 city.urban({op:'auto',enabled:false})
 assert.equal(U.expand(s,opts),undefined)
})
test('Urbanus · secours de proximité sur les incendies de Natura',()=>{
 const g=createIsland(),s=g.state
 for(const [x,y] of [[230,130],[405,130],[230,235],[405,235]])g.add('Poste de secours',x,y)
 for(let i=0;i<60&&!s.urban.rescues;i++){
  s.time=(8+24*i)*50-.1
  s.people.forEach(p=>p.age=20)
  s.food=200
  g.tick(.2,365)
 }
 assert.ok(s.urban.rescues)
 assert.equal(s.natura.event.contained,true)
})
