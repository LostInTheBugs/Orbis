const test=require('node:test')
const assert=require('node:assert/strict')
const {createIsland}=require('./engine.js')
const M=require('./mercatura.js')
const {metropolis}=require('./bench-magna.cjs')
test('Societas · emplois, fiscalité et priorité aux chômeurs',()=>{
 const g=metropolis(360),s=g.state
 s.people.forEach(v=>v.age=25)
 s.civitas.active='works'
 g.tick(.05,365,12)
 const row=s.market.labour[0],idle=s.people.filter(p=>p.unemployed)
 assert.ok(idle.length>0)
 assert.equal(row.idle,idle.length)
 assert.equal(row.workers+row.idle,360)
 assert.equal(row.groups.reduce((x,y)=>x+y),360)
 assert.ok(idle.every(v=>!v.salary&&!v.tax&&!v.rent))
 M.employ(s,53)
 assert.ok(idle.every(v=>!v.unemployed))
 const jobs=M.employ(s,54)
 s.urban.zones[g.houses()[0].id]='industrial'
 assert.equal(M.employ(s,55),jobs+6)
})
test('Societas · conservation des pièces, exemptions et seuil de six pièces',()=>{
 const g=createIsland(),s=g.state,h=g.houses()[0]
 s.aetas.age=2
 const [owner,a,b,c,d,e,f,k]=s.people
 for(const p of s.people){p.home=h.id;p.coins=12;p.moved=9}
 s.market.owners[h.id]=owner.uid
 for(const type of ['École','Parc'])g.add(type,h.x,h.y)
 b.coins=7;c.unemployed=1;d.age=15;e.lease={house:h.id,until:12};k.voyaging=true
 const total=()=>s.people.reduce((a,p)=>a+p.coins,0),before=total()
 assert.equal(M.housing(s,10,10,id=>id===f.uid).rents,3)
 assert.equal(a.rent,2);assert.equal(b.coins,6)
 assert.equal(owner.received,3)
 assert.equal(total(),before)
 assert.ok([c,d,e,f,k].every(v=>v.rent===0))
})
test('Societas · mobilité des couples, places libres et protection des familles',()=>{
 const g=createIsland(),s=g.state,[a,b,c]=g.houses()
 s.aetas.age=2;s.urban.zones[a.id]='industrial'
 const [p,q,kid]=s.people
 for(const v of s.people){v.home=c.id;v.age=23}
 p.partner=q.uid;q.partner=p.uid;p.home=q.home=a.id
 kid.age=5;s.family[kid.uid].parents=[q.uid]
 const moves=()=>M.housing(s,10,10,()=>false).moves
 assert.equal(moves(),0)
 kid.age=18
 assert.equal(M.housing(s,10,1,()=>false).moves,0)
 assert.equal(moves(),1)
 assert.equal(p.home,b.id);assert.equal(q.home,b.id)
 assert.equal(p.moved,10)
})
test('Societas · reprise des anciennes parties et historique de trente jours',()=>{
 const g=createIsland(),s=g.state
 assert.equal(s.market.labour,undefined)
 for(let i=0;i<32;i++)M.daily(s,i+1)
 assert.equal(s.market.labour.length,30)
 assert.equal(s.market.labour[0].idle,0)
 assert.deepEqual(createIsland(structuredClone(s)).state.market.labour,s.market.labour)
 assert.deepEqual([5,6,24,25,74,75].map(coins=>M.standing({coins})),[0,1,1,2,2,3])
})
