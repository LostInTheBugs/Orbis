const {test}=require('node:test')
const assert=require('node:assert/strict')
const {archipelago}=require('./archipelago.cjs')
const {viae}=require('./viae.cjs')
const {randomUUID}=require('node:crypto')
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
test('Colonia · colonie sur un récif étranger, emplacement conservé, famille, gouverneur, convoi et choix politique',async t=>{
 const folder=fs.mkdtempSync(path.join(os.tmpdir(),'orbis-colony-'))
 t.after(()=>fs.rmSync(folder,{recursive:true,force:true}))
 const user={name:'Ariane',id:randomUUID()},users=[user]
 const node=randomUUID(),remote=randomUUID()
 let sea=archipelago(null,users,true),stamp=1000
 const home=()=>sea.all[1]
 const ledger={rev:0}
 const ports=()=>[{port:remote+'/port',visit:true,opens:true},...sea.all.map(b=>({port:node+'/'+b.id,visit:true,pop:b.game.state.people.length,name:b.game.state.placeName}))]
 const config={folder,id:node,world:()=>remote,ports,online:()=>true,commit:()=>true,getSea:()=>sea,now:()=>stamp,ledger}
 const hub=viae({...config,id:remote})
 const client=viae({...config,send:a=>hub.receive(node,a)})
 const act=(op,params={})=>client.act(user,home(),{op,...params})
 const port=remote+'/reef'
 const g=home().game,uid=g.state.people[0].uid
 g.control(user.id,{op:'play',uid})
 g.state.people[0].bag={food:0,wood:2,stone:1}
 assert.ok((await act('depart',{uid,coins:0,port})).ok)
 assert.ok((await act('populate',{port})).error)
 stamp+=65000
 assert.ok((await act('settle',{title:'Le Levant'})).ok)
 const old=(await act('view')).ports.find(p=>p.port===port)
 assert.ok((await act('populate',{port})).ok)
 assert.ok((await act('populate',{port})).error)
 const map=await act('view'),now=map.ports.find(p=>p.port===port)
 assert.equal(now.village,true)
 assert.equal(now.x,old.x);assert.equal(now.y,old.y)
 assert.equal(map.ports.length,4)
 assert.equal(now.pop,8)
 const b=sea.all.at(-1),to=b.id,s=b.game.state
 assert.equal(map.colonies[0].families,4)
 const set=(kind,value)=>act('province',{to,kind,value})
 assert.ok((await set('governor',s.people[3].uid)).ok)
 assert.ok((await set('tax',60)).error)
 assert.ok((await set('tax',20)).ok)
 assert.ok((await set('convoy',true)).ok)
 assert.ok((await client.act({id:'stranger',name:'Anne'},home(),{op:'province',kind:'tax',value:0,to})).error)
 s.time=100;s.civitas.treasury=120;s.food=1;g.state.food=80
 const funds=()=>s.civitas.treasury+g.state.civitas.treasury+s.people.reduce((sum,p)=>sum+p.coins,0)
 const before=funds()
 sea.imperium.daily(b)
 const c=sea.imperium.state.colonies[to]
 assert.equal(c.paid+c.aid,20)
 assert.equal(funds(),before)
 assert.equal(g.state.food,64)
 sea.imperium.daily(b)
 assert.equal(g.state.food,64)
 sea=archipelago(sea.snapshot(),users,true)
 const copy=sea.find(to),data=sea.imperium.state.colonies[to]
 assert.equal(data.governor,s.people[3].uid)
 copy.game.state.time+=50;sea.imperium.daily(copy)
 assert.ok(copy.game.state.food>=17)
 assert.equal(data.convoy,undefined)
 copy.game.state.time=750;sea.imperium.daily(copy)
 assert.equal(data.request,true)
 assert.ok((await set('independence')).ok)
 assert.equal(data.parent,null)
 assert.equal(data.auto,false)
 assert.ok((await set('tax',10)).error)
})
test('Colonia · la carte du coordinateur reçoit le nouveau village du membre au prochain échange',async t=>{
 let time=100000
 const {federation}=require('./foedus.cjs')
 const user={name:'Alix',id:randomUUID()}
 function make(users){
  const folder=fs.mkdtempSync(path.join(os.tmpdir(),'orbis-coast-'))
  const sea=archipelago(null,users,true),id=randomUUID()
  const f=federation({folder,id,url:'https://'+id+'.example',getSea:()=>sea,active:()=>true,now:()=>time,
   summary:(b,preview)=>sea.describe(b,users,new Map(),preview),commit:()=>true,
   counts:()=>({players:0,population:sea.all.length*8,accounts:users.length,name:'Serveur',tick:1}),
   post:async(u,o)=>({ok:true,json:async()=>hub.f.receive(JSON.parse(o.body),o.headers.Authorization.slice(7))})})
  f.admin({action:'federate',enabled:true})
  t.after(()=>{f.close();fs.rmSync(folder,{recursive:true})})
  return {sea,id,f}
 }
 const hub=make([]),member=make([user])
 const {pair}=hub.f.admin({action:'permit',node:member.id})
 await member.f.admin({action:'join',link:pair})
 const home=member.sea.all[1],g=home.game,p=g.state.people[0],uid=p.uid
 const act=(op,params={})=>member.f.travel(user,home,{op,...params})
 const port=hub.id+'/reef'
 g.control(user.id,{op:'play',uid});p.bag={food:0,wood:2,stone:1}
 assert.ok((await act('depart',{uid,coins:0,port})).ok)
 time+=22000
 assert.ok((await act('settle',{title:'Le Passage'})).ok)
 assert.ok((await act('populate',{port})).ok)
 await member.f.pulse()
 await member.f.pulse()
 const map=await act('view')
 const dest=map.ports.find(row=>row.port===port)
 assert.ok(dest.village&&dest.visit&&dest.scene)
 assert.equal(dest.parent,member.id+'/'+home.id)
 assert.equal(dest.flag,map.ports.find(row=>row.port===map.origin).flag)
 assert.equal(dest.pop,8)
 assert.equal(map.ports.filter(row=>row.name==='Le Passage').length,1)
})
