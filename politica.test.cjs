const {test}=require('node:test')
const assert=require('node:assert/strict')
const {createIsland}=require('./engine')
const Civitas=require('./civitas')
const Anima=require('./anima')
const {hash}=require('./terra')
function setup(){
 const g=createIsland(),s=g.state,c=s.civitas
 const a=Civitas.connect(s,g.day,g.record,Anima.connect(s,g.day,g.record,hash))
 const advance=()=>{s.time+=50;a.daily()}
 return {g,s,c,a,advance}
}
test('Politica · trois partis, réunions plafonnées, vote direct et reprise',()=>{
 const {g,s,c,advance}=setup()
 const list=g.candidates()
 assert.equal(new Set(list.map(v=>Civitas.bloc(v.law))).size,3)
 const {uid,law}=list[1],meeting={op:'meeting',uid,law}
 assert.ok(g.politics({...meeting,uid:-1}))
 assert.equal(g.politics(meeting),undefined)
 assert.ok(g.politics(meeting))
 advance()
 assert.equal(g.politics(meeting),undefined)
 assert.equal(g.candidates()[1].meetings,2)
 const copy=createIsland(structuredClone(s))
 assert.deepEqual(copy.candidates(),g.candidates())
 for(const p of s.people)assert.equal(g.vote(p,list[2].uid,'user'+p.uid),undefined)
 advance()
 assert.equal(c.chief,list[2].uid)
 assert.equal(c.election.results[0].votes,s.people.length)
 assert.equal(c.election.results.find(r=>r.id===uid).meetings,2)
 assert.deepEqual(c.politics.campaign,[])
})
test('Politica · pénurie, marche, audience, vote et fin de la mobilisation',()=>{
 const {g,s,c,a,advance}=setup()
 advance();advance()
 c.active='free';c.agenda=50
 for(const p of s.people){p.job='Agriculteur';s.anima[p.uid].traits=['Générosité','Prudence'];p.health=100;p.hunger=0}
 for(let i=0;i<3;i++){s.food=0;advance()}
 const d=c.politics.demand
 assert.equal(d.id,'bread');assert.equal(d.march,true)
 assert.equal(d.count,s.people.length)
 const p=s.people[0]
 assert.ok(a.demonstrate(p,(_,o)=>[o]))
 assert.equal(a.demonstrate(p,()=>[]),false)
 assert.ok(g.politics({op:'hear',law:'free'}))
 assert.equal(g.politics({op:'hear',law:'bread'}),undefined)
 assert.equal(d.march,false)
 assert.ok(g.politics({op:'hear',law:'bread'}))
 s.food=0;advance()
 assert.equal(c.vote.citizens,true);assert.equal(c.active,'bread')
 assert.equal(c.politics.demand,null)
 for(let i=0;i<32;i++)advance()
 assert.equal(c.politics.history.length,30)
})
test('Politica · migration d’une sauvegarde avec scrutin en cours',()=>{
 const {s,c}=setup()
 delete c.politics
 for(const p of s.people)delete p.opinion
 c.slate=[3,2,1];c.choices={4:1};c.voted=['Alice']
 const g=createIsland(s)
 assert.deepEqual(g.candidates().map(p=>p.uid),c.slate)
 assert.ok(s.people.every(p=>Civitas.bloc(p.opinion)))
 assert.ok(g.vote(s.people[0],3,'Alice'))
 assert.deepEqual(c.choices,{4:1})
})
