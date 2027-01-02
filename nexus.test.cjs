const {test}=require('node:test')
const assert=require('node:assert/strict')
const {once}=require('node:events')
const fs=require('node:fs')
const path=require('node:path')
const {host}=require('./server.cjs')
const {compare,storage}=require('./nexus.cjs')

function temp(t){
  const folder=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'orbis-tests-'))
  t.after(()=>fs.rmSync(folder,{recursive:true}))
  return folder
}

test('Comparaison numérique et compatibilité des versions',()=>{
  const latest={version:'0.52.0',protocol:4,saveFormat:3}
  assert.deepEqual(compare(latest),{version:'0.52.0',newer:true,compatible:true})
  assert.equal(compare({...latest,version:'0.2.9'}).newer,false)
  assert.equal(compare({...latest,protocol:5}).compatible,false)
  assert.throws(()=>compare({version:'latest'}))
})

test('Seules les archives automatiques sont limitées à 24',t=>{
  const store=storage(temp(t))
  const id=store.archive({},'manuel')
  for(let i=0;i<27;i++)store.archive({},'auto')
  assert.equal(store.list().length,25)
  assert.ok(store.list().includes(id))
  assert.throws(()=>store.read('../village.json'))
})

test('Administration locale, persistance, archivage et restauration',async t=>{
  const folder=temp(t)
  let server
  async function start(){
    server=host({folder,port:0})
    await once(server,'listening')
  }
  const stop=()=>new Promise(resolve=>server.close(resolve))
  await start()
  const send=(route,body,link=server.nexus)=>fetch(new URL(route,server.nexus),{
    method:'POST',headers:{Authorization:'Bearer '+link.split('#')[1],'Content-Type':'application/json'},
    body:JSON.stringify(body)
  })
  const admin=async(action,options={})=>{
    const route=action==='config'?'nexus':'monde'
    return (await send('/'+route,{action,...options},server[route])).json()
  }
  async function play(client,actions=[]){
    const {link}=await admin('issue',{role:'player',hours:24})
    const {token}=await (await send('/auth',{action:'register',name:'Nom'+client,password:'pass-test-only',invite:link.split('#')[1]},server.invite)).json()
    return (await send('/sync',{actions},'#'+token)).json()
  }
  try{
    assert.equal((await send('/nexus',{action:'status'},server.invite)).status,403)
    const oldAdmin=server.nexus
    const base=await admin('status')
    assert.deepEqual(storage(folder).saved.world.terra,base.world.terra)
    assert.ok((await admin('generate',{terra:base.world.terra})).error)
    const config={...base.config,capacity:1,name:'La Forêt',interval:15}
    assert.ok((await admin('config',{config:{...config,capacity:17}})).error)
    assert.deepEqual((await admin('config',{config})).config,config)
    const id=(await admin('backup')).archives[0]
    await admin('setRate',{rate:0})
    const after=await play('a',[{tool:1,x:225,y:185}])
    assert.equal(after.state.wood,base.world.wood-12)
    assert.ok((await play('b')).full)
    assert.ok((await admin('restore',{id})).error)
    assert.ok((await admin('generate',{terra:base.world.terra,confirm:true})).error)
    await stop()
    await start()
    assert.equal((await send('/nexus',{action:'status'},oldAdmin)).status,403)
    assert.deepEqual((await admin('status')).config,config)
    const manual=storage(folder).archive({world:{},rate:1},'manuel')
    assert.ok((await admin('restore',{id:manual})).error)
    assert.equal((await admin('status')).world.wood,after.state.wood)
    const restored=await admin('restore',{id})
    assert.deepEqual(restored.world,base.world)
    const previous=restored.archives.find(key=>key.includes('-avant-'))
    assert.deepEqual(storage(folder).read(previous).world,after.state)
  }finally{if(server.listening)await stop()}
})
