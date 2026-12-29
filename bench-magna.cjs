const {createIsland}=require('./engine.js')
const {gzipSync}=require('node:zlib')
const assert=require('node:assert/strict')
function metropolis(size){
 const g=createIsland(null,undefined,{layout:'magna',seed:'Orbis-Magna'}),s=g.state
 s.time=2549.975;s.populationLimit=size;s.wood=3000;s.food=10000;s.stone=300;s.aetas.age=5
 s.objects=s.objects.filter(o=>o.type!=='Forêt'||o.x<90||o.x>550||o.y<70||o.y>310)
 for(let y=78;y<310;y+=32)for(let x=100;x<550;x+=38){
  if(g.houses().length<28)g.act(1,{x,y})
 }
 const houses=g.houses()
 assert.equal(g.capacity(),size)
 for(let i=s.people.length;i<size;i++){
  const uid=++s.personId,name='Magna '+uid,h=houses[i%houses.length]
  s.people.push({...structuredClone(s.people[i%8]),uid,id:i,name,home:h.id,x:h.x,y:h.y,age:2+i%68,bonds:{},path:[],partner:null})
  s.family[uid]={name,parents:[]}
 }
 return createIsland(s)
}
if(require.main===module)for(const size of [360,1000]){
 const g=metropolis(size),s=g.state,times=[]
 function step(){
  const start=performance.now()
  g.tick(.05,365,11)
  return performance.now()-start
 }
 const rollover=step()
 assert.equal(s.urban.census.length,1)
 for(let n=0;n<500;n++)times.push(step())
 times.sort((a,b)=>a-b)
 const json=JSON.stringify(s)
 console.log({size,pop:s.people.length,rollover,median:times[250],p95:times[474],peak:times.at(-1),bytes:Buffer.byteLength(json),gzip:gzipSync(json,{level:1}).length})
}
module.exports={metropolis}
