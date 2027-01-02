const test=require('node:test')
const assert=require('node:assert/strict')
const {createIsland}=require('./engine.js')
function village(){
 const g=createIsland(),s=g.state
 s.food=300;s.aetas.age=1
 for(const [i,p] of s.people.entries()){
  delete p.partner
  p.age=i<2?79:25
  if(i>=4)p.familyManual=true
 }
 return g
}
test('Démographie · décès du jour, naissances prioritaires et une seule arrivée',()=>{
 const g=village(),s=g.state
 const [a,b,c,d]=s.people
 a.bonds[c.uid]=10;b.bonds[d.uid]=10
 g.tick(50)
 assert.equal(c.partner,d.uid)
 assert.deepEqual(s.historia.rows.at(-1).demography,{births:1,deaths:2,arrivals:1})
 assert.equal(s.people.length,8)
 assert.deepEqual(createIsland(structuredClone(s)).state.historia.rows.at(-1),s.historia.rows.at(-1))
})
test('Démographie · la dernière place revient à la naissance, le plafond est respecté',()=>{
 const g=village(),s=g.state
 s.populationLimit=7;g.tick(50)
 assert.deepEqual(s.historia.rows.at(-1).demography,{births:1,deaths:2,arrivals:0})
 assert.equal(s.people.length,7)
})
test('Démographie · pas d’arrivée supplémentaire si les réserves sont basses',()=>{
 const g=village(),s=g.state
 s.food=20;g.tick(50)
 assert.equal(s.historia.rows.at(-1).demography.arrivals,0)
})
test('Démographie · longévité individuelle et rythme lent conservés',()=>{
 const g=village(),s=g.state
 const [a,b]=s.people
 a.longevity=79;b.longevity=90
 g.tick(50,365)
 assert.equal(b.age,79);assert.equal(s.historia.rows.at(-1).demography.deaths,1)
 assert.equal(s.family[a.uid].died,g.day())
})
