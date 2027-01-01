const {chromium}=require('playwright')
const {host}=require('./server.cjs')
const {once}=require('node:events')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
;(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true})
 const folder=fs.mkdtempSync(path.join(os.tmpdir(),'orbis-historia-'))
 let server
 try{
  const p=await b.newPage({viewport:{width:1280,height:840}})
  p.setDefaultTimeout(6000)
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  await p.goto(pathToFileURL(process.cwd()+'/index.html').href)
  await p.evaluate(()=>{
   speed(0);initial(createIsland().state)
   S.food=240;S.wood=140;S.stone=60
   for(let d=0;d<12;d++){
    if(d===3)island.record('Découverte · Semis')
    if(d===6)island.record('Alliance maritime')
    if(d===8)island.record('Militia · Bois des contrebandiers · victoire')
    if(d===10)island.record('Foedus · Défense mutuelle · en vigueur (2/2)')
    for(let i=0;i<125;i++)island.tick(.4)
   }
   paint();hud()
  })
  const open=async()=>{await p.click('#villageMenu');await p.click('#openHistory')}
  await open()
  const tab=name=>p.locator('#archiveTabs').getByText(name,{exact:true}).click()
  await p.locator('#archiveList button').filter({hasText:'Défense mutuelle'}).click()
  if(process.env.HISTORIA_PREVIEW)await p.locator('#archives').screenshot({path:'Historia.png'})
  await p.getByLabel('Filtrer la frise').selectOption('war')
  assert.equal(await p.locator('#archiveList button').count(),1)
  await tab('Dynasties')
  await p.locator('#archiveList button').first().waitFor()
  await tab('Courbes')
  await p.getByLabel('Indicateur',{exact:true}).selectOption('gdp')
  await p.locator('#archives .series').click({position:{x:50,y:50}})
  await p.setViewportSize({width:390,height:844})
  for(const key of ['Courbes','Dynasties','Stèles','Frise']){
   await tab(key)
   assert.ok(await p.locator('#archives').evaluate(el=>el.scrollWidth<=el.clientWidth+1),key)
  }
  async function place(){
   await p.getByText('Élever une stèle',{exact:true}).click()
   await p.evaluate(()=>{
    for(let y=70;y<=290;y+=4)for(let x=200;x<440;x+=4){
     if(island.elevation(x,y)>=14&&island.soil(x,y).type!==6&&island.reachable({x,y})&&!S.objects.some(o=>Math.abs(o.x-x)<21&&Math.abs(o.y-y)<18)){
      clickMap({x,y});return
     }
    }
    throw Error('Aucun terrain')
   })
   await p.waitForFunction(()=>S.objects.some(o=>o.type==='Stèle'))
  }
  await place()
  await p.reload()
  await open();await tab('Stèles')
  await p.locator('#archives').getByText('Localiser').click()
  await p.evaluate(()=>inspect(S.objects.find(o=>o.type==='Stèle')))
  await p.locator('#archives[open]').waitFor()
  const auth=require('./access.cjs').access(folder,()=>'private',()=>{},Date.now,true)
  const password='orbis-historia-test'
  for(const name of ['Jade','Opale'])await auth.auth({name,password,action:'register',invite:auth.issue('player',1).code},name,true)
  const sea=require('./archipelago.cjs').archipelago(null,auth.report().users,true)
  fs.writeFileSync(path.join(folder,'village.json'),JSON.stringify({format:3,...sea.snapshot()}))
  server=host({folder,port:0});await once(server,'listening')
  for(const name of ['Jade','Opale']){
   await p.goto(server.invite);await p.fill('#nickname',name);await p.fill('#pass',password);await p.click('#signin')
   await p.waitForSelector('#arch')
   await open()
   if(name==='Jade'){
    await place()
    await p.reload();await p.waitForSelector('#arch');await open()
    await tab('Stèles');await p.locator('#archives').getByText('Localiser').click()
    await p.evaluate(()=>accounts.logout());await p.waitForSelector('#nickname')
   }else{
    await tab('Stèles');await p.getByText(/Choisis un événement/).waitFor()
   }
  }
  assert.deepEqual(errors,[])
  console.log('Historia · frise, filtres, dynasties, courbes, mobile, stèle, sauvegarde et isolation des îles OK')
 }finally{
  await b.close()
  if(server)await new Promise(r=>server.close(r))
  fs.rmSync(folder,{recursive:true,force:true})
 }
})()
