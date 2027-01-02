const {createIsland}=require('./engine.js')
const assert=require('node:assert/strict')
const test=require('node:test')
const create={op:'createHero',name:'Ariane',color:1,hat:2,hair:0,job:'Pêcheur'}
function setup(){
 const g=createIsland(),s=g.state
 assert.equal(g.control('a',create),undefined)
 const p=s.people.at(-1),a=p.adventure
 const act=(op,params={})=>g.control('a',{op,uid:p.uid,...params},'Alex')
 return {g,s,p,a,act}
}
test('Persona II · arrivée contrôlée et identité persistante',()=>{
 const g=createIsland(),s=g.state
 for(const extra of [{name:'<a>'},{hat:3},{job:'Chef'},{color:-1},{name:s.people[0].name}])assert.ok(g.control('a',{...create,...extra}))
 s.populationLimit=8
 assert.ok(g.control('a',create))
 s.populationLimit=360;s.food=27
 assert.ok(g.control('a',create))
 assert.equal(s.people.length,8);s.food=28
 assert.equal(g.control('a',create),undefined)
 assert.equal(s.food,16)
 g.release('a')
 assert.ok(g.control('a',{...create,name:'Lune'}))
 const p=createIsland(structuredClone(s)).state.people.at(-1)
 assert.equal(p.name,'Ariane')
 assert.equal(s.family[p.uid].name,p.name)
 assert.equal(p.age,18);assert.equal(p.look.hat,2)
})
test('Persona II · savoir-faire propre à chaque métier, salaire et épargne',()=>{
 const {g,s,p,a,act}=setup()
 p.coins=30;p.skill=9
 assert.equal(act('lesson'),undefined);assert.equal(p.skill,11)
 assert.ok(act('lesson'))
 assert.equal(act('profession',{job:'Mineur'}),undefined)
 assert.equal(p.skill,0);assert.equal(p.coins,25);assert.equal(s.civitas.treasury,5)
 assert.ok(act('profession',{job:'Pêcheur'}))
 assert.ok(act('saving',{percent:101}))
 assert.equal(act('saving',{percent:90}),undefined)
 g.add('Banque',260,195)
 g.tick(51)
 assert.ok(p.salary>0);assert.equal(a.ledger[0].salary,p.salary)
 assert.ok(p.savings>0&&p.savings<=p.coins)
 assert.equal(act('profession',{job:'Pêcheur'}),undefined)
 assert.equal(p.skill,11)
})
test('Persona II · logement, prix imposé et bail protégé',()=>{
 const {p,s,act}=setup()
 p.coins=90
 const house=p.home
 assert.equal(act('rent',{house}),undefined)
 assert.equal(p.lease.until,8);assert.ok(act('rent',{house}))
 assert.ok(act('buyHouse',{house,price:0}));assert.equal(p.coins,87)
 const price=require('./aqua.js').price(s,house)
 assert.equal(act('buyHouse',{house,price}),undefined)
 assert.equal(p.deed,house);assert.equal(p.lease,undefined)
 assert.equal(s.market.owners[house],p.uid)
 assert.equal(p.coins+s.civitas.treasury,90)
})
test('Persona II · livraison au voisin en personne, gain unique',()=>{
 const {g,p,s,a,act}=setup()
 const q=require('./career.js').request(s,p,g.day())
 const v=s.people.find(v=>v.uid===q.uid)
 assert.ok(act('errand',{target:q.uid,day:1,good:'argent'}))
 assert.equal(act('errand',{target:q.uid,day:1,good:q.good}),undefined)
 p.bag[q.good]=1
 assert.ok(act('assist'))
 p.x=v.x;p.y=v.y
 assert.equal(act('walk',{talk:v.uid}),undefined)
 g.tick(.1)
 const before=s[q.good],bond=p.bonds[v.uid]||0
 assert.equal(act('assist'),undefined)
 assert.equal(p.bag[q.good],0);assert.equal(s[q.good],before+1)
 assert.equal(p.bonds[v.uid],bond+12);assert.equal(v.bonds[p.uid],bond+12)
 assert.equal(a.rep,3);assert.ok(act('assist'))
 assert.ok(act('errand',{target:q.uid,day:1,good:q.good}))
})
test('Persona II · candidature, scrutin unique et fin de campagne',()=>{
 const {g,s,p,a,act}=setup()
 assert.ok(act('stand',{law:'care'}));a.rep=8
 assert.ok(act('stand',{law:'invalid'}))
 assert.equal(act('stand',{law:'care'}),undefined)
 assert.ok(g.candidates().some(v=>v.uid===p.uid&&v.law==='care'))
 assert.equal(act('rally',{law:'care'}),undefined)
 assert.equal(act('ballot',{candidate:p.uid}),undefined)
 assert.ok(g.vote(s.people[0],p.uid,'Alex'))
 assert.ok(act('ballot',{candidate:p.uid}))
 g.tick(50);g.tick(50)
 assert.ok(s.civitas.election.results.some(r=>r.id===p.uid&&r.votes>0))
 assert.equal(s.civitas.politics.declared,undefined)
})
test('Persona II · contrôle requis, personnalisation et prénom définitif',()=>{
 const g=createIsland(),p=g.state.people[0]
 assert.ok(g.control('b',{op:'customize',uid:p.uid,name:'Luciole'}))
 g.control('a',{op:'play',uid:p.uid})
 const style={...create,op:'customize',uid:p.uid}
 assert.ok(g.control('b',style))
 assert.equal(g.control('a',style),undefined)
 assert.ok(g.control('a',{...style,name:'Esme'}))
 assert.equal(g.control('a',{...style,hat:0}),undefined)
 assert.equal(g.state.family[p.uid].name,'Ariane')
})
