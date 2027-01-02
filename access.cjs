const fs = require('node:fs')
const path = require('node:path')
const {randomUUID, randomBytes, createHash, createHmac, scrypt, timingSafeEqual} = require('node:crypto')
const derive = require('node:util').promisify(scrypt)
const roles = ['visitor','player','moderator','admin']
const secret = () => randomBytes(32).toString('hex')
const fingerprint = text => createHash('sha256').update(text).digest('hex')
const denied = {error:'Accès refusé. Vérifie ton compte ou demande une invitation.'}

// Aucun mot de passe, lien d’invitation ou jeton brut dans les fichiers de données.
function access(folder, mode, disconnect, now=Date.now,personal=false) {
  const file=path.join(folder,'accounts.json')
  let data=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):
    {nodeId:randomUUID(),users:[],tickets:[],log:[]}
  const referralKey=path.join(folder,'invitations.key')
  if(!fs.existsSync(referralKey))fs.writeFileSync(referralKey,secret(),{mode:0o600,flag:'wx'})
  const key=fs.readFileSync(referralKey,'utf8').trim()
  if(!/^[a-f0-9]{64}$/.test(key))throw Error('Clé des invitations invalide.')
  const referral=u=>'ORB-'+createHmac('sha256',key).update(u.id).digest('hex').slice(0,24).toUpperCase()
  const standard=u=>['player','moderator'].includes(u.role)
  const sessions=new Map(), buckets=new Map()
  let busy=0
  function commit(next){
    fs.writeFileSync(file+'.tmp',JSON.stringify(next),{mode:0o600})
    fs.renameSync(file+'.tmp',file)
    data=next
  }
  if(!fs.existsSync(file))commit(data)
  function log(actor,event,next=data){
    const row={time:now(),actor,event}
    commit({...next,log:[row,...next.log].slice(0,200)})
  }
  function publicUser({id,name,role,allowed,banned,citizenOf,resident}){
    return {id,name,role,allowed,banned,...(citizenOf?{citizenOf,resident}:{})}
  }
  // Les anciennes inscriptions libres deviennent propriétaires de leur île seulement.
  if(personal&&!data.archipelago){
    const users=data.users.map(u=>u.role==='visitor'&&!u.allowed&&!u.banned?{...u,role:'player'}:u)
    log('Nexus','Ouverture de l’archipel',{...data,users,archipelago:true})
  }
  function active(){
    return data.tickets.filter(t=>t.expires>now())
  }
  function report(){
    return {nodeId:data.nodeId,users:data.users.map(publicUser),
      tickets:active().map(({id,expires,role})=>({id,expires,role})),log:data.log}
  }
  function issue(role,hours,issuer="Nexus"){
    if(!['player','visitor'].includes(role)||![1,24,168].includes(hours))
      return {error:'Vérifie le rôle, la durée de l’invitation.'}
    const code=randomBytes(16).toString('hex')
    const ticket={id:randomUUID(),role,expires:now()+hours*3600000,hash:fingerprint(code)}
    log(issuer,'Invitation créée · '+ticket.id.slice(0,8),{...data,tickets:[ticket,...active()]})
    return {code,ticketId:ticket.id}
  }
  function revoke(id,issuer='Nexus'){
    if(!active().some(t=>t.id===id))return {error:'Invitation déjà utilisée ou expirée.'}
    log(issuer,'Invitation révoquée · '+id.slice(0,8),{...data,tickets:active().filter(t=>t.id!==id)})
    return {}
  }
  const eligible=(user,local)=>user&&!user.banned &&
    (mode()==='public'||user.allowed) && (mode()!=='standalone'||local)
  function invalidate(id){
    sessions.delete(id)
    disconnect(id)
  }
  function prune(){
    for(const [id,s] of sessions){
      const user=data.users.find(u=>u.id===id)
      if(s.ends<=now()||!eligible(user,s.local))invalidate(id)
    }
    for(const [ip,b] of buckets)if(b.until<=now())buckets.delete(ip)
  }
  function resolve(token,local){
    if(typeof token!=='string'||!token.includes('.'))return
    const id=token.split('.')[0],session=sessions.get(id)
    if(!session||session.token!==token||session.ends<=now())return
    const user=data.users.find(u=>u.id===id)
    if(eligible(user,local))return user
  }
  function change(actor,{id,field,value}){
    const target=data.users.find(u=>u.id===id)
    const rank=actor?roles.indexOf(actor.role):4
    if(!target||rank<=roles.indexOf(target.role))return denied
    if(field==='role'){
      if(rank<3||!roles.includes(value)||roles.indexOf(value)>=rank)return denied
    }else if(field==='banned'||field==='allowed'){
      if(typeof value!=='boolean'||rank<(field==='banned'?2:3))return denied
    }else return denied
    const updated={...target,[field]:value}
    const label=field==='role'?({admin:'Administrateur',moderator:'Modérateur',player:'Joueur',visitor:'Visiteur'})[value]:
      field==='allowed'?(value?'Ajout à la liste blanche':'Retrait de la liste blanche'):(value?'Bannissement':'Fin du bannissement')
    log(actor?.name||'Nexus',label+' · '+target.name,{...data,users:data.users.map(u=>u===target?updated:u)})
    if(updated.banned||(!updated.allowed&&mode()!=='public'))invalidate(id)
    return {}
  }
  function assign(user,game,fresh=false){
    if(!game)return
    if(user.resident&&game.state.people.some(v=>v.uid===user.resident&&v.age>=18))return user.resident
    const taken=new Set(data.users.filter(v=>v.citizenOf===user.citizenOf).map(v=>v.resident))
    const next=require('./familia.js').successor(game.state,user.resident)
    const heir=next&&game.state.people.find(v=>v.uid===next&&v.age>=18&&!taken.has(v.uid)&&!game.controlled(v.uid)&&!v.founderHero)
    const free=game.state.people.filter(p=>p.age>=18&&!p.heirOf&&!p.legacyFrom&&!p.founderHero&&!taken.has(p.uid)&&!game.controlled(p.uid)&&!p.bag&&p.uid!==game.state.civitas.chief)
    const p=heir||free.sort((a,b)=>a.age-b.age)[0]
    if(!p)return
    user.resident=p.uid
    if(!fresh)commit(data)
    return p.uid
  }
  async function auth(body,ip,local,lookup){
    if(mode()==='standalone'&&!local)return denied
    const {action,password}=body
    const invite=typeof body.invite==='string'?body.invite.trim():''
    function invitation(){
      if(/^ORB-[A-F0-9]{24}$/i.test(invite)){
        const sponsor=data.users.find(u=>standard(u)&&eligible(u,local)&&(u.invited||0)<10&&referral(u)===invite.toUpperCase())
        return sponsor?{sponsor}:null
      }
      if(!/^(?:[a-f0-9]{32}|[a-f0-9]{64})$/i.test(invite))return null
      const codeHash=fingerprint(invite.toLowerCase())
      const ticket=active().find(t=>t.hash===codeHash)
      return ticket?{ticket}:null
    }
    const invalid={error:'Code obligatoire, invalide, expiré ou épuisé.'}
    const name=typeof body.name==='string'?body.name.normalize('NFC').trim():''
    if(!/^[\p{L}\p{N}_-]{2,24}$/u.test(name)||['nexus','système'].includes(name.toLowerCase()))
      return {error:'Pseudo de 2 à 24 lettres, chiffres, tirets ou tirets bas.'}
    if(typeof password!=='string'||password.length<12||password.length>128)
      return {error:'Choisis un mot de passe de 12 à 128 caractères.'}
    if(!['register','login'].includes(action))return denied
    prune()
    const bucket=buckets.get(ip)||{count:0,until:now()+60000}
    buckets.set(ip,bucket)
    if(++bucket.count>15||busy>=3)return {error:'Trop de tentatives. Réessaie dans une minute.'}
    if(action==='register'&&!invitation())return invalid
    const find=()=>data.users.find(u=>u.name.toLowerCase()===name.toLowerCase())
    let user=find()
    const salt=user?.salt||randomBytes(16).toString('hex')
    let hash
    busy++
    try{hash=await derive(password,salt,32,{N:32768,r:8,p:3,maxmem:64*1024*1024})}
    finally{busy--}
    // Revalider après le calcul asynchrone, notamment si deux inscriptions sont concurrentes.
    user=find()
    if(action==='register'){
      if(personal&&data.users.length>=64)return {error:'Les 64 emplacements de l’archipel sont occupés.'}
      if(user||data.users.length>=1000)return {error:'Inscription impossible. Essaie un autre pseudo ou connecte-toi.'}
      const accepted=invitation()
      if(!accepted)return invalid
      const {ticket,sponsor}=accepted
      user={id:randomUUID(),name,salt,hash:hash.toString('hex'),role:ticket?.role||'player',allowed:true,banned:false}
      if(body.citizen===true){
        if(!personal||!sponsor?.welcome||sponsor.citizenOf)return {error:'Utilise le code personnel d’un fondateur qui accueille des citoyens.'}
        user.citizenOf=sponsor.id
        if(!assign(user,lookup?.(sponsor.id)?.game,true))return {error:'Aucun adulte disponible sur cette île. Le code reste valable.'}
      }
      if(!eligible(user,local))return denied
      const users=data.users.map(u=>u===sponsor?{...u,invited:(u.invited||0)+1}:u)
      log(name,'Création du compte · '+(ticket?ticket.id.slice(0,8):'parrainage de '+sponsor.name),{
        ...data,users:[...users,user],tickets:active().filter(t=>t!==ticket)})
    }else if(!eligible(user,local)||!timingSafeEqual(hash,Buffer.from(user.hash,'hex')))return denied
    const token=user.id+'.'+secret()
    log(name,'Connexion')
    invalidate(user.id)
    sessions.set(user.id,{token,local,ends:now()+12*3600000})
    return {token,user:publicUser(user)}
  }
  function account(actor,body){
    if(body.action==='logout'){
      invalidate(actor.id)
      log(actor.name,'Déconnexion')
      return {ok:true}
    }
    if(body.action==='welcome'){
      if(!personal||actor.citizenOf||!standard(actor)||typeof body.enabled!=='boolean')return denied
      log(actor.name,body.enabled?'Accueil des citoyens ouvert':'Accueil des citoyens fermé',{...data,users:data.users.map(u=>u.id===actor.id?{...u,welcome:body.enabled}:u)})
      return {ok:true}
    }
    if(body.action==='profile'){
      const current=data.users.find(u=>u.id===actor.id)
      return {user:publicUser(current),welcome:personal&&!current.citizenOf?!!current.welcome:undefined,invitation:standard(current)?{code:referral(current),remaining:10-(current.invited||0)}:null}
    }
    if(!['moderator','admin'].includes(actor.role))return denied
    if(body.action==='change'){
      const result=change(actor,body)
      if(result.error)return result
    }else if(body.action!=='members')return denied
    return {users:data.users.map(publicUser)}
  }
  return {assign,issue,revoke,change,resolve,auth,account,prune,report,log,publicUser,
    nodeId:data.nodeId}
}
module.exports={access}
