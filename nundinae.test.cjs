const {test}=require('node:test')
const assert=require('node:assert/strict')
const {createIsland}=require('./engine.js')
const {archipelago}=require('./archipelago.cjs')
const N=require('./nundinae.js')
function fixture(){
 const g=createIsland(),s=g.state,[p,b]=s.people
 Object.assign(s,{time:49.99,wood:80,stone:35})
 const command=(v,op,a={})=>g.control(v.name,{uid:v.uid,op,...a})
 for(const v of [p,b]){
  assert.equal(command(v,'play'),undefined);v.coins=100
 }
 p.workshop={sales:0,serial:1,xp:[0,0,0,0],stock:[{id:1,item:'clock',grade:2,maker:p.name}]}
 g.tick(.02)
 const fair=(v,kind,args={})=>command(v,'fair',{kind,day:2,...args})
 const list=()=>fair(p,'list',{stockId:1,color:2,margin:2})
 return {g,s,p,b,command,fair,list}
}
test('Nundinae · inscription, prix imposé par le serveur, blocage Officina et achat unique',()=>{
 const {s,p,b,command,fair,list}=fixture()
 assert.ok(fair(p,'list',{stockId:1,color:2,margin:100}))
 assert.equal(list(),undefined);assert.ok(list())
 const {id,price}=s.fair.stalls.at(-1),balance=p.coins+b.coins
 assert.equal(price,18)
 assert.match(command(p,'officina',{kind:'install',id:1}),/foire/)
 assert.ok(fair(p,'buy',{id}));assert.ok(fair(b,'buy',{id,day:1}))
 assert.equal(fair(b,'buy',{id,price:0}),undefined)
 assert.equal(p.coins+b.coins,balance)
 assert.ok(fair(b,'buy',{id}));assert.ok(fair(p,'withdraw',{id}))
 assert.equal(p.workshop.stock.length,0);assert.equal(b.workshop.stock[0].maker,p.name)
 assert.equal(N.rep(p),1);assert.equal(s.fair.total,18)
})
test('Nundinae · votes, sauvegarde, concours et déverrouillage des invendus',()=>{
 const {s,p,b,fair,list}=fixture()
 list()
 const id=s.fair.stalls.at(-1).id
 assert.ok(fair(p,'vote',{id}));assert.equal(fair(b,'vote',{id}),undefined);assert.ok(fair(b,'vote',{id}))
 const g=createIsland(JSON.parse(JSON.stringify(s)))
 g.tick(50)
 const w=g.state
 assert.equal(w.fair,null);assert.equal(w.fairHistory[0].winner,p.name)
 assert.equal(w.people[0].workshop.stock.length,1);assert.equal(w.people[0].ribbons,1)
 assert.equal(N.next(w,3),9)
})
test('Nundinae · un artisan produit et des voisins se déplacent et achètent sans intervention',()=>{
 const g=createIsland(),s=g.state
 Object.assign(s,{time:49.9,wood:55,stone:22})
 s.people.forEach(v=>v.coins=40)
 for(let i=0;i<800;i++)g.tick(.05)
 assert.ok(s.fair.visits>1);assert.equal(s.fair.sales,1)
 assert.ok(s.people.find(p=>p.name===s.fair.stalls[0].sold).purchaseDay===2)
})
test('Nundinae · calendrier du monde, validation, désactivation et reprise',()=>{
 const a=archipelago(null,[],true),m=a.mundus,g=a.capital.game
 const config=fairs=>m.configure({...m.state.rules,fairs})
 const rules={first:1,every:3,guests:false}
 assert.ok(config({...rules,first:0}));assert.ok(config({...rules,every:1}))
 assert.equal(config(rules),undefined)
 g.tick(.1);assert.equal(g.state.fair.day,1)
 assert.equal(config({...rules,every:0}),undefined);assert.equal(g.state.fair,null)
 const saved=archipelago(a.snapshot(),[],true)
 assert.equal(N.next(saved.capital.game.state,2),null)
 assert.equal(config(rules),undefined);g.tick(.1);assert.equal(g.state.fair,null)
})
test('Nundinae · commerce réciproque, envoi unique et conservation des pièces',()=>{
 const a=archipelago(null,[{id:'one'},{id:'two'}],true),m=a.mundus
 const [,x,y]=a.all
 for(const t of [x,y]){
  const s=t.game.state
  Object.assign(s,{time:49.99,wood:70,stone:55})
  t.game.tick(.02);s.market.till=100
 }
 const s=x.game.state,r=y.game.state
 const total=()=>s.market.till+r.market.till+s.people.reduce((sum,p)=>sum+p.coins,0)
 const open=t=>m.policy(t,{trade:true,migration:false})
 open(x);m.daily(x);assert.ok(!s.fair.guest)
 const money=total()
 open(y);m.daily(x)
 assert.ok(s.fair.guest);assert.ok(s.fair.stalls.some(l=>!l.uid))
 assert.equal(total(),money)
 const snapshot=JSON.stringify(s.fair)
 m.daily(x);assert.equal(JSON.stringify(s.fair),snapshot)
})
