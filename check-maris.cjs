const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true})
 try{
  const p=await b.newPage({viewport:{width:1280,height:800}})
  p.setDefaultTimeout(5000)
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  await p.goto(pathToFileURL(process.cwd()+'/index.html').href)
  await p.evaluate(()=>{speed(0);initial(null);paint();hud()})
  await p.click('#villageMenu')
  await p.locator('#maris').click()
  assert.equal(await p.locator('#plans button:disabled').count(),3)
  await p.locator('#marineClose').click()
  await p.evaluate(()=>{
    S.wood=80;S.food=80
    island.act(1,{x:225,y:185})
    for(let i=0;i<2050;i++)tick(.1)
    hud()
  })
  for(let i=0;i<2;i++){
    await p.click('#villageMenu')
    await p.locator('#maris').click()
    await p.locator('#plans button').nth(i).click()
    const result=await p.evaluate(i=>{
      for(let y=80;y<280;y+=4)for(let x=100;x<540;x+=4){
        if(Maris.site(S,Maris.plans[i],{x,y},island)){
          clickMap({x,y});hud()
          return !!Maris.find(S,Maris.plans[i].type)
        }
      }
      return false
    },i)
    assert.ok(result)
  }
  await p.click('#villageMenu')
  await p.locator('#maris').click()
  await p.locator('#expedition').click()
  assert.ok(await p.locator('#expedition').isDisabled())
  await p.locator('#marineClose').click()
  await p.evaluate(()=>{for(let i=0;i<450;i++)tick(.1);hud();save()})
  await p.reload()
  await p.click('#villageMenu')
  await p.locator('#maris').click()
  await p.locator('#fleetInfo',{hasText:'1 expédition'}).waitFor()
  if(process.env.MARIS_PREVIEW)await p.screenshot({path:'Maris.png'})
  await p.setViewportSize({width:390,height:844})
  assert.ok(await p.locator('#harbour').evaluate(d=>d.scrollWidth<=d.clientWidth))
  assert.deepEqual(errors,[])
  console.log('Maris · plans, placement, exploration, reprise et écran mobile OK')
 }finally{await b.close()}
})()
