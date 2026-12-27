const fs = require('node:fs')
const path = require('node:path')
const {randomBytes} = require('node:crypto')
const {execFile} = require('node:child_process')
const run = require('node:util').promisify(execFile)
const release = require('./version.json')
const defaults = {name:'Belle-Rive', capacity:16, persistent:false, interval:30,mode:'private'}
const archivePattern = /^\d{13}-(auto|manuel|avant)-[a-f0-9]{8}\.json$/

function settings(input) {
  const {name, capacity, persistent, interval, mode='private'} = input || {}
  if(!['standalone','private','public'].includes(mode)||typeof name!=='string'|| !name.trim() ||name.length>36 ||
    !Number.isInteger(capacity)||capacity<1||capacity>16||
    typeof persistent!=='boolean'||![0,15,30,60,360].includes(interval)) {
    throw new Error('Paramètres invalides.')
  }
  return {name:name.trim(),capacity,persistent,interval,mode}
}

function write(file, value) {
  fs.writeFileSync(file+'.tmp',JSON.stringify(value),{mode:0o600})
  fs.renameSync(file+'.tmp',file)
}

function validate(data) {
  const w=data?.world
  if (![1,2,release.saveFormat].includes(data?.format??1) || ![0,1,2,4].includes(data?.rate) ||
      !w || !['time','food','wood','mood','uid'].every(k=>Number.isFinite(w[k])) ||
      !['people','objects','roads','fill','logs'].every(k=>Array.isArray(w[k])) ||
      !w.people.every(p=>Array.isArray(p?.path)&&Number.isFinite(p.x)&&Number.isFinite(p.y)) ||
      !w.objects.some(o=>o?.type==='Maison')) throw new Error('Sauvegarde incompatible ou incomplète.')
  if(w.terra!=null){
    if(w.terra.generator!==1)throw Error('Générateur incompatible.')
    require('./terra.js').recipe(w.terra)
  }
  if(data.islands!==undefined){
    if(!Array.isArray(data.islands)||data.islands.length>1000)throw Error('Archipel invalide.')
    const owners=new Set(),ids=new Set(['port'])
    for(const [i,t] of data.islands.entries()){
      if(!t||typeof t.id!=='string'||typeof t.owner!=='string'||ids.has(t.id)||owners.has(t.owner)||t.slot!==i+1)
        throw Error('Territoire invalide.')
      ids.add(t.id);owners.add(t.owner)
      validate({world:t.world,rate:t.rate})
    }
  }
  return data
}

function storage(folder) {
  const dir=path.join(folder,'archives')
  fs.mkdirSync(dir,{recursive:true})
  const file=path.join(folder,'village.json')
  const config=path.join(folder,'nexus.json')
  const load=f=>JSON.parse(fs.readFileSync(f,'utf8'))
  const list=()=>fs.readdirSync(dir).filter(id=>archivePattern.test(id)).sort().reverse()
  return {
    config:fs.existsSync(config)?settings(load(config)):{...defaults},
    saved:fs.existsSync(file)?validate(load(file)):null,
    configure:next=>write(config,next),
    save:data=>write(file,data),
    list,
    archive(data,kind){
      const id=Date.now()+'-'+kind+'-'+randomBytes(4).toString('hex')+'.json'
      write(path.join(dir,id),data)
      if(kind==='auto'){
        for(const old of list().filter(f=>f.includes('-auto-')).slice(24))fs.unlinkSync(path.join(dir,old))
      }
      return id
    },
    read(id){
      if(typeof id!=='string'||!list().includes(id))throw new Error('Archive introuvable.')
      return validate(load(path.join(dir,id)))
    }
  }
}

function compare(remote){
  const valid=/^(0|[1-9]\d{0,6})\.(0|[1-9]\d{0,6})\.(0|[1-9]\d{0,6})$/
  if(typeof remote?.version!=='string'|| !valid.test(remote.version))throw Error('Version inconnue.')
  const installed=release.version.split('.').map(Number)
  const diff=remote.version.split('.').map((part,i)=>Number(part)-installed[i]).find(n=>n!==0)||0
  return {version:remote.version, newer:diff>0, compatible:remote.protocol===release.protocol && remote.saveFormat===release.saveFormat}
}

// Lit uniquement le manifeste de main. Aucune fusion ou exécution du code récupéré.
async function checkUpdates(){
  const git=(...args)=>run('git',args,{cwd:__dirname,windowsHide:true,timeout:18000,
    env:{...process.env,GIT_TERMINAL_PROMPT:'0',GCM_INTERACTIVE:'never'}})
  const repo='https://github.com/LostInTheBugs/Orbis.git'
  await git('fetch','--no-tags','--no-recurse-submodules','--no-write-fetch-head',repo,'refs/heads/main:refs/orbis/nexus-main')
  const {stdout}=await git('show','refs/orbis/nexus-main:version.json')
  return compare(JSON.parse(stdout))
}
module.exports={validate,release,settings,storage,compare,checkUpdates}
