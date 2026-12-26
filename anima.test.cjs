const {test}=require('node:test')
const assert=require('node:assert/strict')
const {createIsland}=require('./engine')
const Anima=require('./anima')
const {hash}=require('./terra')
function run(g,days){
 for(let i=0;i<days*200;i++)g.tick(.25)
}
test('Anima démarre sur une partie existante sans inventer des souvenirs',()=>{
 const g=createIsland()
 run(g,3)
 const state=g.state
 delete state.anima
 const old=structuredClone(state)
 const a=createIsland(state)
 for(const p of state.people){
  const m=state.anima[p.uid]
  assert.equal(new Set(m.traits).size,3)
  assert.deepEqual(m.history,[[4,'start','']])
 }
 assert.deepEqual(state.people,old.people)
 const b=createIsland(JSON.parse(JSON.stringify(a.state)))
 run(a,19);run(b,19)
 assert.deepEqual(JSON.parse(JSON.stringify(a.state)),JSON.parse(JSON.stringify(b.state)))
})
test('Naissances, héritage, liens et limite de douze souvenirs',()=>{
 const g=createIsland(),s=g.state
 run(g,2)
 const baby=s.people.find(p=>p.age===0)
 const parents=s.family[baby.uid].parents
 assert.ok(parents.some(id=>s.anima[id].traits.includes(s.anima[baby.uid].traits[0])))
 assert.ok(parents.every(id=>s.anima[id].history.some(h=>h[1]==='child'&&h[2]===baby.name)))
 run(g,24)
 assert.ok(Object.values(s.anima).every(m=>m.history.length<=12))
 assert.ok(Object.values(s.anima).some(m=>m.history.some(h=>h[1]==='danger')))
})
test('Le caractère, les réserves et les souvenirs modifient les décisions',()=>{
 const g=createIsland(),s=g.state
 const soul=Anima.connect(s,g.day,()=>{},hash)
 const [p,q]=s.people,m=s.anima[p.uid]
 const daily=()=>soul.daily(g.houses(),g.age().beds)
 s.time=300;s.food=100
 Object.assign(m,{traits:['Curiosité','Ambition','Courage'],wish:'Artisan'})
 daily()
 assert.equal(p.job,'Artisan')
 assert.ok(m.history.some(h=>h[1]==='change'))
 m.traits=['Prudence','Générosité','Sociabilité']
 soul.remember(p,'danger','Tempête')
 daily()
 assert.equal(m.plan,'shelter')
 s.time+=150;p.partner=q.uid;q.health=50
 daily()
 assert.ok(q.health>50)
 assert.ok(m.history.some(h=>h[1]==='help'))
 s.food=0
 s.anima[q.uid].traits=['Courage','Curiosité','Ambition']
 daily()
 assert.equal(m.plan,'harvest')
 assert.equal(s.anima[q.uid].plan,'harvest')
})
test('Un départ vers le hameau respecte la décision du joueur et la capacité',()=>{
 const g=createIsland(),s=g.state
 const [p]=s.people
 const h=g.houses()[2]
 s.hamlets[h.id]={name:'Les Pins',sent:0}
 s.time=100
 const soul=Anima.connect(s,g.day,()=>{},hash)
 s.anima[p.uid].dream=2
 g.policy(false);soul.daily(g.houses(),4)
 assert.notEqual(p.home,h.id)
 g.policy(true);soul.daily(g.houses(),4)
 assert.equal(p.home,h.id)
 assert.ok(s.anima[p.uid].history.some(h=>h[1]==='move'))
})
