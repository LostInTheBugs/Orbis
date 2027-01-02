const {test}=require('node:test')
const assert=require('node:assert/strict')
const H=require('./hospitium.js'),E=require('./emporium.js')
const {createIsland}=require('./engine.js')
const {archipelago}=require('./archipelago.cjs')
function setup(g=createIsland()){
 const s=g.state,[p,q]=s.people,site=g.add('Auberge',316,206).id
 for(const v of [p,q]){
  assert.equal(g.control(v.name,{op:'play',uid:v.uid}),undefined);v.coins=100
 }
 const act=(kind,a={},v=p)=>g.control(v.name,{uid:v.uid,op:'inn',site,inn:s.inns?.[site]?.id,kind,room:0,...a})
 assert.equal(act('open'),undefined)
 return {g,s,p,q,site,act,b:s.inns[site]}
}
test('Hospitium · double réservation, prix, petit-déjeuner, départ et avis',()=>{
 const {g,s,p,q,act,b}=setup()
 p.kitchen={dishes:[{id:12,recipe:0,grade:0}]}
 assert.equal(act('food',{dish:12}),undefined)
 for(const args of [{rate:4,nights:6},{rate:3,nights:2},{rate:4,nights:-1},{rate:4,nights:1.5}])assert.ok(act('book',args,q))
 assert.equal(act('book',{rate:4,nights:2},q),undefined)
 assert.deepEqual([p.coins,q.coins],[90,92])
 assert.ok(act('book',{rate:4,nights:2,room:1},q))
 assert.ok(act('close'));assert.ok(act('edit',{name:'Rive',color:1,rate:7}))
 g.tick(50);assert.equal(b.served,1)
 const restored=createIsland(JSON.parse(JSON.stringify(s)))
 restored.tick(50)
 assert.equal(H.all(restored.state)[0].served,2)
 g.tick(50);assert.equal(b.nights,2);assert.ok(b.rooms[0].dirty)
 assert.equal(act('review',{stars:5},q),undefined);assert.ok(act('review',{stars:3},q))
 assert.equal(H.rating(b),5);assert.equal(act('clean'),undefined)
 assert.equal(act('close'),undefined);assert.equal(s.inns,null)
})
test('Hospitium · meubles réservés et libérés, équipe rémunérée trois jours',()=>{
 const {g,s,p,q,act,b}=setup()
 p.workshop={stock:[{id:2,item:'fern'}]}
 assert.ok(act('place',{stock:2,slot:1},q))
 assert.equal(act('place',{stock:2,slot:1}),undefined)
 assert.equal(E.available(s,p).length,0)
 assert.ok(act('place',{room:1,stock:2,slot:2}))
 const workers=s.people.filter(v=>v!==p&&v!==q&&E.eligible(s,v))
 for(const role of ['desk','maid'])assert.equal(act('hire',{role,target:workers.shift().uid}),undefined)
 assert.equal(b.cost,30);g.release(p.name);assert.ok(b.open&&b.cleaner)
 for(let i=0;i<3;i++)g.tick(50)
 assert.ok(!b.open&&!b.cleaner)
 g.control(p.name,{op:'play',uid:p.uid})
 assert.equal(act('close'),undefined)
 assert.equal(E.available(s,p).length,1)
})
test('Hospitium · ports partenaires, arrivée unique, avis et retour sans transfert de résident',()=>{
 const a=archipelago(null,[{id:'one'},{id:'two'}],true),m=a.mundus
 const [,x,y]=a.all
 for(const t of [x,y]){t.game.add('Port',314,181);m.policy(t,{trade:true,migration:false})}
 const {s,b,g}=setup(x.game),before=s.people.length
 m.daily(x);g.welcome([{state:y.game.state,name:'Voisine'}])
 assert.equal(s.travellers.length,1);assert.equal(s.people.length,before)
 const end=b.rooms[0].stay.until
 for(let i=0;i<500;i++)H.move(s,.1,()=>[])
 assert.ok(s.travellers[0].hidden)
 while(E.day(s)<end)g.tick(50)
 assert.equal(b.ratings,1)
 for(let i=0;i<500;i++)g.tick(.01)
 assert.equal(s.travellers.length,0)
})
