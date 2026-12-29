const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true})
 try{
  const p=await b.newPage({viewport:{width:1280,height:900}})
  p.setDefaultTimeout(5000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(pathToFileURL(process.cwd()+'/index.html').href)
  await p.evaluate(()=>{
    speed(0);initial(createIsland().state);paint()
    island.act(1,{x:225,y:185})
    for(let i=0;i<2000;i++)tick(.2)
    hud()
  })
  await p.click('#villageMenu')
  await p.click('#ageBadge')
  await p.click('#eras button:first-child')
  assert.equal(await p.locator('#branches button').count(),0)
  assert.equal(await p.locator('#affinity').textContent(),'Aucune recherche pour cet âge.')
  await p.click('#eras button:nth-child(2)')
  await p.click('#branches button:first-child')
  await p.click('#blueprints button:first-child')
  assert.equal(await p.evaluate(()=>{
    for(let y=95;y<280;y+=5)for(let x=165;x<470;x+=5){
      clickMap({x,y})
      if(!selected){save();return Aetas.has(S,'Grenier')}
    }
  }),true)
  await p.reload()
  await p.evaluate(()=>speed(0))
  await p.click('#villageMenu')
  await p.click('#ageBadge')
  assert.equal(await p.locator('#branches .owned').count(),1)
  if(process.env.ORBIS_PREVIEW)await p.screenshot({path:'Aetas.png'})
  await p.setViewportSize({width:360,height:720})
  const expected=[[],['Semis','Filets','Troc','Discipline'],['Irrigation','Pêche hauturière','Comptoirs','Intendance'],['Rotation des cultures','Navigation côtière','Taille de pierre','Hygiène publique'],['Sylviculture','Cartographie','Routes royales','Médecine'],['Agronomie','Marine marchande','Préfabrication','Instruction publique']]
  for(const [i,button] of (await p.locator('#eras button').all()).entries()){
    await button.click()
    assert.deepEqual(await p.locator('#branches b').allTextContents(),expected[i])
    if(i===2)assert.equal(await p.locator('#affinity').textContent(),'')
    assert.ok(await p.evaluate(()=>$('ages').scrollWidth<=$('ages').clientWidth))
  }
  await p.setViewportSize({width:1280,height:940})
  await p.evaluate(state=>{initial(state);paint();draw();S.aetas.points=500;S.aetas.known=Aetas.techs.filter(t=>t.age<5).map(t=>t.name);hud()},require('./bench-magna.cjs').metropolis(1000).state)
  await p.locator('#branches button').last().click()
  assert.equal(await p.locator('#branches .owned').count(),1)
  if(process.env.ORBIS_MAGNA)await p.screenshot({path:'Magna.png'})
  assert.deepEqual(errors,[])
  console.log('Aetas · recherche, construction, reprise et six âges sur mobile OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
