const Annals=(()=>{
 const modal=$('archives'),body=$('archiveBody'),tabs=[...$('archiveTabs').children]
 let tab,filter,mark,person,event,metric,index,stone
 function el(tag,parent,text,cls){
  const node=document.createElement(tag)
  if(text!=null)node.textContent=text
  if(cls)node.className=cls
  parent.append(node);return node
 }
 function button(box,text,fn,selected){
  const b=el('button',box,text);b.onclick=fn
  if(selected!==undefined)b.setAttribute('aria-pressed',selected)
  return b
 }
 function cover(){
  const ctx=modal.querySelector('canvas').getContext('2d')
  const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
  const sky=ctx.createLinearGradient(0,0,0,52)
  sky.addColorStop(0,'#1c374d');sky.addColorStop(.64,'#df8a63');sky.addColorStop(1,'#ffd979')
  rect(0,0,410,55,sky)
  for(let i=0;i<46;i++)rect(i*79%410,i*37%24,1,1,'#ffecb4')
  for(let i=-12;i<=12;i++){
   const w=Math.round(Math.sqrt(144-i*i));rect(307-w,28+i,w*2+1,1,'#ffed9c')
  }
  for(let i=0;i<410;i++)rect(i,35+Math.round(4*Math.sin(i/18)+3*Math.cos(i/8)),1,21,'#79565a')
  rect(0,40,410,15,'#36747d')
  for(let i=0;i<60;i++)rect(i*71%410,41+i*3%13,8,1,'#679797')
  for(let i=0;i<6;i++)rect(299+i*7%12,41+i*2,12-i,1,'#ffd48a')
  for(const x of [215,238,364,392]){
   rect(x-6,21,12,23,'#203c48')
   for(let i=0;i<9;i++)rect(x-i,12+i,1+2*i,1,'#183648')
   rect(x-1,24,2,5,'#ffce87');rect(x,6,1,9,'#173846');rect(x+1,6,7,4,'#e06542')
  }
  for(const x of [201,352]){rect(x,34,58,12,'#173846');for(let i=0;i<10;i++)rect(x+i*6,31,3,4,'#173846')}
  const fade=ctx.createLinearGradient(0,0,252,0)
  fade.addColorStop(0,'#123545');fade.addColorStop(.55,'#16394bef');fade.addColorStop(1,'#17394a00')
  rect(0,0,410,55,fade)
 }
 function pick(box,label,options,value,fn){
  const sel=el('select',box);sel.setAttribute('aria-label',label)
  for(const [k,v] of options)sel.add(new Option(v,k))
  sel.value=value;sel.onchange=()=>fn(sel.value)
 }
 function folio(){
  const box=el('div',body,null,'folio'),left=el('div',box)
  left.id='archiveList'
  return [left,el('aside',box)]
 }
 function slider(box,size,i,label,cb){
  const input=el('input',box);input.type='range';input.min=0;input.max=size-1;input.value=i
  input.setAttribute('aria-label',label);input.disabled=size<2
  input.oninput=()=>cb(+input.value)
  return input
 }
 const stones=()=>S.objects.filter(o=>o.type==='Stèle')
 function timeline(h){
  const tools=el('div',body);tools.id='archiveTools'
  pick(tools,'Filtrer la frise',[['','Tous les événements'],...Object.entries(Historia.categories)],filter,v=>{filter=v;mark=null;draw()})
  const events=h.events.filter(e=>!filter||e.type===filter)
  if(!events.length)el('p',body,'Aucun événement conservé dans cette catégorie.')
  else{
   let i=events.findIndex(e=>e.id===mark)
   if(i<0)i=events.length-1
   const label=el('small',tools)
   const range=slider(body,events.length,i,'Parcourir la frise',show)
   const [list,detail]=folio(),buttons=[]
   function show(n){
    const e=events[n];mark=e.id;range.value=n
    label.textContent='Jour '+e.day+' · '+(n+1)+' / '+events.length
    buttons.forEach((b,k)=>b.setAttribute('aria-pressed',k===n))
    list.scrollTop=buttons[n].offsetTop-buttons.at(-1).offsetTop-list.clientHeight/2
    detail.replaceChildren()
    el('small',detail,Historia.categories[e.type].toUpperCase())
    el('h3',detail,'Jour '+e.day)
    el('p',detail,e.text)
    if(e.peer)el('small',detail,'Autre territoire · '+e.peer)
    const row=h.rows.find(r=>r.day===e.day)
    if(row)el('small',detail,[row.total!=null?row.total+' habitants':'',row.treasury!=null?row.treasury+' pièces au trésor':''].filter(Boolean).join(' · '))
    const existing=stones().find(o=>o.event===e.id)
    if(existing)button(detail,'Voir la stèle',()=>locate(existing))
    else if(e.type!=='stone'&&!Persona.active&&(!coop||!Ocean.readonly)){
     const b=button(detail,'Élever une stèle',()=>{
      modal.close();select(0);event=e.id
      $('hint').textContent='Stèle · Choisis une clairière · Observer pour annuler'
      $('hint').style.display='block';world.style.cursor='crosshair'
     })
     b.className='ink';b.disabled=stones().length>=6||S.stone<4||S.wood<2
     el('small',detail,'4 pierres et 2 bois · '+stones().length+'/6 stèles')
    }
   }
   for(let n=events.length-1;n>=0;n--){
    const e=events[n],b=buttons[n]=button(list,e.text,()=>show(n))
    const date=document.createElement('b');date.textContent='J'+e.day;b.prepend(date)
   }
   show(i)
  }
  if(h.since>1)el('small',body,'Archives ouvertes au jour '+h.since+'. Les événements antérieurs proviennent du journal et des registres conservés.')
  if(S.aetas.known.length)el('small',body,'Savoirs acquis · '+S.aetas.known.join(' · '))
 }
 function figures(h){
  const ids=[...new Set(h.figures.map(f=>f.id).reverse())]
  if(!ids.includes(person))person=ids[0]
  if(!person)return el('p',body,'Les premiers élus et les habitants qui réalisent leur rêve de maîtrise seront inscrits ici.')
  const [list,detail]=folio()
  const name=id=>(S.family[id]?.name||'Inconnu')+' №'+id
  for(const id of ids){
   const last=h.figures.findLast(f=>f.id===id)
   button(list,name(id)+' · J'+last.day+' · '+last.role,()=>{person=id;draw()},person===id)
  }
  const f=S.family[person],r=Historia.relatives(S,person)
  el('h3',detail,name(person))
  if(f?.died)el('small',detail,'Décès au jour '+f.died)
  for(const v of h.figures.filter(f=>f.id===person))el('p',detail,'Jour '+v.day+' · '+v.role)
  for(const [label,group] of [['Parents',r.parents],['Enfants',r.children],['Élus de la lignée directe',r.dynasty]]){
   el('small',detail,label)
   if(!group.length)el('p',detail,'Aucun nom conservé')
   for(const id of group)if(ids.includes(id)&&id!==person)button(detail,name(id),()=>{person=id;draw()})
   else el('span',detail,name(id)+'  ')
  }
 }
 function graphs(h){
  const rows=h.rows,fields={total:'Population',food:'Vivres',treasury:'Trésor',money:'Masse monétaire',gdp:'PIB estimé'}
  if(!rows.length)return
  pick(body,'Indicateur',Object.entries(fields),metric,v=>{metric=v;draw()})
  const plot=el('canvas',body,null,'series'),ctx=plot.getContext('2d')
  plot.width=740;plot.height=190
  plot.setAttribute('aria-label',fields[metric]+' par jour')
  const values=rows.map(r=>r[metric]).filter(Number.isFinite)
  const min=Math.min(0,...values),max=Math.max(1,...values)
  const x=i=>48+660*i/Math.max(1,rows.length-1),y=v=>150-125*(v-min)/(max-min)
  const range=slider(body,rows.length,0,'Jour du relevé',show)
  const title=el('h3',body),cards=el('div',body,null,'readings')
  function show(i){
   range.value=index=i
   ctx.fillStyle='#153f4d';ctx.fillRect(0,0,740,190)
   ctx.font='bold 14px sans-serif';ctx.fillStyle='#fff0c8'
   for(let n=0;n<3;n++){
    const v=min+(max-min)*n/2
    ctx.fillText(Math.round(v),4,y(v)+5,40)
    ctx.fillStyle='#ffffff36';ctx.fillRect(48,y(v),660,1);ctx.fillStyle='#fff0c8'
   }
   ctx.fillText('J'+rows[0].day,48,176);ctx.fillText('J'+rows.at(-1).day,664,176)
   ctx.strokeStyle='#7edcca';ctx.lineWidth=3;ctx.beginPath()
   rows.forEach((r,j)=>{
    if(!Number.isFinite(r[metric]))return
    const a=x(j),b=y(r[metric])
    if(Number.isFinite(rows[j-1]?.[metric])&&rows[j-1].day===r.day-1)ctx.lineTo(a,b)
    else ctx.moveTo(a,b)
    ctx.fillRect(a-2,b-2,4,4)
   })
   ctx.stroke();ctx.fillStyle='#ffd176';ctx.fillRect(x(i)-1,12,2,143)
   const row=rows[i]
   if(Number.isFinite(row[metric]))ctx.fillRect(x(i)-5,y(row[metric])-5,10,10)
   title.textContent='Jour '+row.day;cards.replaceChildren()
   for(const [key,label] of Object.entries(fields)){
    const card=el('div',cards);el('small',card,label);el('strong',card,Number.isFinite(row[key])?Math.round(row[key]):'—')
   }
  }
  plot.onclick=e=>show(Math.max(0,Math.min(rows.length-1,Math.round((e.offsetX*740/plot.clientWidth-48)*(rows.length-1)/660))))
  show(Math.min(index??rows.length-1,rows.length-1))
  el('small',body,'Jusqu’à 180 relevés quotidiens · Un tiret indique une donnée absente.')
 }
 function locate(o){
  modal.close();select(0);camX=o.x;camY=o.y-10;z=2.5;resize()
  toast('Jour '+o.when+' · '+o.inscription)
 }
 function monuments(){
  el('h3',body,'Stèles de l’île · '+stones().length+'/6')
  if(!stones().length)el('p',body,'Choisis un événement dans la frise pour lui consacrer une stèle.')
  for(const o of stones()){
   const p=el('p',body,'Jour '+o.when+' · '+o.inscription+' ')
   button(p,'Localiser',()=>locate(o),o.id===stone)
  }
 }
 function draw(){
  tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===tab))
  body.replaceChildren()
  ;[timeline,figures,graphs,monuments][tab](S.historia)
 }
 function open(o){
  closePanel();filter='';mark=person=index=null;metric='total';stone=o?.id;tab=stone?3:0
  $('archivePlace').textContent=$('islandName').textContent+' · Jour '+day()
  modal.showModal();cover();draw()
 }
 tabs.forEach((b,i)=>b.onclick=()=>{tab=i;draw()})
 $('archiveClose').onclick=()=>modal.close()
 function place({x,y}){
  const action={command:'urban',op:'historia',event,x,y}
  if(coop)online.enqueue(action)
  else{
   const error=island.urban(action)
   if(error)return toast(error)
   save()
  }
  select(0)
 }
 return {open,read:open,place,cancel(){event=null},get event(){return event}}
})()
