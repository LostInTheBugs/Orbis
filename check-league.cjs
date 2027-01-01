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
  t.game.add('Ambassade',85,124)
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
   await p.click('#arch');await p.click('[data-tab=league]')
   await p.waitForSelector('.senate canvas')
   return p
  }
  const p=await join('Jade')
  const guest=await join('Opale')
  const button=(page,text)=>page.getByRole('button',{name:text,exact:true})
  const refresh=async page=>{
   await page.click('#dismissSea')
   await page.click('#arch');await page.click('[data-tab=league]')
   await page.waitForSelector('.senate canvas')
  }
  await button(p,'Inviter').click()
  await p.getByText('Invitation en attente').waitFor()
  await refresh(guest)
  await guest.setViewportSize({width:390,height:844})
  await button(guest,'Rejoindre le conseil').click()
  await guest.getByText('Conseil · 2/6').waitFor()
  await button(guest,'Proposer le pacte').first().click()
  await guest.getByText('Scrutin en cours').waitFor()
  await refresh(p)
  await button(p,'Pour').click()
  await p.getByText(/Défense · renfort actif/).waitFor()
  if(process.env.LEAGUE_PREVIEW)await p.locator('#ocean').screenshot({path:'FoedusII.png'})
  await button(p,'Proposer l’aide').click()
  await p.getByText('Scrutin en cours').waitFor()
  await refresh(guest)
  await button(guest,'Pour').click()
  await guest.locator(".senate").getByText(/4 bois livrés/).waitFor()
  assert.ok(await guest.locator('#ocean').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
  const admin=await browser.newPage()
  await admin.goto(server.monde)
  await admin.click('#realmAdmin summary')
  await admin.uncheck('#leagueEnabled')
  await admin.click('#realmForm button')
  await admin.getByText('Règles enregistrées.').waitFor()
  await refresh(p)
  await p.getByText(/Conseils suspendus/).waitFor()
  assert.deepEqual(errors,[])
  console.log('Foedus II · création, adhésion, défense, aide, mobile et administration OK')
 }finally{
  await browser.close()
  await new Promise(resolve=>server.close(resolve))
  fs.rmSync(folder,{recursive:true,force:true})
 }
})()
