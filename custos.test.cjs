const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {randomUUID}=require('node:crypto')
const {execFileSync}=require('node:child_process')
const {create,decode,clean,score}=require('./custos.cjs')
const {archipelago}=require('./archipelago.cjs')
const release=require('./version.json')
test('Custos · copie autorisée, reprise isolée, redémarrage, retour et extraction',t=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'custos-'))
 t.after(()=>fs.rmSync(root,{recursive:true}))
 const id=randomUUID(),member=randomUUID(),sea=archipelago(null,[{id:randomUUID()}],true)
 sea.all[1].rate=0
 let time=Date.now()
 const make=node=>{
  const folder=path.join(root,node)
  fs.mkdirSync(folder,{recursive:true})
  return create({folder,id:node,counts:()=>({cpu:1,players:1,capacity:16}),snapshot:()=>({...sea.snapshot(),format:3}),now:()=>time})
 }
 const a=make(id),b=make(member)
 const hub={id,available:true,members:[{id:member}]}
 const client={id:member,active:true,available:true,hub:'https://test.example',world:id,nodes:[]}
 const node={id:member,custos:clean(b.advertise())}
 const file=name=>path.join(root,member,'custos-'+name+'.gz')
 assert.ok(!a.outgoing(node).copy)
 a.configure({action:'replicate',node:member,enabled:true},hub)
 assert.ok(!a.outgoing(node).copy)
 b.configure({action:'custos',accept:false,auto:false,backup:true,maintenance:false},client)
 node.custos=clean(b.advertise())
 const payload=a.outgoing(node)
 assert.ok(payload.copy)
 b.incoming(payload,id)
 const bytes=fs.readFileSync(file('replica'))
 assert.throws(()=>decode(bytes,member))
 node.custos=clean(b.advertise())
 assert.equal(a.outgoing(node).copy,undefined)
 time+=34000
 b.watch(client)
 assert.ok(!fs.existsSync(file('recovery')))
 time+=2000
 b.watch(client)
 const snapshot=()=>decode(fs.readFileSync(file('recovery')),id).data
 assert.ok(snapshot().world.time>0)
 assert.equal(snapshot().islands[0].world.time,0)
 assert.equal(sea.capital.game.state.time,0)
 assert.ok(b.report(client).standby)
 const c=make(member),before=snapshot().world.time
 time+=36000;c.watch(client)
 assert.ok(snapshot().world.time>before)
 c.incoming({},id);c.watch(client)
 assert.ok(!c.report(client).standby)
 assert.ok(!c.report(client).alarms.hub)
 const out=path.join(root,'export.json')
 const cmd=()=>execFileSync(process.execPath,['deploy/recover.cjs',file('recovery'),id,out],{stdio:'pipe'})
 cmd()
 assert.deepEqual(JSON.parse(fs.readFileSync(out)),snapshot())
 assert.throws(cmd)
 time+=300000
 assert.ok(a.outgoing(node).copy)
 c.incoming({copy:'invalid'},id)
 assert.deepEqual(fs.readFileSync(file('replica')),bytes)
 assert.ok(c.report(client).alarms.replica)
})
test('Custos · charge, compatibilité, saturation et maintenance',()=>{
 const node={online:true,players:2,pop:20,total:3,tick:1,custos:clean({...release,capacity:16,accept:true,cpu:15})}
 assert.ok(score(node)<score({...node,players:8}))
 assert.ok(score(node)<score({...node,tick:30}))
 assert.equal(score({...node,online:false}),Infinity)
 assert.equal(score({...node,players:16}),Infinity)
 assert.equal(score({...node,custos:{...node.custos,maintenance:true}}),Infinity)
 assert.equal(clean({...release,protocol:999}).compatible,false)
 assert.equal(clean({...release,saveFormat:999}).compatible,false)
})
