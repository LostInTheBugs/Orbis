const test=require('node:test')
const assert=require('node:assert/strict')
const {createIsland}=require('./engine.js')
const A=require('./aqua.js')
function city(){
 const g=createIsland(),s=g.state
 s.objects=[];s.wood=s.stone=200;s.aetas.age=3;s.civitas.treasury=60
 const h=g.add('Maison',386,184)
 s.people.forEach(p=>p.home=h.id)
 A.init(s)
 return {g,s,h}
}
test('Aqua · transition, reprise et entretien une seule fois par jour',()=>{
 const {s,g,h}=city()
 delete s.aqua;s.time=5000
 g.add('Puits',375,184);g.add('Station d’épuration',360,160);g.add('Déchèterie',310,184)
 const restored=createIsland(JSON.parse(JSON.stringify(s))).state
 assert.equal(A.analyse(restored).grace,12)
 restored.time+=550;A.daily(restored)
 assert.equal(restored.civitas.treasury,60)
 assert.equal(A.price(restored,h.id),40)
 restored.time+=50;A.daily(restored);A.daily(restored)
 assert.equal(restored.civitas.treasury,57)
 assert.equal(A.price(restored,h.id),45)
 assert.equal(restored.aqua.history.length,2)
})
test('Aqua · croisement, coupure, château isolé, limites et coût',()=>{
 const {s,g,h}=city()
 g.add('Puits',222,184);g.add('Château d’eau',308,226)
 const run=(x,y,x2,y2,kind='pipe')=>g.urban({op:'aqua',kind,x,y,x2,y2})
 const read=()=>A.analyse(s).lots[h.id].water
 assert.equal(read(),0)
 assert.ok(run(222,184,500,184))
 assert.ok(run(222,184,null,184))
 assert.equal(run(222,184,333,184),undefined)
 assert.ok(run(333,184,222,184))
 assert.equal(s.stone,194)
 assert.equal(read(),0)
 assert.equal(run(308,226,308,148),undefined)
 assert.equal(read(),100)
 assert.equal(A.analyse(s).stats.water.capacity,300)
 assert.equal(run(258,184,0,0,'cut'),undefined)
 assert.equal(read(),0)
 assert.equal(s.stone,190)
})
test('Aqua · demande industrielle, budget partiel et jardins',()=>{
 const {s,g,h}=city()
 g.add('Puits',357,184);s.urban.zones[h.id]='industrial'
 s.people=Array.from({length:100},()=>({...s.people[0]}))
 const v=A.analyse(s)
 assert.deepEqual(v.stats.water,{demand:200,served:140,capacity:140})
 assert.equal(v.lots[h.id].water,70)
 g.add('Jardin',370,164)
 assert.ok(A.analyse(s).quality>v.quality)
 s.time=600;s.civitas.treasury=0;g.add('Déchèterie',215,173)
 const before=s.people[0].health
 A.daily(s)
 assert.equal(A.analyse(s).stats.water.capacity,105)
 assert.equal(s.civitas.treasury,0)
 assert.ok(A.price(s,h.id)<40)
 assert.equal(s.people[0].health,before-1)
})
test('Aqua · déblocages et validation côté moteur',()=>{
 const {s,g}=city()
 const build=kind=>g.urban({op:'aqua',kind,x:295,y:172})
 s.aetas.age=1;assert.ok(build('tank'))
 s.aetas.age=2;assert.ok(build('plant'));assert.ok(build('__proto__'))
 assert.equal(build('tank'),undefined)
 assert.ok(build('tank'))
 assert.equal(s.wood,190);assert.equal(s.stone,194)
 assert.deepEqual(Object.keys(A.analyse(s).stats),['water'])
 for(let i=0;i<35;i++){s.time+=50;A.daily(s)}
 assert.equal(s.aqua.history.length,30)
})
