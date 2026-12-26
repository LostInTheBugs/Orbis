const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {once}=require('node:events')
const {access}=require('./access.cjs')
const {host}=require('./server.cjs')
function temporary(t){
 const folder=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'invitations-'))
 t.after(()=>fs.rmSync(folder,{recursive:true}))
 return folder
}
const password='mot-de-passe-de-test'
test('Code personnel stable, dix succès au total et deux demandes simultanées pour la dernière place',async t=>{
 const folder=temporary(t)
 let a=access(folder,()=> 'public',()=>{})
 const create=(name,invite)=>a.auth({action:'register',name,password,invite},name,true)
 assert.ok((await create('SansCode')).error)
 const owner=await create('Alma',a.issue('player',1).code)
 const profile=token=>a.account(a.resolve(token,true),{action:'profile'}).invitation
 const {code,remaining}=profile(owner.token)
 assert.equal(remaining,10)
 assert.ok((await create('Alma',code)).error)
 for(let i=0;i<9;i++){
   const player=await create('Enfant'+i,code)
   assert.equal(player.user.role,'player')
   assert.notEqual(profile(player.token).code,code)
 }
 a=access(folder,()=> 'public',()=>{})
 const login=await a.auth({name:'Alma',password,action:'login'},'local',true)
 assert.deepEqual(profile(login.token),{code,remaining:1})
 const both=await Promise.all([create('Noe',code),create('Lea',code)])
 assert.equal(both.filter(r=>r.token).length,1)
 assert.equal(profile(login.token).remaining,0)
 assert.ok((await create('Paul',code)).error)
 assert.ok(!JSON.stringify(a.report()).includes(code))
 assert.ok(!fs.readFileSync(path.join(folder,'accounts.json'),'utf8').includes(code))
 for(let i=0;i<60;i++)assert.ok(a.issue('player',24).code)
 assert.equal(a.report().tickets.length,60)
})
test('Les deux clés sont indépendantes, les droits du compte monde suivent sa révocation',async t=>{
 const server=host({folder:temporary(t),port:0,firstInvite:true})
 await once(server,'listening')
 t.after(()=>new Promise(r=>server.close(r)))
 const admin=server.nexus.split('#')[1],world=server.monde.split('#')[1]
 const post=(route,key,action,options={})=>fetch(new URL(route,server.invite),{method:'POST',
   headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({action,...options})})
 for(const [route,key,forbidden] of [['/nexus',admin,['change','restore','setRate','generate']],['/monde',world,['config','atlasAdd','check']]]){
   for(const action of forbidden)assert.equal((await post(route,key,action)).status,403)
   assert.equal((await post(route,key===admin?world:admin,'status')).status,403)
   const result=await (await post(route,key,'issue',{role:'player',hours:24})).json()
   assert.ok(result.link)
 }
 assert.equal((await (await post('/nexus',admin,'status')).json()).world,undefined)
 const {token,user}=await (await post('/auth','','register',{name:'Rose',password,invite:server.firstInvite.split('#')[1]})).json()
 assert.equal((await post('/monde',token,'status')).status,403)
 const change=value=>post('/monde',world,'change',{field:'role',id:user.id,value})
 await change('admin')
 assert.equal((await post('/monde',token,'status')).status,200)
 assert.ok((await (await post('/monde',token,'issue',{hours:24,role:'player'})).json()).link)
 assert.equal((await post('/nexus',token,'status')).status,403)
 await change('player')
 assert.equal((await post('/monde',token,'status')).status,403)
})
