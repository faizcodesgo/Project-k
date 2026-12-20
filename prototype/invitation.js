// Local motion study. All input passes through real buttons aligned with the art.
const ui=document.querySelector('nav'), actions=[...ui.querySelectorAll('button')]
const labels=['Back to Lobby','The Files','The Vault','Two Timelines']
const sat=t=>clamp(t,0,1),ease=t=>1-(1-sat(t))**3,smooth=t=>sat(t)**2*(3-2*sat(t))
let mode='lobby',age=0,fill=0,held=null,hover=-1,aim=[0,0],mag=[0,0],view,leaves=[],selected=0
const lifts=[0,0,0,0],rust='#b33b24',cream='#f7e7cb',black='#241f1b'
const tooth=layer(256,256)
function makeGrain(){
 const bits=tooth.createImageData(256,256)
 for(let k=0;k<bits.data.length;k+=4){
  const l=Math.random()*255
  bits.data.set([l,l,l,32],k)
 }
 tooth.putImageData(bits,0,0)
}
makeGrain()
function layout(){
 const w=el.width,h=el.height,col=w/h<1.08
 const zoom=col?Math.min(w/666,h/930):Math.min(w/1220,h/800)
 const s=el.clientWidth/w
 const bw=Math.min(w*.36,Math.max(w*.186,146/s)),bh=Math.max(bw*.246,46/s)
 const x=w-bw*.69,y=h-bh*1.04
 view={w,h,col,zoom,s,x,y,bw,bh}
 function rect(i,cx,cy,width,height){
  const a=actions[i]
  const box=[cx-width/2,cy-height/2,width,height].map(v=>(v*s).toFixed(2)+'px')
  if(a.style.left!==box[0]||a.style.top!==box[1]||a.style.width!==box[2]||a.style.height!==box[3])
   Object.assign(a.style,{left:box[0],top:box[1],width:box[2],height:box[3]})
 }
 rect(0,x,y,bw,bh)
 rect(1,w/2,h/2+211*zoom,286*zoom,Math.max(68*zoom,42/s))
 rect(2,w/2,h/2+294*zoom,230*zoom,Math.max(54*zoom,38/s))
 for(let i=0;i<4;i++){
  const [tx,ty]=target(i)
  rect(i+3,w/2+tx*zoom,h/2+ty*zoom,252*zoom,376*zoom)
 }
 rect(7,66/s,35/s,112/s,46/s)
}
function target(i){return view.col?[(i%2-.5)*291,(Math.floor(i/2)-.5)*424+24]:[(i-1.5)*292,17+[-7,8,-9,6][i]]}
function controls(focus=false){
 const active=mode==='lobby'&&clock>1.15?[0]:mode==='letter'?[1,2,7]:mode==='menu'?[3,4,5,6]:mode==='room'?[7]:[]
 for(let i=0;i<actions.length;i++){
  const hidden=!active.includes(i)
  if(actions[i].hidden!==hidden)actions[i].hidden=hidden
 }
 el.tabIndex=mode==='lobby'?0:-1
 if(focus&&active.length)actions[mode==='menu'?3+selected:active[0]].focus({preventScroll:true})
}
function enter(next,focus=true){
 clearBlockGesture();mode=next;age=0;held=null;fill=0;hover=-1;aim=[0,0];mag=[0,0]
 if(next==='lobby'){clock=Math.max(clock,2);drag=null}
 if(next==='burst'||next==='letter'||next==='lobby'){selected=1;peek=1;peekHeight=0;zoomPage=0;lifts.fill(0);playhead.fill(0)}
 if(next==='burst'){
  leaves=Array.from({length:44},(_,i)=>{
   const a=Math.random()*Math.PI*2
   return {x:Math.cos(a),y:Math.sin(a),delay:Math.random()*.21,v:.72+Math.random()*.65,
    spin:Math.random()*10-5,phase:Math.random()*6,size:40+Math.random()*133}
  })
 }
 controls(focus)
}
function openLetter(){if(mode==='letter')enter(reduce.matches?'menu':'burst')}
function back(){
 if(mode==='room'||mode==='opening')enter('closing')
 else if(mode==='closing')return
 else if(mode==='menu')enter('letter')
 else if(mode!=='lobby')enter('lobby')
}
actions[0].onclick=()=>{drag=null;enter(reduce.matches?'letter':'cross')}
actions[2].onclick=openLetter
actions[7].onclick=back
actions.slice(3,7).forEach((a,i)=>a.onclick=()=>{selected=i;zoomPage=0;enter('opening')})
const hold=actions[1]
hold.onpointerdown=e=>{
 if(mode!=='letter'||e.button!==0||held!==null)return
 clearBlockGesture();held=e.pointerId;hold.setPointerCapture(held)
}
hold.onpointermove=e=>{
 const a=hold.getBoundingClientRect()
 if(held===e.pointerId&&(e.clientX<a.left||e.clientX>a.right||e.clientY<a.top||e.clientY>a.bottom))held=null
}
hold.onpointerup=hold.onpointercancel=hold.onlostpointercapture=e=>{if(held===e.pointerId)held=null}
hold.onkeydown=e=>{
 if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)held='key'}
}
hold.onkeyup=e=>{if(held==='key'){held=null;e.preventDefault()}}
hold.onclick=e=>{if(e.detail===0&&held===null)openLetter()}
hold.oncontextmenu=e=>e.preventDefault()
hold.onblur=window.onblur=()=>{held=null}
document.addEventListener('visibilitychange',()=>{held=null})
actions.forEach((a,i)=>{
 a.onpointerenter=()=>{hover=i;ui.classList.add("mouseFocus")}
 a.onpointerleave=()=>hover=-1
})
window.addEventListener('keydown',e=>{ui.classList.remove('mouseFocus');hover=-1;if(e.key==='Escape')back()})
window.addEventListener('pointermove',e=>{
 if(!view||mode!=='lobby'||e.pointerType==='touch'||reduce.matches)return
 const {x,y,s,bw,bh}=view,dx=e.clientX/s-x,dy=e.clientY/s-y
 const pull=1-smooth((Math.hypot(dx/bw,dy/bh*.58)-.39)/.57)
 aim=[dx*pull*.26,dy*pull*.24]
})
document.addEventListener('pointerleave',()=>aim=[0,0])
function updateUI(dt){
 stepBlocks(dt);age+=dt
 for(let i=0;i<2;i++)mag[i]+=(aim[i]-mag[i])*(1-Math.exp(-dt*16))
 pageMotion(dt)
 if(mode==='cross'&&age>=1.02)enter('letter')
 if(mode==='letter'){
  fill=sat(fill+dt*(held!==null?1/.92:-2.8))
  if(fill>=1)openLetter()
 }
 if(mode==='burst'&&age>=1.65)enter('menu')
 controls()
}
function path(d,color,width=1,paint=false){
 const p=new Path2D(d)
 if(paint){c.fillStyle=color;c.fill(p)}
 else {c.strokeStyle=color;c.lineWidth=width;c.stroke(p)}
}
function textAt(str,x,y,size,color=black,style='italic',face='Georgia'){
 c.font=style+' '+size+'px '+face;c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(str,x,y)
}
function oval(x,y,w,h,color,fillIt=true){
 c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2)
 if(fillIt){c.fillStyle=color;c.fill()}else{c.strokeStyle=color;c.stroke()}
}
function washPaper(x,y,w,h){
 c.fillStyle=c.createPattern(tooth.canvas,'repeat');c.fillRect(x,y,w,h)
}
function shadow(blur,offset,strength=.4){
 c.shadowColor='rgba(11,6,3,'+strength+')';c.shadowOffsetY=offset*view.zoom;c.shadowBlur=blur*view.zoom
}
function magnet(){
 const {x,y,bw,bh}=view
 c.save();c.globalAlpha=smooth((clock-1.06)*5)
 c.translate(x+mag[0],y+mag[1]);c.scale(bw/300,bh/78)
 if(actions[0].matches(':active'))c.scale(.94,.94)
 const over=hover===0
 c.lineWidth=1.9;oval(0,0,147,37,over?black:'#faeedcbd');oval(0,0,147,37,black,false)
 c.translate(mag[0]*.19,mag[1]*.19)
 textAt('shall we?',-24,1,44,over?cream:black)
 path('M75 0H112M102 -10L112 0L102 10',over?cream:black,2)
 c.restore()
}
function holdButton(){
 c.save();c.translate(0,211)
 const pill=new Path2D();pill.roundRect(-143,-33,286,66,34)
 c.strokeStyle='#f7dbb8';c.lineWidth=1.35;c.stroke(pill)
 c.clip(pill);c.fillStyle='#f2b361';c.fillRect(-144,-34,288*fill,68)
 textAt('Hold to open',0,1,29,cream)
 c.beginPath();c.rect(-144,-34,288*fill,68);c.clip();textAt('Hold to open',0,1,29,black)
 c.restore()
 textAt('Open in one tap',0,294,20,hover===2?'#ffc886':'#d2bca2','normal')
}
function scatter(){
 const range=Math.hypot(view.w,view.h)/view.zoom*.72
 for(const q of leaves){
  const t=(age-.105-q.delay)*q.v
  if(t<=0||t>1.2)continue
  c.save()
  c.globalAlpha=sat(t*16)*sat((1.18-t)*3)
  c.translate(q.x*range*(1-(1-t)**2),-140+q.y*range*t-630*t+715*t*t)
  c.rotate(q.phase+q.spin*t)
  const size=q.size*(.25+Math.sin(t*2.55))
  c.scale(size,size*Math.cos(q.phase+9*t))
  const curl=Math.sin(t*10+q.phase)*.26
  const shape=new Path2D()
  shape.moveTo(-.4,-.6);shape.quadraticCurveTo(0,-.6+curl,.4,-.6)
  shape.lineTo(.4,.6);shape.quadraticCurveTo(0,.6+curl,-.4,.6);shape.closePath()
  shadow(8,7,.22)
  const shade=c.createLinearGradient(-.4,0,.4,0)
  shade.addColorStop(0,'#c9ab83');shade.addColorStop(.5+curl,'#fff0d5');shade.addColorStop(1,'#e0c69e')
  c.fillStyle=shade;c.fill(shape);shadow(0,0,0)
  c.fillStyle='#88634477';for(let i=0;i<6;i++)c.fillRect(-.28,.08+i*.059,.48,.009)
  c.restore()
 }
}
function drawUI(){
 const {w,h,s,zoom}=view
 if(mode==='lobby'){magnet();return}
 c.save()
 const crossing=mode==='cross'
 if(crossing){
  const a=smooth(age/.85)
  c.beginPath();c.arc(w,h,Math.hypot(w,h)*a,0,Math.PI*2);c.clip()
 }
 const bg=c.createRadialGradient(w*.5,h*.43,0,w*.5,h*.43,Math.max(w,h)*.63)
 bg.addColorStop(0,'#44372f');bg.addColorStop(.6,'#241f1d');bg.addColorStop(1,'#141314')
 c.fillStyle=bg;c.fillRect(0,0,w,h)
 inkSky();c.globalAlpha=.12;washPaper(0,0,w,h);c.globalAlpha=1
 if(crossing||mode==="letter"||mode==="burst")blocks()
 c.translate(w/2,h/2);c.scale(zoom,zoom)
 if(crossing||mode==='letter'||mode==='burst'){
  c.save()
  if(crossing){
   const u=ease((age-.24)/.78)
   c.translate((1-u)*290,(1-u)*420);c.rotate(.27*(1-u));c.globalAlpha=u
  }
  envelope(reduce.matches?0:clock,mode==='burst'?1:fill,mode==='burst'?age:0)
  c.restore()
  if(crossing){
   const u=smooth(age/.93)
   c.save();c.globalAlpha=1-smooth((age-.75)/.2)
   path('M'+(w*.44/zoom)+' '+(h*.43/zoom)+' Q'+(620-930*u)+' '+(170-625*u)+' '+(440-440*u)+' '+(310-330*u),'#e04c2d',2.7)
   c.restore()
  }
  if(mode==='letter')holdButton()
  if(mode==='burst')scatter()
 }
 if(['burst','menu','opening','closing','room'].includes(mode))spread()
 c.restore()
 if(!actions[7].hidden)textAt('←  Back',66/s,35/s,20/s,cream)
}




