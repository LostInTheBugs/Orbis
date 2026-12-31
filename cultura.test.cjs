const test=require('node:test')
const assert=require('node:assert/strict')
const {createIsland}=require('./engine.js')
const C=require('./cultura.js')
const {connect}=require('./mundus.cjs')
function city(){
 const g=createIsland(),s=g.state
 s.objects=s.objects.filter(v=>v.type==='Maison'||v.type==='Moulin')
 s.aetas.age=5;s.wood=s.stone=200;s.food=400;s.civitas.treasury=60
 s.people.forEach(p=>Object.assign(p,{age:30,health:100}))
 return g
}
test('Cultura · sauvegarde antérieure, terrain, âge, coûts et fête unique',()=>{
 const old=city().state
 delete old.culture
 const g=createIsland(old),s=g.state
 assert.deepEqual(s.culture.history,[])
 const a={op:'cultura',kind:'Théâtre',x:274,y:122}
 s.aetas.age=2
 assert.match(g.urban(a),/Âge/)
 s.aetas.age=3
 assert.ok(g.urban({...a,x:NaN}))
 assert.ok(g.urban({...a,kind:'constructor'}))
 assert.equal(g.urban(a),undefined)
 assert.ok(g.urban(a))
 assert.equal(s.wood,182);assert.equal(s.stone,194)
 const e={op:'cultura',kind:'event',value:'festival'}
 assert.ok(g.urban({...e,value:'cup'}))
 s.energy.off=[s.objects.at(-1).id]
 assert.ok(g.urban(e))
 s.energy.off=[]
 assert.equal(g.urban(e),undefined)
 const copy=createIsland(structuredClone(s))
 assert.ok(copy.urban(e));assert.equal(copy.state.civitas.treasury,46)
 assert.equal(copy.state.culture.scores.Arts,12)
})
test('Cultura · métier, trajet, repas à l’arrivée et historique borné',()=>{
 const g=city(),s=g.state,o=g.add('Restaurant',270,120),p=s.people[1]
 C.daily(s,uid=>uid===p.uid)
 assert.ok(s.people.find(v=>v.artist==='Chef de cuisine'&&v.venue===o.id))
 assert.ok(C.visit(s,p,'leisure',()=>[o]))
 const row=s.culture.history.at(-1)
 assert.equal(row.visits,0)
 p.x=o.x;p.y=o.y;C.arrive(s,p)
 assert.equal(s.food,399);assert.equal(row.visits,1)
 assert.equal(C.visit(s,p,'leisure',()=>[o]),false)
 for(let i=0;i<32;i++){s.time+=50;C.daily(s)}
 assert.equal(s.culture.history.length,30)
})
test('Cultura · ports, accords commerciaux, lits et versement unique sans migration',()=>{
 const [a,b]=['a','b'].map(id=>({id,game:city(),rate:1}))
 const s=a.game.state,d=b.game.state
 const world=connect(null,{all:[a,b],enabled:true,pacts:[],offers:[]})
 a.game.add('Port',100,180);a.game.add('Hôtel',250,150)
 for(let i=0;i<13;i++)a.game.add('Monument',160+i*20,180)
 d.people=Array.from({length:80},()=>({}))
 C.daily(s)
 world.state.options.a={trade:true}
 world.daily(a)
 assert.equal(s.civitas.treasury,60)
 b.game.add('Port',150,150)
 s.time+=50;C.daily(s);world.daily(a)
 assert.equal(s.civitas.treasury,60)
 world.state.options.b={trade:true}
 s.time+=50;C.daily(s);world.daily(a);world.daily(a)
 assert.equal(s.culture.history.at(-1).tourists,12)
 assert.equal(s.civitas.treasury,96);assert.equal(d.people.length,80)
})
