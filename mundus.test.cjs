const test=require('node:test')
const assert=require('node:assert/strict')
const {archipelago}=require('./archipelago.cjs')
test('Horloge classique, âge indépendant et reprise',()=>{
 const a=archipelago(null,[],true),m=a.mundus,g=a.capital.game
 assert.equal(m.state.rules.clock,'classic')
 assert.ok(m.configure({...m.state.rules,clock:'invalid'}))
 assert.equal(m.configure({...m.state.rules,clock:'hour',years:7}),undefined)
 const age=g.state.people[0].age
 for(let d=1;d<=7;d++){
  for(let i=0;i<200;i++)g.tick(.25,7)
  assert.equal(g.state.people[0].age,age+Math.floor(d/7))
 }
 assert.deepEqual(archipelago(a.snapshot(),[],true).mundus.state.rules,m.state.rules)
})
test('Commerce autonome, diplomatie et limites',()=>{
 const a=archipelago(null,[],true),m=a.mundus
 m.create();m.create()
 const [,x,y]=a.all
 assert.ok(m.configure({...m.state.rules,limit:1}))
 for(const t of [x,y])Object.assign(t.game.state,{food:300,wood:300,stone:300})
 m.daily(x)
 assert.equal(m.report().routes.length,2)
 assert.equal(m.opinion(x,y),10)
 assert.equal(m.gift(x,y.id),undefined)
 assert.equal(m.opinion(y,x),16)
 assert.equal(archipelago(a.snapshot(),[],true).mundus.report().count,2)
})
test('Migration consentie, mémoire, liens et patrimoine',()=>{
 const a=archipelago(null,[{id:'one'}],true),m=a.mundus
 m.create()
 const [,b,t]=a.all,s=t.game.state,d=b.game.state
 const p=s.people.at(-1),mind=s.anima[p.uid]
 d.food=100
 s.mood=40
 for(const other of s.people)if(other!==p)other.guard=true
 p.age=20;p.joy=20;p.job='Artisan';p.guard=false;delete p.partner
 s.civitas.council=s.civitas.council.filter(uid=>uid!==p.uid)
 if(s.civitas.chief===p.uid)s.civitas.chief=s.people[0].uid
 assert.equal(m.migrate(t,b),false)
 m.policy(b,{trade:false,migration:true})
 p.course='medicine';p.education=81;p.credits=3;p.campus=999
 p.voyaging=true
 assert.equal(m.migrate(t,b),false)
 delete p.voyaging
 assert.ok(m.migrate(t,b))
 const entry=d.people.at(-1)
 assert.deepEqual([entry.course,entry.credits,entry.education,entry.campus],['medicine',3,81,undefined])
 assert.equal(entry.name,p.name)
 assert.equal(entry.coins,p.coins)
 assert.equal(d.anima[entry.uid],mind)
 assert.equal(d.family[entry.uid].parents.length,s.family[p.uid].parents.length)
 assert.ok(s.family[p.uid].abroad)
 for(const row of [t,b])row.game.tick(.05)
})
