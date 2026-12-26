const fs=require('node:fs')
const html=fs.readFileSync('index.html','utf8').replace(/<script src="(terra|worlds|engine|art|render|members|accounts|online|game).js"><\/script>/g,(_,name)=>'<script>\n'+fs.readFileSync(name+'.js','utf8')+'\n</script>')
fs.writeFileSync('Belle-Rive.html',html)
