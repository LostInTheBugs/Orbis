const fs=require('node:fs')
const os=require('node:os')
const path=require('node:path')
const MiB=1048576
function volume(folder){
 let bytes=0
 function walk(dir){
  for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
   const file=path.join(dir,entry.name)
   if(entry.isDirectory())walk(file)
   else if(entry.isFile())bytes+=fs.statSync(file).size
  }
 }
 try{
  const v=fs.statfsSync(folder)
  walk(folder)
  return {data:Math.round(bytes/MiB*100)/100,free:Math.round(v.bavail*v.bsize/MiB),total:Math.round(v.blocks*v.bsize/MiB)}
 }catch{return null}
}
function monitor(folder,counts){
 const file=path.join(folder,'metrics.json')
 let series=[],recent=[],storage=null,failed=false,usage=process.cpuUsage(),last=performance.now()
 let diskAt=0
 let ticks=0,work=0,peak=0,current
 try{
  const rows=JSON.parse(fs.readFileSync(file,'utf8'))
  series=rows.filter(v=>v&&Number.isFinite(v.at)&&v.at>Date.now()-86400000&&v.at<=Date.now()).slice(-1440)
 }catch{}
 function persist(){
  try{
   fs.writeFileSync(file+'.tmp',JSON.stringify(series),{mode:0o600})
   fs.renameSync(file+'.tmp',file);failed=false
  }catch{failed=true}
 }
 function step(ms){ticks++;work+=ms;peak=Math.max(peak,ms)}
 function sample(){
  const now=performance.now(),at=Date.now(),span=now-last,delta=process.cpuUsage(usage)
  usage=process.cpuUsage();last=now
  const cpu=span>=100?Math.round((delta.user+delta.system)/span)/10:null
  if(at-diskAt>=60000){storage=volume(folder);diskAt=at}
  current={data:storage?.data??null,at,...counts(),cpu,memory:Math.round(process.memoryUsage().rss/MiB),
    tick:ticks?Math.round(work/ticks*100)/100:null,peak:ticks?Math.round(peak*100)/100:null,
    hz:ticks?Math.round(ticks*10000/span)/10:null}
  ticks=work=peak=0
  recent.push(current)
  if(recent.length>181)recent.shift()
  if(!series.length||at-series.at(-1).at>=60000){
   if(current.cpu!==null){
    series.push(current)
    series=series.filter(p=>p.at>at-86400000).slice(-1440)
    persist()
   }
  }
  return current
 }
 function report(range,world){
  const minutes=[15,60,1440].includes(range)?range:15
  const since=Date.now()-minutes*60000
  const history=series.filter(p=>p.at>=since&&p.at<recent[0].at).concat(recent.filter(p=>p.at>=since))
  const now={...current,...counts()}
  if(world)delete now.data
  return {minutes,history:world?history.map(({data,...row})=>row):history,now,failed,uptime:Math.floor(process.uptime()),
    ...(!world?{storage,hostRAM:Math.round(os.totalmem()/MiB),cores:os.availableParallelism()}:{})}
 }
 sample()
 return {sample,step,report,lowDisk:()=>!!storage&&storage.free<512,latest:()=>current,close(){
  if(current.cpu!==null&&current.at!==series.at(-1)?.at){series.push(current);persist()}
 }}
}
module.exports={monitor}
