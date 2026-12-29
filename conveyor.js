// Orthographic projection of a small mechanical press. World axes X, depth, height.
const metal=['#9cbbce','#445975','#283749'],brass=['#ffe2a3','#cc8040','#734229'],steel=['#526176','#283646','#131c28'],copper=['#ffbb86','#b65735','#722c1c']
export function conveyor(canvas,phase,stock,color){
 const c=canvas.getContext('2d')
 c.setTransform(canvas.width/360,0,0,canvas.width/360,0,0)
 c.clearRect(0,0,360,145)
 const project=(x,y,z)=>[174+x*.96+y*.44,99+x*.115-y*.49-z]
 function face(vertices,fill){
  c.beginPath()
  for(const p of vertices)c.lineTo(...project(...p))
  c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle='#09101a';c.lineWidth=.9;c.stroke()
 }
 function box(x,y,z,w,d,h,m){
  const A=[x,y,z+h],B=[x+w,y,z+h],C=[x+w,y+d,z+h],D=[x,y+d,z+h]
  face([D,A,[x,y,z],[x,y+d,z]],m[2])
  face([A,B,[x+w,y,z],[x,y,z]],m[1])
  face([A,B,C,D],m[0])
 }
 box(-152,-20,-12,307,45,13,steel)
 for(let x=-144;x<150;x+=48){
  const [u,v]=project(x,-22,-5)
  c.beginPath();c.arc(u,v,8,0,Math.PI*2);c.fillStyle='#bd8546';c.fill()
  c.strokeStyle='#ffe1a1';c.stroke()
  const a=phase*Math.PI*8
  c.beginPath();c.moveTo(u-Math.cos(a)*6,v-Math.sin(a)*6);c.lineTo(u+Math.cos(a)*6,v+Math.sin(a)*6);c.strokeStyle='#51341a';c.lineWidth=2;c.stroke()
 }
 for(let i=0;i<24;i++)box(-151+12*i+phase*12,-18,0,11,39,3,steel)
 for(let x of [-36,26])box(x,18,0,10,10,76,brass)
 let z=44-34*Math.pow(Math.sin(phase*Math.PI),20)
 const x=230*(phase-.5)
 box(x-14,-12,3,28,24,phase<.5?13:5,color==='wire'||color==='copper'?copper:metal)
 box(-7,-6,z+8,14,14,70-z,metal)
 box(-20,-14,z,40,30,9,brass)
 box(-36,-16,71,72,44,12,steel)
 box(-28,-17,73,56,2,7,brass)
 for(let j=0;j<Math.min(7,stock);j++)box(122,-13,3+j*5,25,24,5,metal)
}
