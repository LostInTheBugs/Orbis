const test=require('node:test')
const assert=require('node:assert/strict')
const {createIsland}=require('./engine.js')
const E=require('./energia.js')
const {archipelago}=require('./archipelago.cjs')
const {embark,land,settle}=require('./passage.cjs')
function city(){
 const g=createIsland(),s=g.state
 s.objects=[];s.wood=s.stone=200;s.aetas.age=5
 const home=g.add('Maison',386,184)
 s.people.forEach(p=>p.home=home.id)
 E.init(s)
 return {g,s,home}
}
test('Energia · refus, tracé, coupure, portée et reprise',()=>{
 const {g,s}=city()
 const place=(kind,x,y,x2,y2)=>g.urban({op:'energia',kind,x,y,x2,y2})
 s.aetas.age=2;assert.ok(place('biomass',222,184))
 s.aetas.age=3;assert.ok(place('solar',222,184))
 assert.ok(place('line',222,184,386,184))
 assert.ok(place('line',222,184,null,184))
 assert.ok(place('__proto__',222,184))
 assert.equal(place('biomass',222,184),undefined)
 assert.equal(place('relay',321,184),undefined)
 assert.equal(E.analyse(s).served,0)
 assert.equal(place('line',222,184,321,184),undefined)
 assert.ok(place('line',321,184,222,184))
 assert.equal(s.stone,187)
 assert.equal(E.analyse(createIsland(structuredClone(s)).state).served,8)
 assert.equal(place('remove',264,184),undefined)
 assert.equal(E.analyse(s).served,0)
 assert.equal(s.aqua.pipes.length,0)
})
test('Energia · bilan unique, combustible, stockage, échanges et décharge',()=>{
 const {g,s}=city()
 g.add('Centrale au bois',357,184);g.add('Batterie',330,184)
 E.daily(s);E.daily(s)
 assert.equal(s.wood,196)
 assert.equal(E.analyse(s).reserve,77)
 const move=kind=>g.urban({op:'energia',kind})
 assert.ok(move('unpack'))
 assert.equal(move('pack'),undefined)
 assert.equal(s.charge,30);assert.equal(E.analyse(s).reserve,47)
 assert.equal(move('unpack'),undefined)
 s.wood=12;s.time+=50;E.daily(s)
 assert.equal(E.analyse(s).reserve,69)
 assert.equal(s.charge,0)
 assert.equal(s.wood,12)
 for(let i=0;i<35;i++){s.time+=50;E.daily(s)}
 assert.equal(s.energy.history.length,30)
 // Un logement de huit habitants ne peut pas être alimenté avec les cinq unités restantes.
 assert.equal(E.analyse(s).reserve,5)
 assert.equal(E.analyse(s).served,0)
})
test('Energia · migration et arbitrage lors du délestage',()=>{
 const {g,s,home}=city()
 const cell=g.add('Batterie',357,184)
 g.add('Forge',330,184)
 s.industry.firms[2]={}
 delete s.energy;s.time=5000
 E.init(s)
 s.energy.storage[cell.id]=24
 const first=E.analyse(s)
 assert.equal(first.grace,12)
 assert.deepEqual(first.outages,[2])
 assert.equal(first.served,8)
 E.daily(s);assert.deepEqual(s.energy.outages,[])
 s.time+=600;s.energy.storage[cell.id]=24
 assert.equal(g.urban({op:'energia',kind:'priority',value:'industry'}),undefined)
 E.daily(s)
 assert.deepEqual(s.energy.off,[home.id])
 assert.deepEqual(s.energy.outages,[])
 assert.equal(s.energy.history.at(-1).served,24)
})
test('Energia · barrage, charbon, tempête et conservation',()=>{
 const {g,s}=city()
 assert.ok(g.urban({op:'energia',kind:'dam',x:308,y:180}))
 for(const [i,t] of ['Barrage','Mine de charbon','Centrale au charbon','Éolienne','Panneaux solaires','Batterie'].entries())g.add(t,230+i*30,184)
 s.natura.event={name:'Tempête'}
 const v=E.analyse(s)
 assert.equal(v.coal,1);assert.equal(v.produced,145+180+25)
 assert.equal(v.produced+v.reserve,v.served+v.stored+v.spill)
 s.natura.event={name:'Sécheresse'}
 assert.equal(E.analyse(s).nodes[0].output,45)
})
test('Energia · échange fédéré, restitution après refus et livraison',()=>{
 const sea=archipelago(null,[{id:'a',name:'Aude'},{id:'b',name:'Brice'}],true)
 const [a,b]=sea.all.slice(1)
 for(const t of [a,b]){
  t.game.add('Chantier naval',20,30)
  sea.mundus.policy(t,{trade:true,migration:true})
 }
 const x=a.game.state,y=b.game.state
 x.charge=30;y.yarn=3
 const send=()=>embark(sea,a,{id:b.id,trade:true},{kind:'swap',give:'charge',take:'yarn'},1)
 const refused=send()
 settle(a,refused,false)
 assert.equal(x.charge,30)
 const shipment=send()
 assert.ok(land(sea,shipment.order))
 settle(a,shipment,true)
 assert.deepEqual([x.charge,x.yarn,y.charge,y.yarn],[0,3,30,0])
})

test('Energia · production industrielle réduite pendant une coupure',()=>{
 const g=createIsland(),s=g.state,I=require('./industria.js')
 s.aetas.age=3;s.wood=240;s.food=2500
 g.add('Marché',277,145);g.add('Boulangerie',305,145)
 for(const p of s.people)p.coins=70
 const owner=I.inspect(s,0).candidate.uid
 assert.equal(g.industry({op:'open',chain:0,owner}),undefined)
 E.init(s);s.time=600;E.daily(s)
 assert.deepEqual(s.energy.outages,[0])
 s.flour=8;I.prepare(s)
 assert.equal(s.industry.firms[0].cargo,Math.ceil((6+Number(s.industry.specialty===0))/2))
})
