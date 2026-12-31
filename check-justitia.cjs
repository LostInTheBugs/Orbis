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
   island.add('Hôpital',294,187);island.add('Caserne de pompiers',396,147)
   island.add('Maison de retraite',218,221);island.add('Commissariat',359,186)
   island.add('Prison',309,247)
   S.people.forEach(v=>{v.age=30;v.coins=18;v.education=60;v.health=100})
   paint();hud();draw()
  })
  const open=async()=>{await p.click('#villageMenu');await p.click('#civicBadge');if(!await p.evaluate(()=>$('justice').open))await p.click('#justiceTitle')}
  await open()
  await p.click('#justiceMap')
  await p.click('[data-care=court]')
  await p.evaluate(()=>{mouse={x:274,y:122};draw();clickMap(mouse);draw()})
  assert.equal(await p.evaluate(()=>S.objects.filter(o=>o.type==='Tribunal').length),1)
  await open()
  await p.click('[data-penal=strict]')
  await p.evaluate(()=>{
   const env={direct:(a,b)=>[{x:b.x,y:b.y}],walk:()=>true}
   S.civitas.chief=S.people[0].uid;S.civitas.treasury=100
   for(let j=0;j<30;j++){
    S.time+=50;Justitia.daily(S,()=>false,()=>{})
    S.people.forEach((v,i)=>{v.joy=j%4===0&&i<44?30:80;v.health=100})
    Sanitas.daily(S,env);Sanitas.advance(S,30);Justitia.summary(S)
   }
   draw();hud();save()
   $('justice').scrollIntoView({block:'start'})
  })
  await p.mouse.move(0,0)
  await p.screenshot({path:'Justitia.png'})
  await p.locator('#caseList article').filter({hasText:'Condamnation'}).first().locator('button').click()
  await p.click('#criminalRecord summary')
  assert.ok(await p.locator('#criminalRecord small').first().isVisible())
  await p.reload();await p.evaluate(()=>speed(0))
  await p.setViewportSize({width:360,height:740})
  await open()
  await p.waitForSelector('[data-penal=strict][aria-pressed]')
  assert.equal(await p.getAttribute('[data-penal=strict]','aria-pressed'),'true')
  assert.ok(await p.evaluate(()=>$('council').scrollWidth<=$('council').clientWidth+1))
  assert.deepEqual(errors,[])
  console.log('Justitia · tribunal, régime, casier, reprise et mobile OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
