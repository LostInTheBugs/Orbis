const test=require('node:test')
const assert=require('node:assert/strict')
const {createIsland}=require('./engine.js')
const M=require('./mobilitas.js'),I=require('./industria.js'),A=require('./aqua.js')
function city(){
 const g=createIsland(),s=g.state
 s.objects=s.objects.filter(v=>!['Forêt','Rocher'].includes(v.type))
 s.aetas.age=5;s.wood=s.stone=200;s.food=400
 return {s,g}
}
const bus={op:'mobilitas',kind:'bus',x:215,y:180,x2:390,y2:180}
const direct=(a,b)=>[{x:b.x,y:b.y}]
test('Mobilitas · migration, âge, coût, voie protégée et retrait',()=>{
 const {s,g}=city()
 delete s.mobility
 const copy=createIsland(structuredClone(s))
 assert.deepEqual(copy.state.mobility.lines,[])
 M.init(s);s.aetas.age=3
 assert.ok(g.urban(bus))
 s.aetas.age=4
 for(const change of [{kind:'rail'},{kind:'__proto__'},{x2:'390'},{y2:1},{x2:217},{x2:590}])assert.ok(g.urban({...bus,...change}))
 assert.equal(s.stone,200)
 assert.equal(g.urban(bus),undefined)
 assert.deepEqual([s.wood,s.stone],[190,191])
 assert.ok(g.urban(bus))
 assert.match(g.act(6,{x:300,y:180}),/bus/)
 assert.equal(g.urban({...bus,kind:'remove'}),undefined)
 assert.equal(g.act(6,{x:300,y:180}),undefined)
})
test('Mobilitas · navette pleine, reprise en trajet et retour des voyageurs',()=>{
 const {s,g}=city()
 g.urban(bus)
 const l=s.mobility.lines[0]
 s.people=Array.from({length:13},(_,i)=>({uid:i+1,x:215,y:180,wait:0,path:[{x:390,y:180,via:l.id,from:0},{x:395,y:180}]}))
 const step=state=>{
  const frame=M.advance(state,.1,()=>null)
  for(const p of state.people)if(p.path[0]?.via)frame.ride(p)
 }
 for(let i=0;i<20;i++)step(s)
 assert.equal(l.passengers,12)
 assert.equal(s.people[12].transit,'wait')
 assert.ok(s.people[0].x>215&&s.people[0].x<390)
 const restored=JSON.parse(JSON.stringify(s))
 for(let i=0;i<140;i++)step(restored)
 assert.equal(restored.mobility.today.bus,13)
 assert.ok(restored.people.every(p=>p.x===390&&!p.path[0].via))
})
test('Mobilitas · les habitants rejoignent la gare et terminent à pied même après fermeture',()=>{
 const {s,g}=city()
 assert.equal(g.urban({...bus,kind:'rail'}),undefined)
 const p=s.people[0]
 Object.assign(p,{x:213,y:182,wait:0})
 p.path=M.route(s,p,{x:394,y:181},direct)
 assert.deepEqual(p.path.map(v=>v.via||0),[0,1,0])
 for(let i=0;i<12;i++)g.tick(.1)
 assert.equal(p.transit,'rail')
 const copy=createIsland(structuredClone(s)),v=copy.state.people[0]
 assert.equal(copy.urban({...bus,kind:'remove'}),undefined)
 assert.ok(v.path.every(q=>!q.via))
 assert.equal(v.transit,undefined)
 assert.deepEqual(v.path.at(-1),{x:394,y:181})
})
test('Mobilitas · embouteillage, feu, politique de circulation et pollution',()=>{
 const {s,g}=city()
 const h=g.houses()[0],lane={x:258,y:178,paved:true}
 for(const p of s.people)Object.assign(p,{x:258,y:178,age:30,wait:0,path:[{x:260,y:178,lane:true}]})
 const frame=M.advance(s,.1,()=>lane)
 const slow=frame.speed(s.people[0],lane)
 const before=A.analyse(s).lots[h.id].air
 for(const p of s.people)frame.speed(p,lane)
 assert.equal(s.mobility.today.slow,8)
 assert.ok(A.analyse(s).lots[h.id].air<before)
 assert.equal(g.urban({op:'mobilitas',kind:'signal',x:258,y:178}),undefined)
 assert.ok(M.advance(s,.1,()=>lane).speed(s.people[0],lane)>slow)
 assert.equal(s.people[0].transit,'car')
 assert.equal(g.urban({op:'mobilitas',kind:'policy',value:'public'}),undefined)
 M.advance(s,.1,()=>lane).speed(s.people[0],lane)
 assert.equal(s.people[0].transit,undefined)
 for(let i=0;i<33;i++)M.daily(s)
 assert.equal(s.mobility.history.length,30)
 assert.equal(M.air(s,h),0)
})
test('Mobilitas · itinéraire routier continu et repli en cas de coupure',()=>{
 const {s}=city()
 const p={uid:1,x:225,y:180,age:30},b={x:330,y:180}
 s.roads=Array.from({length:36},(_,i)=>({x:225+3*i,y:180,paved:true}))
 assert.ok(M.route(s,p,b,direct,()=>true).some(v=>v.lane))
 s.roads=s.roads.filter(o=>Math.abs(o.x-280)>6)
 assert.deepEqual(M.route(s,p,b,direct,()=>true),direct(p,b))
})
test('Mobilitas · deux matières premières au départ et à la réception sans duplication',()=>{
 const {s,g}=city(),p=s.people[0],source=s.objects.find(o=>o.type==='Champ')
 const dest=g.add('Boulangerie',302,160)
 const f=s.industry.firms[0]={cargo:0,cash:0,owner:p.uid}
 s.wheat=4;Object.assign(p,{factory:0,haul:true,x:source.x,y:source.y})
 assert.ok(I.dispatch(s,p,direct));assert.equal(s.wheat,2);assert.equal(f.picked,2)
 Object.assign(p,{x:dest.x,y:dest.y})
 assert.ok(I.dispatch(s,p,direct));assert.equal(f.input,2)
 assert.equal(s.mobility.today.freight,2)
 I.close(s,0,'test')
 assert.equal(s.wheat,4)
})
