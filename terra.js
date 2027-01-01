// Toutes les cartes utilisent le même repère. Le relief dépend uniquement
// de la recette, indépendamment des décisions ultérieures des habitants.
const Terra = (() => {
  const layouts = {small:'Petite île', island:'Grande île', archipelago:'Archipel', continent:'Continent',magna:'Magna',fjords:'Fjords',delta:'Grand delta',twins:'Continents jumeaux'}
  const labels = ['Mer','Prairie','Bois','Désert','Neiges','Collines','Montagne','Eau douce','Marais','Jungle','Savane','Taïga','Toundra']
  const {sin,cos,hypot,min,max,floor,round}=Math
  function hash(text){
    let h=2166136261
    for(const ch of text)h=Math.imul(h^ch.codePointAt(0),16777619)
    return h>>>0
  }
  function randomSeed(){
    const a=globalThis.crypto.getRandomValues(new Uint32Array(2))
    return ['Sauge','Opale','Aurore','Jade','Brume','Corail','Érable','Ambre'][a[0]%8]+'-'+(1000+a[1]%9000)
  }
  function recipe(input){
    if(!input || (input.generator!==undefined && input.generator!==1) || !Object.hasOwn(layouts,input.layout)||typeof input.layout!=='string'||
      typeof input.seed!=='string'||!input.seed.trim()||input.seed.length>40||input.seed.trim().normalize('NFC').length>40)
      throw Error('Choisis un relief et une graine de 1 à 40 caractères.')
    return {layout:input.layout,seed:input.seed.trim().normalize('NFC'),generator:1}
  }
  function sky(world){
    const t=world.time, day=floor(t/50), hours=world.realHour??((8+24*t/50)%24)
    const base=hash(world.terra?.seed||'Belle-Rive')
    const forecast=['Soleil','Pluie','Brume','Soleil','Neige']
    const index=day%5===0?0:1+(day-1+(base%4))%4
    const season=floor(day/6)%4
    const event=world.natura?.event?.name
    const weather=event==='Tempête'||event==='Inondation'?'Pluie':event==='Sécheresse'||event==='Incendie'?'Soleil':
      season===3&&index===1?'Neige':season!==3&&index===4?'Soleil':forecast[index]
    const night=max(0,min(1,(Math.abs(hours-12)-5)/2.5))
    const dusk=max(0,1-Math.abs(Math.abs(hours-12)-6)/1.8)
    return {hours,night,dusk,weather}
  }

  function generate(spec){
    const {layout,seed}=recipe(spec)
    const n=hash(seed), w=640*360
    const height=new Int16Array(w), biome=new Uint8Array(w), fertility=new Uint8Array(w)
    const twins=layout==='twins',delta=layout==='delta',fjords=layout==='fjords'
    const zones=twins||delta||fjords?new Uint8Array(w):null
    const magna=layout==='magna',big=!!zones||magna||layout==='continent', small=layout==='small', scattered=layout==='archipelago'
    const rx=magna?423:big?318:small?169:scattered?179:246
    const ry=magna?221:big?162:small?107:scattered?128:139
    const a=(n&255)/41,b=((n>>>8)&255)/41,e=((n>>>16)&255)/41
    const side=n&1?1:-1
    const lakeY=142+round(22*sin(a)), riverX=small||scattered?113:145
    const satellites=[]
    if(scattered){
      for(const sign of [-1,1]){
        for(let i=0;i<3;i++){
          satellites.push([320+sign*(i===1?257:222)+12*cos(i*2+a),75+i*103+13*sin(i+b+sign),46+12*sin(i+e),35+8*cos(i*3+a)])
        }
      }
      satellites.push([303+70*cos(a),27,55,18],[302+76*sin(b),336,62,18])
    }
    const ridgeX=320-side*(35+55*cos(e)),ridgeY=big?74:small||scattered?112:91
    for(let y=0;y<360;y+=2){
      const river=riverX+12*sin((y-lakeY)*.053)+10*sin(y*.08+b)+
        (y<lakeY?0:12*sin((y-lakeY)*.035))
      for(let x=0;x<640;x+=2){
        const u=x-320,v=y-180,z=side*u
        const warp=sin(.038*x+a)*cos(.051*y+b)+.58*sin(.087*x+.073*y+e)+.22*cos(.24*x-.19*y+a)
        const broad=sin(x*.018+b)*cos(.024*y+a)
        let d=ry*(1-hypot(u/rx,v/ry))+warp*9+broad*19+8*sin(.04*y+e)
        for(const [sx,sy,ax,ay] of satellites)
          d=max(d,ay*(1-hypot((x-sx)/ax,(y-sy)/ay))+warp*5)
        // Les nouveaux profils conservent une plaine autour des bâtiments de départ.
        if(twins){
          const main=157*(1-hypot((z+57)/231,v/161))+warp*8+16*broad
          const far=145*(1-hypot((z-245)/72,(v+15*sin(b))/152))+warp*9+13*broad
          const sound=182+12*sin(y*.039+a)+5*warp
          d=max(min(main,(sound-10-z)*1.6),min(far,(z-sound-10)*1.6))
        }
        if(fjords){
          const inlet=Math.abs(sin(x*.041+sin(y*.043+b)*.6+a))
          const depth=32+89*inlet**4+12*cos(x*.021+e)+warp*7
          d=min(d,(y-depth)*1.15,315-y-70*max(0,sin(x*.05+b))**4+warp*5)
          d=max(d,129-hypot(u*.72,v*1.7)+6*warp)
        }
        if(delta){
          d+=v*.21+18*sin(.03*x+e)
          d=min(d,332-y+12*sin(x*.065+a)+warp*5)
        }
        // Prairie centrale protégée pour les fermes, le moulin et les chemins.
        d=max(d,103-hypot(u*.64,v)+warp*3)
        d=min(d,x-7,632-x,y-9,350-y)
        const lake=hypot((z-riverX)*.82,y-lakeY)-18-3*warp
        const stream=hypot(z-river,min(0,y-lakeY))-6-1.6*sin(.08*y+a)
        let fresh=min(lake,stream)
        if(delta&&y>195){
          // Deux bras divergent du cours principal avant de rejoindre la mer.
          const spread=(y-195)*.62
          for(const dir of [-1,1]){
            const branch=river+dir*spread+7*sin((y-195)*.06)
            fresh=min(fresh,Math.abs(z-branch)-4-1.6*warp)
          }
        }
        const margin=110+warp*2-max(0,Math.abs(v)-22)*.42
        const bank=max(fresh*2.9,(margin-z)*3)
        const water=d>0&&bank<d
        d=min(d,bank)
        const mountains=min(hypot((x-ridgeX)*.49,y-ridgeY),fjords?hypot((z+194)*.62,y-131+27*sin(.034*x+a)):Infinity)+5*warp
        const dry=hypot((z+rx*.64)*.58,(v-45)*.87)+10*warp
        const woodland=sin(x*.052+b)+cos(y*.072+e)+.75*broad
        const center=hypot(u*.62,v)<76+warp*4
        let type=d<0?(water?7:0):1
        if(d>11&&!center){
          if(mountains<22)type=6
          else if(mountains<39||v< -98+warp*8)type=4
          else if(dry<45||v>98+warp*9&&z<0)type=3
          else if(woodland>0.63)type=2
          else if(woodland<-.95)type=5
        }
        let soil=round(58+warp*9+broad*17+min(28,max(0,50-fresh)))
        if(type===2)soil+=8
        if(type===3||type===4)soil=17
        if(type===5)soil=38
        if(type===6||d<14)soil=0
        // Le type de sol reste compatible avec la carte simplifiée des ports.
        let zone=type
        if(zones&&d>=14&&!center&&type!==6){
          if(delta){
            const wet=fresh<23||v>72+warp*10
            if(wet){zone=8;type=1;soil=85+round(warp*6)}
            else if(woodland>.25){zone=9;type=2;soil=68+round(broad*12)}
            else{zone=10;type=1;soil=40+round(warp*6)}
          }else if(fjords){
            if(mountains<43||y<83+warp*10){zone=4;type=4;soil=17}
            else if(woodland>-.6){zone=11;type=2;soil=49+round(broad*12)}
            else{zone=12;type=4;soil=26}
          }else if(z>180){
            if(woodland>1){zone=10;type=1;soil=39}
            else if(woodland<-.4){zone=5;type=5;soil=34}
            else{zone=3;type=3;soil=17}
          }else if(type===3&&woodland<.5){zone=10;type=1;soil=42}
        }
        for(const i of [x+y*640,x+y*640+1,x+y*640+640,x+y*640+641]){
          if(zones)zones[i]=zone
          height[i]=floor(d);biome[i]=type;fertility[i]=max(0,min(100,soil))
        }
      }
    }
    return zones?{height,biome,fertility,zones}:{height,biome,fertility}
  }
  // Les trois dernières cartes restent en mémoire pendant les synchronisations.
  const cache=new Map()
  function map(spec){
    const id=JSON.stringify(recipe(spec))
    if(!cache.has(id)){
      if(cache.size>=3)cache.delete(cache.keys().next().value)
      cache.set(id,generate(spec))
    }
    return cache.get(id)
  }
  // Un échantillon par case de déplacement, remblais inclus.
  function survey(game){
    const cells=[],counts=new Uint32Array(labels.length+1)
    let usable=0,rich=0,linked=0
    for(let y=0;y<360;y+=4)for(let x=0;x<640;x+=4){
      const h=game.elevation(x,y),s=game.soil(x,y)
      const zone=h<0?(s.type===7?7:0):h<14?labels.length:s.zone
      const access=h>=2&&s.type!==6&&game.reachable({x,y})
      counts[zone]++
      if(s.fertility>0){
        usable++
        if(access)linked++
        if(access&&s.fertility>=72)rich++
      }
      cells.push({zone,access,fertility:s.fertility})
    }
    const percent=n=>Math.round(n*100/Math.max(1,usable))
    return {cells,counts,linked:percent(linked),rich:percent(rich),land:Math.round(100*(1-(counts[0]+counts[7])/cells.length))}
  }
  const descriptions={
    island:'Un bassin central entouré de bois et de rivages.',
    small:'Peu de terres disponibles. Réservez les meilleurs sols aux champs.',
    archipelago:'Des îlots séparés à relier par des remblais.',
    continent:'De grandes plaines pour une ville étendue.',
    magna:'Une vaste étendue de terre pour les métropoles.',
    fjords:'Des bras de mer découpent la taïga et la toundra. Cherchez les prairies abritées.',
    delta:'Trois bras de rivière traversent la jungle et les marais fertiles.',
    twins:'Un détroit sépare la plaine habitée d’une seconde terre sèche et rocheuse.'
  }
  const offroad={8:70,9:85,12:90}
  return {offroad,survey,descriptions,layouts,labels,recipe,randomSeed,hash,map,sky}
})()
if(typeof module!=='undefined')module.exports=Terra
