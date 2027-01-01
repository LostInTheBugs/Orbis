const test=require('node:test')
const assert=require('node:assert/strict')
const {archipelago}=require('./archipelago.cjs')
const {battle}=require('./militia.cjs')
const users=[{id:'one'},{id:'two'},{id:'three'}]
const plan=[0,1,2],options={duels:true,missions:true}
function setup(){
 const sea=archipelago(null,users,true)
 const [,a,b,c]=sea.all,m=sea.imperium
 for(const t of [a,b,c]){
  t.game.add('Caserne',210,132)
  Object.assign(t.game.state,{food:100,wood:50})
  assert.equal(m.order(t,{op:'recruit',uid:t.game.state.people[0].uid}),undefined)
 }
 return {sea,m,a,b,c}
}
const go=(m,t,kind,params={})=>m.order(t,{op:'militia',kind,...params})
const info=(m,t)=>m.report(t).militia
test('Militia · trois tactiques, contre et égalité',()=>{
 const force=[1,1,1]
 const fight=battle(force,force,plan,[1,2,0])
 assert.equal(fight.result,1)
 for(const r of fight.rounds)assert.equal(r.us-r.them,4)
 assert.equal(battle(force,force,plan,plan).result,0)
 assert.equal(battle(force,force,[1,2,0],plan).result,-1)
})
test('Militia · formation, disponibilité, patrouille et démobilisation',()=>{
 const {m,a}=setup(),s=a.game.state,p=s.people[0],uid=p.uid
 assert.ok(go(m,a,'unit',{uid,unit:3}))
 assert.equal(go(m,a,'unit',{uid,unit:1}),undefined)
 for(let i=0;i<2;i++)assert.equal(go(m,a,'drill',{uid}),undefined)
 assert.ok(go(m,a,'drill',{uid}))
 assert.deepEqual(info(m,a).force,[0,3,0])
 assert.equal(m.report(a).power,3)
 assert.deepEqual([s.food,s.wood],[89,46])
 p.voyaging=true
 assert.deepEqual(info(m,a).force,[0,0,0])
 assert.ok(go(m,a,'unit',{uid,unit:0}))
 delete p.voyaging
 p.energy=100
 for(let i=0;i<100&&!p.watchDay;i++)a.game.tick(.1)
 assert.equal(p.watchDay,1)
 assert.equal(m.order(a,{op:'recruit',uid,expected:true}),undefined)
 assert.ok(m.order(a,{op:'recruit',uid,expected:true}))
 assert.equal(m.report(a).power,0)
})
test('Militia · récompenses, coûts, défenses et reprise sans double paiement',()=>{
 const {sea,m,a}=setup(),s=a.game.state
 for(const bad of [[],[-1,1,2],[null,0,0],['0',1,2],{},[1,2,3]])assert.ok(go(m,a,'mission',{index:0,day:1,plan:bad}))
 assert.ok(go(m,a,'mission',{index:2,day:99,plan}))
 assert.equal(info(m,a).missions[0].intel.length,1)
 s.people[0].drill=2
 for(const type of ['Fortifications','Tour de garde','Port'])a.game.add(type,140,110)
 for(const [index,v] of info(m,a).missions.entries()){
  assert.equal(v.intel.length,2)
  const commands=[...v.intel.map(n=>(n+2)%3),0]
  const order={index,day:1,plan:commands}
  assert.equal(go(m,a,'mission',order),undefined)
  const entry=info(m,a).entries[0]
  for(const r of entry.rounds)assert.ok(Number.isInteger(r.us)&&Number.isInteger(r.them))
  assert.equal(entry.result,1)
  assert.ok(go(m,a,'mission',order))
 }
 assert.deepEqual([s.food,s.wood,s.stone],[98,56,9])
 const fresh=archipelago(JSON.parse(JSON.stringify(sea.snapshot())),users,true)
 const t=fresh.byOwner('one')
 assert.equal(info(fresh.imperium,t).wins,3)
 assert.ok(go(fresh.imperium,t,'mission',{index:0,day:1,plan}))
 t.game.state.time=50
 t.game.state.food=2*t.game.state.people.length+2
 assert.ok(go(fresh.imperium,t,'mission',{index:0,day:2,plan}))
 t.game.state.food++
 assert.equal(go(fresh.imperium,t,'mission',{index:0,day:2,plan}),undefined)
})
test('Militia · défis sur invitation, ordres privés, refus et expiration',()=>{
 const {sea,m,a,b,c}=setup(),offer={to:b.id,plan}
 assert.ok(go(m,a,'challenge',offer))
 assert.ok(m.configure({...m.state.rules,war:true},undefined,{duels:'yes',missions:false}))
 assert.equal(m.state.rules.war,false)
 m.configure(m.state.rules,undefined,options)
 assert.ok(go(m,a,'challenge',{to:a.id,plan}))
 assert.equal(go(m,a,'challenge',offer),undefined)
 assert.ok(go(m,b,'challenge',{to:a.id,plan}))
 const pending=info(m,b).offers[0],id=pending.id
 assert.equal(pending.plan,undefined)
 assert.equal(info(m,c).offers.length,0)
 for(const t of [a,c])assert.ok(go(m,t,'accept',{id,plan}))
 assert.ok(go(m,c,'cancel',{id}))
 const fresh=archipelago(sea.snapshot(),users,true),x=fresh.imperium,target=fresh.byOwner('two')
 assert.equal(go(x,target,'accept',{id,plan:[1,2,0]}),undefined)
 assert.ok(go(x,target,'accept',{id,plan}))
 assert.equal(info(x,target).entries[0].result,-1)
 assert.equal(info(x,fresh.byOwner('one')).entries[0].result,1)
 assert.equal(target.game.state.food,95)
 assert.equal(go(m,b,'cancel',{id}),undefined)
 go(m,a,'challenge',offer)
 a.game.state.time+=150
 assert.equal(info(m,b).offers.length,0)
 go(m,a,'challenge',offer)
 m.configure({...m.state.rules,defense:false})
 assert.equal(info(m,b).offers.length,0)
 assert.ok(go(m,a,'mission',{index:0,day:a.game.day(),plan}))
})
test('Militia · les anciennes sauvegardes restent pacifiques',()=>{
 const {sea}=setup(),saved=sea.snapshot()
 delete saved.imperium.militia
 const {imperium:m}=archipelago(saved,users,true)
 assert.deepEqual(m.report().militia.options,{missions:true,duels:false})
 assert.equal(m.report().rules.war,false)
})
