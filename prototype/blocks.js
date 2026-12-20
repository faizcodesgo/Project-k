const cubeFaces=[]
function faces(start=0,end=6,reaction=0){
 for(let i=start;i<end;i++){
  const g=layer(256,256)
  g.fillStyle='#f4e5ca';g.fillRect(0,0,256,256)
  if(i<4){
   if(i<3){
    g.save();g.beginPath();g.rect(8,8,240,240);g.clip();g.translate(128,128)
    g.rotate([-.258,-.297,.31][i]);g.scale(1.62,1.62)
    g.drawImage(panels[i].art,-195,-145);g.restore()
   }else{
    for(const s of [-1,1]){
     g.save();g.translate(128+s*46,128+s*20);g.rotate(s*.3)
     g.beginPath();g.arc(0,0,54,0,Math.PI*2);g.fill();g.lineWidth=3;g.stroke()
     for(let j=0;j<12;j++){g.fillStyle=black;g.fillRect(-1,-49,2,6);g.rotate(Math.PI/6)}
     g.beginPath();g.moveTo(0,-35);g.lineTo(0,0);g.lineTo(s*26,6);g.stroke();g.restore()
    }
   }

  }else{
   const dark=i===4
   g.translate(128,123);g.rotate(dark?-.11:.12+reaction*.32)
   g.lineWidth=5;g.strokeStyle=black;g.fillStyle=dark?black:'#fff7e5'
   const shape=new Path2D('M-86 1L-85 -87L-34 -53Q0 -60 34 -53L85 -87L86 1C104 118 -104 118 -86 1Z')
   g.fill(shape);g.stroke(shape)
   g.strokeStyle=dark?cream:black
   for(const s of [-1,1]){
    g.save();g.scale(s,1);g.beginPath()
    if(dark)g.ellipse(34,2,9,9-8*reaction,0,0,Math.PI*2)
    else {g.moveTo(16,2);g.quadraticCurveTo(32,20,48,2)}
    g.stroke();g.beginPath();g.moveTo(0,18);g.quadraticCurveTo(5,34,19,24);g.stroke();g.restore()
   }
   g.fillStyle=rust;g.fill(new Path2D('M-8 12H8L0 21Z'))
  }
  g.resetTransform();g.fillStyle=g.createPattern(tooth.canvas,"repeat");g.fillRect(0,0,256,256);cubeFaces[i]=g.canvas
 }
}

// Ink blooms are sampled once. Only the depth layers move with the pointer.
let turning=null,nearby=null,glance=0
const pointer={x:0,y:0},parallax={x:0,y:0}
const TAU=Math.PI*2
function spin(v,yaw,pitch,roll=0){
 const [a,b,d]=v
 const x=a*Math.cos(yaw)-d*Math.sin(yaw),z=a*Math.sin(yaw)+d*Math.cos(yaw)
 const y=b*Math.cos(pitch)-z*Math.sin(pitch)
 return [x*Math.cos(roll)-y*Math.sin(roll),x*Math.sin(roll)+y*Math.cos(roll),b*Math.sin(pitch)+z*Math.cos(pitch)]
}
const cubes=[[.93,.72,.31,-.34,.31],[.162,.31,.193,1.99,-.38],[.79,.21,.105,-1.14,.57],[.675,.14,.062,.35,-.39]].map(([x,y,size,yaw,pitch],i)=>{
 const button=document.createElement('button')
 button.hidden=true;button.style.pointerEvents='none';button.setAttribute('aria-label','Turn illustrated block '+(i+1))
 ui.appendChild(button)
 const axes=[[1,0,0],[0,1,0],[0,0,1]].map(v=>spin(v,yaw,pitch,(i%2?-.19:.19)))
 const o={x,y,size,i,button,axes,vy:0,vx:0,last:-10,rx:0,ry:0,hover:0,polys:[]}
 button.onclick=()=>tumble(o,-1,0)
 button.onkeydown=e=>{
  const dir={ArrowUp:[0,1],ArrowDown:[0,-1],ArrowLeft:[1,0],ArrowRight:[-1,0]}[e.key]
  if(dir){e.preventDefault();tumble(o,...dir)}
 }
 return o
})
function rotateBlock(o,x,y){o.axes=o.axes.map(v=>spin(v,x,y))}
function tumble(o,x,y){
 if(mode!=='letter'||held!==null)return
 o.last=clock;o.vx=o.vy=0
 if(reduce.matches){rotateBlock(o,x*TAU/4,y*TAU/4);o.turn=null;return}
 o.turn={x,y,progress:0}
 glance=o.cx<view.w/2?-1:1
}
function stepBlocks(dt){
 const follow=1-Math.exp(-dt*6)
 for(const k of ['x','y'])parallax[k]+=((reduce.matches?0:pointer[k])-parallax[k])*follow
 glance*=Math.exp(-dt*2.7)
 for(const o of cubes){
  o.button.hidden=mode!=='letter'||(view.col&&o.i>1)
  if(mode!=='letter'||held!==null||reduce.matches){o.hover=0;continue}
  o.hover+=((o===nearby?1:0)-o.hover)*follow*2
  if(turning?.o===o)continue
  const t=clock-o.last
  if(o.turn){
   const f=sat((t-.055)/.54)
   const progress=smooth(f)+.13*Math.sin(Math.PI*f)**2
   const delta=(progress-o.turn.progress)*TAU/4
   rotateBlock(o,delta*o.turn.x,delta*o.turn.y)
   o.turn.progress=progress
   if(f===1)o.turn=null
  }else{
   const damp=Math.exp(-4.6*dt)
   rotateBlock(o,o.vx*(1-damp)/4.6,o.vy*(1-damp)/4.6)
   o.vx*=damp;o.vy*=damp
   if(t>2.4&&nearby!==o){
    const beat=Math.max(0,Math.sin(clock*.95+o.i*2.6))
    rotateBlock(o,dt*.26*beat*(o.i%2?1:-1),dt*.14*beat)
   }
  }
 }
}
// Piecewise affine texture mapping over projected 3D faces.
function triangle(g,texture,a,b,d,sx,sy,step){
 const ux=(b[0]-a[0])/step,uy=(b[1]-a[1])/step,vx=(d[0]-a[0])/step,vy=(d[1]-a[1])/step
 const cx=(a[0]+b[0]+d[0])/3,cy=(a[1]+b[1]+d[1])/3
 g.save();g.beginPath()
 for(const [x,y] of [a,b,d]){
  const l=Math.hypot(x-cx,y-cy)||1
  g.lineTo(x+(x-cx)*1.65/l,y+(y-cy)*1.65/l)
 }
 g.closePath();g.clip()
 g.transform(ux,uy,vx,vy,a[0]-sx*ux-sy*vx,a[1]-sx*uy-sy*vy)
 g.drawImage(texture,0,0);g.restore()
}
function faceArt(face){
 const {points,side,shade,project,count}=face
 c.save();c.beginPath()
 for(const p of points)c.lineTo(...p)
 c.closePath();c.fillStyle='#af9f89';c.fill()
 c.strokeStyle='#31231d';c.lineWidth=1.2;c.stroke();c.clip()
 const step=256/count
 for(let j=0;j<count;j++)for(let i=0;i<count;i++){
  const u=i/count-.5,v=j/count-.5,s=1/count
  const A=project(u,v),B=project(u+s,v),C=project(u,v+s),D=project(u+s,v+s)
  triangle(c,cubeFaces[side],A,B,C,i*step,j*step,step)
  triangle(c,cubeFaces[side],D,C,B,(i+1)*step,(j+1)*step,-step)
 }
 c.fillStyle='rgba(17,17,22,'+shade+')'
 c.fillRect(0,0,view.w,view.h);c.restore()
}
function blocks(){
 if(!cubeFaces.length)faces()
 const {w,h,col,zoom,s}=view
 const burst=mode==='burst'?smooth(age/.54):0
 const open=mode==='cross'?smooth((age-.28)/.69):1
 const time=reduce.matches?0:clock
 const push=smooth(fill)+burst
 const focus=Math.max(w,h)*1.09
 const neg=v=>v.map(k=>-k)
 for(const o of [...cubes].reverse()){
  o.polys=[]
  const i=o.i
  if(col&&i>1)continue
  const depth=[18,8,3,2][i]/s
  const x=col?(i?.19:.84):o.x,y=col?(i?.5-.39*zoom*900/h:.5+.395*zoom*900/h):o.y
  const phase=time*(.65+.1*i)+i*2
  const t=clock-o.last
  const bounce=reduce.matches?0:Math.sin(Math.min(1,t/.27)*Math.PI)*.1
  const r=o.r=(col?w*(i?.15:.21):Math.min(w*.63,h)*o.size)*(1-bounce+.045*o.hover)
  const cx=o.cx=w*x+Math.sin(phase)*r*.046+depth*parallax.x+(x-.5)*r*(push*.56+1-open)
  const cy=o.cy=h*y+Math.cos(phase*1.27)*r*.069+depth*parallax.y+(y-.5)*r*(push*.6+1-open)
  const [X,Y,Z]=o.axes.map(v=>spin(v,o.rx*o.hover,o.ry*o.hover,.055*Math.sin(phase)))
  const sides=[[X,Y,Z],[neg(Z),Y,X],[neg(X),Y,neg(Z)],[Z,Y,neg(X)],[X,Z,neg(Y)],[X,neg(Z),Y]]
  const f=focus/r
  for(const [side,[u,v,n]] of sides.entries()){
   const facing=n[2]*f-n[0]*(cx-w/2)/r-n[1]*(cy-h/2)/r
   if(facing<=.51)continue
   const peel=burst*(1+i*.16)
   function project(a,b){
    const coord=k=>n[k]*(.5+peel*1.3)+u[k]*a+v[k]*b
    const m=1/(1-coord(2)/f)
    return [w/2+(cx-w/2+coord(0)*r)*m,h/2+(cy-h/2+coord(1)*r)*m]
   }
   const points=[project(-.5,-.5),project(.5,-.5),project(.5,.5),project(-.5,.5)]
   o.polys.push({side,points,project,shade:clamp(.37+.34*n[1]+.21*n[0]-.33*n[2]+.05*i,.03,.77),count:r>130?4:2})
  }
  c.save();c.globalAlpha=open*(1-burst)*(i<2?1:.72)
  for(const face of o.polys){
   const react=reduce.matches?0:sat(1-Math.abs(t-.68)/.16)
   if(face.side>=4&&react)faces(face.side,face.side+1,react)
   faceArt(face)
   if(face.side>=4&&react)faces(face.side,face.side+1)
  }
  c.restore()
  if(o.button===document.activeElement&&o.button.matches(':focus-visible')){
   c.save();c.strokeStyle='#f7ad63';c.lineWidth=2/s;c.setLineDash([5,4])
   for(const p of o.polys){c.beginPath();for(const a of p.points)c.lineTo(...a);c.closePath();c.stroke()}
   c.restore()
  }
 }
}
function pickBlock(e){
 const x=e.clientX/view.s,y=e.clientY/view.s
 if(mode!=='letter'||held!==null||Math.abs(x-view.w/2)<251*view.zoom&&Math.abs(y-view.h/2+35*view.zoom)<155*view.zoom)return
 return cubes.find(o=>o.polys.some(({points})=>points.every(([a,b],j)=>{
  const [m,n]=points[(j+1)%4]
  return (m-a)*(y-b)-(n-b)*(x-a)>=0
 })))
}
el.addEventListener('pointerdown',e=>{
 if(e.button||turning||mode!=='letter')return
 const o=pickBlock(e);if(!o)return
 o.turn=null;o.vx=o.vy=0
 turning={o,id:e.pointerId,x:e.clientX,y:e.clientY,px:e.clientX,py:e.clientY,stamp:e.timeStamp}
 el.setPointerCapture(e.pointerId)
})
window.addEventListener('pointermove',e=>{
 if(mode!=='letter')return
 pointer.x=e.clientX/el.clientWidth*2-1;pointer.y=e.clientY/el.clientHeight*2-1
 const q=turning
 nearby=e.target===el?pickBlock(e):null
 el.style.cursor=q?'grabbing':nearby?'grab':'default'
 if(nearby){
  nearby.rx=(nearby.cx-e.clientX/view.s)/nearby.r*.23
  nearby.ry=(nearby.cy-e.clientY/view.s)/nearby.r*.23
 }
 if(!q||q.id!==e.pointerId)return
 if(!q.drag&&Math.hypot(e.clientX-q.x,e.clientY-q.y)<7)return
 q.drag=true
 const o=q.o,dt=Math.max(.009,(e.timeStamp-q.stamp)/1000)
 const speed=2.3/Math.max(65,o.r*view.s)
 const x=(q.px-e.clientX)*speed,y=(q.py-e.clientY)*speed
 rotateBlock(o,x,y)
 o.vx=clamp(x/dt,-9,9);o.vy=clamp(y/dt,-9,9)
 q.px=e.clientX;q.py=e.clientY;q.stamp=e.timeStamp
})
el.addEventListener('pointerup',e=>{
 if(turning?.id!==e.pointerId)return
 const q=turning,o=q.o
 turning=nearby=null;o.last=clock
 if(e.timeStamp-q.stamp>90||reduce.matches)o.vx=o.vy=0
 if(!q.drag){
  const x=q.x/view.s-o.cx,y=q.y/view.s-o.cy
  if(Math.abs(y)>Math.max(Math.abs(x),o.r*.23))tumble(o,0,Math.sign(y))
  else tumble(o,x<-.18*o.r?1:-1,0)
 }
})
function clearBlockGesture(){
 if(turning)turning.o.vx=turning.o.vy=0
 turning=nearby=null;el.style.cursor='default'
}
el.addEventListener('lostpointercapture',clearBlockGesture)
window.addEventListener('blur',clearBlockGesture)

