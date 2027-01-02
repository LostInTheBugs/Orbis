const {test}=require('node:test')
const assert=require('node:assert/strict')
const {createIsland}=require('./engine.js')
const D=require('./domus.js')
function setup(){
 const g=createIsland(),s=g.state,p=s.people[0],id=p.home
 const cmd=(uid,op,args={})=>g.control(String(uid),{uid,op,...args})
 const home=(kind,args={},uid=1)=>cmd(uid,'domus',{house:id,version:D.room(s,id).version,kind,...args})
 const walk=uid=>{
  for(let n=0;n<600&&g.persona(String(uid)).goal;n++)g.tick(.05*50/86400,365,12,.05)
  assert.equal(g.persona(String(uid)).inside,id)
 }
 p.coins=60
 for(const uid of [1,5])assert.equal(cmd(uid,'play'),undefined)
 assert.equal(cmd(1,'walk',{site:id}),undefined);walk(1)
 return {g,s,p,id,cmd,home,walk}
}
test('Domus · paiement unique, fabrication, permutation et rangement',()=>{
 const {s,p,id,home}=setup()
 Object.assign(p.bag,{wood:4,stone:0})
 const money=p.coins
 assert.ok(home('buy',{item:'fern',slot:0}))
 assert.equal(home('buy',{item:'fern',slot:1}),undefined)
 assert.ok(home('buy',{item:'fern',slot:2}))
 assert.ok(home('craft',{item:'shelf',slot:2,version:0}))
 assert.ok(home('craft',{item:'sofa',slot:2}))
 assert.equal(home('craft',{item:'shelf',slot:2}),undefined)
 assert.equal(p.bag.wood,0);assert.equal(p.coins,money-2)
 const d=D.room(s,id)
 assert.equal(D.comfort(d),2)
 assert.equal(home('move',{item:'fern',slot:2}),undefined)
 assert.equal(d.items.shelf,1)
 assert.equal(home('store',{item:'shelf'}),undefined)
 assert.equal(D.comfort(d),1)
 assert.ok(home('move',{item:'constructor',slot:0}))
})
test('Domus · propriétaire, capacité, plafonds et persistance',()=>{
 const {s,g,id,home}=setup(),cap=g.capacity()
 s.market.owners[id]=2;assert.ok(home('expand'))
 s.market.owners[id]=1;assert.equal(home('expand'),undefined);assert.ok(home('expand'))
 assert.equal(g.capacity(),cap+2);assert.equal(g.beds(id),6)
 assert.equal(home('room'),undefined)
 assert.equal(home('color',{color:3}),undefined)
 s.populationLimit=cap
 assert.equal(g.capacity(),cap)
 const next=createIsland(JSON.parse(JSON.stringify(s)))
 assert.equal(next.beds(id),6)
 assert.equal(D.room(next.state,id).colors[1],3)
 assert.equal(D.comfort(D.room(next.state,id),true),3)
})
test('Domus · activités du foyer et effets sur les enfants',()=>{
 const {s,p,home}=setup(),child=s.people[1]
 Object.assign(child,{age:8,education:1,hunger:45,joy:30})
 p.bag.food=3
 assert.equal(home('meal'),undefined);assert.ok(home('meal'))
 assert.equal(child.hunger,20);assert.equal(p.bag.food,1)
 assert.ok(home('read'))
 assert.equal(home('buy',{item:'shelf',slot:2}),undefined)
 assert.equal(home('read'),undefined);assert.equal(child.education,4)
 assert.equal(home('buy',{item:'toys',slot:3}),undefined)
 const bond=p.bonds[child.uid]||0
 assert.equal(home('game'),undefined);assert.ok(home('game'))
 assert.equal(p.bonds[child.uid],bond+3)
})
test('Domus · invitation personnelle, refus, visite et déconnexion',()=>{
 const {g,id,cmd,home,walk}=setup()
 assert.ok(cmd(5,'walk',{site:id}))
 const invite=()=>assert.equal(home('invite',{target:5}),undefined)
 invite();assert.ok(home('accept',{from:2},5))
 assert.equal(home('decline',{from:1},5),undefined)
 invite();assert.equal(home('accept',{from:1},5),undefined)
 walk(5);assert.ok(home('color',{color:2},5))
 assert.deepEqual(g.persona('1').domus.guests,[5])
 g.release('1');assert.equal(g.persona('5').inside,null)
})
test('Domus · invitation périmée le lendemain',()=>{
 const {g,home}=setup()
 assert.equal(home('invite',{target:5}),undefined)
 g.tick(51)
 assert.ok(home('accept',{from:1},5))
})
