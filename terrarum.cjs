const fs=require('node:fs'),path=require('node:path')
const distance=(a,b)=>Math.round(Math.hypot(a.x-b.x,a.y-b.y))
function region(y){
 const latitude=Math.abs(y)
 return latitude>=130?{climate:'Boréal',resource:'stone'}:latitude>=58?{climate:'Tempéré',resource:'wood'}:{climate:'Tropical',resource:'food'}
}
function geography(folder){
 const file=path.join(folder,'terrarum.json')
 let state=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):{nodes:[],points:{},seen:{}}
 function map(rows,home,player,arrived,fogEnabled=true){
  let next=state
  function edit(){if(next===state)next=structuredClone(state);return next}
  const used=new Set(Object.values(state.points).map(p=>p.x+','+p.y))
  for(const {port} of rows){
   if(next.points[port])continue
   const node=port.split('/')[0]
   if(!next.nodes.includes(node))edit().nodes.push(node)
   const k=next.nodes.indexOf(node),angle=k*2.39996
   const x=Math.round(Math.sqrt(k)*6*Math.cos(angle)),y=Math.round(Math.sqrt(k)*5*Math.sin(angle))
   for(let i=0;;i++){
    const r=Math.ceil((Math.sqrt(i+1)-1)/2),j=i-(2*r-1)**2
    const a=!i?0:j<2*r?r:j<4*r?3*r-j:j<6*r?-r:j-7*r
    const b=!i?0:j<2*r?j-r:j<4*r?r:j<6*r?5*r-j:-r
    const p={x:(x+a)*74,y:(y+b)*58}
    if(used.has(p.x+','+p.y))continue
    edit().points[port]=p;used.add(p.x+','+p.y);break
   }
  }
  for(const port of Array.isArray(arrived)?arrived:[arrived]){
   if(!port||!Object.hasOwn(next.points,port)||next.seen[player]?.includes(port))continue
   const seen=edit().seen
   ;(seen[player]??=[]).push(port)
  }
  if(next!==state){
   fs.writeFileSync(file+'.tmp',JSON.stringify(next),{mode:0o600})
   fs.renameSync(file+'.tmp',file);state=next
  }
  const origin=state.points[home]||state.points[home.split('/')[0]+'/port']||{x:0,y:0}
  const visited=(state.seen[player]||[]).map(k=>state.points[k])
  return rows.map(p=>{
   const point=state.points[p.port],miles=distance(origin,point)
   const seconds=Math.min(60,8+Math.ceil(miles/45))
   const fog=fogEnabled&&!p.port.endsWith('/port')&&miles>165&&!visited.some(v=>distance(v,point)<=165)
   const info=fog?{port:p.port,name:'Terre inconnue',visit:p.visit,shore:'',scene:''}:{...p,...region(point.y)}
   return {...info,...point,miles,seconds,fog}
  })
 }
 return map
}
function locate(shore){
 let best=-1,score=Infinity
 for(let i=0;i<shore.length;i++){
  const d=Math.hypot(i%36-18,Math.floor(i/36)-10)
  if(+shore[i]>=2&&d<score){score=d;best=i}
 }
 return best
}
function route(shore,from,to){
 if(!Number.isInteger(to)||to<0||to>=720||!(+shore[to]>=2)||from<0)return null
 const q=[from],prev=new Map([[from,null]])
 for(const n of q){
  if(n===to){
   const path=[]
   for(let i=n;i!==null;i=prev.get(i))path.unshift(i)
   return path
  }
  for(const v of [n-36,n+36,n-1,n+1]){
   if(Math.abs(n%36-v%36)>1||prev.has(v)||!(+shore[v]>=2))continue
   prev.set(v,n);q.push(v)
  }
 }
 return null
}
function rename(t,value){
 const name=typeof value==='string'?value.trim().normalize('NFC'):''
 if(!/^[\p{L}\p{N}][\p{L}\p{N} ’-]{1,29}$/u.test(name))return 'Nom de 2 à 30 caractères, lettres, chiffres, espaces, tirets ou apostrophes typographiques.'
 t.game.state.placeName=name
}
const wild=new Map()
function frontier(node,claim){
 if(!wild.has(node)){
  const {height,biome}=require('./terra.js').map({generator:1,layout:'small',seed:'Récif-'+node.slice(0,24)})
  let shore=''
  const trees=[]
  for(let y=8;y<360;y+=18)for(let x=8;x<640;x+=18){
   const i=x+y*640,h=height[i]
   shore+=h< -8?'0':h<0?'1':h<14?'2':String(Math.min(8,2+biome[i]))
   if(h>=14&&(x+y*5)%7===0&&trees.length<105)trees.push(Math.round(x/3),y/2,2)
  }
  wild.set(node,{shore,trees})
 }
 const {shore,trees}=wild.get(node)
 const cell=claim?.cell
 const marks=claim?[...trees,Math.round((cell%36+.5)*640/108),Math.round((Math.floor(cell/36)+.5)*9),0]:trees
 return {port:node+'/reef',layout:'small',name:claim?.name||'Récif de '+node.slice(0,5),pop:0,shore,scene:Buffer.from(marks).toString('base64'),visit:true,frontier:true,founder:claim?.nameBy}
}
module.exports={geography,locate,route,rename,frontier}
