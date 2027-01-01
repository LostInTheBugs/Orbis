const test=require('node:test'),assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const X=require('./exploratio.js'),{archipelago}=require('./archipelago.cjs')
const {viae}=require('./viae.cjs')
function yard(){
 const s={people:Array.from({length:16},(_,uid)=>({uid,name:'Matelot '+uid,age:30})),objects:[{type:'Chantier naval'}],wood:80,food:80,stone:12,maris:{},amber:0,pearl:0,coral:0}
 assert.equal(X.order(s,{op:'build'}),undefined)
 assert.ok(X.order(s,{op:'build'}))
 assert.deepEqual([s.wood,s.stone],[68,8])
 return s
}
test('Exploratio · provisions, reprise, équipage réservé et carte unique',()=>{
 const s=yard(),d=X.coasts(s)[1],a={op:'sail',safe:true}
 assert.ok(X.order(s,a,d,{...X.defaults,range:100}))
 assert.ok(X.order(s,a,d,X.defaults,()=>true))
 assert.equal(s.food,80)
 assert.equal(X.order(s,a,d,X.defaults,uid=>uid===1,()=>.9),undefined)
 assert.equal(s.food,69)
 assert.deepEqual(s.maris.survey.trip.crew.map(c=>c.uid),[0,2,3])
 assert.ok(X.order(s,a,d))
 const copy=JSON.parse(JSON.stringify(s))
 X.tick(copy,34,()=>{})
 assert.ok(copy.maris.survey.trip)
 X.tick(copy,1,()=>{})
 X.tick(copy,100,()=>{})
 assert.deepEqual(copy.maris.survey.known,['wind-1'])
 assert.equal(copy.pearl,3)
 assert.equal(copy.maris.survey.relics.length,1)
 assert.equal(copy.people.some(p=>p.voyaging),false)
})
test('Exploratio · naufrage sans perte de personnes ni gain',()=>{
 const s=yard()
 X.order(s,{op:'sail',safe:false},X.coasts(s)[0],{...X.defaults,frequency:100,severity:100})
 X.tick(s,35,()=>{})
 assert.match(s.maris.survey.journal[0],/Naufrage/)
 assert.equal(s.people.filter(p=>p.voyaging).length,0)
 assert.equal(s.maris.survey.known.length,0)
 assert.equal(s.amber,0)
})
test('Exploratio · réglages atomiques et plafonds de fondation',()=>{
 const a=archipelago(null,[],true),m=a.mundus
 const exploration={...X.defaults,range:100,players:0,npc:1}
 assert.equal(m.configure({...m.state.rules,exploration}),undefined)
 assert.ok(m.configure({...m.state.rules,exploration:{...exploration,severity:101}}))
 assert.deepEqual(archipelago(a.snapshot(),[],true).mundus.state.rules.exploration,exploration)
 assert.equal(X.limit(exploration,a.capital,{}),true)
 assert.equal(X.limit(exploration,{id:'nation-1'},{}),false)
 assert.equal(X.limit(exploration,{id:'nation-1'},{a:{parent:'nation-1'}}),true)
 assert.match(a.imperium.provinces.found(a.capital,{},{}),/Limite/)
})
test('Exploratio · relevé fédéré, brouillard, partage consenti et persistant',async t=>{
 const folder=fs.mkdtempSync(path.join(os.tmpdir(),'orbis-chart-'))
 t.after(()=>fs.rmSync(folder,{recursive:true,force:true}))
 const config={folder,ports:()=>['A/port','A/home','B/port','B/far'].map(port=>({port,name:port,visit:true})),online:()=>true,world:()=>1,commit:()=>true}
 let hub=viae({...config,ledger:{}})
 const players={}
 for(const name of ['Jean','Anne','Lise']){
  const state=yard(),home={id:'home',owner:name,rate:1,game:{state,controlled:()=>false,persona:()=>null}}
  const rules={exploration:{...X.defaults,frequency:0}}
  const x=viae({...config,id:'A',ledger:{rev:0},getSea:()=>({find:()=>home,mundus:{state:{rules}},imperium:{}}),send:a=>hub.receive('A',a)})
  players[name]={state,rules,go:(op,args={})=>x.act({name,id:name},home,{op,...args})}
 }
 const {Jean,Anne,Lise}=players,port='B/far',fog=async u=>(await u.go('view',{fog:false,charts:[port]})).ports[3].fog
 assert.equal(await fog(Jean),true)
 assert.ok((await Jean.go('shareMap',{to:'A/Anne',port})).error)
 assert.ok((await Jean.go('surveyPort',{port,safe:false})).ok)
 assert.equal(await fog(Jean),true)
 X.tick(Jean.state,500,()=>{})
 assert.equal(await fog(Jean),false)
 assert.ok((await Jean.go('shareMap',{to:'A/Anne',port})).ok)
 const {id}=(await Anne.go('view')).letters[0]
 assert.equal(await fog(Anne),true)
 assert.ok((await Lise.go('readMap',{id})).error)
 assert.ok((await Anne.go('readMap',{id})).ok)
 hub=viae({...config,ledger:{}})
 assert.equal(await fog(Anne),false)
 assert.equal(await fog(Lise),true)
 Lise.rules.exploration.fog=false
 assert.equal(await fog(Lise),false)
 Lise.rules.exploration.fog=true
 assert.equal(await fog(Lise),true)
})
