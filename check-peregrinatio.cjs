const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true})
 try{
  const p=await b.newPage({viewport:{width:1280,height:840}})
  p.setDefaultTimeout(5800)
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  p.on('dialog',d=>d.accept())
  await p.goto(pathToFileURL(process.cwd()+'/index.html').href)
  await p.evaluate(()=>{
   speed(0);initial(createIsland().state)
   island.add('Hôtel',316,206);S.people[0].coins=100;island.add('Musée',280,151);island.add('Marché',385,192);island.add('Théâtre',302,222)
   S.people[0].workshop={xp:[1,1,1,1],sales:0,serial:4,stock:['shelf','fern','sofa','lamp'].map((item,i)=>({item,id:i+1,grade:0,maker:'Lison'}))}
   S.people[0].kitchen={dishes:[{id:1,recipe:0,grade:1}],xp:1,levels:[1,0,0,0,0,0],serial:1,prizes:0};paint();hud()
  })
  await p.click('#villageMenu');await p.click('#menuInn')
  await p.getByLabel('Fermer les séjours').click()
  await p.click('#stats button:first-child');await p.click('#roster button:first-child');await p.click('#incarnate')
  await p.evaluate(()=>speed(0))
  await p.locator('#heroActions').getByText('Séjours').click()
  const btn=t=>p.locator('#innBook').getByText(t,{exact:true}).first().click()
  await btn('Ouvrir · 18 pièces');await btn('Circuits')
  await p.getByLabel('Nom du circuit').fill('La promenade des arts')
  await p.getByLabel('Étape 3').selectOption({index:3})
  await p.getByLabel('Étape 4').selectOption({index:4})
  await btn('Publier le circuit')
  console.log(await p.locator('#innNotice').innerText())
  await btn('Engager · 3 jours · 6 pièces')
  await btn('Commencer la visite');await btn('Carnet')
  await p.setViewportSize({width:360,height:720})
  for(const label of ['Circuits','Carnet']){
   await btn(label);assert.ok(await p.evaluate(()=>$('innBook').scrollWidth<=$('innBook').clientWidth))
  }
  await p.locator('#innBody button').first().click()
  const finish=()=>p.evaluate(()=>{for(let i=0;i<200&&island.persona('solo').goal;i++)island.tick(.05);paint();hud()})
  await finish()
  for(let i=2;i<=4;i++){
   await p.locator('#heroActions').getByText('Étape '+i).click();await finish()
   if(i===2&&process.env.ROUTE_PREVIEW){
    await p.setViewportSize({width:1280,height:840})
    await p.locator('#heroActions').getByText('Séjours').click();await btn('Carnet')
    await p.locator('#innBook').screenshot({path:'Peregrinatio.png'})
    await p.getByLabel('Fermer les séjours').click()
    await p.setViewportSize({width:360,height:720})
   }
  }
  await p.locator('#heroActions').getByText('Séjours').click();await btn('Carnet')
  assert.equal(await p.locator('.postmark').count(),4)
  assert.deepEqual(errors,[]);console.log('Peregrinatio · carte, guide, mobile et quatre étapes OK')
 }finally{await b.close()}
})()
