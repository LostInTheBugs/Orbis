const test=require('node:test')
const assert=require('node:assert/strict')
const {createIsland}=require('./engine.js')
const {metropolis}=require('./bench-magna.cjs')
const Aetas=require('./aetas.js'),Urban=require('./urbanus.js')
test('Magna · prérequis, quatre branches et effets cumulés',()=>{
 const g=createIsland(),s=g.state
 s.aetas.points=900
 assert.match(g.research('Agronomie'),/Empire/)
 s.aetas.age=5
 assert.match(g.research('Agronomie'),/Sylviculture/)
 for(const t of Aetas.techs)assert.equal(g.research(t.name),undefined)
 assert.equal(s.aetas.known.length,20)
 for(const name of ['Port','Comptoir','Puits','Phare','Pépinière'])g.add(name,150,150)
 s.people[0].health=80
 const {wood,civitas:{treasury},aetas:{points}}=s
 Aetas.daily(s)
 assert.equal(s.people[0].health,82)
 assert.equal(s.civitas.treasury,treasury+5)
 assert.equal(s.aetas.points,points+4)
 assert.equal(s.wood,wood+8)
})
test('Magna · affectations, coûts et recensements',()=>{
 const g=createIsland(),s=g.state,p=s.people[0]
 const action={op:'zone',id:p.home,value:'industrial'}
 assert.ok(g.urban(action))
 s.aetas.age=2;p.age=24
 const {wood,stone}=s
 assert.equal(g.urban(action),undefined)
 assert.ok(g.urban(action))
 assert.equal(s.wood,wood-4)
 Urban.daily(s)
 assert.equal(s.stone,stone+1)
 g.add('Marché',160,160)
 assert.equal(g.urban({...action,value:'commercial'}),undefined)
 const before=s.civitas.treasury
 Urban.daily(s)
 assert.equal(s.civitas.treasury,before+1)
 for(let i=1;i<=200;i++)Urban.census(s,i)
 Urban.census(s,200)
 assert.equal(s.urban.census.length,180)
 assert.equal(s.urban.census[0].day,21)
})
test('Magna · mille habitants, retours réservés et compatibilité',()=>{
 const g=metropolis(1000),s=g.state
 assert.equal(s.terra.layout,'magna')
 assert.equal(g.capacity(),1000)
 s.reserved=2
 assert.equal(g.capacity(),998)
 const legacy=createIsland().state
 delete legacy.populationLimit
 delete legacy.urban.census
 assert.equal(createIsland(legacy).state.populationLimit,360)
 assert.deepEqual(legacy.urban.census,[])
})
