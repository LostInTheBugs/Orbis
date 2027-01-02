const {test}=require('node:test')
const assert=require('node:assert/strict')
const H=require('./hospitium.js'),E=require('./emporium.js')
const {createIsland}=require('./engine.js')
function setup(){
 const g=createIsland(),s=g.state,[p,q]=s.people
 const site=g.add('Auberge',316,206).id,steps=[g.add('Musée',310,195).id,g.add('Marché',330,187).id]
 const cmd=(v,op,a={})=>g.control(v.name,{uid:v.uid,op,...a})
 for(const v of [p,q]){assert.equal(cmd(v,'play'),undefined);v.coins=100}
 const act=(kind,a={},v=p)=>cmd(v,'inn',{kind,site,inn:s.inns?.[site]?.id,...a})
 assert.equal(act('open'),undefined)
 const b=s.inns[site],route={name:'Les Arts',steps}
 assert.equal(act('route',route),undefined)
 const walk=id=>{
  assert.equal(cmd(q,'walk',{site:id}),undefined)
  for(let i=0;i<400&&g.persona(q.name).goal;i++)g.tick(.05)
  assert.equal(g.persona(q.name).inside,id)
 }
 return {s,g,p,q,site,steps,b,route,act,walk}
}
test('Peregrinatio · seuls les hôteliers publient des étapes uniques et accessibles',()=>{
 const {s,q,b,steps,route,act}=setup()
 assert.ok(act('route',route,q))
 for(const ids of [[steps[0]],steps.concat(steps),[steps[1],0],['1','2'],[s.people[0].home,steps[0]],[steps[0],null]])assert.ok(act('route',{...route,steps:ids}))
 assert.ok(act('route',{...route,name:'<nom>'}))
 assert.equal(b.route.version,1)
 assert.ok(act('start',{version:0},q))
 s.objects=s.objects.filter(o=>o.id!==steps[1])
 assert.ok(act('start',{version:1},q))
})
test('Peregrinatio · ordre des visites, édition concurrente, sauvegarde et carnet',()=>{
 const {s,q,steps,act,walk}=setup()
 assert.equal(act('start',{version:1},q),undefined)
 assert.ok(act('start',{version:1},q))
 walk(steps[1]);assert.equal(q.tour.done,0)
 walk(steps[0]);assert.equal(q.tour.done,1)
 assert.equal(act('route',{steps:[...steps].reverse(),name:'Les Halles'}),undefined)
 const restored=createIsland(structuredClone(s))
 assert.deepEqual(restored.state.people[1].tour,q.tour)
 walk(steps[1]);assert.ok(!q.tour)
 assert.equal(q.passport[0].name,'Les Arts')
 assert.ok(q.passport[0].stops.every(x=>x.day===1))
 assert.equal(act('start',{version:2},q),undefined)
 assert.equal(act('cancelTour',{},q),undefined)
 assert.equal(q.passport.length,1);assert.ok(!q.tour)
})
test('Peregrinatio · guide exclusif, trajet complet, pourboire unique et expiration',()=>{
 const {s,g,b,p,act}=setup()
 const guide=s.people.find(v=>E.eligible(s,v)&&!g.controlled(v.uid))
 const money=guide.coins
 assert.equal(act('hire',{role:'guide',target:guide.uid}),undefined)
 assert.equal(guide.coins,money+6)
 assert.ok(act('hire',{role:'maid',target:guide.uid}))
 g.add('Port',314,181)
 const other=createIsland();other.add('Port',314,181)
 g.welcome([{state:other.state,name:'Vallon'}])
 const v=s.travellers[0],coins=p.coins
 assert.equal(v.tour.guide,guide.name)
 for(let i=0;i<330;i++)g.tick(.05)
 assert.equal(v.toured,true);assert.equal(b.tours,1);assert.equal(b.tips,3)
 assert.equal(p.coins,coins+3);assert.equal(b.excursions[0].origin,'Vallon')
 for(let i=0;i<3;i++)g.tick(50)
 assert.ok(!b.guide&&!b.guided)
 assert.equal(b.tours,1)
})
