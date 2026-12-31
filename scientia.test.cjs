const test=require('node:test')
const assert=require('node:assert/strict')
const {createIsland}=require('./engine.js')
const School=require('./scientia.js'),Market=require('./mercatura.js'),Care=require('./sanitas.js'),Power=require('./energia.js')
const {validOrder}=require('./passage.cjs')
function city(){
 const g=createIsland(),s=g.state
 s.objects=s.objects.filter(v=>v.type==='Maison'||v.type==='Moulin')
 s.aetas.age=5;s.wood=s.stone=200;s.food=400
 s.people.forEach(p=>Object.assign(p,{age:30,education:0,health:100}))
 return {s,g}
}
test('Scientia · reprise sans perte et validation des projets côté moteur',()=>{
 const {s}=city()
 s.people[0].education=82;delete s.scientia
 const g=createIsland(structuredClone(s)),w=g.state
 assert.equal(w.people[0].education,82)
 assert.equal(w.scientia.focus,'auto')
 const build=kind=>g.urban({op:'scientia',kind,x:295,y:172})
 assert.ok(build('lab'));assert.ok(build('__proto__'))
 assert.ok(g.urban({op:'scientia',kind:'focus',value:'constructor'}))
 g.add('Université',335,222)
 w.aetas.age=4;assert.ok(build('lab'))
 w.aetas.age=5;assert.equal(build('lab'),undefined);assert.ok(build('lab'))
 assert.deepEqual([w.wood,w.stone],[182,192])
})
test('Scientia · priorité aux enfants, places limitées, distance et rotation',()=>{
 const {g,s}=city()
 g.add('École',280,175)
 const far=g.add('Maison',550,180)
 const [teacher,pupil]=s.people
 teacher.degree='teaching';teacher.education=100
 s.people=[teacher,...Array.from({length:28},(_,i)=>({...pupil,uid:20+i,age:8,education:55})),{...pupil,home:far.id,uid:90,age:8}]
 School.daily(s)
 assert.equal(s.scientia.history[0].seats,24)
 assert.equal(s.people.filter(p=>p.campus).length,24)
 assert.equal(s.people[1].education,63)
 assert.equal(s.people.at(-1).education,0)
 const waiting=s.people.slice(1,-1).filter(p=>!p.campus)
 s.time+=50;School.daily(s)
 assert.ok(waiting.every(p=>p.campus))
 assert.equal(s.people.at(-1).education,0)
})
test('Scientia · choix de filière, six cours, diplôme, métier et retraite',()=>{
 const {g,s}=city(),p=s.people[1],events=[]
 g.add('Université',284,188);g.add('Hôpital',340,182)
 const focus=value=>g.urban({op:'scientia',kind:'focus',value})
 s.people[0].degree='teaching';s.people[0].education=100
 p.education=60;focus('medicine')
 const next=()=>{School.daily(s,undefined,(v,event)=>{if(v===p)events.push(event)});School.daily(s);s.time+=50}
 next();focus('engineering')
 for(let i=0;i<4;i++)next()
 assert.equal(p.credits,5);assert.equal(p.course,'medicine')
 next();assert.equal(p.degree,'medicine');assert.equal(p.credits,undefined)
 next();assert.equal(p.post,'medicine');assert.equal(Care.hospitals(s)[0].beds,18)
 Market.employ(s,7)
 assert.ok(Market.wage(s,p)>=7)
 assert.ok(!p.service)
 assert.ok(School.visit(s,p,(a,b)=>[{x:b.x,y:b.y}]))
 p.age=65;next()
 assert.equal(p.post,undefined);assert.equal(p.degree,'medicine')
 assert.deepEqual(events,['enrol','diploma','appointment','retirement'])
})
test('Scientia · recherche alimentée, rendement réduit et outillage',()=>{
 const {g,s}=city()
 g.add('Laboratoire',300,170)
 for(const p of s.people.slice(0,2))Object.assign(p,{degree:'research',education:100})
 s.people[2].degree='engineering';s.people[2].education=100
 const start=s.aetas.points,tools=s.tools
 School.daily(s);assert.equal(s.aetas.points,start+8);assert.equal(s.tools,tools+1)
 s.time=600;s.energy.start=1
 Power.daily(s);School.daily(s);assert.equal(s.aetas.points,start+10)
 assert.equal(s.scientia.history.at(-1).points,2)
})
test('Scientia · classes sociales, salaire, archive et bilan sans double comptage',()=>{
 const {s}=city(),[p,q]=s.people
 Object.assign(p,{coins:4,degree:'teaching',education:100,salary:7})
 q.coins=100
 for(let i=0;i<32;i++){
  s.time+=50;School.daily(s)
  if(i===31){p.coins=25;q.coins=3}
  School.report(s,Market.standing);School.report(s,Market.standing)
 }
 assert.equal(s.scientia.history.length,30)
 const r=s.scientia.history.at(-1)
 assert.deepEqual([r.up,r.down,r.pay],[1,1,7])
})
test('Scientia · validation du cursus fédéré et anciens dossiers',()=>{
 const person={name:'Alix',age:26,job:'Artisan',skill:1,coins:7,dream:1,traits:['Prudence','Curiosité','Ambition'],health:100,energy:50,hunger:0,joy:83}
 const valid=extra=>validOrder({from:'a',to:'b',kind:'move',seq:1,person:{...person,...extra}})
 assert.ok(valid({}));assert.ok(valid({education:78,course:'teaching',credits:3}))
 assert.ok(valid({education:100,degree:'medicine'}))
 for(const fields of [{education:101},{education:0,degree:'teaching'},{education:100,course:'teaching',credits:6},{education:100,degree:'constructor'},{education:100,degree:'medicine',course:'engineering',credits:1}])assert.ok(!valid(fields))
})
