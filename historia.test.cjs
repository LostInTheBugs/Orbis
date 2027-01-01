const test=require('node:test')
const assert=require('node:assert/strict')
const {createIsland}=require('./engine.js')
const H=require('./historia.js')
test('Historia · reconstitution limitée aux traces datées des anciennes parties',()=>{
 const s=createIsland().state
 delete s.historia;s.time=500
 s.logs=['Jour 10 · Alliance maritime','Découverte · Troc','Jour 8 · Militia · combat']
 s.urban.census=[{day:7,total:12},{day:8,total:11}]
 s.bank.history=[{day:8,gdp:19,money:44}]
 s.civitas.history=[[7,'Iris prend la tête du village avec 6 voix sur 8.']]
 s.anima[1].history=[[7,'elected','Marché']]
 const h=createIsland(s).state.historia
 assert.equal(h.since,11)
 assert.deepEqual(h.events.map(e=>[e.day,e.type]),[[7,'people'],[8,'war'],[10,'pact'],[11,'era']])
 assert.deepEqual(h.rows[0],{day:7,total:12})
 assert.deepEqual(h.rows[1],{day:8,total:11,gdp:19,money:44})
 assert.deepEqual(h.figures,[{day:7,id:1,role:'Élection'}])
 assert.deepEqual(createIsland(structuredClone(s)).state.historia,h)
})
test('Historia · passage des jours, recherche et mandats',()=>{
 const g=createIsland(),s=g.state
 s.aetas.points=30;s.aetas.age=1
 assert.equal(g.research('Semis'),undefined)
 assert.equal(s.historia.events.at(-1).type,'discovery')
 for(let i=0;i<380;i++)g.tick(.4)
 assert.equal(s.historia.rows.length,4)
 assert.equal(s.historia.figures[0].id,s.civitas.chief)
 assert.equal(s.historia.rows.at(-1).gdp,s.bank.history[0].gdp)
 assert.equal(s.historia.rows.at(-1).total,s.people.length)
})
test('Historia · liens familiaux entre élus et branches collatérales',()=>{
 const s=createIsland().state
 s.family[3].parents=[1,2];s.family[4].parents=[3];s.family[5].parents=[1]
 s.historia.figures=[1,3,4,5].map(id=>({id,role:'Élection',day:id}))
 assert.deepEqual(H.relatives(s,3),{parents:[1,2],children:[4],dynasty:[1,3]})
 assert.deepEqual(H.relatives(s,4).dynasty,[1,3,4])
})
test('Historia · inscription persistante, coût et limites des stèles',()=>{
 const g=createIsland(),s=g.state
 let site
 for(let x=160;!site&&x<480;x+=4)for(let y=64;y<292;y+=4){
  if(g.elevation(x,y)>=14&&g.soil(x,y).type!==6&&g.reachable({x,y})&&!s.objects.some(o=>Math.abs(o.x-x)<21&&Math.abs(o.y-y)<18)){site={x,y};break}
 }
 assert.ok(site)
 const order={op:'historia',event:1,...site}
 assert.ok(g.urban({...order,x:NaN}));assert.ok(g.urban({...order,event:99}))
 assert.equal(g.urban(order),undefined)
 assert.ok(g.urban(order))
 assert.equal(s.stone,2);assert.equal(s.wood,26)
 const o=s.objects.at(-1)
 assert.equal(o.type,'Stèle');assert.equal(o.when,1)
 assert.equal(s.historia.events.at(-1).type,'stone')
 for(let i=0;i<300;i++){
  H.remember(s,i+2,'Raid '+i)
  H.sample(s,i+2)
 }
 assert.equal(s.historia.events.length,240)
 assert.equal(s.historia.events[0].id,1)
 assert.equal(s.historia.rows.length,180)
 assert.equal(createIsland(structuredClone(s)).state.objects.at(-1).inscription,o.inscription)
})
test('Historia · chaque île conserve sa propre date pour un accord',()=>{
 const sea=require('./archipelago.cjs').archipelago(null,[{id:'a'},{id:'b'}],true)
 const [,a,b]=sea.all
 b.game.state.time=300
 sea.imperium.log(a,b,'Alliance maritime')
 const last=t=>t.game.state.historia.events.at(-1)
 assert.equal(last(a).day,1);assert.equal(last(b).day,7)
 assert.equal(last(a).peer,'Île №2');assert.equal(last(b).peer,'Île №1')
})
