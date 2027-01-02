const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {once}=require('node:events')
const {host}=require('./server.cjs')
const {archipelago}=require('./archipelago.cjs')
const {access}=require('./access.cjs')
const {storage}=require('./nexus.cjs')
const {federation}=require('./foedus.cjs')
const {randomUUID}=require('node:crypto')
function temp(t){
 const folder=fs.mkdtempSync(path.join(os.tmpdir(),'orbis-foedus-'))
 t.after(()=>fs.rmSync(folder,{recursive:true,force:true}))
 return folder
}
function prepare(sea){
 const t=sea.all[1],s=t.game.state
 t.game.add('Chantier naval',20,30)
 s.wood=120;s.food=120
 sea.mundus.policy(t,{trade:true,migration:true})
 return t
}
test('Foedus · deux serveurs HTTP, coupure après livraison, reprise, refus et rôles',async t=>{
 const original=global.fetch
 let broken=false,drop=false
 const nodes=[]
 t.mock.method(global,'fetch',async(u,o)=>{
  if(u!=='https://cap.example/foedus')return original(u,o)
  if(broken)throw Error('offline')
  const result=await original(nodes[0].url+'/foedus',o)
  if(drop){await result.text();throw Error('lost response')}
  return result
 })
 async function start(n){
  n.server=host({folder:n.folder,port:0,publicOrigin:n.origin})
  await once(n.server,'listening')
  n.url='http://127.0.0.1:'+n.server.address().port
 }
 const stop=n=>new Promise(r=>n.server.close(r))
 for(const name of ['cap','nord']){
  const folder=temp(t),a=access(folder,()=> 'public',()=>{},Date.now,true)
  const credentials={name,password:'test-server-orbis'}
  await a.auth({action:'register',...credentials,invite:a.issue('player',1).code},'local',false)
  const sea=archipelago(null,a.report().users,true),home=prepare(sea)
  const store=storage(folder)
  store.configure({...store.config,mode:'public',persistent:false})
  store.save({format:3,...sea.snapshot()})
  const n={folder,origin:'https://'+name+'.example',isle:home.id,id:a.nodeId}
  nodes.push(n)
  await start(n)
  n.post=(route,body,token)=>fetch(n.url+'/'+route,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(body)})
  n.manage=async(action,options={},route='nexus')=>{
   const token=fs.readFileSync(path.join(folder,route+'.key'),'utf8').trim()
   const r=await n.post(route,{action,...options},token)
   return r.ok?r.json():r.status
  }
  n.login=async()=>{n.token=(await (await n.post('auth',{action:'login',...credentials})).json()).token}
  n.sync=async(...actions)=>(await n.post('sync',{actions,chart:true},n.token)).json()
  await n.login()
  assert.equal(await n.manage('federate',{enabled:true}),403)
  await n.manage('federate',{enabled:true},'monde')
 }
 try{
  const [cap,north]=nodes
  const ceiling={isle:cap.isle,limit:1000}
  const policy={isle:cap.isle,base:8,saving:3,enabled:false}
  assert.equal(await cap.manage('bankPolicy',policy),403)
  assert.equal((await cap.manage('bankPolicy',policy,'monde')).world.bank.base,8)
  assert.ok((await cap.manage('bankPolicy',{...policy,base:1},'monde')).error)
  assert.equal((await cap.manage('status',policy,'monde')).world.bank.enabled,false)
  assert.equal((await cap.manage('status',{},'monde')).world.bank.base,6)
  assert.equal(await cap.manage('populationLimit',ceiling),403)
  assert.equal((await cap.manage('populationLimit',ceiling,'monde')).world.populationLimit,1000)
  await cap.manage('populationLimit',{...ceiling,limit:1001},'monde')
  assert.equal((await cap.manage('status',ceiling,'monde')).world.populationLimit,1000)
  assert.equal((await cap.post('foedus',{},'wrong')).status,403)
  assert.equal(await cap.manage('permit',{node:north.id},'monde'),403)
  const {pair}=await cap.manage('permit',{node:north.id})
  assert.ok(pair)
  assert.ok((await north.manage('join',{link:pair.replace('https','http')})).error)
  const joined=await north.manage('join',{link:pair})
  assert.equal(joined.federation.world,cap.id)
  assert.equal(joined.federation.nodes.length,2)
  assert.equal(joined.metrics.now.members,2)
  assert.equal(joined.metrics.now.fedPopulation,32)
  assert.equal(joined.federation.nodes[1].port.shore.length,720)
  assert.equal(joined.federation.nodes[1].islands[0].shore.length,720)
  assert.equal(joined.metrics.now.fedCoins,0)
  assert.ok(!JSON.stringify(await cap.manage('status')).includes(pair.split('.').at(-1)))
  const say=(n,text,channel='world')=>n.post('account',{action:'chat',text,channel},n.token).then(r=>r.json())
  const thread=(n,channel='world')=>n.post('sync',{actions:[],chat:{channel}},n.token).then(r=>r.json()).then(r=>r.chat.rows)
  await north.sync()
  assert.ok((await say(cap,'Bienvenue')).ok)
  assert.ok((await say(north,'Salut depuis le nord')).ok)
  assert.ok((await say(north,'Local','island')).ok)
  await north.server.syncFederation()
  const social=await (await cap.post('account',{action:'social',op:'view'},cap.token)).json()
  assert.ok(social.remote.some(r=>r.id===north.id&&r.players.some(([name])=>name==='nord')))
  const voyage=(n,op,params={})=>n.post('account',{action:'viae',op,...params},n.token).then(r=>r.json())
  const map=await voyage(north,'view')
  assert.ok(map.ports.some(p=>p.port===cap.id+'/port'&&p.visit))
  assert.equal(map.ports.filter(p=>p.port.endsWith('/reef')).length,2)
  assert.equal(await cap.manage('rename',{title:'Levant'}),403)
  assert.equal((await cap.manage('rename',{title:'Levant'},'monde')).world.placeName,'Levant')
  assert.ok((await voyage(north,'rename',{title:'Cap Nord'})).ok)
  assert.equal((await north.sync()).territory.name,'Cap Nord')
  assert.ok((await voyage(north,'message',{to:cap.id+'/cap',text:'Sur le quai'})).ok)
  assert.equal((await voyage(cap,'view')).letters[0].text,'Sur le quai')
  assert.ok((await voyage(cap,'found',{title:'Corsaires'})).ok)
  const club=(await voyage(north,'view')).clubs[0]
  assert.ok((await voyage(north,'join',{club:club.id})).ok)
  assert.equal((await voyage(cap,'view')).clubs[0].members.length,2)
  const received=await thread(cap)
  assert.deepEqual(received.map(v=>v.text),['Bienvenue','Salut depuis le nord'])
  assert.equal(received[1].node,north.id)
  assert.equal(received[1].erase,false)
  assert.equal((await thread(cap,'island')).length,0)
  assert.equal((await thread(north)).length,2)
  const remove=async n=>(await n.post('account',{action:'chat',channel:'world',remove:received[1].key,node:north.id},n.token)).json()
  assert.ok((await remove(cap)).error)
  assert.ok((await remove(north)).ok)
  await north.server.syncFederation()
  assert.equal((await thread(cap)).length,1)
  assert.ok((await say(north,'a'.repeat(241))).error)
  for(let i=0;i<3;i++)assert.ok((await say(north,'ligne '+i)).ok)
  assert.ok((await say(north,'limite')).error)
  const config={auto:false,accept:false,backup:false,maintenance:false}
  assert.equal(await cap.manage('custos',config,'monde'),403)
  await north.manage('custos',{...config,accept:true,backup:true,exportCopy:true})
  const archive=path.join(cap.folder,'custos-member-'+north.id+'.gz')
  assert.equal(await cap.manage('receiveCopy',{node:north.id,enabled:true},'monde'),403)
  await north.server.syncFederation()
  assert.equal(fs.existsSync(archive),false)
  await cap.manage('receiveCopy',{node:north.id,enabled:true})
  for(let i=0;i<5&&!fs.existsSync(archive);i++)await north.server.syncFederation()
  const back=require('./custos.cjs').decode(fs.readFileSync(archive),north.id)
  assert.equal(back.data.islands[0].id,north.isle)
  assert.equal(back.data.users,undefined)
  await cap.manage('receiveCopy',{node:north.id,enabled:false})
  await north.server.syncFederation()
  assert.equal(fs.existsSync(path.join(north.folder,'custos-replica.gz')),false)
  await cap.manage('custos',{...config,auto:true,maintenance:true})
  await cap.manage('replicate',{node:north.id,enabled:true})
  await cap.manage('campaign',{enabled:true})
  await north.server.syncFederation()
  const replica=fs.readFileSync(path.join(north.folder,'custos-replica.gz'))
  const copy=require('./custos.cjs').decode(replica,cap.id)
  assert.equal(copy.data.islands[0].id,cap.isle)
  assert.equal(copy.data.users,undefined)
  assert.equal((await north.manage('status')).custos.campaign.version,require('./version.json').version)
  await north.server.syncFederation()
  const request=cap.manage('issue',{role:'player',hours:1})
  await new Promise(resolve=>setTimeout(resolve,150))
  await north.server.syncFederation()
  const ticket=await request
  assert.ok(ticket.link.startsWith('https://nord.example/coop#'))
  const registered=await (await north.post('auth',{action:'register',name:'Nacre',password:'nouveau-test-orbis',invite:ticket.link.split('#')[1]})).json()
  assert.ok(registered.token)
  assert.equal((await north.manage('status')).metrics.now.islands,3)
  assert.equal((await cap.manage('status')).metrics.now.islands,2)
  assert.ok((await cap.manage('issue',{role:'visitor',hours:1})).link.startsWith('https://cap.example/'))
  const trade={command:'passage',kind:'swap',give:'wood',take:'food',node:cap.id,to:cap.isle}
  const x=await north.sync(trade)
  assert.equal(x.state.wood,114)
  assert.ok((await north.sync(trade)).error)
  broken=true
  await north.server.syncFederation()
  assert.equal((await cap.sync()).state.wood,120)
  broken=false;drop=true
  await north.server.syncFederation()
  assert.equal((await cap.sync()).state.wood,126)
  await stop(north);await stop(cap)
  await start(cap);await start(north)
  await cap.login();await north.login()
  drop=false
  await north.server.syncFederation()
  assert.equal((await cap.sync()).state.wood,126)
  const y=await north.sync()
  assert.equal(y.state.food,128)
  assert.equal(y.federation.pending,0)
  assert.equal((await north.manage('status')).custos.flows.length,1)
  await cap.sync({command:'autonomy',trade:false,migration:true})
  await north.sync(trade)
  await north.server.syncFederation()
  assert.equal((await north.sync()).state.wood,114)
  await cap.manage('block',{node:north.id,blocked:true})
  assert.ok((await north.server.syncFederation()).error)
  const renewal=await cap.manage('rotate',{node:north.id})
  assert.notEqual(renewal.pair,pair)
  assert.ok((await north.server.syncFederation()).error)
  assert.equal((await north.manage('join',{link:renewal.pair})).federation.world,cap.id)
  const uid=(await north.sync()).state.people.find(p=>p.age>=18).uid
  const play={command:'persona',op:'play',uid}
  assert.equal((await north.sync(play)).persona.uid,uid)
  drop=true
  assert.ok((await voyage(north,'depart',{uid,coins:0,port:cap.id+'/port'})).error)
  drop=false
  await stop(north);await start(north);await north.login()
  await north.server.syncFederation()
  assert.equal((await voyage(north,'view')).trip.port,cap.id+'/port')
  assert.ok((await north.sync(play)).error)
  assert.ok((await voyage(north,'return')).sailing)
 }finally{for(const n of nodes)if(n.server.listening)await stop(n)}
})
test('Relais entre membres · migration volontaire, conservation et détection de panne',async t=>{
 let time=100000
 const make=()=>{
  const sea=archipelago(null,[{id:randomUUID()}],true),home=prepare(sea)
  const id=randomUUID(),url='https://'+id+'.example'
  const f=federation({folder:temp(t),id,url,getSea:()=>sea,summary:()=>({name:'Île'}),active:()=>true,now:()=>time,
   commit:()=>true,counts:()=>({players:0,population:10,accounts:1,name:'Serveur',tick:1}),
   post:async(u,o)=>({ok:true,json:async()=>hub.f.receive(JSON.parse(o.body),o.headers.Authorization.slice(7))})})
  f.admin({action:'federate',enabled:true})
  t.after(()=>f.close())
  return {sea,home,id,f}
 }
 const hub=make(),a=make(),b=make()
 for(const n of [a,b]){
  const {pair}=hub.f.admin({action:'permit',node:n.id})
  await n.f.admin({action:'join',link:pair})
 }
 await a.f.pulse()
 const g=a.home.game,s=g.state
 const pact={kind:'pact',node:b.id,to:b.home.id}
 assert.match(a.f.queue(a.home,pact),/ambassades/)
 for(const n of [a,b]){n.home.game.add('Ambassade',18,18);await n.f.pulse()}
 await a.f.pulse()
 assert.equal(a.f.queue(a.home,pact),undefined)
 await a.f.pulse();await b.f.pulse()
 assert.equal(b.f.report(true,b.home).nodes.find(n=>n.id===a.id).islands[0].incoming,true)
 assert.equal(b.f.queue(b.home,{kind:'pact',node:a.id,to:a.home.id}),undefined)
 await b.f.pulse();await a.f.pulse()
 const treasury=n=>n.home.game.state.civitas.treasury
 const initial=[treasury(a),treasury(b)]
 assert.equal(a.f.queue(a.home,{...pact,kind:'swap',give:'wood',take:'food'}),undefined)
 for(let i=0;i<6;i++){await a.f.pulse();await b.f.pulse()}
 assert.deepEqual([treasury(a),treasury(b)],initial.map(x=>x+2))
 assert.equal(a.f.queue(a.home,{...pact,kind:'withdraw'}),undefined)
 const port=hub.sea.capital.game.state
 const before=port.civitas.treasury
 const visit={kind:'visit',node:hub.id,to:'port'}
 s.civitas.treasury=2
 assert.match(a.f.queue(a.home,visit),/3 pièces/)
 s.civitas.treasury=6
 assert.equal(a.f.queue(a.home,visit),undefined)
 for(let i=0;i<5;i++)await a.f.pulse()
 assert.equal(port.civitas.treasury,before+3)
 assert.equal(port.market.guests,1)
 assert.equal(s.civitas.treasury,3)
 assert.equal(a.f.queue(a.home,visit),undefined)
 hub.sea.capital.rate=0
 for(let i=0;i<5;i++)await a.f.pulse()
 assert.equal(s.civitas.treasury,3)
 assert.equal(port.market.guests,1)
 for(let i=0;i<8;i++){g.govern();for(let j=0;j<100;j++)g.tick(.5)}
 const p=s.people.at(-1)
 p.age=20;p.job='Artisan';p.joy=50;p.coins=21;p.education=100;p.degree='research'
 // Les autres adultes peuvent aussi être volontaires sur certaines îles.
 a.home.residents=new Set(s.people.filter(v=>v!==p).map(v=>v.uid))
 const start=s.people.length
 assert.equal(a.f.queue(a.home,{kind:'move',node:b.id,to:b.home.id}),undefined)
 for(let i=0;i<6;i++){await a.f.pulse();await b.f.pulse()}
 assert.equal(s.people.length,start-1)
 assert.equal(a.f.report().pending,0)
 assert.equal(b.home.game.state.people.length,9)
 assert.equal(b.home.game.state.people.at(-1).coins,21)
 assert.equal(b.home.game.state.people.at(-1).degree,'research')
 assert.equal(b.home.game.state.people.at(-1).education,100)
 assert.equal(b.home.game.state.people.at(-1).name,p.name)
 assert.equal(s.reserved,0)
 assert.equal(hub.f.report().nodes[1].clock,'classic')
 assert.equal(hub.f.report().nodes[1].years,1)
 time+=36000
 assert.ok(!hub.f.report().nodes[1].online)
})
