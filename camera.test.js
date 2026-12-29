import test from 'node:test'
import assert from 'node:assert/strict'
import {fit,move} from './camera.js'

test('All deck corners fit the usable area in portrait, landscape and desktop',()=>{
 const pitch=Math.atan2(620,875)
 for(const rect of [[10,242,350,610],[310,54,705,290],[120,224,1246,660]]){
  const [left,top,right,bottom]=rect
  for(let i=0;i<360;i++){
   const angle=i*Math.PI/180
   const f=fit(...rect,angle)
   const c=Math.cos(angle),s=Math.sin(angle)
   for(const x of [-240,240])for(const y of [-65,80])for(const z of [-224,224]){
    const u=f.x+f.scale*(x*c-z*s)
    const v=f.y+f.scale*((x*s+z*c)*Math.sin(pitch)-y*Math.cos(pitch))
    assert.ok(u>=left-1e-6&&u<=right+1e-6&&v>=top&&v<=bottom)
   }
  }
 }
})
test('Zoom preserves the selected point and tracks the moving midpoint',()=>{
 const f=fit(0,0,800,600,-.12)
 const v={zoom:1,x:0,y:0}
 move(v,f,2.5,f.x+60,f.y-35,40,-20)
 assert.equal(v.x+60*v.zoom,100)
 assert.equal(v.y-35*v.zoom,-55)
 move(v,f,1,0,0,12,30)
 assert.equal(v.x+60*v.zoom,112)
 assert.equal(v.y-35*v.zoom,-25)
})
test('Pan and zoom are bounded, zooming back out recentres the deck',()=>{
 const v={zoom:1,x:0,y:0},f=fit(0,0,360,360,0)
 move(v,f,80,40,70,10000,-10000)
 assert.equal(v.zoom,4)
 assert.equal(v.x,f.halfW*3)
 assert.equal(v.y,-f.halfH*3)
 move(v,f,.001,80,10)
 assert.equal(v.zoom,.55)
 assert.ok(v.x===0&&v.y===0)
})
