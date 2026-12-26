const {test}=require('node:test')
const assert=require('node:assert/strict')
const {once}=require('node:events')
const fs=require('node:fs')
const path=require('node:path')
const {createIsland}=require('./engine.js')
const {host}=require('./server.cjs')

test('La simulation reprend après sauvegarde sans modifier son évolution',()=>{
  const a=createIsland()
  for(let i=0;i<800;i++) a.tick(.05)
  const b=createIsland(JSON.parse(JSON.stringify(a.state)))
  for(let i=0;i<6000;i++){
    a.tick(.05)
    b.tick(.05)
  }
  assert.equal(JSON.stringify(a.state),JSON.stringify(b.state))
  assert.equal(a.state.people.length,12)
})

test('Un seul achat pour deux demandes, validation et reprise sur disque',async t=>{
  const folder=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'orbis-'))
  let server
  async function start(){
    server=host({folder,port:0})
    await once(server,'listening')
  }
  const stop=()=>new Promise(resolve=>server.close(resolve))
  t.after(async()=>{
    if(server.listening)await stop()
    fs.rmSync(folder,{recursive:true})
  })
  await start()
  const post=async(route,body,token='')=>fetch(new URL(route,server.invite),{
    method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
    body:JSON.stringify(body)
  })
  const tokens={}
  for(const name of ['Alice','Marc']){
    const {link}=await (await post('/nexus',{action:'issue',role:'player',hours:1},server.nexus.split('#')[1])).json()
    const {token}=await (await post('/auth',{action:'register',name,password:'local-test-pass',invite:link.split('#')[1]})).json()
    tokens[name]=token
  }
  const sync=(actions=[],client='Alice',token=tokens[client])=>post('/sync',{actions},token)
  assert.equal((await sync([],'a','wrong')).status,403)
  for(const rate of [0,2,4]){
    const denied=await (await sync([{rate}])).json()
    assert.equal(denied.rate,1)
    assert.match(denied.error,/Nexus/)
  }
  await post('/monde',{action:'setRate',rate:0},server.monde.split('#')[1])
  const startState=await (await sync([{rate:1}])).json()
  assert.equal(startState.rate,0)
  const attempts=await Promise.all(['Alice','Marc'].map(async id=>(await sync([{tool:1,x:225,y:185}],id)).json()))
  assert.equal(attempts.filter(x=>x.error).length,1)
  const bad=await (await sync([{tool:99,x:0,y:0}])).json()
  assert.ok(bad.error)
  assert.equal(bad.players,2)
  assert.equal(bad.state.wood,startState.state.wood-12)
  const old=tokens.Alice
  await stop()
  await start()
  assert.equal((await sync([],'a',old)).status,403)
  tokens.Alice=(await (await post('/auth',{action:'login',name:'Alice',password:'local-test-pass'})).json()).token
  const restored=await (await sync()).json()
  assert.deepEqual(restored.state,bad.state)
  assert.equal(restored.rate,0)
})
