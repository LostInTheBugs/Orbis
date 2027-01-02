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
   S.people[0].coins=100
   S.people[0].workshop={sales:0,serial:4,xp:[0,0,0,0],stock:['clock','sofa','fern','lamp'].map((item,i)=>({item,grade:i%3,id:i+1,maker:'Lison'}))}
   paint();hud()
  })
  await p.click('#villageMenu');await p.click('#menuShops')
  const close=()=>p.getByLabel('Fermer les boutiques').click()
  const btn=t=>p.locator('#shops').getByText(t,{exact:true}).click()
  await close()
  await p.click('#stats button:first-child');await p.click('#roster button:first-child');await p.click('#incarnate')
  await p.evaluate(()=>speed(0))
  await p.locator('#heroActions').getByText('Boutiques').click()
  await btn('Louer 7 jours · 5 pièces');await btn('Gestion')
  await p.getByLabel('Enseigne',{exact:true}).fill('À la lanterne')
  await p.getByLabel('Couleur',{exact:true}).selectOption('2')
  await p.getByLabel('Ouverture',{exact:true}).selectOption('7')
  await btn('Enregistrer');await btn('Embaucher · 6 pièces')
  await btn('Vitrine')
  for(let i=0;i<4;i++)await btn('Exposer')
  await p.getByLabel('Tarif Horloge').selectOption('13')
  await p.locator('#shopBody').getByText('Modifier le prix').first().click()
  if(process.env.SHOP_PREVIEW)await p.locator('#shops').screenshot({path:'Emporium.png'})
  await p.setViewportSize({width:375,height:720})
  for(const name of ['La rue','Vitrine','Gestion','Comptes']){
   await btn(name)
   assert.ok(await p.locator('#shops').evaluate(n=>n.scrollWidth<=n.clientWidth+1),name)
  }
  await p.getByText('Jour 1 · Recettes 0 · Frais 11 · Solde -11').waitFor()
  await close();await p.click('#civilMode')
  await p.evaluate(()=>{speed(0);S.people[2].coins=80;for(let i=0;i<300;i++)island.tick(.05);save()})
  await p.reload()
  assert.deepEqual(await p.evaluate(()=>{const b=S.shops[1];return [b.name,b.start,b.color,b.sales,b.lots.length]}),['À la lanterne',7,2,1,3])
  assert.deepEqual(errors,[])
  console.log('Emporium · boutique, vitrine, vendeur, graphique mobile, vente autonome et reprise OK')
 }finally{await b.close()}
})()
