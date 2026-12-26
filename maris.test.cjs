const {test}=require('node:test')
const assert=require('node:assert/strict')
const {createIsland}=require('./engine.js')
const {archipelago}=require('./archipelago.cjs')
const M=require('./maris.js')
function plot(g,index){
 for(let y=28;y<345;y+=4)for(let x=14;x<625;x+=4)if(M.site(g.state,M.plans[index],{x,y},g))return {x,y}
 assert.fail('Aucun terrain disponible')
}
function progress(g){
 const s=g.state
 s.wood=300;s.stone=100;s.food=300
 assert.equal(g.act(1,{x:225,y:185}),undefined)
 for(let i=0;i<4050;i++)g.tick(.1)
 for(let i=0;i<3;i++)assert.equal(g.act(i+7,plot(g,i)),undefined)
}
test('Population et ancienneté, coût unique, prérequis, sauvegarde et démolition',()=>{
 const g=createIsland(),s=g.state
 assert.deepEqual(s.maris.plans,[])
 assert.match(g.act(7,{x:300,y:150}),/10 habitants/)
 const p=plot(g,0)
 s.time=110
 M.tick(s,true)
 assert.equal(s.maris.plans.length,0)
 s.time=0
 s.people.push({...s.people[0]},{...s.people[1]})
 M.tick(s,true)
 assert.equal(s.maris.plans.length,0)
 s.time=100
 M.tick(s,true)
 assert.deepEqual(s.maris.plans,['Port'])
 s.people.splice(8)
 const b=createIsland(structuredClone(s))
 const stock=b.state.wood
 assert.ok(b.act(7,{x:320,y:180}))
 assert.equal(b.state.wood,stock)
 assert.equal(b.act(7,p),undefined)
 assert.equal(b.state.wood,stock-14)
 assert.ok(b.act(7,p))
 assert.equal(b.state.wood,stock-14)
 const a=createIsland()
 progress(a)
 assert.ok(a.act(6,M.find(a.state,'Port')))
 assert.equal(M.duration(a.state),20)
 assert.equal(a.explore(),undefined)
 assert.ok(a.explore())
 const saved=createIsland(structuredClone(a.state))
 for(let i=0;i<205;i++)saved.tick(.1)
 assert.equal(saved.state.maris.routes,1)
 assert.equal(saved.state.maris.expedition,null)
})
test('Accord bilatéral, transport, commerce et exploration',()=>{
 const players=[{id:'a',name:'Aude'},{id:'b',name:'Marc'}]
 let sea=archipelago(null,players,true)
 let [a,b]=sea.all.slice(1)
 for(const t of [a,b])progress(t.game)
 assert.equal(sea.discover(a),undefined)
 const ally={command:'ally',to:b.id}
 assert.equal(sea.commerce(a,ally),undefined)
 const id=sea.report(b,players).offers[0].id
 assert.ok(sea.commerce(a,{command:'accept',id}))
 assert.equal(sea.commerce(b,{command:'accept',id}),undefined)
 assert.ok(sea.report(a,players).partners.find(p=>p.id===b.id).allied)
 const x=a.game.state,y=b.game.state
 const initial=[x.wood,x.food,y.wood,y.food]
 assert.ok(sea.commerce(a,{command:'trade',to:b.id,give:'wood',take:'invalid'}))
 assert.equal(sea.commerce(a,{command:'trade',to:b.id,give:'wood',take:'food'}),undefined)
 assert.deepEqual([x.wood,x.food,y.wood,y.food],initial)
 const offer=sea.report(b,players).offers[0]
 y.food=0
 assert.ok(sea.commerce(b,{command:'accept',id:offer.id}))
 assert.equal(x.wood,initial[0])
 y.food=initial[3]
 assert.equal(sea.commerce(b,{command:'accept',id:offer.id}),undefined)
 assert.ok(sea.commerce(b,{command:'accept',id:offer.id}))
 assert.deepEqual([x.wood,x.food,y.wood,y.food],[initial[0]-6,initial[1],initial[2],initial[3]-8])
 assert.equal(x.maris.cargo[0].end-x.time,10)
 sea=archipelago(structuredClone(sea.snapshot()),players,true)
 ;[a,b]=sea.all.slice(1)
 for(const t of [a,b]){
   const s=t.game.state
   s.time+=11
   M.tick(s,false,t.game.record)
   assert.equal(s.maris.cargo.length,0)
 }
 assert.equal(a.game.state.food,initial[1]+8)
 assert.equal(b.game.state.wood,initial[2]+6)
 a.game.explore()
 a.game.state.time+=21
 M.tick(a.game.state,false,a.game.record)
 assert.equal(sea.discover(a).game.state.people.length,0)
 assert.equal(sea.discover(b),undefined)
 assert.equal(sea.commerce(a,{command:'leave',to:b.id}),undefined)
 assert.equal(sea.snapshot().pacts.length,0)
})
test('Le serveur vérifie le palier, les droits et la découverte du récif',async t=>{
 const fs=require('node:fs'),path=require('node:path')
 const {host}=require('./server.cjs')
 const folder=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'orbis-maris-'))
 const auth=require('./access.cjs').access(folder,()=> 'public',()=>{},Date.now,true)
 const credentials={name:'Alma',password:'essai-local-12345'}
 await auth.auth({...credentials,action:'register',invite:auth.issue('player',1).code},'local',false)
 const sea=archipelago(null,auth.report().users,true)
 const home=sea.all[1],g=home.game
 progress(g)
 g.explore()
 g.state.time=g.state.maris.expedition.end-.1
 const store=require('./nexus.cjs').storage(folder)
 store.configure({...store.config,mode:'public'})
 store.save({format:3,...sea.snapshot()})
 const server=host({folder,port:0,publicOrigin:'https://isles.example'})
 await require('node:events').once(server,'listening')
 t.after(async()=>{await new Promise(r=>server.close(r));fs.rmSync(folder,{recursive:true})})
 const post=(route,body,token)=>fetch('http://127.0.0.1:'+server.address().port+route,{
   method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(body)})
 const {token}=await (await post('/auth',{...credentials,action:'login'})).json()
 const sync=async opts=>(await post('/sync',{actions:[],...opts},token)).json()
 const first=await sync({marine:true})
 assert.equal(first.maritime.partners[0].id,'port')
 await new Promise(resolve=>setTimeout(resolve,300))
 const chart=await sync({chart:true})
 assert.ok(chart.chart.some(t=>t.id==='reef'))
 const visit=await sync({isle:'reef',actions:[{command:'explore'}]})
 assert.ok(visit.error)
 assert.equal(visit.state.people.length,0)
 const trade=await sync({actions:[{command:'trade',to:'port',give:'food',take:'wood'}]})
 assert.ok(!trade.error)
 assert.equal(trade.state.maris.cargo[0].kind,'wood')
})
