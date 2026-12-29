const test=require('node:test')
const assert=require('node:assert/strict')
const P=require('./pecunia.js'),I=require('./industria.js'),{createIsland}=require('./engine.js')
function city(){
 const g=createIsland(),s=g.state
 s.aetas.age=4
 for(const t of ['Banque','Marché','Boulangerie','Forge','Mine de fer'])g.add(t,230,190)
 for(const p of s.people)p.coins=21
 return g
}
function borrow(g,i){
 const s=g.state,q=P.quote(s,i)
 assert.ok(q)
 const before=P.metrics(s).money
 assert.equal(g.bank({op:'loan',...q}),undefined)
 assert.equal(P.metrics(s).money,before)
 return s.people.find(p=>p.uid===q.uid)
}
test('Pecunia · ancienne sauvegarde, émission unique et taux variables',()=>{
 const g=city(),s=g.state
 delete s.bank
 const copy=createIsland(structuredClone(s)).state
 assert.equal(copy.bank.cash,180)
 copy.bank.cash=42
 P.init(copy)
 assert.equal(copy.bank.cash,42)
 assert.equal(P.rate(copy),10)
 assert.ok(P.policy(copy,{base:2,saving:3,enabled:false}))
 assert.equal(copy.bank.enabled,true)
 assert.equal(P.policy(copy,{base:0,saving:0,enabled:false}),undefined)
 assert.equal(P.quote(copy,-1),undefined)
})
test('Pecunia · devis périmé, manipulation du montant, prêt professionnel sans création de monnaie',()=>{
 const g=city(),s=g.state,q=P.quote(s,0)
 assert.ok(g.bank({...q,op:'loan',amount:31}))
 assert.ok(g.bank({...q,op:'loan',uid:-1}))
 assert.ok(g.bank({...q,op:'loan',rate:0}))
 assert.equal(s.bank.cash,180)
 const p=borrow(g,0)
 assert.equal(p.coins,15)
 assert.equal(s.industry.firms[0].cash,36)
 assert.equal(s.bank.cash,150)
 assert.ok(g.industry({op:'close',chain:0,owner:p.uid}))
 assert.ok(g.bank({...q,op:'loan'}))
 assert.notEqual(P.quote(s,-1).uid,p.uid)
 const copy=createIsland(structuredClone(s)).state
 assert.deepEqual(copy.people.find(v=>v.uid===p.uid).loan,p.loan)
})
test('Pecunia · amortissement, suspension des nouveaux prêts et intérêt sur le solde',()=>{
 const g=city(),s=g.state,p=borrow(g,-1)
 assert.equal(s.market.owners[p.home],p.uid)
 p.coins=55
 const start=P.metrics(s).money
 s.bank.enabled=false
 for(let j=0;j<20;j++){s.time+=50;P.collect(s)}
 assert.equal(p.loan,undefined)
 assert.equal(s.market.owners[p.home],p.uid)
 assert.equal(s.bank.cash,181)
 assert.equal(P.metrics(s).money,start)
})
test('Pecunia · cinq retards, reprise du titre et conservation des six dernières pièces',()=>{
 const g=city(),s=g.state,p=borrow(g,-1)
 p.coins=6
 for(let j=0;j<4;j++){s.time+=50;P.collect(s)}
 assert.equal(p.loan.late,4)
 s.time+=50;P.collect(s)
 assert.equal(p.coins,6)
 assert.equal(s.bank.defaults,1)
 assert.equal(s.market.owners[p.home],undefined)
 assert.equal(p.deed,undefined)
 assert.equal(p.loan,undefined)
 assert.equal(s.bank.loss,30)
})
test('Pecunia · liquidation professionnelle, succession et créances soldées',()=>{
 const g=city(),s=g.state,p=borrow(g,0)
 p.coins=6;s.industry.firms[0].cash=8
 for(let j=0;j<5;j++){s.time+=50;P.collect(s)}
 assert.equal(s.industry.firms[0],undefined)
 assert.equal(s.bank.loss,22)
 const v=borrow(g,-1)
 v.coins=40
 P.succession(s,v)
 assert.equal(v.loan,undefined)
 assert.equal(v.coins,10)
})
test('Pecunia · portefeuille de deux entreprises et dividendes conservés',()=>{
 const g=city(),s=g.state
 borrow(g,0);borrow(g,2)
 const p=s.people.find(v=>!v.loan)
 p.coins=80
 for(const i of [0,2]){
  const f=s.industry.firms[i],before=P.metrics(s).money
  assert.equal(g.bank({op:'invest',chain:i,owner:f.owner,uid:p.uid}),undefined)
  assert.equal(f.cash,48)
  assert.equal(P.metrics(s).money,before)
 }
 assert.equal(p.coins,56)
 s.loaves=2
 const before=P.metrics(s).money
 I.sell(s,s.people,v=>v===p.uid)
 assert.equal(p.coins,57)
 assert.equal(P.metrics(s).money,before)
})
test('Pecunia · épargne sans double comptage, bilan et historique borné',()=>{
 const g=city(),s=g.state,p=s.people[0]
 p.savings=20;s.market.till=3
 const before=P.metrics(s)
 assert.equal(before.gini,0)
 for(let j=0;j<25;j++)P.interest(s,p)
 assert.equal(p.savings,21)
 assert.equal(p.coins,22)
 assert.equal(P.metrics(s).money,before.money)
 for(let i=0;i<35;i++){s.time+=50;P.report(s)}
 assert.equal(s.bank.history.length,30)
 assert.ok(s.bank.history[0].gini>0)
})
