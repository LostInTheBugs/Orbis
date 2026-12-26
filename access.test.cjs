const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const os=require('node:os')
const path=require('node:path')
const {once}=require('node:events')
const {access}=require('./access.cjs')
const {host}=require('./server.cjs')

function temp(t){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'orbis-accounts-'))
  t.after(()=>fs.rmSync(dir,{recursive:true}))
  return dir
}
const password='mot-de-passe-de-test'
test('Invitations uniques, révocation, échéance et identité du nœud',async t=>{
  const dir=temp(t)
  let time=0
  const store=access(dir,()=> 'private',()=>{},()=>time)
  const create=(name,invite)=>store.auth({action:'register',name,invite,password},'local',true)
  const invite=store.issue('player',1)
  assert.ok((await create('Alice','')).error)
  assert.ok(!store.revoke(invite.ticketId).error)
  assert.ok((await create('Alice',invite.code)).error)
  const old=store.issue('player',1)
  time+=3600000
  assert.ok((await create('Alice',old.code)).error)
  const single=store.issue('player',1)
  const pair=await Promise.all([create('Alice',single.code),create('Bert',single.code)])
  assert.equal(pair.filter(x=>x.token).length,1)
  const player=pair.find(x=>x.token)
  assert.equal(store.resolve(player.token,true).role,'player')
  time+=12*3600000
  assert.ok(!store.resolve(player.token,true))
  const raw=fs.readFileSync(path.join(dir,'accounts.json'),'utf8')
  for(const secret of [password,single.code,player.token])assert.ok(!raw.includes(secret))
  const next=access(dir,()=> 'private',()=>{})
  assert.equal(next.nodeId,store.nodeId)
  assert.equal(next.report().users[0].id,player.user.id)
  assert.ok((await next.auth({action:'login',name:player.user.name,password:password+'x'},'local',true)).error)
})

test('Autonome, privé et public · liste blanche, bannissement et hiérarchie',async t=>{
  let mode='public'
  const a=access(temp(t),()=>mode,()=>{})
  const auth=(name,action='register',local=false)=>a.auth({action,name,password,invite:action==='register'?a.issue('visitor',24).code:undefined},'local',local)
  const visitor=await auth('Rose')
  const mod=await auth('Hugo')
  const admin=await auth('Mina')
  assert.equal(visitor.user.role,'visitor')
  const change=(id,field,value)=>({id,field,value})
  a.change(null,change(admin.user.id,'role','admin'))
  const update=(who,...args)=>a.account(a.resolve(who.token,false),{action:'change',...change(...args)})
  assert.ok(!update(admin,mod.user.id,'role','moderator').error)
  assert.ok(update(mod,admin.user.id,'banned',true).error)
  assert.ok(update(mod,visitor.user.id,'role','player').error)
  assert.ok(update(admin,visitor.user.id,'role','admin').error)
  assert.ok(!update(mod,visitor.user.id,'banned',true).error)
  assert.ok(!a.resolve(visitor.token,false))
  assert.ok((await auth('Rose','login')).error)
  assert.ok(!update(mod,visitor.user.id,'banned',false).error)
  a.change(null,change(visitor.user.id,'allowed',false))
  mode='private'
  a.prune()
  assert.ok((await auth('Rose','login')).error)
  a.change(null,change(visitor.user.id,'allowed',true))
  const rose=await auth('Rose','login')
  assert.equal(a.resolve(rose.token,false).name,'Rose')
  mode='standalone'
  a.prune()
  assert.ok(!a.resolve(rose.token,false))
  assert.ok((await auth('Rose','login')).error)
  const local=await auth('Rose','login',true)
  assert.ok(local.token)
  assert.ok(!a.resolve(local.token,false))
  a.account(a.resolve(local.token,true),{action:'logout'})
  assert.ok(!a.resolve(local.token,true))
})

test('Le serveur refuse les constructions et la pause aux visiteurs',async t=>{
  const server=host({folder:temp(t),port:0})
  await once(server,'listening')
  try{
    const post=async(route,payload,token='')=>fetch(new URL(route,server.invite),{
      method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
      body:JSON.stringify(payload)})
    const admin=server.nexus.split('#')[1]
    const {link}=await (await post('/nexus',{action:'issue',role:'visitor',hours:1},admin)).json()
    const {token}=await (await post('/auth',{action:'register',name:'Rose',password,invite:link.split('#')[1]})).json()
    assert.equal((await post('/nexus',{action:'status'},token)).status,403)
    const result=await (await post('/sync',{actions:[{rate:0},{tool:1,x:225,y:185}]},token)).json()
    assert.equal(result.user.role,'visitor')
    assert.equal(result.state.wood,28)
    assert.equal(result.rate,1)
    assert.ok(result.error)
    const {access:report}=await (await post('/nexus',{action:'status'},admin)).json()
    assert.ok(report.log.some(e=>e.actor==='Rose'&&e.event==='Connexion'))
    assert.ok(!JSON.stringify(report).includes('"hash"'))
  }finally{await new Promise(resolve=>server.close(resolve))}
})
test('Migration 0.3 · conserver le village et les réglages, démarrer en privé',async t=>{
  const dir=temp(t)
  const {createIsland}=require('./engine.js')
  const island=createIsland()
  island.tick(.05)
  delete island.state.terra
  delete island.state.stone
  const oldConfig={name:'Les îles',capacity:8,persistent:false,interval:30}
  fs.writeFileSync(path.join(dir,'nexus.json'),JSON.stringify(oldConfig))
  fs.writeFileSync(path.join(dir,'village.json'),JSON.stringify({world:island.state,format:1,rate:2}))
  const server=host({folder:dir,port:0})
  await once(server,'listening')
  try{
    const response=await fetch(server.monde.split('#')[0],{method:'POST',
      headers:{'Content-Type':'application/json',Authorization:'Bearer '+server.monde.split('#')[1]},
      body:JSON.stringify({action:'status'})})
    const data=await response.json()
    assert.deepEqual(data.config,{...oldConfig,mode:'private'})
    assert.equal(data.release.protocol,4)
    assert.equal(data.rate,2)
    assert.deepEqual(data.world,{...JSON.parse(JSON.stringify(island.state)),stone:0})
    assert.equal(data.access.users.length,0)
  }finally{await new Promise(resolve=>server.close(resolve))}
})
