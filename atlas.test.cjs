const {test}=require('node:test')
const assert=require('node:assert/strict')
const {once}=require('node:events')
const fs=require('node:fs')
const os=require('node:os')
const path=require('node:path')
const {randomUUID}=require('node:crypto')
const {host}=require('./server.cjs')
const {directory,randomKey}=require('./atlas.cjs')

async function open(server){
  await once(server,'listening')
  return server
}
async function stop(server){
  return new Promise(resolve=>server.close(resolve))
}
function admin(server){
  return async(action,options={})=>{
    const response=await fetch(server.nexus.split('#')[0],{method:'POST',
      headers:{'Content-Type':'application/json',Authorization:'Bearer '+server.nexus.split('#')[1]},
      body:JSON.stringify({action,...options})})
    return response.json()
  }
}
async function list(atlas){
  return (await (await fetch(atlas.url+'/v1/servers')).json()).servers
}
async function until(fn){
  for(let i=0;i<80;i++){
    if(await fn())return
    await new Promise(resolve=>setTimeout(resolve,30))
  }
  assert.fail('Délai de synchronisation dépassé')
}

test('Annuaire · enregistrement, propriété, présence, expiration et confidentialité',async()=>{
  let time=0
  const key=randomKey()
  const atlas=await open(directory({port:0,key,now:()=>time}))
  const submit=(data,token=key)=>fetch(atlas.url+'/v1/servers',{method:'POST',
    headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(data)})
  try{
    const world={name:'Les Pins',version:'0.5.0',protocol:2,nodeId:randomUUID(),population:8,
      players:1,capacity:16,url:'https://example.org',owner:randomKey(),mode:'public',action:'publish'}
    assert.equal((await submit(world,'wrong')).status,403)
    assert.equal((await submit({...world,mode:'private'})).status,400)
    assert.equal((await submit({...world,url:'https://example.org/coop#invitation'})).status,400)
    assert.equal((await submit({...world,extra:'private-data'})).status,204)
    const published=await list(atlas)
    assert.equal(published[0].online,true)
    for(const text of [world.owner,key,'private-data'])assert.ok(!JSON.stringify(published).includes(text))
    assert.equal((await submit({...world,owner:randomKey(),action:'withdraw'})).status,409)
    time=90001
    assert.equal((await list(atlas))[0].online,false)
    assert.equal((await submit({...world,players:2})).status,204)
    assert.equal((await list(atlas))[0].players,2)
    time+=180001
    assert.equal((await list(atlas)).length,0)
  }finally{await stop(atlas)}
})

test('Nexus · deux annuaires, redémarrage, retrait et retour en privé',async()=>{
  const folder=fs.mkdtempSync(path.join(os.tmpdir(),'orbis-atlas-'))
  const keys=[randomKey(),randomKey()]
  const dirs=await Promise.all(keys.map(key=>open(directory({port:0,key}))))
  let game=await open(host({port:0,folder}))
  let command=admin(game)
  const add=i=>command('atlasAdd',{link:dirs[i].url+'/#'+keys[i],url:'https://village.example.org'})
  const total=async()=>Promise.all(dirs.map(async d=>(await list(d)).length))
  try{
    assert.ok((await add(0)).error)
    const base=await command('status')
    await command('config',{config:{...base.config,mode:'public'}})
    assert.deepEqual(await total(),[0,0])
    for(const i of [0,1]){
      const result=await add(i)
      assert.ok(!result.error)
      assert.ok(!JSON.stringify(result).includes(keys[i]))
    }
    await until(async()=>String(await total())==='1,1')
    await stop(game)
    game=await open(host({port:0,folder}))
    command=admin(game)
    await until(async()=>(await command('status')).atlas.targets.filter(t=>t.state==='Publié').length===2)
    await command('atlasRemove',{target:dirs[0].url})
    await until(async()=>String(await total())==='0,1')
    await command('config',{config:base.config})
    await until(async()=>String(await total())==='0,0')
    assert.deepEqual((await command('status')).atlas.targets,[])
    await command('config',{config:{...base.config,mode:'public'}})
    assert.deepEqual(await total(),[0,0])
  }finally{
    await stop(game)
    await Promise.all(dirs.map(stop))
    fs.rmSync(folder,{recursive:true})
  }
})
