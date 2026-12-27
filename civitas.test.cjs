const {test}=require('node:test')
const assert=require('node:assert/strict')
const {createIsland}=require('./engine')
const Civitas=require('./civitas')
const Anima=require('./anima')
const {hash}=require('./terra')
function run(g,days){
 for(let i=0;i<days*200;i++)g.tick(.25)
}
test('Trois candidats, une voix par adulte, succession et mandat de dix jours',()=>{
 const g=createIsland(),s=g.state,c=s.civitas
 assert.ok(g.propose('rest'))
 run(g,2)
 assert.equal(c.election.day,3)
 assert.equal(c.election.total,s.people.filter(p=>p.age>=18).length)
 assert.equal(c.election.results.reduce((n,r)=>n+r.votes,0),c.election.total)
 assert.equal(new Set([c.chief,...c.council]).size,3)
 assert.ok(s.anima[c.chief].history.some(h=>h[1]==='elected'))
 run(g,10)
 assert.equal(c.election.day,13)
 const old=c.chief
 s.people.find(p=>p.uid===old).age=79
 run(g,1)
 assert.notEqual(c.chief,old)
 assert.equal(c.election.day,14)
})
test('Pétition, délai, refus des doublons et reprise du scrutin',()=>{
 const g=createIsland(),s=g.state,c=s.civitas
 run(g,2)
 assert.ok(g.propose('bread'))
 run(g,3)
 const id=Civitas.laws.find(l=>l.id!==c.active).id
 assert.ok(g.propose('introuvable'))
 assert.equal(g.propose(id),undefined)
 assert.ok(g.propose('free'))
 const copy=createIsland(JSON.parse(JSON.stringify(s)))
 run(g,1);run(copy,1)
 assert.deepEqual(copy.state.civitas,c)
 assert.equal(c.vote.id,id)
 assert.equal(c.vote.player,true)
 assert.equal(c.vote.passed,c.vote.yes*2>c.vote.total)
 assert.equal(c.petition,null)
 assert.ok(g.propose('school'))
})
test('Une ancienne île organise son premier vote sans toucher à la population',()=>{
 const s=createIsland().state
 delete s.civitas
 for(const p of s.people)delete p.coins
 s.time=2450
 const g=createIsland(s)
 assert.equal(s.civitas.next,51)
 assert.equal(s.people.length,8)
 run(g,1)
 assert.equal(s.civitas.election.day,51)
 assert.ok(s.people.every(p=>Number.isFinite(p.coins)))
})
test('La fiscalité finance les services et une crise avance le scrutin',()=>{
 const g=createIsland(),s=g.state,c=s.civitas
 const soul=Anima.connect(s,g.day,()=>{},hash)
 const assembly=Civitas.connect(s,g.day,g.record,soul)
 s.time=100
 assembly.daily()
 c.active='works'
 const wood=s.wood,treasury=c.treasury
 s.time+=50;assembly.daily()
 assert.equal(s.wood,wood+4)
 assert.equal(c.income,16)
 assert.equal(c.treasury,treasury+c.income-c.spent)
 s.hamlets[1]={name:'Les Pins',sent:0}
 for(const p of s.people)p.joy=0
 for(let i=0;i<3;i++){s.time+=50;assembly.daily()}
 assert.equal(c.next,g.day()+1)
 s.time+=50;assembly.daily()
 assert.equal(c.election.day,g.day())
 assert.equal(s.hamlets[1].autonomous,true)
})
