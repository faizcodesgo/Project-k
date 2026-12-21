(async()=>{
const fixed=location.hash==='#still'
document.documentElement.classList.toggle('still',fixed)
function leave(){
 if(parent===window)location.href='goodbye.html'
 else parent.postMessage('prev','*')
}
document.querySelector('#previous').onclick=document.querySelector('#back').onclick=leave
addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();leave()}})
document.querySelector('#investigate').onclick=()=>{
 if(parent===window)location.href='investigation.html'
 else parent.postMessage('next','*')
}
const im=new Image();im.src='ink.png';await im.decode()
const [boy,girl]=await Promise.all(['notebook.png','wave.png'].map(async src=>{const img=new Image();img.src=src;await img.decode();return img}))
const panels=[...document.querySelectorAll('main > section:not(#a):not(#b)')],media=matchMedia('(prefers-reduced-motion:reduce)')
const {sin,cos,min,max,PI}=Math,clamp=t=>min(1,max(0,t)),mix=(a,b,t)=>a+(b-a)*t
function ease(t,a=0,b=1){let v=clamp((t-a)/(b-a));return v*v*(3-2*v)}
let g,w,h,time=0,start=0,still=false
function resize(){
 for(const c of document.querySelectorAll('canvas')){
 const d=min(2,devicePixelRatio);c.width=c.clientWidth*d;c.height=c.clientHeight*d
 }
 queue()
}
function shot(x,y,a,b,X,Y,A,B,zoom=1,fx=.5,fy=.5){
 const k=max(A/a,B/b)*zoom,sw=A/k,sh=B/k,sx=x+(a-sw)*fx,sy=y+(b-sh)*fy
 g.drawImage(im,sx,sy,sw,sh,X,Y,A,B)
 return (u,v)=>[(u-sx)*k+X,(v-sy)*k+Y,k]
}
// Pixel students have a planted foot on every other half-stride.
function student(x,y,size,t,bag){
 g.save();g.translate(x,y);g.scale(size,size)
 const block=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
 const phase=sin(t),ink='#252222',shirt=bag?'#485b50':'#4e4141'
 g.fillStyle='#100e0c44';g.beginPath();g.ellipse(1,0,12,1.6,0,0,PI*2);g.fill()
 for(const sign of [-1,1]){
 const walk=phase*sign,foot=walk*5,up=max(0,cos(t)*sign)*2
 for(let j=0;j<10;j++)block(foot*j/10+sign-1,-11+j-up*j/10,3,2,ink)
 block(foot+sign-1,-1-up,5,1,'#c6bfa7')
 }
 g.translate(0,Math.abs(phase)*-1)
 block(-3,-22,8,12,shirt);block(-4,-28,8,7,ink);block(2,-26,3,5,'#b29179')
 block(-6,-20,6,9,ink);block(-5,-17,4,1,shirt)
 block(2,-20,2,6,'#998877');block(2-3*phase,-15,3,5,'#a5876b')
 block(-3,-29,5,1,ink);g.restore()
}
function gate(t){
 const u=ease(t,0,.92),mobile=w<h*1.42
 shot(3,316,1247,307,0,0,w,h,mix(mobile?1.14:1.42,1,u),mix(mobile?.575:.35,mobile?.71:.72,u),.17)

 if(!still){
 const ground=h*.96
 g.save();g.globalAlpha=.96*(1-ease(t,.31,.72))
 // The group crosses from left to right once, clearing the frame.
 for(let i=0;i<4;i++){
 const size=h*(i%2?.013:.016),d=w*(u*1.76-.16+i*.23)
 student(d,ground+size*3,size,d/(size*3.4),i%2)
 }
 g.restore()
 // A second gate leaf slides across the foreground in perspective.
 const shift=w*mix(.23,-.41,ease(t,0,.59))
 g.save();g.translate(shift,0);g.fillStyle='#1b1816'
 for(let j=0;j<4;j++){
 const l=-j*h*.19
 g.fillRect(l,0,h*.024,h)
 g.strokeStyle='#171513';g.lineWidth=h*.014;g.beginPath();g.arc(l-h*.083,h*.28,h*.077,0,PI*2);g.stroke()
 }
 g.restore()
 for(let n=0;n<19;n++){
 const z=n%5,a=time*.65+n*12
 g.save();g.translate(((n*.17+time*.019+u*.16)%1)*w+sin(a)*9,((n*.47+time*(.03+.008*z))%1)*h)
 g.rotate(a);g.fillStyle=n%4?'#e9d7ac9e':'#8e4248ac';g.beginPath();g.ellipse(0,0,2+z,.8+z*.34,0,0,PI*2);g.fill();g.restore()
 }
 }
}
function reply(t){
 const narrow=w<h*1.38,gap=7
 const delay=still?1:ease(t,.04,.43),turn=still?0:ease(t,.58,.88)
 function panel(image,sx,sy,sw,sh,x,y,a,b,v){
  if(!v)return
  g.save();g.beginPath()
  g.rect(x+a*(1-v),y,a*v,b);g.clip()
  const k=max(a/sw,b/sh)
  g.drawImage(image,sx+(sw-a/k)*.44,sy+(sh-b/k)*.16,a/k,b/k,x,y,a,b)
  g.restore()
 }
 const A=narrow?w:(w-gap)*.5,B=narrow?(h-gap)*.5:h
 const x=narrow?0:A+gap,y=narrow?B+gap:0
 panel(boy,280,555,690,665,0,y,A,B,1)
 panel(girl,892,6,876,875,x,0,A,B,1)
 panel(boy,12,12,1230,1230,0,y,A,B,delay)
 panel(im,631,630,619,306,x,0,A,B,turn)
}
function lunch(t){
 const u=ease(t,0,.94)
 const inset=w<h*1.4?ease(u,.53,1):0
 const band=inset*(w/4.06+6)
 const map=shot(4,943,1246,307,0,0,w,h-band,mix(w<h*1.4?1.63:1.95,w<h*1.4?1.34:1,u),mix(.825,w<h*1.4?.855:.74,u),.36)
 if(band>1){
  g.save();g.beginPath();g.rect(0,h-band+5,w,band);g.clip()
  shot(4,943,1246,307,0,h-band+5,w,w/4.06)
  g.restore()
 }
 if(still)return
 const [x,y,k]=map(880,1168)
 g.save();g.translate(x,y);g.scale(k,k)
 for(let i=0;i<3;i++){
 g.beginPath()
 for(let j=0;j<44;j++){
 const phase=time*1.2+i*3-j*.074
 g.lineTo((i-1)*14+sin(phase)*j*.19-j*.17,-j*1.8)
 }
 g.strokeStyle='#fff8e987';g.lineWidth=1.6;g.stroke()
 }
 g.restore()
 const shadow=g.createLinearGradient(w*(.1+u*.38),0,w*(.38+u*.38),h*.22)
 for(const [a,c] of [[0,'#14111200'],[.36,'#1411122d'],[.5,'#14111233'],[1,'#14111200']])shadow.addColorStop(a,c)
 g.fillStyle=shadow;g.fillRect(0,0,w,h-band)
}
const $=q=>document.querySelector(q)
function drawClosing(){
 function progress(id){const r=$(id).getBoundingClientRect();return still?1:-r.top/Math.max(1,r.height-innerHeight)}
 const u=progress('#a'),v=progress('#b')
 $('#pair').style.setProperty('--light',(ease(u,0,.36)*170-85)+'%')
 $('#alone').style.clipPath='inset(0 0 0 '+100*(1-ease(u,.14,.49))+'%)'
 $('.second').style.opacity=ease(u,.49,.7)
 $('#point').style.clipPath='inset(0 '+100*(1-ease(v,-.32,.14))+'% 0 0)'
 $('#point').style.setProperty('--stroke',ease(v,-.12,.07)*19+'%')
 $('#words').style.opacity=ease(v,.08,.29)
 $('#earlier').style.opacity=ease(v,.54,.75)
 $('#b').style.setProperty('--line',100*ease(v,.71,.96)+'%')
}
let queued=false,timer
function queue(){if(!queued){queued=true;requestAnimationFrame(paint)}}
function paint(now){
 queued=false;if(document.hidden)return
 if(!start)start=now
 time=(now-start)/1000
 still=fixed||media.matches||innerHeight<=600
 drawClosing()
 let alive=false
 panels.forEach((s,i)=>{
 const r=s.getBoundingClientRect(),c=s.querySelector('canvas')
 if(r.bottom<0||r.top>innerHeight)return
 const t=still?(i===1?.5:1):clamp(-r.top/max(1,r.height-innerHeight))
 g=c.getContext('2d');w=c.clientWidth;h=c.clientHeight
 g.setTransform(c.width/w,0,0,c.height/h,0,0);g.clearRect(0,0,w,h)
 if(!i)document.querySelector('.calendar i').style.transform='rotateX('+180*max(still?1:ease(time,.3,1.32),ease(t,0,.16))+'deg)'
 ;[gate,reply,lunch][i](t)
 s.querySelectorAll('p').forEach((p,j)=>{
 const a=still||!j?1:ease(t,.22,.54)
 p.style.opacity=a;p.style.translate='0 '+(1-a)*10+'px'
 })
 if(i!==1)alive=true
 })
 clearTimeout(timer)
 if(!still&&alive)timer=setTimeout(queue,32)
}
addEventListener('resize',resize);addEventListener('scroll',queue,{passive:true})
media.onchange=resize;document.onvisibilitychange=queue
await document.fonts.ready
resize()
if(parent!==window)parent.postMessage('announcement-ready','*')
})()
