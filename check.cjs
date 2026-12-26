const {chromium}=require('playwright')
const assert=require('node:assert')
;(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true})
 try{
 const p=await b.newPage({viewport:{width:1280,height:760}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href)
 await p.waitForTimeout(500)
 if(process.env.ORBIS_SCREENSHOT)await p.screenshot({path:'Apercu.png'})
 await p.evaluate(()=>{speed(0);inspect(S.people[0])})
 await p.locator('#panel').getByText('Suivre',{exact:true}).click()
 assert(await p.evaluate(()=>following))
 await p.keyboard.press('Escape')
 console.log(await p.evaluate(()=>{
 center();select(1)
 for(let x=150;x<450&&houses().length===3;x+=5)for(let y=100;y<250&&houses().length===3;y+=5)clickMap({x,y})
 select(0);for(let i=0;i<6000;i++)tick(.1);save();return [day(),houses().length,S.people.length,S.food,S.wood,S.mood]
 }))
 await p.reload()
 assert.equal(await p.evaluate(()=>day()),13)
 await p.setViewportSize({width:390,height:844})
 console.log(await p.evaluate(()=>[...document.querySelectorAll('header>*,footer>*')].map(e=>[e.id,e.getBoundingClientRect().left,e.getBoundingClientRect().right])))
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
