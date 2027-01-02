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
   island.add('Hôtel',316,206);S.people[0].coins=100
   S.people[0].workshop={xp:[1,1,1,1],sales:0,serial:4,stock:['shelf','fern','sofa','lamp'].map((item,i)=>({item,id:i+1,grade:0,maker:'Lison'}))}
   S.people[0].kitchen={dishes:[{id:1,recipe:0,grade:1}],xp:1,levels:[1,0,0,0,0,0],serial:1,prizes:0};paint();hud()
  })
  await p.click('#villageMenu');await p.click('#menuInn')
  await p.getByLabel('Fermer les séjours').click()
  await p.click('#stats button:first-child');await p.click('#roster button:first-child');await p.click('#incarnate')
  await p.evaluate(()=>speed(0))
  await p.locator('#heroActions').getByText('Séjours').click()
  const btn=t=>p.locator('#innBook').getByText(t,{exact:true}).first().click()
  await btn('Ouvrir · 18 pièces');await btn('Chambres')
  await p.getByLabel('Nom de la chambre').fill('La Belle Vue')
  await p.getByLabel('Ambiance').selectOption('1');await btn('Enregistrer')
  for(let i=0;i<3;i++)await btn('Installer')
  if(process.env.INN_PREVIEW)await p.locator('#innBook').screenshot({path:'Hospitium.png'})
  await p.setViewportSize({width:360,height:720})
  for(const t of ['Chambres','Service','Bilan','Séjours']){
   await btn(t);assert.ok(await p.evaluate(()=>$('innBook').scrollWidth<=$('innBook').clientWidth))
  }
  await btn('Service');await btn('Embaucher · 6 pièces');await btn('Ajouter au buffet')
  assert.deepEqual(await p.evaluate(()=>{const v=Hospitium.all(S)[0];return [v.rooms.length,v.rooms[0].name,Hospitium.comfort(v.rooms[0]),v.food[0].left,v.cost]}),[4,'La Belle Vue',3,3,24])
  assert.deepEqual(errors,[]);console.log('Hospitium · bureau et mobile OK')
 }finally{await b.close()}
})()
