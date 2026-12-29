// Plan XY en unités d'atelier, 1000 par cadran. Les reliefs sont éclairés du nord-ouest.
const tau=Math.PI*2,ink='#070b11',gold='#ffd585',amber='#ffad37',mint='#7effde',brass=['#fff5b8','#d59950','#714127','#efbc70','#794321'],steel=['#b9cfdf','#5a7486','#26384b','#415163','#17212f'],iron=['#58738a','#202b37','#0f151c','#354150','#18202b']
let c
function pose(x,y,a,s,f){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);f();c.restore()}
function paint(p,f,b,w=1){if(f){c.fillStyle=f;c.fill(p)}if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke(p)}}
function path(d,...args){paint(new Path2D(d),...args)}
function disk(r,f,b,w,x=0,y=0){let p=new Path2D;p.arc(x,y,r,0,tau);paint(p,f,b,w)}
function line(x,y,X,Y,b,w=1){let p=new Path2D;p.moveTo(x,y);p.lineTo(X,Y);paint(p,null,b,w)}
function gradient(g,colors){colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function metal(r,colors=brass){return gradient(c.createLinearGradient(-r*.8,-r*.8,r*.8,r*.8),colors)}
function glow(x,y,r,col){disk(r,gradient(c.createRadialGradient(x,y,0,x,y,r),[col,col.slice(0,7)+'00']),null,0,x,y)}
function pin(x,y,r){disk(r+2,ink,null,0,x,y+1);disk(r,'#b08751','#edcd97',1,x,y);line(x-r*.7,y+r*.5,x+r*.7,y-r*.5,'#352418',r*.38)}
function each(n,f){for(let i=0;i<n;i++)pose(0,0,i*tau/n,1,()=>f(i))}
function cog(r,n,h,colors=brass){
 let p=new Path2D
 for(let i=0;i<n;i++)for(let j of [-.5,-.31,-.23,.23,.31,.5]){
 let a=tau*(i+j)/n,b=r-(Math.abs(j)>.25?h:0)
 p.lineTo(Math.sin(a)*b,-Math.cos(a)*b)}
 p.closePath();paint(p,metal(r,colors),ink,2)
 disk(r-h*1.6,ink,metal(r,[...colors].reverse()),h*.7)
}
function gear(){
 cog(50,14,9)
 disk(34,metal(40,iron))
 each(6,()=>line(0,0,0,34,metal(30),10))
 disk(18,metal(22),ink,2);pin(0,0,10)
}
const rockColors={
 iron:['#f5fcff','#b3dcf9','#689acd','#496893','#253b60','#101d37'],
 copper:['#fff4bf','#ffa769','#ff7839','#ba4721','#8b281e','#4a2322'],
 coal:['#c9dded','#6986a3','#495675','#364052','#141729','#070b12'],
 sand:['#fffcd0','#fff394','#f8c059','#de8b38','#ab5434','#613832'],
 glass:['white','#adfffa','#65ebe8','#299bbb','#097aa1','#184269']
}
function shard(t){
 let [a,b,d,e,f,g]=t
 path('M-29 12L-17-21 6-32 26-16 32 11 10 29 -20 26Z',g,ink,3)
 path('M-29 12L-17-21 6-32 0-13Z',b)
 path('M-29 12L0-13 9 12 -20 26Z',d)
 path('M0-13L6-32 26-16 9 12Z',a)
 path('M9 12L26-16 32 11 10 29Z',e)
 path('M9 12L10 29 -20 26Z',f)
 path('M0-13L9 12 -8 2Z',e)
 path('M-29 12L0-13 6-32 -17-21',null,a,2)
 path('M-9-5L8-10 4-6Z',b)
}
function billet(x,y,s,t){
 let [a,b,d,e,f]=t
 pose(x,y,0,s,()=>{
 path('M-45 3L5-23 36-16 45 0 -7 25 -45 18Z',f,ink,3)
 path('M-45 3L5-23 36-16 -13 10Z',b)
 path('M-45 3L-13 10 -7 25 -45 18Z',d)
 path('M-13 10L36-16 45 0 -7 25Z',e)
 path('M-45 3L-13 10 36-16',null,a,2)
 })
}
function tool(key){
 let m=metal(43),s=metal(46,steel)
 if(key==='core'||key==='science'){
 each(3,()=>path('M0-44C26-44 26 44 0 44S-26-44 0-44',null,key==='core'?gold:mint,4))
 disk(13,key==='core'?amber:mint,ink,3);glow(0,0,30,'#ffffffaa')
 }else if(rockColors[key]){
 let t=rockColors[key]
 pose(17,2,.75,.9,()=>shard(t));pose(-10,-9,0,1.05,()=>shard(t));pose(1,21,.32,.61,()=>shard(t));pose(-31,20,.5,.38,()=>shard(t));pose(34,27,.3,.28,()=>shard(t))
 }else if(key==='wood'||key==='wire'){
 for(let [x,y] of [[-21,8],[4,21],[-9,-12]]){
 pose(x,y,-.55,1,()=>{
 let col=key==='wire'?'#ff8140':'#b56632'
 path('M0-15H41Q57 0 41 15H0Z',metal(26,['#ffe083',col,'#472218']),ink,2)
 if(key==='wire')for(let i=5;i<42;i+=5)path('M'+i+' -15q14 15 0 30',null,'#90301f',2)
 disk(15,gold,'#592614',3);disk(9,key==='wire'?ink:null,col,2);disk(3,col)
 })}
 }else if(key==='ingot'||key==='plate'||key==='plank'){
 let t=key==='plank'?rockColors.copper:rockColors.iron
 if(key==='ingot')billet(0,0,1,t)
 else for(let j=12;j>=-12;j-=12)pose(0,j,0,1,()=>{c.scale(1,.72);billet(0,0,.98,t)})
 }else if(key==='furnace'){
 path('M-34 34V-6L-19-24V-40H19V-24L34-6V34Z',metal(42,['#fff0a8','#db6b31','#512015','#b94d1e']),ink,3)
 for(let y of [-42,-28,-10,31]){let w=y===31?42:y===-10?36:24
 path('M-'+w+' '+y+'h'+w*2+'v9h-'+w*2+'Z',m,'#421e11',2)}
 path('M-24 32V13A24 23 0 0 1 24 13V32Z',ink,gold,3)
 glow(0,13,48,'#fa3f04')
 path('M-12 29Q-23 23 -15 5L-9 13Q-10 2 3-9Q1 4 11 9L15 1Q27 29 8 30Z','#ff8a0a','#ff410a',2)
 path('M-7 29Q-16 24 2 5Q2 14 10 18Q15 31 -7 29Z','#fff394')
 disk(3,amber,null,0,30,-32);disk(2,gold,null,0,-31,-18)
 }else if(key==='saw'){
 cog(45,18,11,steel);disk(30,s);disk(16,m,ink,3);pin(0,0,7)
 }else if(key==='wiremill'){pose(0,4,.1,1,()=>tool('wire'));pose(17,19,0,.55,gear)
 }else if(key==='reactor'||key==='module'){
 disk(43,m,ink,3);disk(35,ink,s,4)
 each(6,()=>disk(10,'#133445',mint,2,0,-22));glow(0,0,36,mint);disk(10,'white')
 }else if(key==='generator'||key==='energy'){
 if(key==='generator'){disk(42,m,ink,3);disk(34,'#163238',mint,2)}
 path('M2-38L-26 7H-6L-13 39 27-9H6L21-38Z',key==='energy'?gold:mint,'#583815',2)
 }else if(key==='press'){
 path('M-33 38V-35H33V38H21V-24H-21V38Z',s,ink,3)
 path('M-40-42H40V-25H10V-6H23V8H-23V-6H-10V-25H-40ZM-40 24H40V40H-40Z',m,ink,3)
 line(-20,17,20,17,amber,5)
 }else{line(-12,0,12,0,'#a9bace',4);line(0,-12,0,12,'#a9bace',4)}
}
export function icon(canvas,key){
 c=canvas.getContext('2d');const r=canvas.width/2;c.clearRect(0,0,2*r,2*r)
 pose(r,r,0,r/50,()=>tool(key))
}
function bezel(){
 disk(475,ink,'#251b18',3);cog(476,112,12)
 disk(462,metal(480,iron),ink,4)
 each(120,i=>line(0,-457,0,-(i%5?447:439),i%5?'#b59d75':gold,i%5?2:4))
 disk(435,ink,metal(450),6)
}
function band(j,n){
 const width=288/n,r=430-width*j,R=r-width+4,mid=(R+r)/2
 c.save()
 let p=new Path2D;p.arc(0,0,r,0,tau);p.arc(0,0,R,0,tau,true);c.clip(p)
 const wood=['#b97743','#854020','#3e1f19','#673821','#281a16']
 disk(r,metal(r,j===0?wood:j===1?iron:steel))
 let seed=21
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 for(let i=0;i<800;i++){
 let a=rand()*tau
 c.beginPath();c.arc(0,0,R+rand()*width,a,a+rand()*.32);c.strokeStyle=i%3?'#00000023':'#ffeeb718';c.lineWidth=rand()*2;c.stroke()}
 disk(r-9,null,ink,7)
 disk(r-22,null,'#00000026',19)
 disk(r-17,null,'#0000003a',11)
 disk(R+16,null,'#f1ce7b18',10);disk(R+9,null,ink,7)
 disk(r-6,null,metal(r),10);disk(R+6,null,metal(-r),10)
 disk(r-15,null,'#ffc17466',2);disk(R+15,null,'#ffc17466',2)
 each(4,()=>{
 for(let d of [-1,1]){
 pose(0,0,d*.57,1,()=>{pin(0,-mid,6);line(0,-r+18,0,-mid-14,'#fcd68565',2);line(0,-R-18,0,-mid+14,'#fcd68565',2)})
 for(let i=0;i<4;i++)pose(0,0,d*(.285+i*.061),1,()=>{
 let a=14-i*2;line(0,-mid+a,0,-mid-a,'#040a0f',6);line(3,-mid+a,3,-mid-a,'#ffdea652',2)
 })
 }
 pose(0,0,tau/8,1,()=>{
 line(0,-r,0,-R,ink,18);line(0,-r,0,-R,metal(r),10)
 disk(width*.32,ink,metal(r),7,0,-mid);for(let d of [-1,1])disk(width*.15,ink,metal(r),3,d*width*.35,-mid)
 })
 })
 c.restore()
}
const cache=new Map
function layer(key,size,f,scale=1){
 key+= ':'+size;let buf=cache.get(key)
 if(!buf||buf.width!==size){
 buf=document.createElement('canvas');buf.width=buf.height=size
 const save=c;c=buf.getContext('2d')
 pose(size/2,size/2,0,size/1000*scale,f);c=save
 if(cache.size>44)cache.delete(cache.keys().next().value)
 cache.set(key,buf)
 }
 c.drawImage(buf,-500/scale,-500/scale,1000/scale,1000/scale)
}
function socket(on){
 disk(67,'#090a0aaa',null,0,0,3);disk(65,ink)
 disk(61,metal(61,on?brass:steel),ink,3)
 disk(54,metal(-54,iron),ink,3)
 disk(48,on?'#15202b':'#101823',on?'#99642e':'#070a12',3)
 if(on)glow(0,0,50,'#ffffff28')
 else{disk(35,null,'#243143',2);tool(null)}
}
function hub(){
 disk(120,metal(112),ink,4);disk(108,metal(105,iron),ink,5)
 each(8,()=>pin(0,-94,6))
 disk(81,ink,metal(81),6);disk(73,metal(80,iron),'#734726',3)
 glow(0,0,72,'#e88c2645')
 let d='M0 0C-72 -91 -72 91 0 0S72 91 0 0'
 path(d,null,'#773512',20);path(d,null,amber,13);path(d,null,'#fff2be',6)
}
function post(){
 path('M-65 -462L-42-492H42L65-462 22-427H-22Z',metal(80),ink,5)
 path('M-44-475L-32-484H32L44-475 0-421Z',ink,gold,2)
 glow(0,-445,78,'#ff8000')
 path('M-29-472H29L0-431Z',amber,gold,3)
 path('M-18-468H18L0-442Z','#fff6bd')
 for(let x of [-47,47])pin(x,-460,6)
}
export function hit(x,y,count){
 let d=Math.hypot(x-.5,y-.5)*1000
 return d>433||d<143?-1:Math.min(count-1,Math.floor(Math.max(0,432-d)*count/288))
}
function frame(rings,o,size){
 let n=rings.length,w=288/n,t=o.reduced?0:o.time||0
 layer('base',size,bezel)
 rings.forEach(({slots,angle=0},j)=>{
 let m=432-w*(j+.5)
 pose(0,0,angle,1,()=>{
 layer('band'+n+j,size,()=>band(j,n))
 each(4,()=>pose(0,0,tau/8,1,()=>{
 let a=(o.motor?t:0)*(j%2?1:-1)
 pose(0,-m,a,w*.0051,()=>layer('gear',150,gear,9.7))
 for(let side of [-1,1]) pose(side*w*.35,-m,Math.PI/14-2*a,w*.00255,()=>layer('pinion',96,()=>{cog(50,7,17,steel);pin(0,0,16)},9.7))
 }))
 })
 slots.forEach((key,i)=>{
 let a=angle+i*tau/slots.length
 pose(m*Math.sin(a),-m*Math.cos(a),0,w/144,()=>{
 layer('recess'+!!key,180,()=>socket(key),7)
 if(key==='module'&&o.child)pose(0,0,0,.108,()=>frame(o.child,{time:t,motor:true,stations:[0]},140))
 else if(key)layer('item'+key,160,()=>tool(key),10)
 if(o.selected?.[0]===j&&o.selected[1]===i)disk(63,null,mint,6)
 if(Math.cos(a)>.995&&key)disk(60,null,amber,4)
 })
 })
 })
 pose(0,0,o.motor?t*.35:0,1,()=>layer('axle',350,()=>cog(141,32,14),3.4))
 layer('hub',350,hub,4)
 for(let i of o.stations||[0])pose(0,0,i*tau/4,1,()=>{
 post()
 if(o.trace||o.flash>0){
 if(o.trace)line(0,-430,0,-140,'#67f9de66',8)
 let y=-430+(o.flash?1-o.flash:(t%2)/2)*290
 glow(0,y,64,amber);disk(11,'white',gold,4,0,y)
 }
 })
}
export function draw(canvas,rings,opts={}){
 c=canvas.getContext('2d');let s=canvas.width;c.clearRect(0,0,s,s)
 pose(s/2,s/2,0,s/1000,()=>frame(rings,opts,Math.min(1100,Math.max(500,s))))
}
