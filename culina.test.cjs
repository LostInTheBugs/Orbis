const {test}=require('node:test')
const assert=require('node:assert/strict')
const C=require('./culina.js')
const {createIsland}=require('./engine.js')
function setup(){
 const g=createIsland(),s=g.state,[p,q,chef,waiter]=s.people
 const site=g.add('Restaurant',316,206).id
 const cmd=(v,op,a={})=>g.control(v.name,{uid:v.uid,op,...a})
 for(const v of [p,q]){
  assert.equal(cmd(v,'play'),undefined);v.coins=100;v.bag.food=12
 }
 cmd(p,'walk',{site:p.home})
 for(let i=0;i<500&&g.persona(p.name).goal;i++)g.tick(.05*50/86400,365,12,.05)
 assert.equal(g.persona(p.name).inside,p.home)
 const act=(kind,a={},v=p)=>cmd(v,'culina',{kind,site,restaurant:s.dining?.[site]?.id,...a})
 const cook=()=>act('cook',{recipe:0})
 return {s,g,p,q,site,chef,waiter,cmd,act,cook}
}
test('Culina · recettes locales, progression et coûts imposés',()=>{
 const {s,p,q,act,cook}=setup(),energy=p.energy
 assert.ok(C.known(s,p,C.local(s)))
 assert.ok(act('cook',{recipe:5}));assert.ok(act('cook',{recipe:'constructor'}))
 assert.ok(act('cook',{recipe:0},q))
 for(let i=0;i<6;i++)assert.equal(cook(),undefined)
 assert.deepEqual(p.kitchen.dishes.map(x=>x.grade),[0,0,1,1,2,2])
 assert.equal(p.energy,energy-30);assert.equal(p.bag.food,0)
 assert.ok(C.known(s,p,3));assert.ok(cook());assert.equal(p.kitchen.xp,6)
})
test('Culina · repas partagé, santé, goûts et limite Domus',()=>{
 const {s,p,q,cmd,act,cook}=setup()
 for(const v of s.people)Object.assign(v,{hunger:70,health:60,joy:30})
 cook();assert.equal(act('share',{dish:1}),undefined)
 assert.equal(p.health,63);assert.equal(s.people[2].joy,p.joy+4)
 assert.equal(q.health,60)
 assert.ok(cmd(p,'domus',{kind:'meal',house:p.home,version:1}))
 assert.equal(s.domus[p.home].last.count,3)
})
test('Culina · commerce, tarifs, contrôle du gérant et paiement unique',()=>{
 const {s,p,q,g,act,cook,site}=setup()
 assert.equal(act('open'),undefined);assert.ok(act('open',{},q))
 assert.match(g.act(6,s.objects.find(o=>o.id===site)),/Culina/)
 cook();assert.ok(act('menu',{dish:1,price:999}));assert.equal(act('menu',{dish:1,price:3}),undefined)
 assert.ok(act('reprice',{lot:1,price:5},q))
 assert.equal(act('reprice',{lot:1,price:5}),undefined)
 assert.ok(act('order',{lot:1,price:3},q))
 assert.equal(act('order',{lot:1,price:5},q),undefined)
 assert.ok(act('order',{lot:1,price:5},q))
 assert.equal(p.coins,93);assert.equal(q.coins,95)
 assert.equal(s.dining[site].income,5);assert.equal(s.dining[site].menu[0].left,2)
})
test('Culina · cuisinier et serveur hors ligne, réserve privée et contrat de trois jours',()=>{
 const {s,g,p,site,chef,waiter,act}=setup()
 act('open')
 assert.equal(act('hire',{role:'chef',target:chef.uid}),undefined)
 assert.ok(act('hire',{role:'waiter',target:chef.uid}))
 assert.equal(act('hire',{role:'waiter',target:waiter.uid}),undefined)
 assert.ok(act('supply',{recipe:0,food:-1}))
 assert.equal(act('supply',{recipe:0,food:8}),undefined)
 g.release(p.name)
 const t=createIsland(JSON.parse(JSON.stringify(s))).state
 const b=t.dining[site],food=t.food
 for(let d=0;d<4;d++){
  t.time=50*d
  C.daily(t,()=>false)
  for(let i=0;i<10;i++)C.service(t,()=>false,true)
 }
 assert.equal(t.food,food);assert.equal(b.food,2);assert.equal(b.menu.length,3)
 assert.equal(b.staffed,false);assert.equal(b.cost,24)
})
test('Culina · le client autonome choisit son plat préféré et se déplace',()=>{
 const {s,g,site,act,cook,chef}=setup()
 act('open');cook();act('cook',{recipe:1})
 act('menu',{dish:1,price:4});act('menu',{dish:2,price:3})
 Object.assign(chef,{hunger:60,coins:40})
 for(let i=0;i<12000&&!chef.dined;i++)g.tick(.05*50/86400,365,12,.05)
 assert.equal(s.dining[site].sales,1)
 assert.equal(s.dining[site].last.recipe,0)
 assert.equal(chef.coins,36)
})
test('Culina · concours, vote unique, sauvegarde et palmarès',()=>{
 const {g,s,p,q,act,cook}=setup()
 s.time=49.99;g.tick(.02)
 cook()
 assert.equal(act('enter',{dish:1,day:2}),undefined)
 assert.ok(act('enter',{dish:1,day:2}))
 assert.ok(act('vote',{target:p.uid,day:2}))
 assert.equal(act('vote',{target:p.uid,day:2},q),undefined)
 assert.ok(act('vote',{target:p.uid,day:2},q))
 const next=createIsland(JSON.parse(JSON.stringify(s)))
 next.tick(50)
 assert.ok(next.state.fairHistory[0].cuisine.name)
})
