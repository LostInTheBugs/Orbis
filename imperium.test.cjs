const test=require('node:test')
const assert=require('node:assert/strict')
const {archipelago}=require('./archipelago.cjs')
const users=[{id:'one'},{id:'two'}]
function prepare(t){
 const g=t.game,s=g.state
 s.wood=300;s.stone=100;s.food=300
 for(let i=0;i<24;i++){
  g.govern()
  for(let j=0;j<100;j++)g.tick(.5)
 }
 if(!s.objects.some(o=>o.type==='Chantier naval'))g.add('Chantier naval',20,30)
 s.wood=300;s.stone=100;s.food=600;s.maris.routes=1
}
test('Une seule colonie par capitale, ravitaillement, demande et émancipation après reprise',()=>{
 const sea=archipelago(null,users,true),m=sea.imperium,[,a,b]=sea.all
 assert.ok(m.order(a,{op:'settle'}))
 prepare(a)
 const reef=sea.discover(a),food=a.game.state.food
 assert.equal(m.order(a,{op:'settle'}),undefined)
 const c=sea.all.at(-1)
 assert.deepEqual(c.game.state.terra,reef.game.state.terra)
 assert.equal(a.game.state.food,food-24)
 assert.ok(m.order(a,{op:'settle'}))
 assert.ok(m.order(b,{op:'supply',to:c.id}))
 assert.equal(m.order(a,{op:'supply',to:c.id}),undefined)
 c.game.state.time=1800
 m.daily(c)
 assert.ok(m.colony(a).request)
 const copy=archipelago(sea.snapshot(),users,true)
 assert.ok(copy.imperium.order(copy.all[2],{op:'release',to:c.id}))
 assert.equal(copy.imperium.order(copy.all[1],{op:'release',to:c.id}),undefined)
 assert.equal(copy.imperium.colony(a).parent,null)
 assert.ok(copy.imperium.order(copy.all[1],{op:'settle'}))
})
test('Traité bilatéral, défense des convois, coûts et démobilisation',t=>{
 const sea=archipelago(null,users,true),m=sea.imperium,[,a,b]=sea.all
 const offer={op:'propose',to:b.id,kind:'market'}
 assert.ok(m.order(a,offer))
 prepare(a)
 for(const index of [0,1,2,3]){
  assert.equal(m.order(a,{op:'build',index}),undefined)
  assert.ok(m.order(a,{op:'build',index}))
 }
 assert.equal(m.order(a,offer),undefined)
 assert.ok(m.order(a,{...offer,op:'accept'}))
 assert.equal(m.order(b,{...offer,op:'accept',to:a.id}),undefined)
 assert.equal(m.report(a).power,6)
 const uid=a.game.state.people.find(p=>p.age>=18&&p.age<65).uid
 assert.equal(m.order(a,{op:'recruit',uid}),undefined)
 assert.equal(m.report(a).power,7)
 assert.equal(m.order(a,{op:'recruit',uid}),undefined)
 assert.equal(m.report(a).power,6)
 t.mock.method(Math,'random',()=>0)
 const cargo={start:5,end:45,qty:8}
 m.configure({...m.state.rules,pirates:true})
 m.voyage(a,b,cargo)
 assert.equal(cargo.end,35)
 assert.equal(cargo.qty,8)
 m.configure({...m.state.rules,defense:false})
 m.voyage(a,b,cargo)
 assert.equal(cargo.qty,4)
 assert.equal(m.order(b,{to:a.id,kind:'market',op:'break'}),undefined)
 assert.equal(m.describe(a,b).agreements.length,0)
})
test('Les raids restent réservés aux nations autonomes et respectent les pactes',()=>{
 const sea=archipelago(null,users,true),m=sea.imperium
 for(let i=0;i<3;i++)sea.mundus.create()
 const [a,,b]=sea.all.slice(3)
 b.game.state.time=450
 b.game.add('Caserne',20,30)
 b.game.state.people[0].guard=true
 sea.mundus.adjust(a,b,-40)
 m.daily(b)
 assert.ok(!m.report().history.some(h=>h.text.startsWith('Raid')))
 m.configure({...m.state.rules,war:true})
 b.game.add('Ambassade',50,50)
 m.order(b,{op:'propose',to:a.id,kind:'peace'})
 m.order(a,{op:'accept',to:b.id,kind:'peace'})
 m.daily(b)
 assert.ok(!m.report().history.some(h=>h.text.startsWith('Raid')))
 m.order(a,{op:'break',to:b.id,kind:'peace'})
 m.daily(b)
 const raid=m.report().history.find(h=>h.text.startsWith('Raid'))
 assert.equal(raid.b,a.id)
})
