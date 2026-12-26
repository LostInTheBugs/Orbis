const {test}=require('node:test')
const assert=require('node:assert/strict')
const {createIsland}=require('./engine')
const N=require('./natura')
const Terra=require('./terra')
function until(g,day){
 while(g.day()<day)g.tick(.25)
}
test('Ancienne île, troupeaux sur terre, renaissance printanière et reprise déterministe',()=>{
 const old=createIsland().state
 delete old.natura
 const g=createIsland(old),s=g.state
 const positions=s.natura.animals.map(a=>[a.x,a.y])
 for(let i=0;i<200;i++){
  g.tick(.25)
  for(const a of s.natura.animals)assert.ok(g.elevation(a.x,a.y)>=2)
 }
 assert.notDeepEqual(s.natura.animals.map(a=>[a.x,a.y]),positions)
 const copy=createIsland(JSON.parse(JSON.stringify(s)))
 until(g,25);until(copy,25)
 assert.deepEqual(g.state,copy.state)
 assert.equal(s.natura.animals.length,10)
 assert.ok(s.natura.planted>0)
 assert.ok(s.objects.some(o=>o.type==='Forêt'&&o.ready>s.time+42))
})
test('Saisons et météo affectent les récoltes, la pêche et les ressources',()=>{
 const g=createIsland(),s=g.state
 assert.equal(N.crop(s),1)
 until(g,7);assert.equal(N.fish(s),1)
 until(g,9);assert.equal(s.natura.event.name,'Sécheresse')
 until(g,15);assert.equal(s.natura.event.name,'Inondation')
 assert.equal(Terra.sky(s).weather,'Pluie')
 until(g,19);assert.equal(N.crop(s),-1)
 until(g,21);assert.equal(N.fish(s),-2)
 until(g,22);assert.equal(s.natura.event,null)
})
test('La bergerie emploie un berger et relâche les animaux au retrait',()=>{
 const g=createIsland(),s=g.state
 assert.ok(g.act(24,{x:225,y:185}))
 s.aetas.age=1
 assert.equal(g.act(24,{x:225,y:185}),undefined)
 until(g,6)
 assert.equal(s.natura.animals.filter(a=>a.domestic).length,3)
 assert.ok(s.people.some(p=>p.job==='Berger'&&p.skill>0))
 assert.equal(g.act(6,{x:225,y:185}),undefined)
 assert.ok(!s.natura.animals.some(a=>a.domestic))
 assert.ok(!s.people.some(p=>p.job==='Berger'))
})
test('Les familles respectent la décision du joueur puis fondent un hameau',()=>{
 const g=createIsland(),s=g.state
 g.act(1,{x:225,y:185})
 assert.ok(g.policy('oui'))
 g.policy(false)
 until(g,12)
 assert.equal(s.natura.settled.length,0)
 g.policy(true)
 s.food=900
 until(g,18)
 assert.equal(s.natura.settled.length,1)
 assert.ok(s.hamlets[s.natura.settled[0]])
})
