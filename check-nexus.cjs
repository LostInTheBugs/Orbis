const {host}=require('./server.cjs')
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {once}=require('node:events')

;(async()=>{
  const browser=await chromium.launch({channel:'msedge',headless:true})
  const folder=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'orbis-nexus-'))
  const server=host({folder,port:0})
  try{
    await once(server,'listening')
    const p=await browser.newPage({viewport:{width:1250,height:940}})
    p.setDefaultTimeout(5000)
    const errors=[]
    p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
    await p.goto(server.nexus)
    await p.locator('#dashboard').waitFor()
    assert.equal(await p.locator('#join').getAttribute('href'),server.invite)
    await p.locator('#backup').click()
    await p.getByText('Restaurer',{exact:true}).waitFor()
    if(process.env.NEXUS_PREVIEW){await p.locator('#notice:empty').waitFor({state:'attached',timeout:6500});await p.screenshot({path:process.env.NEXUS_PREVIEW,fullPage:true})}
    await p.locator('#name').fill('Île aux pins')
    await p.locator('#capacity').fill('4')
    await p.getByText('Enregistrer les réglages').click()
    await p.locator('h1',{hasText:'Île aux pins'}).waitFor()
    await p.reload()
    await p.locator('#dashboard').waitFor()
    assert.equal(await p.locator('#capacity').inputValue(),'4')
    p.on('dialog',d=>d.accept())
    await p.getByText('Restaurer',{exact:true}).click()
    await p.getByText('Village restauré').waitFor()
    await p.setViewportSize({width:390,height:844})
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    if(process.env.NEXUS_UPDATE){
      await p.locator('#check').click()
      await p.locator('#release',{hasText:'Aucune version plus récente'}).waitFor({timeout:40000})
    }
    assert.deepEqual(errors,[])
    console.log('Nexus OK · affichage, réglages, archivage et restauration')
  }finally{
    await browser.close()
    await new Promise(resolve=>server.close(resolve))
    fs.rmSync(folder,{recursive:true})
  }
})()
