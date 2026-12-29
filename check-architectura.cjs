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
   S.aetas.age=3;S.wood=260;S.stone=60;S.food=360;S.time=1501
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
  })
  await p.click('#villageMenu');await p.click('#cityButton');await p.click('#worksTitle')
  await p.click('[data-design=street]')
  await p.evaluate(()=>{
   clickMap({x:300,y:250})
   for(let i=0;i<60;i++)tick(.2)
   $('toast').style.display='none'
   S.realHour=13;paint();draw();hud()
  })
  assert.equal(await p.evaluate(()=>Object.keys(S.urban.sites).length),2)
  await p.mouse.move(2,2)
  await p.screenshot({path:'Architectura.png'})
  await p.evaluate(()=>{S.realHour=22;hud();draw()})
  await p.screenshot({path:'Noctis.png'})
  await p.evaluate(()=>{zoom(10);save()})
  assert.equal(await p.evaluate(()=>z),7)
  await p.reload()
  await p.evaluate(()=>speed(0))
  assert.equal(await p.evaluate(()=>Object.keys(S.urban.sites).length),2)
  await p.setViewportSize({width:360,height:740})
  await p.click('#villageMenu');await p.click('#cityButton');await p.click('#worksTitle')
  assert.ok(await p.evaluate(()=>$('city').scrollWidth<=$('city').clientWidth+1))
  assert.equal(await p.locator('#designs button').count(),6)
  await p.click('[data-design=lamp]')
  await p.evaluate(()=>{for(let i=0;i<400;i++)tick(.2)})
  assert.equal(await p.evaluate(()=>Object.keys(S.urban.sites).length),0)
  assert.deepEqual(errors,[])
  console.log('Architectura · rue, ouvriers, reprise, éclairage, zoom et mobile OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
