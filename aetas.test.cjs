const {test}=require('node:test')
const assert=require('node:assert/strict')
const {createIsland}=require('./engine.js')
const A=require('./aetas.js')

test('La population et le jour sont nécessaires, un âge obtenu reste acquis',()=>{
 const s=createIsland().state
 delete s.aetas
 s.time=600
 assert.equal(createIsland(s).state.aetas.age,0)
 s.time=250
 s.people.push(...s.people.slice(0,7).map(p=>({...p,uid:++s.personId})))
 const g=createIsland(s)
 assert.equal(g.state.aetas.age,0)
 assert.ok(g.act(10,{x:225,y:185}))
 s.time=300
 A.advance(s)
 assert.equal(g.age().name,'Village')
 assert.equal(g.capacity(),18)
 assert.equal(g.act(10,{x:225,y:185}),undefined)
 const wood=s.wood
 assert.ok(g.act(10,{x:250,y:200}))
 assert.equal(s.wood,wood)
 s.people.pop()
 assert.equal(createIsland(s).age().name,'Village')
})
test('Prérequis de recherche, coût unique et rendement de la ferme',()=>{
 const g=createIsland(),s=g.state
 s.aetas.age=2
 s.aetas.points=18
 assert.ok(g.research('Irrigation'))
 assert.ok(g.research('inconnue'))
 assert.equal(g.research('Semis'),undefined)
 assert.equal(g.research('Irrigation'),undefined)
 const points=s.aetas.points
 assert.ok(g.research('Irrigation'))
 assert.equal(s.aetas.points,points)
 const before=s.food
 assert.equal(g.act(12,{x:225,y:185}),undefined)
 A.daily(s)
 assert.equal(s.food-before,8)
})
test('Un village autonome sur une petite île atteint l’Empire et transmet son savoir',()=>{
 const g=createIsland(null,undefined,{layout:'small',seed:'Lagon'}),s=g.state
 const reached=new Set()
 for(let day=1;day<=56;day++){
   g.govern()
   for(let j=0;j<125;j++)g.tick(.4)
   reached.add(g.age().name)
   assert.ok(s.people.length<=g.capacity())
 }
 assert.equal(reached.size,6)
 assert.ok(s.people.length>=250&&s.food>s.people.length)
 assert.ok(s.people.some(p=>p.mentor&&p.age>=16&&p.skill>=p.mentor.skill))
 assert.ok(A.plans.every(t=>A.has(s,t.type)))
 assert.deepEqual(createIsland(structuredClone(s)).state,s)
})
