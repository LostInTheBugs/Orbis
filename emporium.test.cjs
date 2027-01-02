const {test}=require('node:test')
const assert=require('node:assert/strict')
const E=require('./emporium.js')
const {createIsland}=require('./engine.js')
function setup(){
 const g=createIsland(),s=g.state,[p,b,c]=s.people
 const control=(v,op,a={})=>g.control(v.name,{uid:v.uid,op,...a})
 for(const v of [p,b]){
  assert.equal(control(v,'play'),undefined);v.coins=100
  v.workshop={sales:0,serial:5,xp:[0,0,0,0],stock:['clock','sofa','lamp','cradle','fern'].map((item,i)=>({item,grade:0,id:i+1,maker:v.name}))}
 }
 const cmd=(kind,args={},who=p)=>control(who,'store',{site:p.home,shop:s.shops?.[p.home]?.id,kind,...args})
 assert.equal(cmd('rent'),undefined)
 const shop=s.shops[p.home]
 const list=()=>cmd('list',{stock:1,price:10})
 return {g,s,p,b,c,shop,cmd,control,list}
}
test('Emporium · local exclusif, bail, achat, protection et clôture',()=>{
 const {g,s,p,b,shop,cmd,list}=setup(),o=g.houses()[0]
 assert.equal(shop.until,8);assert.equal(p.coins,95)
 assert.ok(cmd('own',{},b));assert.ok(cmd('close',{},b))
 assert.ok(cmd('settings',{name:'<script>',color:1,start:8,end:12}))
 assert.match(g.act(6,o),/Emporium/)
 assert.equal(cmd('extend',{until:8}),undefined);assert.ok(cmd('extend',{until:8}))
 assert.equal(cmd('purchase',{until:15}),undefined);assert.equal(p.coins,60)
 assert.equal(shop.until,null);assert.equal(shop.cost,40)
 list();assert.equal(cmd('close'),undefined);assert.equal(s.shops,null)
 assert.equal(p.lastShop.cost,40);assert.equal(E.available(s,p).length,5)
})
test('Emporium · blocage des doubles ventes, tarif et stock',()=>{
 const {s,p,b,shop,cmd,control,list}=setup()
 assert.ok(cmd('list',{stock:1,price:-3}));assert.equal(list(),undefined);assert.ok(list())
 assert.match(control(p,'officina',{kind:'install',id:1}),/vitrine/)
 s.fair={day:1,stalls:[],serial:0}
 assert.ok(control(p,'fair',{kind:'list',day:1,stockId:1,color:2,margin:0}))
 assert.equal(cmd('price',{lot:1,price:13}),undefined)
 assert.ok(cmd('buy',{lot:1,price:10},b));assert.ok(cmd('buy',{lot:1,price:13}))
 assert.equal(cmd('buy',{lot:1,price:13},b),undefined);assert.ok(cmd('buy',{lot:1,price:13},b))
 assert.equal(p.coins,108);assert.equal(b.coins,87);assert.equal(shop.income,13)
 assert.equal(b.workshop.stock.at(-1).maker,p.name)
 assert.equal(p.workshop.stock.length,4);assert.equal(shop.lots.length,0)
})
test('Emporium · horaires, contrat, reprise hors ligne et expiration du bail',()=>{
 const {g,s,p,b,c,shop,cmd,list}=setup()
 list()
 assert.equal(cmd('settings',{name:'La lanterne',start:10,end:15,color:3}),undefined)
 assert.ok(!E.open(s,shop));s.realHour=10;assert.ok(E.open(s,shop))
 s.realHour=15;assert.ok(!E.open(s,shop));s.realHour=12
 assert.ok(cmd('hire',{target:b.uid}))
 g.release(p.name);assert.ok(!E.open(s,shop))
 g.control(p.name,{op:'play',uid:p.uid})
 const money=c.coins
 assert.equal(cmd('hire',{target:c.uid}),undefined);assert.equal(c.coins,money+6)
 assert.equal(shop.cost,11);g.release(p.name);assert.ok(E.open(s,shop))
 const saved=createIsland(JSON.parse(JSON.stringify(s))).state
 assert.ok(E.open(saved,saved.shops[1]))
 saved.time=150;E.daily(saved,()=>false,()=>{})
 assert.ok(!E.open(saved,saved.shops[1]))
 saved.time=350;E.daily(saved,()=>false,()=>{})
 assert.equal(saved.shops,null);assert.equal(E.available(saved,saved.people[0]).length,5)
})
test('Emporium · concurrence, préférence et fidélité',()=>{
 const {s,b,c,shop,cmd,list}=setup()
 list()
 const site=901
 s.objects.push({type:'Boutique',id:site,x:315,y:162})
 assert.equal(cmd('own',{site},b),undefined)
 const other=s.shops[site]
 assert.equal(cmd('list',{site,shop:other.id,stock:2,price:12},b),undefined)
 c.coins=50
 assert.equal(E.choose(s,c).site,site)
 c.patron={shop:shop.id,count:3}
 assert.equal(E.choose(s,c).site,shop.site)
 c.coins=12;assert.equal(E.choose(s,c),null)
})
test('Emporium · client autonome, une vente quotidienne et bilan limité à 30 jours',()=>{
 const {g,s,p,c,shop,cmd,list}=setup()
 list();cmd('list',{stock:2,price:9});c.coins=55
 cmd('hire',{target:s.people[3].uid});g.release(p.name)
 for(let i=0;i<350;i++)g.tick(.05)
 assert.equal(shop.sales,1);assert.equal(c.purchaseDay,1)
 assert.equal(c.patron.count,1);assert.equal(shop.history[0].income,9)
 shop.until=null
 for(let d=1;d<=40;d++){s.time=d*50;E.daily(s,()=>false,()=>{})}
 assert.equal(shop.history.length,30);assert.equal(shop.history.at(-1).day,12)
})
