const test=require('node:test')
const assert=require('node:assert/strict')
const {archipelago}=require('./archipelago.cjs')
const users=[{id:'one'},{id:'two'}]
function prepare(){
 const sea=archipelago(null,users,true)
 const [,a,b]=sea.all
 for(const t of [a,b]){
  Object.assign(t.game.state,{wood:60,stone:20})
  t.game.add('Port',48,152)
 }
 const m=sea.imperium
 return {sea,a,b,m}
}
const claim=(m,t,sector)=>m.order(t,{op:'claim',sector})
const withdraw=(m,t,sector)=>m.order(t,{op:'withdraw',sector})
test('Imperium II · coûts, portée, interdiction des doubles prises et continuité',()=>{
 const {a,b,m,sea}=prepare()
 const s=a.game.state
 for(const key of [null,{},'constructor','3:0','0:0','6:0','5:0','19:3'])assert.ok(claim(m,a,key))
 assert.ok(claim(m,sea.capital,'1:0'))
 assert.equal(m.report(a).borders.cells.length,18)
 assert.equal(claim(m,a,'2:1'),undefined)
 assert.ok(claim(m,a,'2:1'))
 assert.ok(claim(m,b,'2:1'))
 assert.ok(withdraw(m,b,'2:1'))
 assert.ok(claim(m,a,'1:0'))
 assert.equal(claim(m,a,'1:1'),undefined)
 assert.match(withdraw(m,a,'2:1'),/large/)
 assert.deepEqual([s.wood,s.stone],[48,16])
 assert.equal(withdraw(m,a,'1:1'),undefined)
 assert.equal(withdraw(m,a,'2:1'),undefined)
 assert.deepEqual([s.wood,s.stone],[48,16])
 assert.equal(m.report().borders.sectors,0)
})
test('Imperium II · le littoral étranger demande un accord, une rupture préserve les droits acquis',()=>{
 const {a,b,m}=prepare()
 assert.equal(claim(m,a,'2:1'),undefined)
 assert.match(claim(m,a,'1:2'),/pacte/)
 a.game.add('Ambassade',60,50)
 assert.equal(m.order(a,{op:'propose',to:b.id,kind:'peace'}),undefined)
 assert.match(claim(m,a,'1:2'),/pacte/)
 assert.equal(m.order(b,{op:'accept',to:a.id,kind:'peace'}),undefined)
 assert.equal(claim(m,a,'1:2'),undefined)
 m.order(b,{op:'break',to:a.id,kind:'peace'})
 assert.equal(m.report(b).borders.cells.find(c=>c.key==='1:2').owner,a.id)
 assert.ok(claim(m,b,'1:2'))
 assert.equal(withdraw(m,a,'1:2'),undefined)
 assert.equal(claim(m,b,'1:2'),undefined)
})
test('Imperium II · revenus uniques par jour, pause, port, plafond et sauvegarde',()=>{
 const {sea,a,m}=prepare()
 const s=a.game.state
 for(const key of ['4:0','3:1','2:0','3:-1','2:1','4:-1'])assert.equal(claim(m,a,key),undefined)
 assert.ok(claim(m,a,'5:0'))
 const row=m.report(a).borders
 assert.deepEqual(row.income,{food:4,wood:2,stone:2})
 const stocks=()=>[s.food,s.wood,s.stone]
 const before=stocks()
 m.daily(a);m.daily(a)
 assert.deepEqual(stocks(),before.map((n,i)=>n+[4,2,2][i]))
 const restored=archipelago(JSON.parse(JSON.stringify(sea.snapshot())),users,true)
 const copy=restored.byOwner('one')
 restored.imperium.daily(copy)
 assert.equal(copy.game.state.wood,s.wood)
 assert.deepEqual(restored.imperium.report(copy).borders,row)
 const rules=m.state.rules,opt=m.report().borders.options
 for(const players of [-1,19,1.5,'5'])assert.ok(m.configure({...rules,war:true},{...opt,players}))
 assert.equal(rules.war,false)
 assert.equal(m.configure(rules,{...opt,enabled:false}),undefined)
 const after=stocks()
 s.time+=50;m.daily(a)
 assert.ok(withdraw(m,a,'4:0'))
 assert.deepEqual(stocks(),after)
 assert.equal(m.configure(rules,{...opt,players:0}),undefined)
 s.objects=s.objects.filter(o=>o.type!=='Port')
 s.time+=50;m.daily(a)
 assert.deepEqual(stocks(),after)
 assert.equal(m.report(a).borders.count,6)
 assert.equal(withdraw(m,a,'4:0'),undefined)
 assert.match(claim(m,a,'4:0'),/Plafond/)
})
test('Imperium II · migration depuis Terra II et expansion PNJ sur autorisation',()=>{
 const {sea}=prepare()
 const saved=sea.snapshot()
 delete saved.imperium.borders
 const world=archipelago(saved,users,true),m=world.imperium
 assert.equal(m.report().borders.sectors,0)
 world.mundus.create()
 const n=world.all.at(-1),s=n.game.state
 if(!s.objects.some(o=>o.type==='Port'))n.game.add('Port',20,30)
 Object.assign(s,{wood:100,stone:80,time:450})
 m.daily(n)
 assert.equal(m.report(n).borders.count,0)
 m.configure(m.state.rules,{enabled:true,automatic:true,npc:1,players:0})
 for(let i=0;i<2;i++){s.time+=250;m.daily(n)}
 assert.equal(m.report(n).borders.count,1)
})
