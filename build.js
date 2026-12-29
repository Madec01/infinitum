import {readdirSync,mkdirSync,copyFileSync,readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const files='index.html classique.html hud.css world.js finish.js workshop.js vendor/three.js vendor/THREE-LICENSE.txt models/engine.glb models/foundry.glb models/deck.glb models/gear.glb models/shops.glb models/airship.glb factory.js play.js archive.js stock-icons.js models/mill.jpg style.css app.webmanifest icon192.png icon512.png maskable.png game.js sim.js content.js save.js ui.js wheel.js bench.js conveyor.js audio.js atelier.mp3'.split(' ')
files.push(...files.filter(f=>f.endsWith('.glb')).map(f=>f.replace('.glb','-low.glb')))
files.push('models/pinions.glb','pinions.js')
mkdirSync('dist',{recursive:true})
for(const name of ['models','vendor'])mkdirSync('dist/'+name,{recursive:true})
files.push('camera.js','board.js','forge.html','story.js','veille.js','veille.css','veille.mp3','models/cite.png','models/reveil.glb')
files.push(...'libre.html libre.webmanifest libre.js libre.css parts.js mechanical.js electric.js atelier.js atelier-save.js atelier-scene.js inputs.js'.split(' '))
files.push(...['engine','reveil','table','shops','modules'].map(n=>'models/'+n+'-mobile.glb'))
mkdirSync('dist/industrie',{recursive:true})
files.push(...['engine','industrie','modules','pinions','reveil','shops','table'].map(n=>'models/'+n+'-economy.glb'))
files.push('models/industrie-mobile.glb','industrie.html','industrie.webmanifest',...readdirSync('industrie').filter(n=>/\.(js|css)$/.test(n)&&!n.endsWith('.test.js')).map(n=>'industrie/'+n))
const hash=createHash('sha256')
for(const f of files){copyFileSync(f,'dist/'+f);hash.update(readFileSync(f))}
const sw=readFileSync('worker.template','utf8')
writeFileSync('dist/sw.js',sw.replace('FILES',JSON.stringify(files)).replace('HASH',hash.update(sw).digest('hex').slice(0,12)))
