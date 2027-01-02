const {test}=require('node:test')
const assert=require('node:assert/strict')
const {createIsland}=require('./engine')
const F=require('./familia')
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
function play(g,p,key='a'){
 assert.equal(g.control(key,{uid:p.uid,op:'play'}),undefined)
 return (kind,target)=>g.control(key,{uid:p.uid,op:'family',kind,target})
}
function setup(){
 const g=createIsland(),s=g.state,[p,q]=s.people
 const act=play(g,p)
 p.coins=20;p.skill=12;s.food=250
 return {g,s,p,q,act}
}
test('Familia · adultes célibataires, liens, mariage et séparation',()=>{
 const {g,s,p,q,act}=setup()
 assert.ok(act('marry',2));assert.ok(act('couple',2))
 assert.equal(act('meet',2),undefined)
 assert.ok(act('meet',2))
 assert.equal(act('couple',2),undefined)
 assert.ok(act('marry',2))
 g.tick(50);p.bonds[2]=16
 assert.equal(act('marry',2),undefined)
 assert.equal(p.married,q.married)
 assert.equal(act('child',2),undefined)
 assert.equal(act('separate',2),undefined)
 assert.ok(!p.partner&&!q.partner&&!q.project&&!p.married)
 assert.ok(s.historia.events.some(e=>e.type==='family'&&e.text.includes('Mariage')))
 g.tick(50);assert.ok(!p.partner&&!q.partner)
})
test('Familia · pas de couple entre proches ou avec un mineur',()=>{
 const {s,p,q,act}=setup()
 p.bonds[2]=100
 s.family[1].parents=[3];s.family[2].parents=[4];s.family[4].parents=[3]
 assert.ok(act('couple',2));assert.ok(act('meet',2))
 s.family[2].parents=[];q.age=17
 assert.ok(act('couple',2));assert.ok(act('meet',2))
})
test('Familia · accord réciproque, refus, expiration, projet partagé',()=>{
 const {g,s,p,q,act}=setup()
 const reply=play(g,q,'b')
 p.bonds[2]=q.bonds[1]=80
 act('couple',2)
 assert.ok(!p.partner);assert.equal(p.proposal.to,2)
 reply('refuse',1);assert.ok(!p.proposal)
 act('couple',2);s.time=250
 reply('couple',1);assert.ok(!p.partner)
 act('couple',2);assert.equal(p.partner,2)
 act('marry',2);assert.ok(!p.married)
 reply('marry',1);assert.equal(q.married,6)
 reply('child',1);assert.ok(!p.project)
 act('child',2);assert.equal(p.project,6)
 g.tick(50)
 assert.deepEqual(s.family[9].parents,[1,2])
 assert.ok(!p.project&&!q.project)
})
test('Familia · naissance en attente, enseignement et apprentissage à 16 ans',()=>{
 const {g,s,p,act}=setup()
 p.bonds[2]=18;act('couple',2);act('child',2)
 s.populationLimit=8;g.tick(50)
 assert.equal(s.people.length,8);assert.ok(p.project)
 s.populationLimit=9;g.tick(50)
 const child=s.people.at(-1)
 assert.equal(s.family[child.uid].born,3)
 assert.ok(act('teach',3))
 const cash=p.coins,energy=p.energy,level=child.mentor?.skill||0
 assert.equal(act('teach',child.uid),undefined)
 assert.ok(act('teach',child.uid))
 assert.equal(p.coins,cash-1);assert.equal(p.energy,energy-5)
 assert.equal(child.mentor.skill,level+1)
 child.age=15;g.tick(50)
 assert.equal(child.job,p.job);assert.ok(child.skill>=level+1)
 assert.ok(act('teach',child.uid))
})
test('Familia · patrimoine partagé et choix d’un petit-enfant',()=>{
 const {g,s,p,act}=setup()
 p.founderHero=true;p.coins=17
 s.family[2].parents=[1];s.family[3].parents=[1];s.family[4].parents=[2]
 assert.ok(act('heir',5));assert.ok(act('heir',1))
 assert.equal(act('heir',4),undefined)
 assert.ok(g.control('b',{op:'play',uid:4}))
 assert.ok(F.descendants(s,1).has(4))
 p.age=90;g.tick(50)
 assert.equal(g.persona('a'),null)
 const b=createIsland(structuredClone(s))
 assert.equal(F.successor(b.state,1),4)
 assert.equal(b.state.people.find(v=>v.founderHero).uid,4)
 const [first,second]=b.state.people
 assert.equal(first.legacies[0].coins+second.legacies[0].coins,17)
 assert.equal(b.control('a',{op:'play',uid:4}),undefined)
})
test('Familia · une réservation exclut les autres parents et se libère au retrait',()=>{
 const {g,s,act,q}=setup()
 const other=play(g,q,'b')
 s.family[3].parents=[1,2]
 assert.equal(act('heir',3),undefined)
 assert.ok(other('heir',3))
 assert.equal(act('heir',null),undefined)
 assert.equal(other('heir',3),undefined)
 s.people[2].age=90;g.tick(50)
 assert.ok(!q.heir)
})
test('Familia · citoyen hors ligne, redémarrage et protection de la relève',async t=>{
 const folder=fs.mkdtempSync(path.join(os.tmpdir(),'orbis-familia-'))
 t.after(()=>fs.rmSync(folder,{recursive:true,force:true}))
 const {archipelago}=require('./archipelago.cjs')
 const auth=require('./access.cjs').access(folder,()=>'private',()=>{},Date.now,true)
 const password='local-familia-test'
 const owner=(await auth.auth({name:'Ariane',password,action:'register',invite:auth.issue('player',1).code},'local',true)).user
 const sea=archipelago(null,[owner],true),home=sea.byOwner(owner.id),g=home.game,s=g.state
 auth.account(owner,{action:'welcome',enabled:true})
 const invite=auth.account(owner,{action:'profile'}).invitation.code
 const citizen=(await auth.auth({name:'Jade',password,action:'register',invite,citizen:true},'local',true,sea.byOwner)).user
 sea.provision(citizen)
 const p=s.people.find(v=>v.uid===citizen.resident),q=s.people.find(v=>v!==p)
 const act=play(g,p,citizen.id)
 s.family[q.uid].parents=[p.uid]
 assert.equal(act('heir',q.uid),undefined)
 g.release(citizen.id);p.age=90;g.tick(50)
 assert.ok(home.residents.has(q.uid))
 fs.writeFileSync(path.join(folder,'village.json'),JSON.stringify({format:3,...sea.snapshot()}))
 const {once}=require('node:events')
 for(let i=0;i<2;i++){
  const host=require('./server.cjs').host({folder,port:0})
  try{
   if(!host.listening)await once(host,'listening')
   const post=async(route,body,token='')=>(await fetch('http://127.0.0.1:'+host.address().port+route,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(body)})).json()
   const login=async name=>(await post('/auth',{action:'login',name,password})).token
   const cmd=[{command:'persona',op:'play',uid:q.uid}]
   const denied=await post('/sync',{actions:cmd},await login('Ariane'))
   assert.match(denied.error,/réservé/)
   const own=await post('/sync',{actions:cmd},await login('Jade'))
   assert.equal(own.territory.resident,q.uid)
   assert.equal(own.persona.uid,q.uid)
   assert.equal(own.territory.writable,false)
  }finally{await new Promise(r=>host.close(r))}
 }
})
