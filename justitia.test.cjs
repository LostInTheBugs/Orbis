const test=require('node:test')
const assert=require('node:assert/strict')
const {createIsland}=require('./engine')
const J=require('./justitia'),H=require('./sanitas'),M=require('./mercatura')
const env={direct:(a,b)=>[{x:b.x,y:b.y}],walk:()=>true}
const next=s=>{s.time+=50;J.daily(s,()=>false,()=>{})}
function city(){
 const g=createIsland(),s=g.state
 s.aetas.age=4;s.objects=s.objects.filter(o=>o.type==='Maison')
 s.wood=s.stone=200;s.time=100
 s.people.forEach(p=>Object.assign(p,{coins:7,age:30,joy:80,health:100}))
 const home=s.objects[0];s.urban.zones[home.id]='commercial'
 return {g,s,home}
}
test('Justitia · migration, âge, construction et code pénal',()=>{
 const {s}=city()
 delete s.justice
 const g=createIsland(s)
 const plan=kind=>g.urban({op:'sanitas',kind,x:295,y:172})
 const code=value=>g.urban({op:'sanitas',kind:'penal',value})
 assert.equal(s.justice.code,'balance')
 s.aetas.age=2;assert.ok(plan('court'));assert.ok(code('repair'))
 s.aetas.age=3;assert.ok(plan('jail'));assert.equal(plan('court'),undefined)
 assert.equal(code('strict'),undefined);assert.ok(code('__proto__'))
 assert.deepEqual([s.wood,s.stone],[180,190])
})
test('Justitia · la patrouille ouvre un dossier, la loi reste celle des faits, peine et réinsertion',()=>{
 const {g,s}=city()
 g.add('Commissariat',320,160);g.add('Tribunal',320,190);g.add('Prison',350,185)
 J.order(s,{value:'strict'})
 H.daily(s,env);H.advance(s,10)
 const f=s.justice.cases[0],p=s.people.find(v=>v.uid===f.uid)
 assert.equal(f.status,'Interpellation');assert.equal(p.record,undefined)
 J.order(s,{value:'repair'})
 next(s)
 assert.equal(f.days,2);assert.equal(p.coins,2);assert.equal(s.civitas.treasury,5)
 assert.equal(p.record.length,1);assert.equal(M.wage(s,p),0)
 assert.ok(g.control('test',{op:'play',uid:p.uid}))
 const w=createIsland(structuredClone(s)).state,v=w.people.find(x=>x.uid===p.uid)
 next(w);assert.ok(v.custody);next(w);assert.ok(!v.custody&&v.rehab)
 next(w);next(w);next(w);assert.equal(v.rehab,undefined)
 assert.equal(v.record.length,1);assert.equal(w.civitas.treasury,5)
})
test('Justitia · affaire en attente, relaxe et absence de casier',()=>{
 const {s,g,home}=city()
 const id=J.open(s,home)
 J.investigate(s,id,7)
 const f=s.justice.cases[0]
 assert.equal(f.zone,'commercial')
 next(s);assert.equal(f.status,'En attente du tribunal')
 const court=g.add('Tribunal',310,180)
 s.energy.off=[court.id];next(s);assert.equal(f.closed,undefined)
 s.energy.off=[];next(s)
 assert.equal(f.status,'Relaxe')
 assert.notEqual(f.judge,f.lawyer);assert.ok(s.people.every(p=>!p.record))
})
test('Justitia · tension sociale, intervention tardive, corruption et scrutin avancé',()=>{
 const {s,g,home}=city()
 s.time=150
 assert.equal(J.report(s,[home],s.people,env),undefined)
 s.people.forEach(p=>p.joy=15)
 const {id}=J.report(s,[home],s.people,env)
 J.investigate(s,id,9);assert.ok(s.justice.cases[0].closed)
 const c=s.civitas;c.chief=s.people[0].uid;c.trust=45;c.treasury=60;c.next=20
 s.time=500;g.add('Tribunal',310,180)
 const affair=J.report(s,[home],s.people,env)
 assert.equal(c.trust,37);J.investigate(s,affair.id,2)
 next(s);J.summary(s)
 assert.equal(c.next,13);assert.equal(c.trust,25)
 assert.equal(s.people[0].record[0].type,'Corruption')
 for(let i=0;i<32;i++){next(s);J.summary(s)}
 assert.equal(s.justice.history.length,30);assert.equal(s.justice.cases.length,0)
})
