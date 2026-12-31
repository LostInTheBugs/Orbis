const test=require('node:test')
const assert=require('node:assert/strict')
const {createIsland}=require('./engine.js')
const H=require('./sanitas.js'),Power=require('./energia.js')
const env={direct:(a,b)=>[{x:b.x,y:b.y}],walk:()=>true}
function city(){
 const g=createIsland(),s=g.state
 s.aetas.age=4;s.objects=[];s.roads=[];s.wood=s.stone=200;s.food=400
 const home=g.add('Maison',386,184)
 s.people.forEach(p=>Object.assign(p,{home:home.id,age:30,health:100,joy:80}))
 return {s,g,home}
}
test('Sanitas · migration, âge, plan et emplacements',()=>{
 const {s}=city()
 delete s.sanitas
 const g=createIsland(structuredClone(s)),w=g.state
 const add=kind=>g.urban({op:'sanitas',kind,x:295,y:172})
 assert.equal(w.sanitas.units.length,0)
 w.aetas.age=2
 assert.ok(add('pharmacy'));assert.ok(add('__proto__'))
 assert.ok(g.urban({op:'sanitas',kind:'policy',value:'all'}))
 assert.equal(add('fire'),undefined)
 assert.ok(add('fire'))
 assert.deepEqual([w.wood,w.stone],[186,195])
 w.aetas.age=3
 assert.ok(add('seniors'))
 assert.ok(g.urban({op:'sanitas',kind:'policy',value:'unlimited'}))
})
test('Sanitas · lits par équipe, courant, garde et consommables',()=>{
 const {g,s}=city()
 g.add('Hôpital',330,184);g.add('Pharmacie',310,152)
 s.energy.start=1;s.time=600
 Power.daily(s)
 assert.equal(Power.analyse(s).demand,24)
 const exclude=uid=>uid!==1
 assert.equal(H.hospitals(s,exclude)[0].beds,2)
 s.people.forEach(p=>p.health=80)
 H.daily(s,{...env,controlled:exclude})
 assert.equal(s.sanitas.stock,2)
 assert.equal(s.sanitas.history[0].waiting,6)
 assert.equal(s.sanitas.history[0].treated,2)
 assert.equal(s.people[0].health,89)
 assert.equal(s.people[0].onCall,s.objects[1].id)
 s.time+=50;g.add('Centrale au bois',341,162);Power.daily(s)
 assert.equal(H.hospitals(s)[0].beds,16)
 g.urban({op:'sanitas',kind:'policy',value:'all'})
 H.daily(s,env);H.daily(s,env)
 assert.equal(s.sanitas.history.length,2)
 assert.equal(s.sanitas.stock,0)
 assert.equal(s.people[2].health,95)
})
test('Sanitas · ambulance prioritaire, reprise, embouteillage et soins tardifs',()=>{
 for(const busy of [false,true]){
  const {s,g}=city()
  g.add('Hôpital',236,184);g.add('Pharmacie',310,152)
  s.people[2].health=40
  if(busy)for(let i=0;i<576;i++)s.mobility.traffic[i]={peak:10,smoke:0}
  H.daily(s,env)
  assert.equal(s.sanitas.units.length,1)
  H.advance(s,1)
  const w=createIsland(JSON.parse(JSON.stringify(s))).state
  H.advance(w,20)
  assert.equal(w.sanitas.units.length,0)
  assert.equal(w.people[2].health,busy?43:55)
  assert.equal(H.stats(w).late,Number(busy))
  assert.equal(w.sanitas.stock,busy?6:5)
 }
})
test('Sanitas · patrouille et pompiers sur un feu hors protection locale',()=>{
 const {s,g}=city()
 s.time=100
 const tree=g.add('Forêt',321,184);tree.ready=342
 s.natura.event={name:'Incendie',x:321,y:184}
 g.add('Caserne de pompiers',292,184);g.add('Commissariat',340,182)
 H.daily(s,env)
 assert.deepEqual(s.sanitas.units.map(u=>u.kind),['fire','police'])
 H.advance(s,3)
 assert.ok(s.natura.event.contained)
 assert.equal(s.urban.rescues,1)
 assert.equal(tree.ready,152)
 assert.equal(H.stats(s).solved,1)
 assert.equal(s.people[0].joy,80)
})
test('Sanitas · Brumite, retour à la normale et statistiques bornées',()=>{
 const {s,g}=city()
 s.time=700;s.people[7].voyaging=true
 H.daily(s,env)
 assert.equal(s.sanitas.history[0].sick,7)
 assert.ok(!s.people[7].ill)
 assert.equal(s.people[0].joy,77)
 for(let i=0;i<3;i++){s.time+=50;H.daily(s,env)}
 assert.ok(s.people.every(p=>!p.ill))
 for(let i=0;i<35;i++){s.time+=50;H.daily(s,env)}
 assert.equal(s.sanitas.history.length,30);assert.equal(s.sanitas.log.length,8)
})
test('Sanitas · vieillissement, accompagnement senior et mortalité observée',()=>{
 const {g,s}=city()
 g.add('Maison de retraite',340,184)
 const p=s.people[0]
 p.age=79
 H.daily(s,env)
 assert.equal(p.longevity,84)
 s.time=49.99;g.tick(.1)
 assert.ok(s.people.includes(p));assert.equal(p.age,80)
 assert.equal(H.stats(s).mean,null)
 p.age=83;s.time=99.99;g.tick(.1)
 assert.ok(!s.people.includes(p))
 assert.equal(H.stats(s).mean,84)
 assert.ok(H.stats(s).mortality>0)
})
