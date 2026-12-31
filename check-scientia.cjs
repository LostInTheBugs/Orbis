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
   for(let j=0;j<20;j++){
    if(j===17)for(const p of S.people.filter(p=>p.age<16).slice(0,8)){p.age=6;p.education=0}
    S.time+=50
    Scientia.daily(S)
    Mercatura.employ(S,day())
    for(const v of S.people){v.salary=Mercatura.wage(S,v);v.coins+=v.salary}
    Scientia.report(S,Mercatura.standing)
   }
   paint();hud();draw()
  })
  const open=async()=>{await p.click('#villageMenu');await p.click('#cityButton');if(!await p.evaluate(()=>$('scientia').open))await p.click('#studyTitle')}
  await open()
  await p.click('[data-study=Laboratoire]')
  await p.evaluate(()=>{mouse={x:274,y:122};draw();clickMap(mouse);draw();S.time+=50;Scientia.daily(S);Scientia.report(S,Mercatura.standing);save()})
  assert.equal(await p.evaluate(()=>S.objects.filter(o=>o.type==='Laboratoire').length),1)
  assert.ok(await p.evaluate(()=>S.scientia.history.at(-1).points>0))
  await open()
  await p.click('[data-focus=medicine]')
  assert.equal(await p.evaluate(()=>S.scientia.focus),'medicine')
  await p.evaluate(()=>$('scientia').scrollIntoView())
  await p.screenshot({path:'Scientia.png'})
  await p.click('#studyGraduates button:first-of-type')
  assert.match(await p.locator('#trade').textContent(),/Diplôme/)
  await p.reload()
  await p.evaluate(()=>speed(0))
  assert.equal(await p.evaluate(()=>S.scientia.focus),'medicine')
  assert.equal(await p.evaluate(()=>S.scientia.history.length),21)
  await p.setViewportSize({width:360,height:740})
  await open()
  assert.ok(await p.evaluate(()=>$('city').scrollWidth<=$('city').clientWidth+1))
  assert.deepEqual(errors,[])
  console.log('Scientia · études, laboratoire, diplômés, reprise et mobile OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
