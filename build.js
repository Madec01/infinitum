import {readdirSync,mkdirSync,readFileSync,writeFileSync,rmSync} from 'node:fs'
import {createHash} from 'node:crypto'

const {version}=JSON.parse(readFileSync('package.json'))
const files=['index.html','reforge.html','industrie.webmanifest','camera.js','audio.js','finish.js','AUDIO.md',...readdirSync('sounds').filter(f=>f.endsWith('.mp3')).sort().map(f=>'sounds/'+f),
 'icon192.png','icon512.png','maskable.png','vendor/three.js','vendor/THREE-LICENSE.txt',
 'models/cite.png','models/airship-low.glb','models/pinions.glb']
for(const model of ['engine','industrie','modules','pinions','reveil','shops','table']){
 if(model!=='pinions')files.push('models/'+model+'-mobile.glb')
 files.push('models/'+model+'-economy.glb')
}
for(const f of readdirSync('industrie').sort()){
 if(/\.(js|css)$/.test(f)&&!f.endsWith('.test.js'))files.push('industrie/'+f)
}
// Each publication is a complete snapshot, never an overlay on the previous build.
rmSync('dist',{force:true,recursive:true})
for(const dir of ['industrie','models','vendor','sounds'])mkdirSync('dist/'+dir,{recursive:true})
const hash=createHash('sha256')
function emit(path,data){
 writeFileSync('dist/'+path,data)
 hash.update(path).update(data)
}
for(const f of files){
 const bytes=readFileSync(f)
 emit(f,f==='index.html'?bytes.toString().replace('BUILD_VERSION',version):bytes)
}
for(const f of ['libre.html','forge.html','classique.html','industrie.html']){
 emit(f,'<!doctype html><html lang="fr"><meta charset="utf-8"><title>INFINITUM</title><script>location.replace("./")</script><a href="./">Ouvrir INFINITUM</a></html>')
 files.push(f)
}
const sw=readFileSync('worker.template','utf8').replace('FILES',JSON.stringify(files))
writeFileSync('dist/sw.js',sw.replace('HASH',hash.update(sw).digest('hex').slice(0,16)))
