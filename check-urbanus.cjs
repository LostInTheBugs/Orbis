const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true})
 const p=await b.newPage({viewport:{width:1360,height:1000}})
 const errors=[]
 p.setDefaultTimeout(7500)
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 try{
  await p.goto(pathToFileURL(process.cwd()+'/index.html').href)
  await p.evaluate(()=>{
   speed(0)
   initial(createIsland(null,undefined,{layout:'continent',seed:'Urbanus'}).state)
   S.time=2500;S.aetas.age=5;S.stone=60;S.wood=220;S.food=1500
   S.objects=S.objects.filter(o=>o.type!=='Forêt'||o.x<130||o.x>510||o.y<82||o.y>288)
   const sites=['École','Poste de secours','Hôpital','Parc','Fontaine','Banque','Taverne','École','Château','Université','Bibliothèque','Marché']
   for(const name of sites){
    const type=10+Aetas.plans.findIndex(k=>k.type===name)
    S.stone=180;S.wood=200
    place:for(let y=107;y<275;y+=6)for(let x=205;x<445;x+=7)if(!island.act(type,{x,y}))break place
   }
   for(let y=85;y<290&&island.houses().length<20;y+=8)for(let x=113;x<530&&island.houses().length<20;x+=7){
    S.wood=150
    island.act(1,{x,y})
   }
   const houses=island.houses()
   if(houses.length<11)throw Error('Insufficient houses')
   for(let i=8;i<360;i++){
    const uid=++S.personId
    S.people.push({...S.people[0],uid,id:i,name:'Test '+i,task:'Se promène',x:200+i%24*10,y:110+Math.floor(i/24)*9})
    S.family[uid]={name:'Test '+i,parents:[]};S.anima[uid]=structuredClone(S.anima[1])
   }
   S.people.forEach((p,i)=>{
    const j=i<8?0:1+(i-8)%(houses.length-1)
    Object.assign(p,{home:houses[j].id,coins:j*17%52,education:20+j*3,health:53+j*13%48,joy:46+j*9%55})
   })
   paint();draw();hud()
  })
  await p.click('#villageMenu');await p.click('#cityButton')
  await p.locator('#cityMetrics',{hasText:'360'}).waitFor()
  for(const key of ['density','education','joy','health','cover','wealth'])await p.click('[data-key='+key+']')
  await p.click('#labour summary')
  await p.locator('#labourTitle',{hasText:'Estimation'}).waitFor()
  await p.click('#labour summary')
  await p.click('#cityMap')
  await p.click('[data-key=zone]')
  await p.getByRole('button',{name:'Industriel',exact:true}).click()
  assert.ok(await p.evaluate(()=>Object.values(S.urban.zones).includes('industrial')))
  await p.evaluate(()=>{Urbanus.census(S,49);Urbanus.census(S,50)})
  await p.click('#demography summary')
  await p.selectOption('#soloLimit','1000')
  assert.equal(await p.evaluate(()=>S.populationLimit),1000)
  await p.locator('#censusValue',{hasText:'360 habitants'}).waitFor()
  await p.click('#cityPave')
  await p.click('#cityAuto')
  assert.ok(await p.evaluate(()=>S.urban.auto&&S.roads.every(r=>r.paved)))
  await p.click('[data-key=cover]')
  if(process.env.ORBIS_URBANUS)await p.screenshot({path:'Urbanus.png'})
  if(process.env.ORBIS_URBANUS){
   await p.click('#cityClose')
   await p.evaluate(()=>{$('toast').style.display='none';draw()})
   await p.screenshot({path:'Metropole.png'})
   await p.click('#villageMenu');await p.click('#cityButton')
  }
  await p.evaluate(()=>{
   const houses=island.houses()
   S.people.forEach((v,i)=>{v.coins=i%89;v.age=18+i%51})
   for(let d=22;d<=51;d++){
    if(d%4===0)S.urban.zones[houses[d%houses.length].id]='industrial'
    const jobs=Mercatura.employ(S,d)
    for(const v of S.people)v.salary=Mercatura.wage(S,v)
    Mercatura.daily(S,d,()=>false,jobs,36)
   }
   UrbanView.update(true)
   $('toast').style.display='none'
   $('city').scrollTop=0
  })
  await p.click('#labour summary')
  await p.click('[data-key=employment]')
  await p.locator('#labourDay').press('ArrowLeft')
  assert.match(await p.locator('#labourTitle').textContent(),/Jour 50 /)
  await p.locator('#labourDay').press('End')
  assert.equal(await p.locator('#labourGroups div').count(),4)
  assert.equal(await p.locator('#labourBars span').count(),30)
  await p.locator('#labourDay').blur()
  if(process.env.ORBIS_SOCIETAS31)await p.screenshot({path:'Societas31.png'})
  await p.setViewportSize({width:360,height:740})
  assert.ok(await p.evaluate(()=>$('city').scrollWidth<=$('city').clientWidth+1))
  await p.click('#cityLot button')
  assert.ok(await p.evaluate(()=>!$('city').open&&z===2))
  assert.deepEqual(errors,[])
  console.log('Urbanus · huit cartes et bilan social, 360 habitants, pavage, extension, mobile et suivi OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
