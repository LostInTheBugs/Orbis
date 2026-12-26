const {test}=require('node:test')
const assert=require('node:assert/strict')
const Terra=require('./terra.js')
const {createIsland}=require('./engine.js')
const world=(layout,seed)=>createIsland(null,undefined,{layout,seed})

test('Le relief et les ressources sont reproductibles après éviction du cache',()=>{
  const a=world('island','Érable')
  const map=Terra.map(a.state.terra)
  for(const layout of Object.keys(Terra.layouts))world(layout,'autre')
  const b=world('island','E\u0301rable')
  assert.deepEqual(b.state,a.state)
  assert.deepEqual(Terra.map(b.state.terra),map)
  assert.notDeepEqual(world('island','Opale').state.objects,b.state.objects)
  for(const input of [{seed:''},{layout:'inconnu'},{generator:2},{seed:'x'.repeat(41)}])
    assert.throws(()=>Terra.recipe({...a.state.terra,...input}))
})

test('Le village, ses chemins et ses champs restent accessibles sur les quatre reliefs',()=>{
  for(const layout of Object.keys(Terra.layouts)){
    for(let i=0;i<24;i++){
      const a=world(layout,'Sauge-'+i)
      const w=a.state
      for(const o of [...w.roads,...w.people,...w.objects.filter(o=>!['Forêt','Rocher'].includes(o.type))]){
        assert.ok(a.reachable(o)&&a.elevation(o.x,o.y)>=2,JSON.stringify([w.terra,o]))
        if(o.type==='Champ')assert.ok(a.soil(o.x,o.y).yield>=2)
      }
      assert.equal(a.act(1,{x:225,y:185}),undefined)
      if(!i){
        for(let j=0;j<2500;j++)a.tick(.1)
        assert.ok(w.people.length>=8)
        assert.ok(w.wood>16)
      }
    }
  }
})

test('Le granit sert à créer des îlots et le remblai survit à la sauvegarde',()=>{
  const a=world('small','Granit')
  const p={x:45,y:45}
  a.state.stone=0
  assert.match(a.act(5,p),/pierre/)
  const rock=a.state.objects.find(o=>o.type==='Rocher'&&a.hit(o)===o)
  a.act(6,rock)
  assert.equal(a.state.stone,3)
  a.act(5,p)
  assert.equal(a.state.stone,2)
  const b=createIsland(structuredClone(a.state))
  assert.equal(b.elevation(p.x,p.y),36)
  assert.match(b.act(4,p),/Relie/)
  assert.ok(world('small','Granit').elevation(p.x,p.y)<0)
})

test('La météo suit la graine et le temps de simulation',()=>{
  const terra={seed:'Opale-3187',layout:'archipelago'}
  const sky=time=>Terra.sky({time,terra})
  assert.equal(sky(0).night,0)
  assert.equal(sky(33).night,1)
  assert.equal(sky(50).hours,8)
  assert.deepEqual(new Set(Array.from({length:24},(_,i)=>50*i).map(t=>sky(t).weather)),new Set(['Soleil','Pluie','Brume','Neige']))
})
