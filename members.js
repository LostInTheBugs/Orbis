const rolesUI = ['visitor','player','moderator','admin']
const titlesUI = ['Visiteur','Joueur','Modérateur','Administrateur']
const roleLabel=role=>titlesUI[rolesUI.indexOf(role)]
function element(tag,text){
  const node=document.createElement(tag)
  if(text!==undefined)node.textContent=text
  return node
}
function memberList(parent,users,role,change,connected=[]){
  const rank=role?rolesUI.indexOf(role):4
  parent.replaceChildren()
  if(!users.length)parent.append(element('p','Aucun compte pour le moment.'))
  for(const u of users){
    const row=element('div')
    row.className='member'
    const info=element('div')
    info.append(element('strong',u.name+(connected.includes(u.id)?' · en ligne':'')),
      element('div',roleLabel(u.role)+' · '+(u.banned?'Banni':u.allowed?'Liste blanche':'Accès public')))
    row.append(info)
    if(rank>rolesUI.indexOf(u.role)){
      const set=(field,value)=>change({id:u.id,field,value})
      if(rank>=3){
        const select=element('select')
        select.setAttribute('aria-label','Rôle · '+u.name)
        rolesUI.slice(0,rank).forEach(r=>select.add(new Option(roleLabel(r),r)))
        select.value=u.role
        select.onchange=()=>{
          const next=select.value
          select.value=u.role
          if(confirm('Attribuer le rôle '+roleLabel(next)+' à '+u.name+' ?'))set('role',next)
        }
        const allow=element('button',u.allowed?'Retirer de la liste':'Autoriser')
        allow.onclick=()=>set('allowed',!u.allowed)
        row.append(select,allow)
      }
      const ban=element('button',u.banned?'Réintégrer':'Bannir')
      ban.onclick=()=>{
        if(u.banned||confirm('Bannir '+u.name+' et fermer sa session ?'))set('banned',!u.banned)
      }
      row.append(ban)
    }
    parent.append(row)
  }
}
