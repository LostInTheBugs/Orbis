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
    island.act(1,{x:225,y:185})
    for(let i=0;i<1040;i++)tick(.25)
    hud()
  })
  await p.click('#villageMenu')
  await p.click('#civicBadge')
  assert.equal(await p.locator('#ballots button').count(),3)
  if(process.env.ORBIS_CIVITAS)await p.screenshot({path:'Civitas.png'})
  await p.locator('#laws button:enabled').first().click()
  assert.match(await p.locator('#civicMessage').innerText(),/Vote au jour/)
  await p.evaluate(()=>{for(let i=0;i<200;i++)tick(.25);hud();save()})
  assert.match(await p.locator('#lastVote').innerText(),/Pétition/)
  await p.setViewportSize({width:360,height:720})
  assert.ok(await p.evaluate(()=>$('council').scrollWidth<=$('council').clientWidth))
  await p.click('#ballots button:first-child')
  assert.ok(await p.evaluate(()=>focus.uid===S.civitas.chief))
  await p.click('#panel .close')
  await p.evaluate(()=>{
    for(let i=S.people.length;i<360;i++){
      const uid=++S.personId
      S.people.push({...S.people[0],uid,id:i,name:'Test '+i,task:'Se promène',x:200+i%24*10,y:110+Math.floor(i/24)*9})
      S.family[uid]={name:'Test '+i,parents:[]}
      S.anima[uid]=structuredClone(S.anima[1])
    }
    draw();hud()
  })
  assert.equal(await p.evaluate(()=>drawnPeople.length),40)
  await p.click('#stats button:first-child')
  await p.selectOption('#crowd','15')
  assert.equal(await p.evaluate(()=>{draw();return drawnPeople.length}),15)
  assert.ok(await p.evaluate(()=>{
    const hidden=S.people.find(v=>v.id>60&&!drawnPeople.includes(v))
    hidden.x=315;hidden.y=65
    inspect({x:315,y:58})
    if(focus?.uid===hidden.uid)return false
    profile(hidden.uid);locate();draw()
    return drawnPeople.includes(hidden)&&drawnPeople.length===15&&S.people.length===360
  }))
  await p.reload()
  assert.equal(await p.evaluate(()=>Crowd.limit),15)
  await p.click('#stats button:first-child')
  await p.selectOption('#crowd','0')
  assert.ok(await p.evaluate(()=>{draw();return drawnPeople.length===S.people.filter(v=>v.task!=='Dort à la maison').length}))
  assert.deepEqual(errors,[])
  console.log('Civitas · scrutin, pétition, mobile et visibilité testée avec 360 habitants')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
