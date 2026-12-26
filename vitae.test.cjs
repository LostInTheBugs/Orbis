const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const {createIsland}=require('./engine.js')
const {version}=require('./version.json')
test('L’entrée web est autonome et identique au fichier local historique',()=>{
 const html=fs.readFileSync('index.html','utf8')
 assert.equal(html,fs.readFileSync('Belle-Rive.html','utf8'))
 assert.ok(html.includes('name="orbis-version" content="'+version+'"'))
 assert.doesNotMatch(html,/<script src=|<link rel="stylesheet"/)
})
test('Les métiers, les couples, les familles et les échanges persistent',()=>{
 const a=createIsland(null,undefined,{seed:'Opale-3187',layout:'continent'})
 assert.equal(a.act(1,{x:50,y:200}),undefined)
 for(let i=0;i<5000;i++)a.tick(.1)
 const s=a.state
 assert.ok(s.fish>0&&s.crafted>0)
 const hamlet=Object.values(s.hamlets)[0]
 assert.ok(hamlet.sent>0)
 assert.ok(s.people.some(p=>s.family[p.uid].parents.length===2))
 for(const p of s.people){
   if(p.partner)assert.equal(s.people.find(v=>v.uid===p.partner).partner,p.uid)
   for(const k of ['energy','health','joy','hunger'])assert.ok(p[k]>=0&&p[k]<=100)
 }
 assert.deepEqual(createIsland(structuredClone(s)).state,s)
})
test('Les anciennes parties gagnent des métiers et la pénurie dégrade la santé',()=>{
 const saved=structuredClone(createIsland().state)
 delete saved.family
 for(const p of saved.people)for(const k of ['hunger','health','job','energy','bonds','joy'])delete p[k]
 saved.food=0;saved.time=49.99
 const a=createIsland(saved)
 a.tick(.05)
 assert.ok(a.state.people.every(p=>p.job&&p.health<100&&p.hunger===100))
})
