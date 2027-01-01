const test=require('node:test')
const assert=require('node:assert/strict')
const {archipelago}=require('./archipelago.cjs')
const users=['one','two','three'].map(id=>({id}))
function setup(){
 const sea=archipelago(null,users,true)
 const [,a,b,c]=sea.all,m=sea.imperium
 for(const t of [a,b,c]){
  t.game.add('Ambassade',85,124)
  t.game.add('Caserne',210,132)
  Object.assign(t.game.state,{food:100,wood:50})
 }
 const info=t=>m.report(t).league
 const go=(t,kind,params={})=>m.order(t,{op:'league',kind,group:info(t).own?.id,...params})
 const join=t=>assert.equal(go(t,'answer',{token:info(t).incoming.id,yes:true}),undefined)
 const vote=(t,yes=true)=>assert.equal(go(t,'vote',{token:info(t).own.vote.id,yes}),undefined)
 const propose=(type,t)=>assert.equal(go(a,'propose',{type,to:t?.id}),undefined)
 assert.equal(go(a,'found',{to:b.id}),undefined)
 return {sea,m,a,b,c,info,go,join,vote,propose}
}
test('Foedus II · invitation personnelle, refus et expiration',()=>{
 const {a,b,c,info,go}=setup()
 const token=info(b).incoming.id
 assert.ok(go(c,'answer',{token,yes:true}))
 assert.ok(go(c,'found',{to:b.id}))
 assert.equal(go(b,'answer',{token,yes:false}),undefined)
 assert.ok(!info(a).own)
 assert.equal(go(b,'found',{to:a.id}),undefined)
 b.game.day=()=>6
 assert.ok(!info(a).incoming)
 assert.ok(!info(b).own)
})
test('Foedus II · voix unique, majorité, invitation puis adhésion volontaire',()=>{
 const {a,b,c,info,go,join,vote,propose}=setup()
 join(b);propose('invite',c)
 const token=info(a).own.vote.id
 assert.ok(go(a,'vote',{yes:true,token}))
 assert.ok(go(c,'vote',{yes:true,token,group:info(a).own.id}))
 vote(b)
 assert.equal(info(a).own.members.length,2)
 join(c)
 propose('trade')
 assert.ok(go(b,'vote',{yes:true,token}))
 vote(b)
 assert.equal(info(c).own.trade,true)
 propose('trade')
 vote(c,false);vote(b,false)
 assert.equal(info(c).own.trade,true)
 assert.equal(go(c,'leave'),undefined)
 assert.equal(go(b,'leave'),undefined)
 assert.ok(!info(a).own)
})
test('Foedus II · unanimité, atomicité et absence de double versement',()=>{
 const {a,b,c,go,join,vote,propose,info}=setup()
 join(b);propose('invite',c);vote(b);join(c)
 propose('aid',b);vote(b);vote(c,false)
 assert.equal(a.game.state.wood,50)
 propose('aid',b);vote(c);c.game.state.wood=1;vote(b)
 assert.equal(a.game.state.wood,50)
 c.game.state.wood=50;propose('aid',b);vote(c)
 const token=info(a).own.vote.id
 vote(b)
 assert.ok(go(b,'vote',{yes:true,token}))
 assert.deepEqual([a,b,c].map(t=>t.game.state.wood),[46,58,46])
})
test('Foedus II · pactes effectifs, suspension et reprise de sauvegarde',()=>{
 const {a,b,c,m,sea,info,join,vote,propose}=setup()
 join(b);propose('defense');vote(b)
 assert.equal(info(a).support,false)
 assert.equal(m.order(b,{op:'recruit',uid:b.game.state.people[0].uid}),undefined)
 assert.equal(info(a).support,true)
 propose('trade');vote(b)
 const time=t=>{const cargo={start:5,end:105};m.voyage(a,t,cargo);return cargo.end}
 assert.equal(time(b),85);assert.equal(time(c),105)
 assert.equal(m.configure(m.state.rules,undefined,undefined,false),undefined)
 assert.equal(time(b),105);assert.equal(info(a).support,false)
 m.configure(m.state.rules,undefined,undefined,true)
 propose('aid',a)
 const restored=archipelago(sea.snapshot(),users,true)
 const view=restored.imperium.report(restored.find(a.id)).league
 assert.equal(view.own.vote.type,'aid')
 assert.equal(view.own.trade,true)
 assert.equal(view.support,true)
})
test('Foedus II · fin de scrutin et annulation lors du départ',()=>{
 const {a,b,c,go,join,vote,propose,info}=setup()
 join(b);propose('invite',c);vote(b);join(c)
 propose('trade')
 a.game.day=()=>6
 assert.ok(!info(b).own.vote)
 propose('aid',b)
 go(c,'leave')
 assert.ok(!info(b).own.vote)
 assert.equal(info(b).own.members.length,2)
})
