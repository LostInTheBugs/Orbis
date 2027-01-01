const {randomUUID}=require('node:crypto')
const Maris=require('./maris.js')
const defaults={colonies:true,independence:true,diplomacy:true,defense:true,pirates:false,war:false,chronicle:true}
const buildings=[
 ['Ambassade',16,10,12,3],['Caserne',20,12,16,5],
 ['Tour de garde',24,15,12,6],['Fortifications',32,20,20,12]
]
const treaties={peace:'Pacte de non-agression',market:'Traité commercial'}
function connect(saved,{all,find,territory,mundus,discover,enabled}){
 const state=saved||{rules:{...defaults},colonies:{},talks:[],treaties:[],history:[],raids:{}}
 const {rules,colonies,talks,history,raids}=state
 const culture=t=>mundus.nation(t)||colonies[t.id]?.culture
 const has=(t,name)=>Maris.find(t.game.state,name)
 const guards=t=>has(t,'Caserne')?t.game.state.people.filter(p=>p.guard):[]
 const power=t=>rules.defense?guards(t).length+army.bonus(t)+2*!!has(t,'Tour de garde')+4*!!has(t,'Fortifications'):0
 const pair=(a,b)=>[a.id,b.id].sort().join('/')
 const matches=(a,b,x)=>pair(a,b)===x.key
 const signed=(a,b,kind)=>rules.diplomacy&&state.treaties.some(v=>v.kind===kind&&matches(a,b,v))
 const colony=t=>Object.values(colonies).find(c=>!c.reef&&c.founder===t.id)
 const borders=require('./frontiers.cjs').connect(state,{all,culture,has,log,signed,mundus})
 const league=require('./league.cjs').connect(state,{find,all,culture,has,guards,log})
 const army=require('./militia.cjs').connect(state,{find,guards,has,culture,log,support:league.support})
 function configure(input,options,military,leagues){
  if(leagues!==undefined&&typeof leagues!=='boolean')return 'Réglage des conseils invalide.'
  if(military!==undefined&&(typeof military?.missions!=='boolean'||typeof military.duels!=='boolean'))return 'Règles militaires incomplètes.'
  if(!input||Object.keys(defaults).some(k=>typeof input[k]!=='boolean'))return 'Règles incomplètes.'
  if(options!==undefined){
   const error=borders.configure(options)
   if(error)return error
  }
  for(const k of Object.keys(defaults))rules[k]=input[k]
  if(leagues!==undefined)state.leagues.enabled=leagues
  army.configure(military)
 }
 function log(a,b,text){
  const label=t=>t.game.state.placeName||culture(t)?.name||'Île №'+t.slot
  a.game.record(text,undefined,b?label(b):undefined)
  if(b)b.game.record(text,undefined,label(a))
  if(rules.chronicle){
   history.unshift({a:a.id,b:b?.id,day:a.game.day(),text})
   history.length=Math.min(120,history.length)
  }
 }
 function build(t,index){
  if(!Number.isInteger(index)||!buildings[index])return 'Plan inconnu.'
  const [name,pop,day,wood,stone]=buildings[index],g=t.game,s=g.state
  if(!(index?rules.defense:rules.diplomacy))return 'Construction désactivée.'
  if(has(t,name))return 'Bâtiment déjà construit.'
  if(s.people.length<pop||g.day()<day)return pop+' habitants et jour '+day+' requis.'
  if(s.wood<wood||s.stone<stone)return 'Réserves insuffisantes.'
  for(let y=36;y<=336;y+=6)for(let x=22;x<=618;x+=6){
   if(g.elevation(x,y)<14||g.soil(x,y).type===6||!g.reachable({x,y}))continue
   if(s.objects.some(o=>Math.abs(o.x-x)<29&&Math.abs(o.y-y)<23))continue
   s.wood-=wood;s.stone-=stone;g.add(name,x,y);t.revision++
   log(t,null,name+' · construction achevée')
   return
  }
  return 'Libère une parcelle sur un terrain plat relié au village.'
 }
 const capped=t=>require('./exploratio.js').limit(mundus.state.rules.exploration,t,colonies)
 function settle(t){
  if(capped(t))return 'Limite de colonies atteinte.'
  const s=t.game.state
  if(!rules.colonies||colonies[t.id]||colony(t)||all.length>=1001)return 'Fondation indisponible.'
  if(!has(t,'Chantier naval')||!s.maris.routes)return 'Termine une expédition depuis Maris.'
  if(s.people.length<24||s.food<24+s.people.length*2||s.wood<30||s.stone<8)return 'Il faut 24 habitants, 30 bois, 8 pierres et 24 vivres en plus de deux jours de réserve.'
  const reef=discover(t),id='colony-'+randomUUID()
  const b=territory({id,owner:id,slot:all.length},{layout:'small',seed:reef.game.state.terra.seed})
  const name='Nouvelle-Rive '+b.slot
  colonies[id]={founder:t.id,parent:t.id,request:false,culture:{name,color:culture(t)?.color||'#b15a34',temper:'Pacifique',specialty:'Pêche',resource:'food',tradition:'Fête des voiles'}}
  s.food-=24;s.wood-=30;s.stone-=8
  mundus.applyLimits(b)
  all.push(b)
  log(t,b,'Fondation de '+name+' par huit colons')
 }
 function release(t,b){
  const c=colonies[b.id]
  if(!rules.independence||c?.parent!==t.id)return 'Indépendance indisponible.'
  c.parent=null;c.request=false;c.auto=false;c.tax=0;c.culture.color=require('./colonia.cjs').color(b.id)
  mundus.adjust(t,b,15);log(t,b,'Indépendance de '+c.culture.name)
 }
 function recruit(t,uid,expected){
  if(!rules.defense||!has(t,'Caserne'))return 'Une caserne est nécessaire.'
  const s=t.game.state,p=s.people.find(p=>p.uid===uid)
  if(!p||p.age<18)return 'Choisis un adulte.'
  if(expected!==undefined&&!!p.guard!==expected)return 'Garnison déjà modifiée.'
  if(p.guard){delete p.guard;return}
  if(p.voyaging||p.custody||t.game.controlled(p.uid))return 'Habitant indisponible.'
  if(p.age>=65||guards(t).length>=6||s.food<5)return 'Six gardes maximum, de 18 à 64 ans. Formation à 5 vivres.'
  s.food-=5;p.guard=true
  t.game.record(p.name+' rejoint la garde.')
 }
 function raid(t,b){
  if(!rules.war||!rules.defense||!mundus.nation(t)||!mundus.nation(b)||!guards(t).length||
     signed(t,b,'peace')||mundus.ally(t,b)||mundus.opinion(t,b)>-20||
     t.game.day()<(raids[t.id]||0))return
  raids[t.id]=t.game.day()+10
  const stolen=power(t)>power(b)?Math.min(4,b.game.state.wood):0
  b.game.state.wood-=stolen;t.game.state.wood+=stolen
  mundus.adjust(t,b,-10)
  log(t,b,stolen?'Raid · '+stolen+' bois saisis':'Raid repoussé par la garnison')
 }
 function order(t,a){
  if(!enabled||!t.rate||t.id==='port')return 'Île indisponible.'
  if(a.op==='league')return league.order(t,a)
  if(a.op==='militia')return army.order(t,a)
  if(a.op==='claim'||a.op==='withdraw')return borders.order(t,a)
  if(a.op==='build')return build(t,a.index)
  if(a.op==='recruit')return recruit(t,a.uid,a.expected)
  if(a.op==='settle')return settle(t)
  const b=find(a.to)
  if(!b||b===t||!b.rate||b.id==='port')return 'Destination indisponible.'
  if(a.op==='release')return release(t,b)
  if(a.op==='supply'&&rules.colonies&&colonies[b.id]?.parent===t.id){
   const s=t.game.state
   if(s.food<16+s.people.length*2)return 'Conserve deux jours de réserve.'
   s.food-=16;b.game.state.food+=16
   b.game.state.mood=Math.min(100,b.game.state.mood+10)
   log(t,b,'Ravitaillement · 16 vivres')
   return
  }
  if(!rules.diplomacy||!Object.hasOwn(treaties,a.kind))return 'Négociation indisponible.'
  const kind=a.kind,key=pair(t,b)
  const i=talks.findIndex(v=>v.key===key&&v.kind===kind)
  if(a.op==='break'&&signed(t,b,kind)){
   state.treaties=state.treaties.filter(v=>v.key!==key||v.kind!==kind)
   mundus.adjust(t,b,-20);log(t,b,treaties[kind]+' · rupture')
   return
  }
  if(a.op==='propose'&&i<0&&!signed(t,b,kind)){
   if(!has(t,'Ambassade'))return 'Construis une ambassade.'
   talks.push({key,kind,from:t.id,to:b.id})
   b.game.record('Proposition diplomatique · ouvre Imperium.')
   return
  }
  if(i<0)return 'Aucune proposition.'
  if(a.op==='reject'){talks.splice(i,1);return}
  if(a.op!=='accept'||talks[i].to!==t.id)return 'Réponse impossible.'
  state.treaties.push(talks.splice(i,1)[0])
  mundus.adjust(t,b,12);log(t,b,treaties[kind]+' · signature')
 }
 const provinces=require('./colonia.cjs').colonia({capped,all,find,territory,colonies,rules,log,release})
 function daily(t){
  const s=t.game.state,day=t.game.day(),c=colonies[t.id]
  for(const p of s.people)if(p.guard&&(p.age>=65||!has(t,'Caserne')))delete p.guard
  borders.daily(t)
  if(c)provinces.daily(t,c)
  if(c?.parent){
   const parent=find(c.parent)
   if(parent?.rate&&rules.colonies){
    if(rules.independence&&!c.request&&day>=15&&(s.mood<55||c.tax===20||s.people.length>=24||day>=35)){
     c.request=true;log(t,parent,'Demande d’indépendance')
    }else if(c.request&&rules.independence&&culture(parent))release(parent,t)
    if(c.parent&&!c.request&&day%3===0&&s.wood>=20){
     s.wood-=2;parent.game.state.wood+=2
     log(t,parent,'Contribution coloniale · 2 bois')
    }
   }
  }
  if(!culture(t))return
  if(rules.diplomacy)for(const v of talks.slice().filter(v=>v.to===t.id)){
   const a=find(v.from)
   if(a?.rate)order(t,{op:mundus.opinion(t,a)>=(v.kind==='peace'?0:10)?'accept':'reject',kind:v.kind,to:a.id})
  }
  if(day%5!==0)return
  if(!c&&rules.colonies&&!colony(t)&&day>=20&&has(t,'Chantier naval')){
   if(!s.maris.routes&&!s.maris.expedition)t.game.explore()
   else if(s.maris.routes)settle(t)
  }
  if(s.wood>=35&&s.stone>=9){
   const i=buildings.findIndex(([name,pop,d],i)=>(i?rules.defense:rules.diplomacy)&&!has(t,name)&&s.people.length>=pop&&day>=d)
   if(i>=0)build(t,i)
  }
  if(rules.defense&&has(t,'Caserne')&&s.food>s.people.length*2+5&&guards(t).length<3){
   const p=s.people.find(v=>v.age>=18&&v.age<65&&!v.guard)
   if(p)recruit(t,p.uid)
  }
  if(rules.diplomacy&&has(t,'Ambassade')){
   const kind=culture(t).temper==='Diplomatique'?'peace':'market'
   const partner=all.find(b=>b!==t&&b.rate&&culture(b)&&mundus.opinion(t,b)>=10&&!signed(t,b,kind)&&
    !talks.some(v=>matches(t,b,v)&&v.kind===kind))
   if(partner)order(t,{op:'propose',kind,to:partner.id})
  }
  if(!c&&rules.diplomacy&&culture(t).temper==='Expansionniste'){
   const rival=all.find(b=>b!==t&&b.rate&&mundus.nation(b)&&!mundus.ally(t,b)&&!signed(t,b,'peace')&&!signed(t,b,'market'))
   if(rival){
    mundus.adjust(t,rival,-15);log(t,rival,'Rivalité territoriale')
    raid(t,rival)
   }
  }
 }
 function voyage(t,b,cargo){
  if(league.trade(t,b))cargo.end=cargo.start+(cargo.end-cargo.start)*.8
  if(signed(t,b,'market'))cargo.end=cargo.start+(cargo.end-cargo.start)*.75
  if(!rules.pirates||cargo.qty<2||Math.random()>=.15)return
  if(power(t)+power(b)>=3||league.support(t)||league.support(b)){log(t,b,'Convoi protégé par la garde');return}
  cargo.qty-=Math.ceil(cargo.qty/2)
  log(b,t,'Pirates · cargaison interceptée en partie')
 }
 function describe(t,home){
  const c=colonies[t.id],peers=all.filter(b=>b!==t&&b.id!=='port')
  return {sectors:home?borders.count(t):undefined,parent:c?.parent,request:c?.request,reputation:Math.round(peers.reduce((n,b)=>n+mundus.opinion(t,b),0)/Math.max(1,peers.length)),
   agreements:home?state.treaties.filter(v=>matches(t,home,v)).map(v=>v.kind):[]}
 }
 function report(t,chart=true){
  return {rules,league:chart?league.report(t):undefined,militia:chart?army.report(t):undefined,borders:t?(chart?borders.inspect(t):undefined):borders.summary(),history:rules.chronicle?history.slice(0,40):[],count:Object.keys(colonies).length,
   ...(t?{plans:buildings.map(([name,pop,day,wood,stone])=>({name,pop,day,wood,stone,built:!!has(t,name)})),
   talks:talks.filter(v=>v.from===t.id||v.to===t.id),power:power(t),settled:!!colony(t)}:{})}
 }
 return {provinces,state,configure,culture,colony,order,daily,voyage,describe,report,log}
}
module.exports={connect}
