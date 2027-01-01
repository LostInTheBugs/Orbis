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
   speed(0);initial(createIsland().state)
   S.wood=200;S.food=150;S.stone=30
   island.add('Port',198,228);island.add('Chantier naval',247,206)
   for(let i=8;i<16;i++){
    const uid=++S.personId,name='Marin '+i
    S.people.push({...structuredClone(S.people[i%8]),uid,id:i,name})
    S.family[uid]={name,parents:[]};S.anima[uid]=structuredClone(S.anima[1])
   }
   S.people.forEach(v=>v.age=24)
   paint();hud()
  })
  const open=async()=>{
   await p.click('#villageMenu');await p.click('#maris')
   if(!await p.evaluate(()=>$('surveyPanel').open))await p.click('#surveyTitle')
  }
  await open()
  await p.click('#buildSurvey')
  await p.locator('#windRose').click({position:{x:416,y:49}})
  assert.equal(await p.inputValue('#heading'),'wind-1')
  await p.selectOption('#course','safe')
  assert.match(await p.innerText('#voyageCost'),/11 vivres/)
  await p.evaluate(()=>{window.rand=Math.random;Math.random=()=>.9})
  await p.click('#sendCrew')
  await p.evaluate(()=>{Math.random=window.rand;save()})
  await p.reload()
  await p.evaluate(()=>speed(0))
  await open()
  await p.locator('#crewLog',{hasText:'Cartographe'}).waitFor()
  await p.evaluate(()=>{for(let i=0;i<380;i++)tick(.1);hud();Harbour.update()})
  assert.match(await p.innerText('#finds'),/Vestiges 1/)
  await p.locator('#surveyPanel').scrollIntoViewIfNeeded()
  if(process.env.EXPLORATIO_PREVIEW)await p.screenshot({path:'Exploratio.png'})
  await p.setViewportSize({width:390,height:844})
  assert.ok(await p.locator('#harbour').evaluate(d=>d.scrollWidth<=d.clientWidth))
  assert.deepEqual(errors,[])
  console.log('Exploratio · capitainerie, équipage, retour, sauvegarde et mobile OK')
 }finally{await b.close()}
})()
