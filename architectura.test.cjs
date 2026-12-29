const test=require('node:test')
const assert=require('node:assert/strict')
const {createIsland}=require('./engine.js')
const Urban=require('./urbanus.js')
function city(){
 const g=createIsland(),s=g.state
 s.aetas.age=2;s.wood=40;s.stone=10;s.food=300
 s.objects=s.objects.filter(o=>!['Forêt','Rocher'].includes(o.type))
 return g
}
const street={op:'build',kind:'street',x:300,y:250}
test('Architectura · chantier de rue, affectation, reprise et livraison',()=>{
 let g=city(),s=g.state
 const old=g.capacity()
 assert.equal(g.urban(street),undefined)
 assert.equal(g.capacity(),old)
 assert.equal(s.wood,16);assert.equal(s.stone,6)
 assert.equal(Object.keys(s.urban.sites).length,2)
 assert.ok(s.roads.some(p=>p.paved&&p.y===261))
 for(let i=0;i<60;i++)g.tick(.2)
 const jobs=Object.values(s.urban.sites)
 assert.notEqual(jobs[0].worker,jobs[1].worker)
 assert.ok(jobs.some(j=>j.progress>0))
 g=createIsland(structuredClone(s))
 const uid=g.state.uid
 for(let i=0;i<500;i++)g.tick(.2)
 assert.equal(g.houses().length,5)
 assert.equal(g.capacity(),old+20)
 assert.equal(g.houses()[3].y,g.houses()[4].y)
 assert.deepEqual(g.state.urban.sites,{})
 assert.ok(g.state.uid>=uid+2)
 assert.ok(!g.state.people.some(v=>v.builder))
})
test('Architectura · refus sans dépense, annulation et retrait des accessoires',()=>{
 const g=city(),s=g.state
 for(const a of [{x:0},{y:900},{x:2.5},{kind:'bad'},{x:256,y:160}])assert.ok(g.urban({...street,...a}))
 assert.equal(s.wood,40)
 assert.equal(g.urban({...street,kind:'home'}),undefined)
 g.tick(.1)
 assert.equal(g.act(6,street),undefined)
 assert.equal(s.wood,34)
 assert.deepEqual(s.urban.sites,{})
 assert.ok(!s.people.some(p=>p.builder))
 for(const kind of ['garden','square','lamp','bench']){
  assert.equal(g.urban({...street,kind}),undefined)
  assert.ok(g.urban({...street,kind}))
  assert.equal(g.act(6,street),undefined)
 }
})
test('Architectura · attente sans adulte, heures de travail et progression',()=>{
 const g=city(),s=g.state
 g.urban({...street,kind:'home'})
 const job=Object.values(s.urban.sites)[0]
 Urban.advance(s,10,()=>true)
 assert.equal(job.worker,null)
 for(let i=0;i<15;i++)g.tick(.01,365,23)
 assert.equal(job.progress,0)
 for(let i=0;i<100;i++)g.tick(.01,365,11)
 assert.equal(g.houses().length,4)
})
test('Architectura · anciennes maisons, dégradation et réoccupation',()=>{
 const g=createIsland(),s=g.state
 delete s.urban.sites;delete s.urban.vacant
 const loaded=createIsland(s)
 const h=loaded.houses().at(-1)
 for(let i=0;i<12;i++)Urban.daily(s)
 assert.equal(Urban.survey(s).at(-1).empty,12)
 s.people[0].home=h.id
 Urban.daily(s)
 assert.equal(Urban.survey(s).at(-1).empty,0)
 assert.deepEqual(s.urban.sites,{})
})
