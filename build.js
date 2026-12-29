import {mkdirSync,copyFileSync,readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const files='index.html style.css app.webmanifest icon192.png icon512.png maskable.png game.js sim.js content.js save.js ui.js wheel.js bench.js conveyor.js audio.js atelier.mp3'.split(' ')
mkdirSync('dist',{recursive:true})
const hash=createHash('sha256')
for(const f of files){copyFileSync(f,'dist/'+f);hash.update(readFileSync(f))}
const sw=readFileSync('worker.template','utf8')
writeFileSync('dist/sw.js',sw.replace('FILES',JSON.stringify(files)).replace('HASH',hash.update(sw).digest('hex').slice(0,12)))
