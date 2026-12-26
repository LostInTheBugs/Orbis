const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const {randomBytes} = require('node:crypto')
const {createIsland} = require('./engine.js')

// Un processus héberge un seul village sur un réseau de confiance.
function host({folder = path.join(__dirname, '.orbis'), port = 8787, address = '127.0.0.1'} = {}) {
  fs.mkdirSync(folder, {recursive:true})
  const file = path.join(folder, 'village.json')
  const saved = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null
  const island = createIsland(saved?.world)
  const key = randomBytes(24).toString('hex')
  const clients = new Map()
  const html = fs.readFileSync(path.join(__dirname, 'Belle-Rive.html'))
  let rate = saved?.rate ?? 1
  let revision = 0
  let dirty = false
  let savingError = false

  function save() {
    if (!dirty) return
    try {
      fs.writeFileSync(file+'.tmp', JSON.stringify({world:island.state,rate}))
      fs.renameSync(file+'.tmp', file)
      dirty = savingError = false
    } catch (error) {
      savingError = true
      console.error('Échec de la sauvegarde', error.message)
    }
  }

  function update(request) {
    const {client,actions,version} = request
    if (!/^[a-f0-9]{24}$/.test(client) || !Array.isArray(actions) || actions.length>24) return null
    if (clients.size>=16 && !clients.has(client)) return null
    let peer=clients.get(client)
    if(!peer){
      const used=new Set([...clients.values()].map(p=>p.slot))
      let slot=1
      while(used.has(slot)) slot++
      peer={slot}
      clients.set(client,peer)
    }
    peer.last=Date.now()
    const {x,y}=request.pointer||{}
    peer.pointer=Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&x<640&&y>=0&&y<360?{x,y}:null
    const peers=[...clients.values()].filter(p=>p!==peer&&p.pointer).map(p=>({slot:p.slot,...p.pointer}))
    const errors = []
    for (const action of actions) {
      if ([0,1,2,4].includes(action?.rate)) {
        rate = action.rate
      } else {
        const error = island.act(action?.tool,action)
        if (error) {errors.push(error);continue}
        revision++
      }
      dirty = true
    }
    if (actions.length) save()
    const {objects,roads,fill,...dynamic} = island.state
    // Les maisons, routes et arbres ne changent que sur ordre d’un joueur.
    // Les dates de repousse sont incluses dans chaque mise à jour.
    const state = version === revision ? {...dynamic,ready:objects.map(o=>o.ready)} : island.state
    return {state,rate,peers,slot:peer.slot,version:revision,players:clients.size,error:errors[0],savingError}
  }

  const server = http.createServer(async (req,res)=>{
    res.setHeader('Cache-Control','no-store')
    res.setHeader('Referrer-Policy','no-referrer')
    res.setHeader('X-Content-Type-Options','nosniff')
    const reject = code=>res.writeHead(code).end()
    if (req.method==='GET' && ['/','/coop'].includes(req.url)) {
      res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(html)
      return
    }
    if (req.method!=='POST' || req.url!=='/sync') return reject(404)
    if (req.headers.authorization!=='Bearer '+key) return reject(403)
    if (req.headers['content-type']!=='application/json') return reject(415)
    let body=''
    try {
      for await (const chunk of req) {
        body+=chunk
        if(body.length>4096) return reject(413)
      }
      const payload=JSON.parse(body)
      const result=payload && update(payload)
      if(!result) return reject(400)
      res.writeHead(200,{'Content-Type':'application/json'}).end(JSON.stringify(result))
    } catch { if(!res.headersSent) reject(400) }
  })
  const clock=setInterval(()=>{
    for(const [client,peer] of clients) if(Date.now()-peer.last>5000) clients.delete(client)
    if(!clients.size || !rate) return
    for(let i=0;i<rate;i++) island.tick(.05)
    dirty=true
  },50)
  const autosave=setInterval(save,5000)
  server.on('close',()=>{clearInterval(clock);clearInterval(autosave);save()})
  server.listen(port,address,()=>{
    const url='http://'+address+':'+server.address().port
    server.invite=url+'/coop#'+key
    if(require.main===module) {
      console.log('Orbis · Belle-Rive\nLien de coopération à partager uniquement sur votre réseau de confiance\n'+server.invite)
      console.log('Solo · '+url+'\nArrêter et sauvegarder avec Ctrl+C')
    }
  })
  return server
}

if(require.main===module){
  const server=host({address:process.env.ORBIS_HOST||'127.0.0.1',port:Number(process.env.ORBIS_PORT||8787)})
  for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>server.close())
}
module.exports={host}
