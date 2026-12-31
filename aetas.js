const Aetas=(()=>{
 const ages=[
  ['Fondation',8,1,4,1],['Village',15,7,6,2],['Bourg',30,14,10,4],
  ['Cité',60,21,16,7],['Royaume',120,32,28,12],['Empire',250,48,36,14]
 ].map(([name,pop,day,beds,growth])=>({name,pop,day,beds,growth}))
 const plans=[
  ['Grenier',1,10,1,'+1 vivre par récolte de blé'],
  ['Puits',1,6,3,'+3 santé par jour avec un repas'],
  ['Ferme',1,14,2,'Nourrit 1 habitant sur 5 par champ, jusqu’à 4 champs'],
  ['Forge',2,14,4,'Le moulin fabrique deux fois plus d’outils'],
  ['Marché',2,16,2,'+4 bois par jour'],
  ['École',2,12,2,'+2 savoirs par jour et instruction des voisins'],
  ['Murailles',3,10,6,'Protègent les marcheurs du ralentissement dû à la neige'],
  ['Caserne',3,16,3,'+2 énergie par jour pour tous'],
  ['Bibliothèque',3,20,4,'+3 savoirs par jour'],
  ['Château',4,24,8,'+5 de joie par jour'],
  ['Ambassade',4,18,4,'+1 unité de la spécialité locale par jour'],
  ['Académie',4,22,6,'Double le savoir-faire transmis aux enfants'],
  ['Université',5,28,8,'+6 savoirs par jour'],
  ['Aqueduc',5,24,10,'+30 vivres par jour par champ'],
  ['Bergerie',1,16,2,'Un berger élève des mouflons et récolte leur lait'],
  ['Pépinière',2,14,2,'Un forestier replante et accélère la repousse du bois'],
  ['Boulangerie',2,12,2,'Deux pains par vivre excédentaire, vendus au marché'],
  ['Boutique',2,10,2,'Deux tenues par bois excédentaire, vendues au marché'],
  ['Taverne',2,14,3,'Rencontres du soir · +4 de joie pour deux pièces'],
  ['Entrepôt',3,18,4,'Quadruple le stockage et évite les pertes'],
  ['Auberge',3,16,5,'Accueille les voyageurs du port et des importations'],
  ['Banque',4,24,8,'Pecunia · livrets, investissements et prêts'],
  ['Comptoir',3,18,6,'Recettes sur les exportations maritimes'],
  ['Hôpital',3,20,8,'+9 santé par soin · 4 lits par soignant, 6 par médecin'],
  ['Poste de secours',2,15,5,'Limite les incendies dans un rayon de 150'],
  ['Parc',1,8,1,'+4 bonheur dans les maisons voisines'],
  ['Fontaine',2,6,6,'+2 bonheur dans les maisons voisines'],
  ['Scierie',2,14,4,'Transforme le bois en planches pour la menuiserie'],
  ['Menuiserie',3,18,6,'Produit des meubles avec les planches de la scierie'],
  ['Mine de fer',3,20,7,'Approvisionne la forge en minerai de fer'],
  ['Filature',3,16,5,'File la laine de la bergerie pour la boutique']
 ].map(([type,age,wood,stone,use])=>({type,age,wood,stone,use}))
 const techs=[
  ['Semis',1,4,'+1 vivre par récolte'],
  ['Irrigation',2,14,'Double la production des fermes','Semis'],
  ['Filets',1,4,'+2 poissons par prise'],
  ['Pêche hauturière',2,14,'+18 vivres par jour avec un port','Filets'],
  ['Troc',1,4,'+2 bois par jour'],
  ['Comptoirs',2,14,'+3 pierres par jour avec un marché','Troc'],
  ['Discipline',1,4,'+3 énergie par jour'],
  ['Intendance',2,14,'+25 vivres par jour avec une caserne','Discipline'],
  ['Rotation des cultures',3,20,'+3 vivres par champ et par jour','Irrigation'],
  ['Navigation côtière',3,20,'Trajets de Maris 25 % plus courts','Pêche hauturière'],
  ['Taille de pierre',3,20,'Pavage de 45 tronçons par pierre au lieu de 30','Comptoirs'],
  ['Hygiène publique',3,20,'+2 santé par jour avec un puits','Intendance'],
  ['Sylviculture',4,32,'+6 bois par jour avec une pépinière','Rotation des cultures'],
  ['Cartographie',4,32,'+3 savoirs par jour avec un phare','Navigation côtière'],
  ['Routes royales',4,32,'Marche 25 % plus rapide sur les pavés','Taille de pierre'],
  ['Médecine',4,32,'Les hôpitaux rendent 15 santé au lieu de 9','Hygiène publique'],
  ['Agronomie',5,48,'+1 vivre par groupe de 5 habitants avec une ferme','Sylviculture'],
  ['Marine marchande',5,48,'+5 pièces par jour au trésor avec un port et un comptoir','Cartographie'],
  ['Préfabrication',5,48,'Un quartier automatique coûte 18 bois au lieu de 24','Routes royales'],
  ['Instruction publique',5,48,'+3 points d’instruction par jour autour des écoles','Médecine']
 ].map(([name,age,cost,use,requires])=>({name,age,cost,use,requires}))
 const has=(s,type)=>s.objects.some(o=>o.type===type)
 const knows=(s,name)=>s.aetas.known.includes(name)
 function advance(s,log){
  const a=s.aetas
  for(const [i,t] of ages.entries()){
   if(i<=(a.caps?.age??5)&&i>a.age&&s.people.length>=t.pop&&1+Math.floor(s.time/50)>=t.day){
    a.age=i
    log?.('Nouvel âge · '+t.name+' ! '+t.beds+' places par maison.')
   }
  }
 }
 function init(s,soil){
  if(!s.aetas){
   const fields=s.objects.filter(o=>o.type==='Champ')
   const fertile=fields.some(o=>soil(o.x,o.y).fertility>=72)
   const affinity=fertile?0:s.terra?.layout==='archipelago'?2:s.maris.native==='amber'?4:6
   s.aetas={age:0,points:0,known:[],affinity}
  }
  advance(s)
 }
 function cost(s,t){return t.cost-(techs[s.aetas.affinity]===t?2:0)}
 function reason(s,t){
  if(!t)return 'Projet inconnu.'
  if(s.aetas.age<t.age)return 'Âge requis · '+ages[t.age].name
  if(t.type){
   if(has(s,t.type)&&(!['École','Hôpital','Poste de secours','Parc','Fontaine'].includes(t.type)||s.objects.filter(o=>o.type===t.type).length>=4))return 'En service'
   if(s.wood<t.wood||s.stone<t.stone)return 'Réserves insuffisantes'
  }else{
   if(knows(s,t.name))return 'Acquis'
   if(s.aetas.known.length>=s.aetas.caps?.research)return 'Plafond de recherches du monde'
   if(t.requires&&!knows(s,t.requires))return 'Requiert '+t.requires
   if(s.aetas.points<cost(s,t))return 'Savoir insuffisant'
  }
 }
 function research(s,name,log){
  const t=techs.find(v=>v.name===name)
  const error=reason(s,t)
  if(error)return error
  s.aetas.points-=cost(s,t)
  s.aetas.known.push(name)
  log('Découverte · '+name)
 }
 function daily(s){
  const built=new Set(s.objects.map(o=>o.type)),b=k=>built.has(k)
  const fields=s.objects.filter(o=>o.type==='Champ').length
  s.aetas.points+=1+2*b('École')+3*b('Bibliothèque')+6*b('Université')
  s.wood+=4*b('Marché')+2*knows(s,'Troc')
  if(b('Marché')&&knows(s,'Comptoirs'))s.stone+=3
  if(b('Ambassade'))s[s.maris.native]++
  if(b('Ferme'))s.food+=Math.floor(s.people.length*Math.min(4,fields)/5)*(knows(s,'Irrigation')?2:1)
  if(b('Aqueduc'))s.food+=30*fields
  if(b('Port')&&knows(s,'Pêche hauturière'))s.food+=18
  if(b('Caserne')&&knows(s,'Intendance'))s.food+=25
  if(knows(s,'Rotation des cultures'))s.food+=fields*3
  if(knows(s,'Sylviculture')&&b('Pépinière'))s.wood+=6
  if(knows(s,'Agronomie')&&b('Ferme'))s.food+=Math.floor(s.people.length/5)
  if(knows(s,'Cartographie')&&b('Phare'))s.aetas.points+=3
  if(knows(s,'Marine marchande')&&b('Port')&&b('Comptoir'))s.civitas.treasury+=5
  if(knows(s,'Hygiène publique')&&b('Puits'))for(const p of s.people)p.health=Math.min(100,p.health+2)
  const energy=2*b('Caserne')+3*knows(s,'Discipline')
  for(const p of s.people)p.energy=Math.min(100,p.energy+energy)
 }
 return {ages,plans,techs,has,knows,init,advance,daily,cost,reason,research}
})()
if(typeof module!=='undefined')module.exports=Aetas
