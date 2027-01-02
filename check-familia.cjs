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
   S.people[0].skill=12;S.people[0].coins=70;S.people[0].bonds[2]=8;S.people[1].bonds[1]=8
   S.food=360;S.family[1].parents=[10,11];S.family[10]={name:'Aurore',parents:[],died:1};S.family[11]={name:'Léon',parents:[],died:1};S.personId=11
   paint();hud()
  })
  await p.click('#stats button:first-child');await p.click('#roster button:first-child');await p.click('#incarnate')
  await p.evaluate(()=>speed(0))
  const open=async()=>{await p.click('#heroName');await p.locator('#lifeTabs').getByText('Famille').click()}
  const btn=text=>p.locator('#lifeBody').getByText(text,{exact:true}).click()
  await open()
  await p.getByLabel('Adulte célibataire').selectOption('2')
  await btn('Passer du temps ensemble');await btn('Former un couple');await btn('Se marier · lien 16')
  await btn('Projet d’enfant')
  await p.evaluate(()=>{island.tick(51);hud()})
  await btn('Enseigner à Louise')
  assert.equal(await p.evaluate(()=>S.people.at(-1).taught),2)
  await btn('Voir mon arbre')
  if(process.env.FAMILIA_PREVIEW)await p.locator('#lifeBook').screenshot({path:'Familia.png'})
  await p.getByLabel('Louise №12').click()
  await p.getByText('Arbre de Louise',{exact:true}).waitFor()
  await btn('Revenir à moi')
  await p.setViewportSize({width:375,height:720})
  for(const name of ['Foyer','Arbre','Transmission']){
   await btn(name)
   assert.ok(await p.locator('#lifeBook').evaluate(el=>el.scrollWidth<=el.clientWidth+1),name)
  }
  await p.evaluate(()=>{S.people.at(-1).age=18;S.people.at(-1).job='Agriculteur';hud()})
  await btn('Foyer');await btn('Transmission')
  await btn('Désigner')
  await btn('Foyer');await btn('Se séparer')
  await p.evaluate(()=>{S.people[0].age=90;island.tick(50);hud();save()})
  await p.reload()
  await p.click('#stats button:first-child')
  await p.getByText('Prendre la relève · Louise').click()
  await p.waitForFunction(()=>Persona.player?.uid===12)
  await open();await btn('Transmission')
  await p.getByText(/Tu as pris la relève de Lison/).waitFor()
  assert.deepEqual(errors,[])
  console.log('Familia · couple, mariage, naissance, éducation, arbre mobile, séparation, décès et reprise après rechargement OK')
 }finally{await b.close()}
})()
