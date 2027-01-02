const {test}=require('node:test')
const assert=require('node:assert/strict')
const O=require('./officina.js')
const {createIsland}=require('./engine.js')
function setup(){
 const g=createIsland(),s=g.state,[p,b,child]=s.people,h={inside:p.home}
 for(const v of [p,b])Object.assign(v,{energy:100,coins:60,bag:{wood:8,stone:4,food:0},adventure:{rep:0}})
 const act=(kind,params={},who=p)=>O.act(s,who,h,{kind,...params},{day:1,residents:new Set(),controlled:g.controlled,record:g.record})
 return {s,g,p,b,child,h,act}
}
test('Officina · huit recettes, contrôle des coûts et progression par métier',()=>{
 const {p,s,h,act}=setup()
 h.inside=null;assert.ok(act('make',{item:'shelf'}));h.inside=p.home
 assert.ok(act('make',{item:'constructor'}))
 assert.equal(act('upgrade'),undefined);assert.ok(act('upgrade'))
 assert.equal(p.coins,45);assert.equal(s.market.till,15)
 for(const item of O.items){
  p.bag={wood:6,stone:4}
  assert.equal(act('make',{item}),undefined)
  const [,wood,stone]=O.recipes[item]
  assert.deepEqual(p.bag,{wood:6-wood,stone:4-stone})
 }
 assert.deepEqual(p.workshop.xp,[2,2,2,2])
 assert.equal(p.energy,68)
 for(let i=0;i<4;i++){p.bag.wood=4;assert.equal(act('make',{item:'shelf'}),undefined)}
 assert.equal(p.workshop.stock.at(-1).grade,1)
 assert.equal(O.quality(p.workshop,'shelf'),2)
 p.bag.wood=4;assert.ok(act('make',{item:'shelf'}));assert.equal(p.bag.wood,4)
})
test('Officina · commande réservée, qualité minimale et livraison unique',()=>{
 const {p,b,act}=setup()
 assert.ok(act('post',{item:'lamp',grade:-1},b))
 assert.equal(act('post',{item:'lamp',grade:1},b),undefined)
 assert.equal(b.coins,48)
 assert.ok(act('post',{item:'lamp',grade:1},b))
 act('make',{item:'lamp'})
 const args={target:b.uid,order:b.workshop.order.id,id:1}
 assert.ok(act('deliver',args))
 p.workshop.xp[1]=4;act('make',{item:'lamp'});args.id=2
 assert.ok(act('deliver',{...args,order:99}))
 assert.equal(act('deliver',args),undefined);assert.ok(act('deliver',args))
 assert.equal(b.workshop.stock[0].maker,p.name)
 assert.equal(b.workshop.stock[0].grade,1)
 assert.equal(p.coins,72);assert.equal(p.adventure.rep,1)
})
test('Officina · remboursement après annulation, sauvegarde et expiration',()=>{
 const {p,s,act}=setup()
 const a={item:'desk',grade:0}
 act('post',a);assert.ok(act('cancel',{id:22}));act('cancel',{id:1})
 assert.equal(p.coins,60)
 act('post',a)
 const restored=createIsland(JSON.parse(JSON.stringify(s))).state
 O.daily(restored,3);assert.equal(restored.people[0].coins,50)
 O.daily(restored,4);O.daily(restored,5);assert.equal(restored.people[0].coins,60)
 assert.ok(!restored.people[0].workshop.order)
})
test('Officina · vente en boutique et transfert dans Domus sans duplication',()=>{
 const {s,p,h,act}=setup()
 act('make',{item:'shelf'});act('make',{item:'shelf'})
 assert.equal(act('install',{id:1}),undefined)
 assert.equal(s.domus[p.home].items.shelf,-1);assert.ok(act('install',{id:2}))
 assert.ok(act('sell',{id:2}))
 s.objects.push({type:'Boutique',id:900});h.inside=900
 assert.ok(act('sell',{id:2}));s.market.till=10
 assert.equal(act('sell',{id:2,price:200}),undefined)
 assert.equal(p.coins,70);assert.equal(s.market.till,0)
})
test('Officina · achat du voisin et protection des économies',()=>{
 const {s,p,child,act}=setup()
 child.coins=40;child.savings=39
 const o=O.clients(s,p,1,new Set())[0]
 assert.equal(o.uid,child.uid)
 act('make',{item:o.item})
 assert.ok(act('local',{target:o.uid,day:0,id:1}))
 assert.equal(act('local',{target:o.uid,day:1,id:1}),undefined)
 assert.equal(p.coins+child.coins,100)
 assert.equal(child.coins,child.savings)
 assert.ok(!O.clients(s,p,1,new Set()).some(v=>v.uid===child.uid))
})
test('Officina · transmission limitée aux enfants du personnage une fois par jour',()=>{
 const {s,p,child,act}=setup()
 child.age=10
 const lesson={trade:0,target:child.uid}
 act('make',{item:'shelf'});act('make',{item:'shelf'})
 assert.ok(act('teach',lesson));s.family[child.uid].parents=[p.uid]
 assert.equal(act('teach',lesson),undefined);assert.ok(act('teach',lesson))
 assert.equal(child.workshop.xp[0],1)
})
