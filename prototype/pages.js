// Artwork coordinates follow the approved 1672 × 941 painted spread.
// Each sheet has its own contour, pivot and moving illustration.
const pagesArt=new Image()
pagesArt.src='PAGES_TEXTURE'
const stock=[
 [249,453,-.052,'M72 209L150 202L249 196L316 191L402 184L409 293L411 417L421 644Q425 683 401 697L356 704L206 713L102 719L90 583L79 380Z'],
 [634,455,.065,'M468 164L538 169L630 176L733 184L833 190L823 334L815 461L805 661L789 746L748 744L723 749L550 737L435 727L449 512L453 326Z'],
 [1025,458,-.013,'M870 198L1000 194L1144 190L1199 189L1206 358L1205 536L1203 644L1188 711L1122 723L990 725L864 726L852 694L850 495L858 310Z'],
 [1420,460,.052,'M1269 188L1450 200L1606 211L1600 337L1592 557L1586 665L1574 716L1519 733L1479 731L1236 717L1243 508L1252 358Z']
]
const prints=[],playhead=[0,0,0,0]
// Focus on the whole cut-paper silhouette, including its animated illustration.
const shade=[0,0,0,0]
let backdropShade=0,keyboardMenu=false
window.addEventListener('keydown',e=>{if(e.key==='Tab')keyboardMenu=true})
window.addEventListener('pointermove',()=>keyboardMenu=false)
window.addEventListener('pointerdown',()=>keyboardMenu=false)
function spotlight(dt){
 const pointed=hover>=3&&hover<=6?hover-3:-1
 const focused=keyboardMenu?actions.slice(3,7).indexOf(document.activeElement):-1
 const lit=mode==='menu'?(pointed>=0?pointed:focused):-1
 const mix=reduce.matches?1:1-Math.exp(-dt*16)
 const follow=(value,target)=>Math.abs(value-target)<.002?target:value+(target-value)*mix
 backdropShade=follow(backdropShade,lit<0?0:.46)
 for(let i=0;i<4;i++)shade[i]=follow(shade[i],lit<0||lit===i?0:.58)
}
const outlines=stock.map(row=>new Path2D(row[3]))
let peek=1,peekHeight=0,zoomPage=0
function preparePages(){
 for(const [i,[x,y,a,d]] of stock.entries()){
  const g=layer(430,620)
  g.translate(215-x,310-y)
  g.clip(new Path2D(d))
  g.drawImage(pagesArt,0,0)
  if(i===1){
   // Keep the paws on their own layer when the kitten changes sheets.
   for(const [left,top] of [[554,168],[686,177]])g.drawImage(pagesArt,602,187,53,18,left,top-2,53,25)
  }
  if(i===3)clearHands(g,x,y)
  prints.push(g.canvas)
 }
}
function rainPrint(t){
 c.save();c.clip(new Path2D('M112 299L385 262L407 528L376 563L130 578Z'))
 c.lineWidth=1.3;c.strokeStyle='#fff9dfbe';c.beginPath()
 for(let k=0;k<78;k++){
  const y=(noise(k,4)*330+t*(230+260*noise(k,6)))%330+252
  const x=101+noise(k,12)*347-(y-250)*.14
  c.moveTo(x,y);c.lineTo(x-2,y+10+noise(k,7)*15)
 }
 c.stroke()
 for(let k=0;k<10;k++){
  const u=(t*1.4+k*.37)%1
  c.globalAlpha=1-u;c.lineWidth=1.1
  oval(154+noise(k,8)*220,513+noise(k,7)*37,14*u,3*u,'#f8f4db',false)
 }
 c.restore()
}
function projector(t,lift=1){
 reel(t)
 if(lift<.001)return
 c.globalAlpha*=lift
 c.save();c.globalCompositeOperation='screen'
 const glow=c.createRadialGradient(601,446,3,601,446,212)
 glow.addColorStop(0,'#ffdc7b');glow.addColorStop(1,'#ffaf3300')
 c.fillStyle=glow;c.globalAlpha*=.74+.16*Math.sin(22*t)+.09*Math.sin(t*48)
 c.fill(new Path2D('M592 438L776 332L797 510L593 454Z'))
 for(let j=0;j<32;j++){
  const k=(noise(j,8)+t*.17)%1
  oval(605+165*k,446+(noise(j,9)-.62)*110*k+4*Math.sin(t*2+j),1.45,1.45,'#fff5b3')
 }
 c.restore()
}
const effects=[rainPrint,projector,turnLeaf,watches]
function pageMotion(dt){
 spotlight(dt)
 const active=mode==='room'||mode==='opening'||mode==='closing'
 if(mode!=='menu'&&!active){peekHeight=0;return}
 const focus=actions.slice(3,7).findIndex(a=>a.matches(':focus-visible'))
 const want=active?selected:hover>=3&&hover<=6?hover-3:focus>=0?focus:1
 const tiny=reduce.matches
 if(peek!==want&&peekHeight<=.01)peek=want
 const show=peek===want&&!active
 peekHeight=tiny?+show:clamp(peekHeight+(show?4:-7)*dt,0,1)
 for(let i=0;i<4;i++){
  const on=i===want
  lifts[i]=tiny?0:lifts[i]+((on?1:0)-lifts[i])*(1-Math.exp(-dt*11))
  const phase=(playhead[i]/3.15)%1
  const finishTurn=i===2 && phase>.09 && phase<.77
  if(!tiny&&(on||finishTurn))playhead[i]+=dt
 }
 if(mode==='opening'||mode==='closing'){
  zoomPage=sat(zoomPage+(mode==='opening'?1:-1)*(tiny?1:dt/.89))
  if(zoomPage===1&&mode==='opening'){
   if(!selected){zoomPage=0;enter('lobby')}
   else {
    enter('room')
    if(selected===1) showFiles()
    else if(selected===3) location.href='./two-timelines.html'
   }
  }else if(zoomPage===0&&mode==='closing')enter('menu')
 }
}
function showFiles(){
 const dialog=document.createElement('dialog')
 const reader=document.createElement('iframe')
 dialog.style.cssText='padding:0;border:0;max-width:none;max-height:none;width:100%;height:100dvh;background:#10131e'
 reader.style.cssText='display:block;border:0;width:100%;height:100%'
 reader.title='The Files · Chapter one'
 reader.src='files.html'
 dialog.append(reader)
 document.body.append(dialog)
 function receive(event){
  if(event.source===reader.contentWindow && event.data==='files-back')dialog.close()
 }
 window.addEventListener('message',receive)
 dialog.onclose=()=>{
  window.removeEventListener('message',receive)
  dialog.remove()
  paused=false
  prev=performance.now()
  enter('closing')
 }
 dialog.showModal()
 reader.onload=()=>reader.focus()
 paused=true
}
function pageCat(x,y,a,front){
 const u=smooth(peekHeight)
 if(!u)return
 c.save();c.translate(x,y);c.rotate(a);c.translate(0,-(view.col?172:190)+(peek===1?2:0))
 if(front){
  for(const [dx,sx] of [[-51,814],[51,932]]){
   c.save();c.translate(dx,1);c.scale(.56,.56*smooth((u-.45)/.55))
   c.beginPath();c.ellipse(0,-4,22,16,0,0,TAU);c.clip()
   c.drawImage(detail,sx-24,246,48,38,-24,-23,48,38);c.restore()
  }
 }else{
  c.translate(0,76-65*u);c.scale(.57,.57);c.translate(-870,-270)
  kitten(reduce.matches?0:clock,0)
 }
 c.restore()
}
function card(i){
 const [tx,ty]=target(i)
 const u=mode==='burst'?sat((age-.2-i*.176)/.68):1
 if(u<=0)return
 const t=ease(u),lift=lifts[i],[cx,cy,angle]=stock[i]
 const travel=i===selected?smooth(zoomPage):0
 const small=view.col?.646:.704
 const z=small*(i===1?.936:1)*(.16+.84*t+.042*lift)
 const x=(tx*t+Math.sin(u*Math.PI)*(i-1.5)*55)*(1-travel)
 const y=(ty*t-125*(1-t)-Math.sin(u*Math.PI)*126-13*lift)*(1-travel)+travel*28
 const a=(angle*(1-.78*lift)+(i%2?-1:1)*(1-t)*1.7)*(1-travel)
 const enlarged=Math.min(view.w/view.zoom/376,view.h/view.zoom/382,1.94)
 const size=z+(enlarged-z)*travel
 c.save()
 if(i!==selected)c.globalAlpha*=1-smooth(zoomPage*2)
 if(peek===i)pageCat(x,y,a,false)
 c.translate(x,y);c.rotate(a);c.scale(size,size*(.23+.77*t));c.rotate(-angle*(1-travel))
 // Preserve the original slight lean in the paper texture at rest.
 shadow(15+lift*15,11+lift*12,.55)
 c.drawImage(prints[i],-215,-310);shadow(0,0,0)
 if(lift>.001||i>0){
  c.save();c.translate(-cx,-cy);if(i===0)c.globalAlpha*=lift
  effects[i](playhead[i],lift);c.restore()
 }
 if(shade[i]){
  c.translate(-cx,-cy)
  c.globalAlpha*=shade[i]
  c.fillStyle='#0c0910'
  c.fill(outlines[i])
 }
 c.restore()
 if(peek===i)pageCat(x,y,a,true)
}
function spread(){
 if(backdropShade){
  c.save()
  c.resetTransform()
  c.globalAlpha*=backdropShade
  c.fillStyle='#0c0910'
  c.fillRect(0,0,el.width,el.height)
  c.restore()
 }
 const top=zoomPage?selected:peek
 for(let i=0;i<4;i++)if(i!==top)card(i)
 card(top)
 if(!zoomPage)return
 const z=smooth((zoomPage-.58)/.42)
 if(selected===0){
  c.save();c.globalAlpha=z
  const w=view.w/view.zoom,h=view.h/view.zoom
  c.fillStyle="#f5e6cf";c.fillRect(-w/2,-h/2,w,h)
  c.scale(scale/view.zoom,scale/view.zoom)
  if(mobile){
   c.translate(-442.5,-690);c.drawImage(phone.canvas,0,0);atmosphere(c)
   c.translate(-400,269);scene(c,false)
  }else{c.translate(-W/2,-H/2);scene(c)}
  c.restore()
  return
 }
 // Matte crops the expanding plate to its illustration for each room entrance.
 const w=view.w/view.zoom,h=view.h/view.zoom
 const k=Math.min(w/376,h/382,1.94)
 const topY=28-194*k,bottomY=28+129*k
 c.save();c.globalAlpha=z
 c.fillStyle='#11131a'
 c.fillRect(-w/2,-h/2,w,h/2+topY)
 c.fillRect(-w/2,bottomY,w,h/2-bottomY)
 textAt(labels[selected],0,bottomY+(h/2-bottomY)*.5,Math.min(50,(h/2-bottomY)*.5),cream)
 c.restore()
}



