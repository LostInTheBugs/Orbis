const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true})
 try{
  const p=await b.newPage({viewport:{width:1280,height:940}})
  p.setDefaultTimeout(5000)
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  await p.goto(pathToFileURL(process.cwd()+'/index.html').href)
  await p.evaluate(()=>{
   speed(0);initial(createIsland().state);paint()
   const a=Civitas.connect(S,day,()=>{},Anima.connect(S,day,()=>{},Terra.hash))
   for(let j=0;j<30;j++){
    S.time+=50;S.food=j%7<2?9:60;S.wood=j%5<2?15:70
    S.people.forEach((v,i)=>{v.health=(i+j)%9<2?60:95;v.energy=j%8<3?22:80})
    a.daily()
   }
   const c=S.civitas
   c.active='free';c.agenda=day()+6;c.politics.until=0
   for(let j=0;j<3;j++){
    S.time+=50;S.food=48;S.wood=50;S.stone=10
    S.people.forEach((v,i)=>{v.health=i<4?59:95;v.energy=90})
    a.daily()
   }
   draw();hud()
  })
  const open=async()=>{await p.click('#villageMenu');await p.click('#civicBadge')}
  await open()
  assert.equal(await p.locator('#platforms button').count(),3)
  await p.locator('#platforms button').first().click()
  assert.equal(await p.locator('#platforms button:enabled').count(),0)
  await p.mouse.move(0,0)
  await p.screenshot({path:'Politica.png'})
  assert.match(await p.locator('#demandName').textContent(),/Manifestation/)
  await p.click('#hearing')
  assert.match(await p.locator('#demandName').textContent(),/Vote demain/)
  await p.reload();await p.evaluate(()=>speed(0))
  await p.setViewportSize({width:360,height:740})
  await open()
  assert.ok(await p.evaluate(()=>$('council').scrollWidth<=$('council').clientWidth))
  assert.equal(await p.locator('#platforms button:enabled').count(),0)
  assert.match(await p.locator('#demandName').textContent(),/Vote demain/)
  assert.deepEqual(errors,[])
  console.log('Politica · campagne, audience, sauvegarde et mobile OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
