const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true})
 try{
  const p=await b.newPage({viewport:{width:1280,height:1040}})
  p.setDefaultTimeout(5000)
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  await p.goto(pathToFileURL(process.cwd()+'/index.html').href)
  await p.evaluate(()=>{
   speed(0);initial(createIsland(null,undefined,{layout:'small',seed:'Lagon'}).state)
   for(let i=0;i<56;i++){island.govern();for(let j=0;j<125;j++)tick(.4)}
   paint();hud()
  })
  await p.click('#villageMenu')
  await p.click('#marketButton')
  await p.click('#industryHead')
  await p.locator('#workshops article').first().waitFor()
  for(const card of await p.locator('#workshops article').all())await card.getByRole('button',{name:/Ouvrir/}).click()
  assert.equal(await p.locator('#workshops button',{hasText:'Liquider'}).count(),4)
  await p.evaluate(()=>{
   for(let i=0;i<750;i++)island.tick(.2,365)
   save();paint();hud();MarketView.update();$('toast').style.display='none'
   $('marketView').scrollTop=0
  })
  await p.mouse.move(2,2)
  await p.screenshot({path:'Industria.png'})
  await p.locator('#workshops .crew button').first().click()
  assert.ok(await p.evaluate(()=>following&&focus.haul))
  await p.reload()
  await p.evaluate(()=>speed(0))
  assert.equal(await p.evaluate(()=>Object.keys(S.industry.firms).length),4)
  await p.setViewportSize({width:360,height:720})
  await p.click('#villageMenu');await p.click('#marketButton');await p.click('#industryHead')
  await p.locator('#workshops article').first().waitFor()
  assert.ok(await p.evaluate(()=>$('marketView').scrollWidth<=$('marketView').clientWidth+1))
  await p.getByRole('button',{name:'Réserver un lot'}).first().click()
  assert.equal(await p.evaluate(()=>S.industry.firms[0].reserve),true)
  p.once('dialog',d=>d.accept())
  await p.getByRole('button',{name:'Liquider'}).first().click()
  assert.equal(await p.evaluate(()=>Object.keys(S.industry.firms).length),3)
  assert.deepEqual(errors,[])
  console.log('Industria · ouverture, quatre filières, sauvegarde, liquidation et mobile OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
