const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true})
 try{
  const p=await b.newPage({viewport:{width:1280,height:900}})
  p.setDefaultTimeout(5000)
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  await p.goto(pathToFileURL(process.cwd()+'/index.html').href)
  await p.evaluate(()=>{
   speed(0);initial(createIsland().state)
   for(let i=0;i<42;i++){island.govern();for(let j=0;j<125;j++)tick(.4)}
   paint();hud()
  })
  await p.click('#villageMenu')
  await p.click('#marketButton')
  assert.equal(await p.locator('#shopList button').count(),8)
  if(process.env.ORBIS_MERCATURA)await p.screenshot({path:'Mercatura.png'})
  await p.selectOption('#marketSeries','inflation')
  await p.setViewportSize({width:360,height:720})
  assert.ok(await p.evaluate(()=>$('marketView').scrollWidth<=$('marketView').clientWidth))
  await p.locator('#shopList button').last().click()
  await p.waitForSelector('#ages[open]')
  assert.deepEqual(errors,[])
  console.log('Mercatura · ventes, graphique et accès aux plans sur mobile OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
