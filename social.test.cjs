const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const {social}=require('./social.cjs')
const {createIsland}=require('./engine.js')
function start(t){
 const folder=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'orbis-societas-'))
 t.after(()=>fs.rmSync(folder,{recursive:true,force:true}))
 const game=createIsland(),s=game.state,home={rate:1,game}
 const users=['Zoé','Max','Éva'].map((name,i)=>({name,id:'user'+i,role:'player'}))
 let time=10000
 const clients=new Map()
 const [p,q]=s.people
 for(const [i,user] of users.entries()){
  const v=s.people[i]
  clients.set(user.id,{game,livesHere:true,last:time})
  game.control(user.id,{op:'play',uid:v.uid})
  v.coins=100
 }
 const make=()=>social({folder,users:()=>users,clients,now:()=>time})
 let api=make()
 const act=(i,op,params={})=>api.act(users[i],home,{op,uid:s.people[i].uid,...params})
 return {game,s,home,p,q,clients,users,act,api,restart:()=>{api=make()},wait:()=>{time+=130000}}
}
test('Courrier privé hors ligne, consentement mutuel, blocage et persistance séparée',t=>{
 const {s,clients,act,restart,api}=start(t)
 clients.delete('user1')
 assert.ok(act(0,'friend',{to:'Max'}).ok)
 assert.equal(act(1,'view').contacts.find(v=>v.name==='Zoé').friend,'waiting')
 assert.ok(act(1,'friend',{to:'Zoé'}).ok)
 assert.ok(act(0,'message',{to:'Max',text:'bonjour privé'}).ok)
 assert.equal(api.summary('user1'),1)
 assert.equal(JSON.stringify(s).includes('bonjour privé'),false)
 assert.equal(act(2,'view',{to:'Max'}).letters.length,0)
 restart()
 const b=act(1,'view',{to:'Zoé'})
 assert.equal(b.letters[0].text,'bonjour privé')
 assert.equal(b.contacts.find(v=>v.name==='Zoé').friend,'yes')
 assert.ok(act(1,'block',{to:'Zoé'}).ok)
 assert.ok(act(0,'message',{to:'Max',text:'Non'}).error)
 assert.ok(act(0,'friend',{to:'Max'}).error)
})
test('Transaction atomique entre les deux personnages, refus des rejouages et des offres expirées',t=>{
 const {act,p,q,wait}=start(t)
 p.bag.wood=3
 const offer={to:'Max',recipient:q.uid,good:'wood',qty:2,price:7}
 assert.ok(act(0,'offer',offer).ok)
 const {id}=act(1,'view').trades[0]
 assert.ok(act(2,'accept',{id}).error)
 q.bag.food=12
 assert.ok(act(1,'accept',{id}).error)
 assert.equal(p.bag.wood,3)
 q.bag.food=0
 assert.ok(act(1,'accept',{id}).ok)
 assert.ok(act(1,'accept',{id}).error)
 assert.deepEqual([p.coins,q.coins,p.bag.wood,q.bag.wood],[107,93,1,2])
 assert.ok(act(0,'transfer',{to:'Max',recipient:q.uid,qty:-10}).error)
 assert.ok(act(0,'transfer',{to:'Max',recipient:q.uid,qty:4}).ok)
 assert.equal(p.coins+q.coins,200)
 assert.ok(act(0,'offer',{...offer,qty:1}).ok)
 wait()
 assert.equal(act(1,'view').trades.length,0)
})
test('Emploi prépayé, guilde, logement et voix citoyenne sans double vote',t=>{
 const {s,act,p,q,game}=start(t)
 assert.ok(act(0,'create',{name:'Marins'}).ok)
 const guild=s.society.guilds[0]
 assert.ok(act(1,'join',{id:guild.id}).ok)
 assert.ok(act(1,'donate',{qty:20}).ok)
 assert.ok(act(1,'hall',{house:q.home}).error)
 assert.ok(act(0,'hall',{house:p.home}).ok)
 assert.equal(guild.coins,0)
 assert.ok(act(0,'post',{good:'wood',qty:2,price:8}).ok)
 assert.equal(p.coins,92)
 const {id}=s.society.jobs[0]
 assert.ok(act(0,'fill',{id}).error)
 q.bag.wood=2
 const before=s.wood
 assert.ok(act(1,'fill',{id}).ok)
 assert.ok(act(1,'fill',{id}).error)
 assert.equal(q.coins,88)
 assert.equal(s.wood,before+2)
 assert.equal(guild.progress,1)
 const h=game.houses().at(-1)
 assert.ok(act(1,'rent',{house:h.id}).ok)
 assert.equal(q.home,h.id)
 assert.ok(act(1,'buy',{house:h.id}).ok)
 assert.equal(s.market.owners[h.id],q.uid)
 const candidate=game.candidates()[0].uid
 assert.ok(act(1,'vote',{candidate}).ok)
 assert.ok(act(1,'vote',{candidate}).error)
 s.civitas.next=2
 for(let i=0;i<105;i++)game.tick(.5)
 assert.equal(s.civitas.choices,undefined)
 assert.ok(s.civitas.election.results.find(v=>v.id===candidate).votes>=1)
 assert.equal(s.civitas.election.results.reduce((n,v)=>n+v.votes,0),s.civitas.election.total)
})
