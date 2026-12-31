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
   for(let i=0;i<20;i++){
    S.time+=50
    for(let n=0;n<100;n++)tick(.05)
    Mobilitas.daily(S)
   }
   for(const v of S.people){v.wait=0;v.path=[]}
   paint();hud()
  })
  const open=async()=>{await p.click('#villageMenu');await p.click('#cityButton');if(!await p.evaluate(()=>$('mobility').open))await p.click('#mobilityTitle')}
  for(const [kind,y] of [['bus',146],['rail',239]]){
   await open()
   await p.click('[data-transport='+kind+']')
   await p.evaluate(y=>{clickMap({x:215,y});mouse={x:390,y};draw();clickMap(mouse)},y)
   assert.ok(await p.evaluate(k=>S.mobility.lines.some(l=>l.kind===k),kind),await p.evaluate(()=>$('toast').textContent))
  }
  await p.evaluate(()=>{
   for(let i=0;i<240;i++)tick(.05)
   S.realHour=15;draw();save()
  })
  await open()
  await p.click('[data-key=traffic]')
  await p.click('[data-policy=public]')
  assert.equal(await p.evaluate(()=>S.mobility.policy),'public')
  await p.evaluate(()=>$('mobility').scrollIntoView())
  await p.screenshot({path:'Mobilitas.png'})
  await p.reload()
  await p.evaluate(()=>speed(0))
  assert.equal(await p.evaluate(()=>S.mobility.lines.length),2)
  await p.setViewportSize({width:360,height:740})
  await open()
  assert.ok(await p.evaluate(()=>$('city').scrollWidth<=$('city').clientWidth+1))
  await p.click('[data-transport=remove]')
  await p.evaluate(()=>clickMap({x:215,y:146}))
  assert.equal(await p.evaluate(()=>S.mobility.lines.length),1)
  assert.deepEqual(errors,[])
  console.log('Mobilitas · carte, bus, train, politique, reprise et mobile OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
