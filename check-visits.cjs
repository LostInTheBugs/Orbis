const {chromium}=require('playwright')
const {host}=require('./server.cjs')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {once}=require('node:events')
;(async()=>{
  const browser=await chromium.launch({channel:'msedge',headless:true})
  const folder=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'orbis-edge-'))
  const world=require('./engine.js').createIsland().state
  world.people[0].coins=70
  fs.writeFileSync(path.join(folder,'village.json'),JSON.stringify({world,format:1,rate:1}))
  const server=host({folder,port:0})
  const errors=[]
  try{
    await once(server,'listening')
    const [a,b]=await Promise.all([browser.newPage(),browser.newPage()])
    const pages=[a,b]
    const nexus=await browser.newPage()
    nexus.on('pageerror',e=>errors.push(e.message))
    await nexus.goto(server.monde)
    await nexus.locator('#communityTab').click()
    const links=[]
    for(let i=0;i<2;i++){
      await nexus.locator('#issue').click()
      await nexus.waitForFunction(old=>document.querySelector('#ticketUrl').value!==old,links.at(-1)||'')
      links.push(await nexus.locator('#ticketUrl').inputValue())
    }
    await Promise.all(pages.map(async (p,i)=>{
      p.on('pageerror',e=>errors.push(e.message))
      p.setDefaultTimeout(9000)
      await p.goto(links[i])
      if(i===0&&process.env.ORBIS_PREVIEW){
        await p.locator('#signup').waitFor()
        await p.screenshot({path:'Connexion.png'})
      }
      await p.locator('#nickname').fill(i?'Marc':'Alice')
      await p.locator('#pass').fill('village-test-1234')
      await p.locator('#signup').click()
      await p.getByText('Coop · 2 joueurs').waitFor()
    }))
    for(const p of pages){
      await p.click('#stats button:first-child')
      await p.locator('#roster button').nth(p===a?0:4).click()
      await p.click('#incarnate')
      await p.locator('#persona').waitFor()
    }
    const act=(p,label)=>p.locator('#heroActions').getByText(label,{exact:true})
    await act(a,'Chez moi').click()
    await act(a,'Domus').click()
    await a.getByText('Chambre · 20 pièces').click()
    await a.getByText('Voir la chambre').waitFor()
    await a.locator('#lifeBody').getByText('Inviter',{exact:true}).click()
    await a.locator('#lifeBody').getByText(/^Inviter /).click()
    await b.locator('#heroActions').getByText(/^Visiter /).click()
    await act(b,'Chambre des enfants').click()
    await b.locator('#roomName').getByText(/En visite · Chambre/).waitFor()
    assert.equal(await act(b,'Domus').count(),0)
    await a.getByText(/^Terminer la visite/).click()
    await b.locator('#room').waitFor({state:'hidden'})
    assert.deepEqual(errors,[])
    console.log('Domus · visite en coopération, chambre et retour au village OK')
  }finally{
    await browser.close()
    await new Promise(resolve=>server.close(resolve))
    fs.rmSync(folder,{recursive:true})
  }
})()
