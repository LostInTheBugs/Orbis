const {chromium}=require('playwright')
const {host}=require('./server.cjs')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {once}=require('node:events')
;(async()=>{
 const folder=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'orbis-invites-'))
 const server=host({folder,port:0})
 const b=await chromium.launch({channel:'msedge',headless:true})
 try{
  if(!server.listening)await once(server,'listening')
  const errors=[]
  const page=async()=>{
   const p=await b.newPage({viewport:{width:390,height:844}})
   p.setDefaultTimeout(5000)
   p.on('pageerror',e=>errors.push(e.message))
   return p
  }
  const admin=await page(),world=await page(),one=await page(),two=await page()
  for(const [p,url] of [[admin,server.nexus],[world,server.monde]]){
   await p.goto(url)
   await p.click('#communityTab')
   await p.click('#issue')
   await p.locator('#ticketCode').waitFor()
   assert.equal(await p.locator('#ticketCode').inputValue(),(await p.locator('#ticketUrl').inputValue()).split('#')[1])
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  }
  async function register(p,name,invite){
   await p.goto(server.invite)
   await p.fill('#nickname',name)
   await p.fill('#pass','test-invitation-1234')
   await p.fill('#inviteCode',invite)
   await p.click('#signup')
   await p.locator('#coop',{hasText:'joueur'}).waitFor()
  }
  async function profile(p){
   await p.click('#coop')
   await p.getByText('Mon profil · Invitations').click()
   return p.locator('#myCode').inputValue()
  }
  await register(one,'Rose',await admin.locator('#ticketCode').inputValue())
  const code=await profile(one)
  assert.ok(code.startsWith('ORB-'))
  await register(two,'Jules',code)
  assert.notEqual(await profile(two),code)
  await one.reload()
  assert.equal(await profile(one),code)
  assert.match(await one.locator('#panel').innerText(),/9 invitations/)
  world.on('dialog',d=>d.accept())
  await world.getByLabel('Rôle · Rose').selectOption('admin')
  await one.waitForFunction(()=>accounts.user?.role==='admin')
  await one.click('#coop')
  await one.getByText('Administrer le monde').click()
  await one.locator('#adminRate').waitFor()
  assert.ok(!await one.locator('#settings').isVisible())
  assert.deepEqual(errors,[])
  console.log('Invitations · deux administrations, profil, solde, parrainage et délégation mobile OK')
 }finally{
  await b.close()
  await new Promise(resolve=>server.close(resolve))
  fs.rmSync(folder,{recursive:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1})
