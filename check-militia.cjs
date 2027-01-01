const {host}=require('./server.cjs')
const {chromium}=require('playwright')
const {archipelago}=require('./archipelago.cjs')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {once}=require('node:events')
;(async()=>{
 const folder=fs.mkdtempSync(path.join(os.tmpdir(),'orbis-militia-'))
 const auth=require('./access.cjs').access(folder,()=>'private',()=>{},Date.now,true)
 const password='orbis-frontiers-test'
 for(const name of ['Jade','Opale']){
  const res=await auth.auth({name,password,action:'register',invite:auth.issue('player',1).code},name,true)
  assert.ok(res.token)
 }
 const sea=archipelago(null,auth.report().users,true)
 for(const t of sea.all){
  t.game.add('Port',48,152)
  t.game.add('Caserne',210,132)
  Object.assign(t.game.state,{wood:80,stone:35,food:90})
  if(t.id!=='port')for(let i=0;i<2;i++){
   const p=t.game.state.people[i]
   assert.equal(sea.imperium.order(t,{op:'recruit',uid:p.uid}),undefined)
   p.corps=i
  }
 }
 fs.writeFileSync(path.join(folder,'village.json'),JSON.stringify({format:3,...sea.snapshot()}))
 const browser=await chromium.launch({channel:'msedge',headless:true})
 const server=host({folder,port:0})
 try{
  await once(server,'listening')
  const errors=[]
  async function join(name){
   const p=await browser.newPage({viewport:{width:1280,height:840}})
   p.setDefaultTimeout(7500)
   p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
   await p.goto(server.invite)
   await p.fill('#nickname',name);await p.fill('#pass',password);await p.click('#signin')
   await p.click('#arch');await p.click('[data-tab=militia]')
   await p.waitForSelector('.warRoom canvas')
   return p
  }
  const p=await join('Jade')
  const guest=await join('Opale')
  const button=(page,text)=>page.getByRole('button',{name:text,exact:true})
  const refresh=async page=>{
   await page.click('#dismissSea')
   await page.click('#arch');await page.click('[data-tab=militia]')
   await page.waitForSelector('.warRoom canvas')
  }
  await p.getByText('Les duels sont désactivés dans ce monde.').waitFor()
  await button(p,'Recruter · 5 vivres').click()
  await p.getByText('Garnison · 3/6',{exact:false}).waitFor()
  await p.getByLabel('Garde',{exact:true}).selectOption({index:2})
  await p.getByLabel('Corps',{exact:true}).selectOption('2')
  await button(p,'Affecter').click()
  await p.getByText('Éclaireurs 1',{exact:false}).waitFor()
  await button(p,'Former · 3 vivres et 2 bois').click()
  await p.getByText('Éclaireurs 2',{exact:false}).waitFor()
  await p.locator('.warRoom .primary').first().click()
  await p.locator('.warRoom .report').waitFor()
  assert.equal(await p.locator('.report div').count(),3)
  for(const score of await p.locator('.report div b').allTextContents())assert.match(score,/^\d+ – \d+$/)
  assert.ok(await p.locator('.warRoom .primary').first().isDisabled())
  if(process.env.MILITIA_PREVIEW)await p.locator('#ocean').screenshot({path:'Militia.png'})
  const admin=await browser.newPage()
  await admin.goto(server.monde)
  await admin.click('#realmAdmin summary')
  assert.equal(await admin.isChecked('#armyDuels'),false)
  await admin.check('#armyDuels')
  await admin.click('#realmForm button')
  await admin.getByText('Règles enregistrées.').waitFor()
  await refresh(p)
  await button(p,'Envoyer un défi').click()
  await p.getByText(/En attente · Île/).waitFor()
  await refresh(guest)
  await guest.setViewportSize({width:390,height:844})
  await guest.getByLabel('Manche 1').selectOption('1')
  await button(guest,'Accepter avec ces ordres').click()
  await guest.locator('.report',{hasText:'Duel amical'}).waitFor()
  assert.ok(await guest.locator('#ocean').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
  await refresh(p)
  await p.locator('.report',{hasText:'Duel amical'}).waitFor()
  assert.deepEqual(errors,[])
  console.log('Militia · recrutement, affectation, entraînement, défense, duel consenti, administration et mobile OK')
 }finally{
  await browser.close()
  await new Promise(resolve=>server.close(resolve))
  fs.rmSync(folder,{recursive:true,force:true})
 }
})()
