const {test}=require('node:test')
const assert=require('node:assert/strict')
const {createIsland}=require('./engine.js')
const M=require('./mercatura.js')
test('Marché, patrimoine, prix, pénuries et relevés des échanges',()=>{
 const g=createIsland(),s=g.state
 for(const t of ['Marché','Boulangerie','Boutique','Banque','Auberge','Comptoir'])g.add(t,200,200)
 s.food=s.wood=200
 for(const p of s.people)p.coins=100
 M.trade(s,'wood',9,true);M.trade(s,'stone',4,false)
 M.daily(s,2)
 const m=s.market,r=M.metrics([{game:g}])
 assert.ok(r.savings>0&&r.turnover>0&&m.sold>0&&Object.keys(m.owners).length)
 assert.equal(r.imports,9);assert.equal(r.exports,4)
 assert.ok(m.visitors>=3)
 assert.equal(M.destination(s,s.people.find(p=>p.service==='Boulangerie'),2,'work').type,'Boulangerie')
 s.food=0;m.bread=0
 M.daily(s,3)
 assert.ok(m.shortage>0&&m.inflation>0)
 assert.equal(s.food,0);assert.equal(m.history[0].imports,0)
})
test('Les héritiers se partagent les pièces sans perte et conservent le foyer',()=>{
 const s=createIsland().state,[p,a,b]=s.people
 for(const v of s.people)s.family[v.uid]={parents:[a,b].includes(v)?[p.uid]:[]}
 p.coins=17;s.market.owners[p.home]=p.uid
 M.inherit(s,p)
 assert.equal(a.coins+b.coins,17)
 assert.equal(s.market.owners[p.home],a.uid)
})
