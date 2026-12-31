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
   for(const [name,x,y] of [['Restaurant',219,126],['Stade',322,118],['Musée',383,117],['Monument',402,184],['Hôtel',325,253],['Port',165,224]])island.add(name,x,y)
   for(let j=0;j<20;j++){
    S.time+=50;Cultura.daily(S)
    for(const v of S.people.slice(0,20+j%6*7)){
     if(Cultura.visit(S,v,'leisure',(_,o)=>[o])){
      const o=v.path.pop();v.x=o.x;v.y=o.y;Cultura.arrive(S,v)
     }
    }
    Cultura.tourism(S,[{state:{objects:[{type:'Port'}],people:S.people},name:'Sylvaria'}])
   }
   paint();hud();draw()
  })
  const open=async()=>{await p.click('#villageMenu');await p.click('#cityButton');if(!await p.evaluate(()=>$('cultura').open))await p.click('#cultureTitle')}
  await open()
  await p.click('[data-venue=Théâtre]')
  await p.evaluate(()=>{mouse={x:274,y:122};draw();clickMap(mouse);draw()})
  assert.equal(await p.evaluate(()=>S.objects.filter(o=>o.type==='Théâtre').length),1)
  await open()
  await p.click('[data-event=cup]')
  await p.waitForFunction(()=>$('cultureAgenda').textContent)
  assert.match(await p.locator('#cultureAgenda').textContent(),/Coupe des îles/)
  await p.evaluate(()=>$('cultura').scrollIntoView({block:'center'}))
  await p.mouse.move(1,1)
  await p.screenshot({path:'Cultura.png'})
  await p.keyboard.press('Escape')
  await p.click('#villageMenu');await p.click('#photoMode')
  await p.click('#photoHide')
  assert.deepEqual(await p.locator('body > :visible').evaluateAll(nodes=>nodes.map(el=>el.id)),['world'])
  await p.mouse.click(220,240)
  const [file]=await Promise.all([p.waitForEvent('download'),p.click('#photoSave')])
  assert.equal(require('node:fs').readFileSync(await file.path()).toString('hex',0,8),'89504e470d0a1a0a')
  await p.keyboard.press('Escape')
  await p.reload();await p.evaluate(()=>speed(0))
  await p.setViewportSize({width:360,height:740})
  await open()
  await p.waitForFunction(()=>$('cultureAgenda').textContent)
  assert.match(await p.locator('#cultureAgenda').textContent(),/Coupe des îles/)
  assert.ok(await p.evaluate(()=>$('city').scrollWidth<=$('city').clientWidth+1))
  assert.deepEqual(errors,[])
  console.log('Cultura · construction, coupe, photo PNG, reprise et mobile OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
