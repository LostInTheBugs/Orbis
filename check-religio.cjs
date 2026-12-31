const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true})
 try{
  const p=await b.newPage({viewport:{width:1360,height:940}})
  p.setDefaultTimeout(6000)
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  await p.goto(pathToFileURL(process.cwd()+'/index.html').href)
  await p.evaluate(()=>{
   speed(0);initial(createIsland().state)
   S.aetas.age=5;S.wood=260;S.stone=60;S.food=360;S.time=1501
   S.objects=S.objects.filter(o=>!['Forêt','Rocher'].includes(o.type)||o.x<188||o.x>465||o.y<87||o.y>285)
   for(const [x,y,zone] of [[214,160,'commercial'],[296,160,'commercial'],[339,219,'industrial'],[411,245,'industrial'],[253,222,'residential'],[300,220,'residential'],[369,136,'residential']]){
    const h=island.add('Maison',x,y)
    S.urban.zones[h.id]=zone
   }
   const homes=houses()
   for(let i=8;i<96;i++){
    const uid=++S.personId,name='Démo '+i
    S.people.push({...structuredClone(S.people[i%8]),uid,id:i,name,x:230+i%18*11,y:155+i%7*9})
    S.family[uid]={name,parents:[]};S.anima[uid]=structuredClone(S.anima[1])
   }
   S.people.forEach((v,i)=>{v.home=homes[i%homes.length].id;v.coins=i%homes.length===0||i%homes.length===7?48:9;v.wait=1})
   island.add('Jardin',278,191);island.add('Place',325,177);island.add('Banc',351,181)
   island.add('Jardin',393,223);island.add('Jardin',239,202)
   S.roads.forEach(a=>a.paved=true)
   camX=321;camY=189;z=2.2;resize();paint();hud()
   island.add('École',294,187);island.add('Hôpital',396,147)
   island.add('Université',218,221);island.add('Forge',359,186)
   S.people.forEach((v,i)=>{v.age=i%6===0?10:19+i%40;v.education=i%6===0?0:30+i%56;v.health=100})
   S.civitas.treasury=120
   Religio.daily(S)
   const k=S.religio.origin
   for(const [i,t] of Religio.kinds.filter(t=>t!==k).entries()){
    S.religio.known.push(t)
    island.add('Temple',214+i*78,125).faith=t
   }
   for(let j=0;j<30;j++){
    S.time+=50
    for(const [i,v] of S.people.entries())if(i<j*2&&v.age>=18&&v.faith)v.faith=Religio.kinds[i%4]
    Religio.daily(S)
   }
   paint();hud();draw()
  })
  const open=async()=>{
   await p.click('#villageMenu');await p.click('#civicBadge')
   if(!await p.evaluate(()=>$('religio').open))await p.click('#religioTitle')
   await p.waitForSelector('[data-temple]')
  }
  await open()
  await p.locator('[data-temple]').first().click()
  await p.evaluate(()=>{mouse={x:248,y:112};draw();const result=island.healthPreview({kind:'temple',faith:templeFaith,...mouse});if(result.error)throw Error(result.error);clickMap(mouse);draw()})
  assert.equal(await p.evaluate(()=>Religio.sites(S).length),4)
  await open()
  await p.click('[data-belief=secular]')
  assert.equal(await p.locator('[data-rite]:enabled').count(),0)
  await p.click('[data-belief=open]')
  await p.locator('[data-rite]').first().click()
  await p.mouse.move(0,0)
  await p.screenshot({path:'Religio.png'})
  await p.reload();await p.evaluate(()=>speed(0))
  await p.setViewportSize({width:360,height:740})
  await open()
  assert.equal(await p.evaluate(()=>S.civitas.treasury),110)
  assert.ok(await p.evaluate(()=>$('council').scrollWidth<=$('council').clientWidth+1))
  assert.deepEqual(errors,[])
  console.log('Religio · temples, régime, fête, mobile et reprise OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
