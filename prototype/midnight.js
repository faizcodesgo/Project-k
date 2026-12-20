const midnight=new Image(),detail=new Image()
midnight.src="NIGHT_TEXTURE"
detail.src="PRINT_TEXTURE"
function inkSky(){
 const {w,h}=view
 const ratio=Math.max(w/midnight.width,h/midnight.height)
 const width=midnight.width*ratio,height=midnight.height*ratio
 c.drawImage(midnight,0,h-height,width,height)
 if(view.col){
  const veil=c.createLinearGradient(0,h*.38,0,h)
  veil.addColorStop(0,'#13131b00');veil.addColorStop(.62,'#11121bb5');veil.addColorStop(1,'#12131b30')
  c.fillStyle=veil;c.fillRect(0,0,w,h)
 }
 if(mode==='menu'||mode==='room'){c.fillStyle='#10111a66';c.fillRect(0,0,w,h)}
}
function printed(shape,x,y,w,h){
 c.save();c.clip(new Path2D(shape));c.drawImage(detail,x,y,w,h,x,y,w,h);c.restore()
}
function kitten(t,p){
 const duck=smooth(p),blink=reduce.matches?0:sat(1-Math.abs((t+1)%4.3-3.1)/.115)
 c.save();c.translate(870,270+duck*161+2*Math.sin(t*2.7));c.rotate(.028*Math.sin(t*1.8)+glance*.13);c.translate(-870,-270)
 if(!kitten.art){
  const art=layer(280,157)
  art.drawImage(detail,730,112,280,157,0,0,280,157)
  art.globalCompositeOperation='destination-in'
  art.filter='blur(6px)'
  art.fill(new Path2D('M17 155L17 117L53 99L49 24L91 40L129 47L162 38L207 15L218 89L259 102L255 154Z'))
  kitten.art=art.canvas
 }
 c.drawImage(kitten.art,730,112)
 for(const [x,y] of [[835,216],[902,212]]){
  c.save();c.translate(x,y);c.rotate(-.08)
  c.beginPath();c.ellipse(0,0,16,16,0,0,Math.PI*2);c.clip()
  c.fillStyle='#211711';c.fillRect(-18,-18,36,36)
  c.drawImage(detail,x-18,y-18,36,36,-18+glance*3,-18,36,36)
  if(blink){
   c.fillStyle='#211711';c.fillRect(-18,-18,36,18*blink);c.fillRect(-18,18*(1-blink),36,18*blink)
   path('M-16 -3Q0 9 16 -3','#0c0907',2)
  }
  c.restore()
 }
 c.restore()
}
function envelope(t,p,burst){
 const hinge=smooth(burst/.265),gone=smooth((burst-.24)/.39)
 if(gone===1)return
 c.save()
 c.translate(0,-24+Math.sin(t*1.85)*3+gone*180)
 c.rotate(-.008+.009*Math.sin(t*1.48)+p*.02+gone*.16)
 c.scale(.825*(1+p*.032)*(1-gone),.825*(1-p*.04)*(1-gone))
 c.globalAlpha*=1-gone;c.translate(-824,-444)
 if(p<1)kitten(t,p)
 const base='M528 276L1118 271L1120 612L530 619Z'
 const pocket='M527 277L822 470L1119 274L1120 613L530 620Z'
 const fold='M527 275L546 271L762 268L853 269L1119 269L1118 279L831 477Q824 482 816 477Z'
 c.save();shadow(31,21,.68);path(base,'#a07857',0,true);c.restore()
 const dark=c.createLinearGradient(0,270,0,468)
 dark.addColorStop(0,'#714332');dark.addColorStop(1,'#321c18')
 c.fillStyle=dark;c.fill(new Path2D(base))
 function lid(){
  c.save();c.translate(0,270);c.scale(1,Math.cos(hinge*Math.PI));c.translate(0,-270)
  c.save();shadow(8,5,.34);path(fold,'#ebd3ad',0,true);c.restore()
  if(hinge<.5){
   printed(fold,524,265,600,225)
   // Continue the paper grain under the retracting paws.
   for(const x of [787,905])c.drawImage(detail,709,277,56,18,x,269,56,18)
   c.save();c.translate(824,457);c.rotate(p*.1);c.scale(1+.04*p,1+.04*p);c.translate(-824,-457)
   const seal='M774 451Q771 421 799 420Q827 395 846 416Q877 416 880 455Q886 478 860 493Q835 522 799 504Q756 486 774 451Z'
   c.save();shadow(6,5,.55);path(seal,'#8b3021',0,true);c.restore()
   printed(seal,763,401,122,114);c.restore()
  }else{
   c.clip(new Path2D(fold));c.drawImage(detail,690,298,252,37,527,267,595,214)
   path('M529 277L824 470L1118 277','#aa6741',2)
  }
  c.restore()
 }
 if(hinge>.5)lid()
 printed(pocket,525,271,600,354)
 // The inner paper shows after the seal detaches.
 if(hinge>0){
  c.save();c.clip(new Path2D(pocket))
  c.drawImage(detail,747,526,153,67,749,443,153,74)
  c.restore()
 }
 if(hinge<=.5)lid()
 const paws=1-smooth((p-.28)*2.7)
 if(paws>0)for(const x of [814,932]){
  c.save();c.translate(x,269);c.scale(1,paws)
  c.beginPath();c.ellipse(0,-5,23,17,0,0,TAU);c.clip()
  c.drawImage(detail,x-24,246,48,38,-24,-23,48,38);c.restore()
 }
 c.restore()
}

