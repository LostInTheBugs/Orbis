const test=require('node:test')
const assert=require('node:assert/strict')
const {createIsland}=require('./engine.js')
const I=require('./industria.js'),Maris=require('./maris.js')
const {archipelago}=require('./archipelago.cjs')
const {embark,land,settle}=require('./passage.cjs')
function village(){
 const g=createIsland(),s=g.state
 s.aetas.age=3;s.food=2500;s.wood=240
 for(const [i,t] of ['Marché','Boulangerie','Forge','Mine de fer','Bergerie','Filature','Boutique','Scierie','Menuiserie'].entries())g.add(t,230+i%5*35,160+Math.floor(i/5)*32)
 for(const v of s.people)v.coins=70
 return g
}
function start(g,chain){
 const p=I.inspect(g.state,chain).candidate
 const a={op:'open',chain,owner:p.uid}
 assert.equal(g.industry(a),undefined)
 assert.equal(p.coins,34)
 assert.ok(g.industry(a))
 assert.equal(p.coins,34)
 return p
}
test('Industria · capital privé, conditions, protection et liquidation',()=>{
 const g=village(),s=g.state
 s.aetas.age=1
 assert.match(g.industry({op:'open',chain:0,owner:1}),/Bourg/)
 assert.ok(g.industry({op:'open',chain:'0',owner:1}))
 s.aetas.age=3
 const p=start(g,1)
 const shop=s.objects.find(o=>o.type==='Menuiserie')
 shop.x=40;shop.y=40
 assert.match(g.act(6,shop),/entreprise/)
 assert.ok(g.industry({op:'close',chain:1,owner:-1}))
 assert.equal(g.industry({op:'close',chain:1,owner:p.uid}),undefined)
 assert.equal(p.coins,70)
 assert.ok(g.industry({op:'close',chain:1,owner:p.uid}))
})
test('Industria · les quatre filières paient deux salaires et vendent après livraison',()=>{
 for(const [i,r] of I.chains.entries()){
  const g=village(),s=g.state,p=start(g,i)
  s.industry.specialty=i
  s.time=49.99;g.tick(.1,365)
  const f=s.industry.firms[i]
  assert.equal(f.cost,7)
  assert.equal(f.cargo,r.batch+1)
  assert.equal(s[r.out],0)
  assert.equal(s[r.mid],1)
  assert.equal(f.staff.length,2)
  assert.ok(f.staff.every(id=>s.people.find(v=>v.uid===id).salary===3))
  const copy=createIsland(structuredClone(s))
  for(let n=0;n<600;n++)copy.tick(.25,365)
  const resumed=copy.state.industry.firms[i]
  assert.ok(resumed.delivered>0)
  assert.equal(resumed.owner,p.uid)
  assert.ok(resumed.cash>8)
 }
})
test('Industria · réserve export, spécialité et versement des recettes',()=>{
 const g=village(),s=g.state,p=start(g,0),f=s.industry.firms[0]
 f.cash=22;s.loaves=8
 g.industry({op:'reserve',chain:0,owner:p.uid,enabled:true})
 const before=s.people.reduce((sum,v)=>sum+v.coins,0)
 I.sell(s,s.people,()=>false)
 assert.equal(s.loaves,Maris.lots.loaves)
 assert.equal(f.sales,4)
 assert.equal(f.cash,26)
 assert.equal(s.people.reduce((sum,v)=>sum+v.coins,0),before-4)
})
test('Industria · décès, héritier et faillite sans solde négatif',()=>{
 const g=village(),s=g.state,p=start(g,2)
 const child=s.people.find(v=>v!==p)
 s.family[child.uid].parents=[p.uid]
 p.age=79;s.time=49.99;g.tick(.1)
 assert.equal(s.industry.firms[2].owner,child.uid)
 assert.ok(s.industry.events.some(row=>row[1].includes('hérite')))
 s.industry.firms[2].cash=6
 I.prepare(s)
 assert.equal(s.industry.firms[2],undefined)
 assert.ok(s.industry.events[0][1].includes('faillite'))
 assert.ok(s.people.every(v=>v.coins>=0&&v.factory==null))
})
test('Industria · troc de lots entre serveurs et retour sur refus',()=>{
 const sea=archipelago(null,[{id:'a',name:'Aude'},{id:'b',name:'Brice'}],true)
 const [a,b]=sea.all.slice(1)
 for(const t of [a,b]){
  t.game.add('Chantier naval',20,30)
  sea.mundus.policy(t,{trade:true,migration:true})
 }
 const x=a.game.state,y=b.game.state
 x.furniture=2;y.yarn=3
 const send=()=>embark(sea,a,{id:b.id,trade:true},{kind:'swap',give:'furniture',take:'yarn'},1)
 const refused=send()
 settle(a,refused,false)
 assert.equal(x.furniture,2)
 const shipment=send()
 assert.ok(land(sea,shipment.order))
 settle(a,shipment,true)
 assert.deepEqual([x.furniture,x.yarn,y.furniture,y.yarn],[0,3,2,0])
 assert.equal(y.market.imports,2)
})
