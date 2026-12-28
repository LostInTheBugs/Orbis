const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const {viae}=require('./viae.cjs')
test('Viae · traversée interrompue, marché, missions, retour et reprise sans duplication',async t=>{
 const folder=fs.mkdtempSync(path.join(os.tmpdir(),'orbis-viae-'))
 t.after(()=>fs.rmSync(folder,{recursive:true,force:true}))
 let stamp=1000,drop=true
 const config={folder,now:()=>stamp,world:()=>1,ports:()=>[{port:'cap/port',visit:true}],online:()=>true,commit:()=>true}
 let hub=viae({...config,ledger:{}})
 function captain(id){
  const p={name:id,uid:1,coins:20,bag:{food:1,stone:0,wood:3}}
  const home={rate:1,game:{state:{people:[p]},persona:()=>({uid:1}),release(){}}}
  const ledger={rev:0}
  const go=async(op,options={})=>viae({...config,ledger,id,send:a=>{
   const r=hub.receive(id,a)
   if(drop){drop=false;throw Error()}
   return r
  }}).act({id,name:id},home,{op,...options})
  return {p,go}
 }
 const a=captain('nord'),b=captain('sud')
 const load={uid:1,coins:10,port:'cap/port'}
 assert.ok((await a.go('depart',load)).error)
 assert.equal(a.p.coins,10)
 hub=viae({...config,ledger:{}})
 assert.ok((await a.go('view')).trip)
 assert.ok((await a.go('depart',load)).error)
 assert.ok((await b.go('depart',load)).ok)
 assert.ok((await a.go('inn')).error)
 stamp+=16000
 assert.ok((await a.go('offer',{good:'food',price:4})).ok)
 const offer=(await b.go('view')).guests.find(v=>v.offer).offer.id
 assert.ok((await b.go('buy',{offer})).ok)
 assert.ok((await b.go('buy',{offer})).error)
 assert.ok((await a.go('mission',{kind:'freight'})).ok)
 assert.ok((await a.go('mission',{kind:'freight'})).error)
 assert.ok((await b.go('inn')).ok)
 assert.ok((await b.go('mission',{kind:'scout',point:999})).error)
 for(const point of (await b.go('view')).trip.points)assert.ok((await b.go('mission',{kind:'scout',point})).ok)
 for(const x of [a,b])assert.ok((await x.go('return')).sailing)
 stamp+=16000
 drop=true
 assert.ok((await a.go('return')).error)
 for(const x of [a,b]){
  assert.ok((await x.go('view')).landed)
  assert.ok((await x.go('return')).error)
  assert.equal(x.p.voyaging,undefined)
 }
 assert.equal(a.p.coins,30);assert.equal(b.p.coins,18)
 assert.equal(a.p.bag.food,0);assert.equal(b.p.bag.food,2)
 assert.equal(a.p.bag.wood,1)
})
