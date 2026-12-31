const test=require('node:test')
const assert=require('node:assert/strict')
const {archipelago}=require('./archipelago.cjs')
const {createIsland}=require('./engine')
const A=require('./aetas'),R=require('./religio')
test('Mundus · plafonds croisés, création, sauvegarde et levée sans régression',()=>{
 const a=archipelago(null,[{id:'p'}],true),m=a.mundus
 const progression={all:{age:3,population:11,research:2},players:{age:1,population:9,research:0},npc:{age:0,population:8}}
 assert.equal(m.configure({...m.state.rules,progression}),undefined)
 const g=a.byOwner('p').game,s=g.state
 assert.equal(g.capacity(),9)
 s.people.push(...structuredClone(s.people));s.time=5000
 A.advance(s);assert.equal(s.aetas.age,1)
 s.aetas.points=200;assert.match(g.research('Semis'),/Plafond/)
 assert.equal(m.create(),undefined)
 const n=a.all.at(-1).game
 assert.equal(n.state.aetas.age,0);assert.equal(n.capacity(),8);assert.equal(n.state.aetas.caps.research,2)
 a.provision({id:'new'});assert.equal(a.byOwner('new').game.capacity(),9)
 s.people.length=8
 const b=archipelago(a.snapshot(),[],true)
 assert.deepEqual(b.byOwner('p').game.state.aetas.caps,progression.players)
 assert.ok(m.configure({...m.state.rules,progression:{...progression,all:{age:6}}}))
 assert.equal(m.configure({...m.state.rules,progression:{all:{age:0},players:{},npc:{}}}),undefined)
 assert.equal(s.aetas.age,1);assert.equal(s.populationLimit,360)
 assert.equal(m.configure({...m.state.rules,progression:{all:{},players:{},npc:{}}}),undefined)
 assert.equal(s.aetas.caps,undefined);assert.equal(g.research('Semis'),undefined)
 assert.equal(m.configure({...m.state.rules,progression:{all:{research:0},players:{},npc:{}}}),undefined)
 assert.ok(A.knows(s,'Semis'))
})
function village(){
 const g=createIsland(),s=g.state
 s.aetas.age=3;s.wood=300;s.stone=150;s.civitas.treasury=60
 s.objects=s.objects.filter(v=>v.type==='Maison')
 g.add('École',350,185)
 R.daily(s)
 return {s,g,k:s.religio.origin}
}
test('Religio · naissance, fête unique, laïcité, métiers et agrandissement',()=>{
 const {s,g,k}=village()
 assert.ok(R.valid(k));assert.ok(s.people.some(p=>p.faith===null))
 const action=(kind,value)=>g.urban({op:'sanitas',kind,value})
 const build={op:'sanitas',kind:'temple',x:295,y:172,faith:k}
 assert.ok(g.urban({...build,faith:'constructor'}))
 assert.equal(g.urban(build),undefined)
 assert.ok(action('belief','invalid'))
 assert.equal(action('belief','secular'),undefined)
 assert.ok(action('rite',k))
 assert.equal(action('belief','open'),undefined)
 assert.equal(action('rite',k),undefined);assert.ok(action('rite',k))
 assert.equal(s.civitas.treasury,50)
 for(let i=0;i<60;i++){s.time+=50;R.daily(s)}
 assert.equal(R.rank(R.sites(s)[0]),3)
 assert.ok(s.people.some(p=>p.spiritual==='Philosophe'))
 assert.ok(s.people.some(p=>p.spiritual==='Prêtre'))
 assert.equal(s.religio.history.length,30)
 assert.deepEqual(createIsland(structuredClone(s)).state.religio,s.religio)
})
test('Religio · ports, découverte, pèlerinage limité et non répété',()=>{
 const a=village(),b=village()
 const k=R.kinds.find(k=>k!==a.k)
 b.s.religio.origin=k
 b.s.people.forEach(p=>p.faith=k)
 const t={game:b.g}
 a.g.add('Port',100,180);b.g.add('Port',125,180)
 R.exchange(a.s,[t]);assert.ok(a.s.religio.known.includes(k))
 assert.equal(a.g.urban({op:'sanitas',kind:'temple',faith:k,x:295,y:172}),undefined)
 a.s.time+=50;R.daily(a.s);R.exchange(a.s,[t]);R.exchange(a.s,[t])
 assert.equal(a.s.religio.history.at(-1).pilgrims,2)
 assert.equal(b.s.people.length,8)
})
