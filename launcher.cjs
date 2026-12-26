const os=require('node:os')
const readline=require('node:readline/promises')
const {host}=require('./server.cjs')

async function start(){
  const local=['127.0.0.1']
  for(const list of Object.values(os.networkInterfaces())){
    for(const {family,address,internal} of list){
      if(!internal && family==='IPv4' && /^(10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.)/.test(address)){
        local.push(address)
      }
    }
  }
  console.log('ORBIS   /   Belle-Rive\n')
  console.log('1   Sur ce PC uniquement')
  local.slice(1).forEach((ip,i)=>console.log((i+2)+'   Réseau local · '+ip))
  console.log('\nSur un réseau de confiance uniquement. Crée les invitations dans Orbis Nexus.')
  const prompt=readline.createInterface({input:process.stdin,output:process.stdout})
  const answer=await prompt.question('Choix [1] > ')
  prompt.close()
  const address=local[Number(answer.trim()||1)-1]
  if(!address)throw Error('Choix inconnu. Relance le jeu.')
  if(address!==local[0]&&!process.env.ORBIS_TLS_CERT)console.log('Attention · HTTP en clair. Réseau de confiance et mots de passe dédiés uniquement.')
  const server=host({address})
  server.on('error',e=>{
    console.error(e.code==='EADDRINUSE'?'Le port 8787 est déjà utilisé. Ferme l’autre serveur Orbis puis réessaie.':e.message)
    process.exit(1)
  })
  server.on('listening',()=>{
    console.log('\nConnexion au village · compte requis\n\n'+server.invite+'\n')
    console.log('Orbis Nexus · lien administrateur à garder privé\n'+server.nexus+'\n')
    console.log('Garde la fenêtre ouverte. Ctrl+C pour sauvegarder et arrêter.')
  })
  process.once('SIGINT',()=>server.close())
}
start().catch(e=>{console.error(e.message);process.exitCode=1})
