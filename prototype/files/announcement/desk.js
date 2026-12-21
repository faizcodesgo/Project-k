const $=s=>document.querySelector(s),all=[...document.querySelectorAll('#board button')]
const media=matchMedia('(prefers-reduced-motion:reduce)')
const clues=[
 ['Faiz · 29 Nov · 16:05','Btw u can\'t even to go cllge','How would college work after this semester?\nWhy was she writing exams?\nWhy pick electives for next sem?'],
 ['Kruti · 10 Dec · 21:30','He goes to mumbai Jan1 no,he will take that with him','January 1 was her dad’s date.\nWhen was she leaving?'],
 ['Kruti · 28 Nov · 18:21','Daddy got transferred back to mumbai','Why was she the one bringing up Mumbai every time?'],
 ['From memory','Her sister’s version didn’t match Kruti’s.','And those expressions…\nWhy did she look so suspicious to me?']
]
const trace=$('#trace'),board=$('#board'),seen=new Set()
let current=0,drag=null,ready=false
function ease(t,a,b){let u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)}
function place(x,y){trace.style.transform='translate('+x+'px,'+y+'px)'}
function position(){
 const el=all[current]
 place(el.offsetLeft+(el.offsetWidth-trace.offsetWidth)/2,el.offsetTop+(el.offsetHeight-trace.offsetHeight)/2)
 const svg=$('#threads'),r=board.getBoundingClientRect()
 svg.replaceChildren()
 let last={x:r.width*.46,y:-12}
 for(const i of seen){
 const pin=all[i],x=pin.offsetLeft+pin.offsetWidth*.5,y=pin.offsetTop+2
 const path=document.createElementNS('http://www.w3.org/2000/svg','path')
 path.setAttribute('d','M'+last.x+' '+last.y+' Q'+(last.x+x)/2+' '+((last.y+y)/2+14)+' '+x+' '+y)
 svg.append(path);last={x,y}
 }
}
function choose(i,animate=true){
 if(animate)note([147,165,196,220][i],0,.58,.05)
 current=i;seen.add(i)
 all.forEach((el,n)=>{el.setAttribute('aria-pressed',n===i);el.classList.toggle('visited',seen.has(n))})
 const [label,quote,observation]=clues[i]
 $('#source').textContent=label
 $('blockquote').textContent=quote
 $('#notes p').textContent=observation
 $('#count').textContent='0'+seen.size+' / 04'
 $('#guide').hidden=seen.size===4
 $('#pull').hidden=seen.size!==4
 position()
 if(animate&&!media.matches){
 $('#paper').animate([{transform:'perspective(700px) rotateX(-9deg)',opacity:.76},{transform:'none',opacity:1}],{duration:360,easing:'ease-out'})
 const line=$('#threads').lastChild,len=line.getTotalLength()
 line.animate([{strokeDasharray:len,strokeDashoffset:len},{strokeDasharray:len,strokeDashoffset:0}],{duration:410})
 for(const p of trace.querySelectorAll('path')){
 const l=p.getTotalLength()
 p.animate([{strokeDasharray:l,strokeDashoffset:l},{strokeDasharray:l,strokeDashoffset:0}],{duration:480,delay:230,fill:'backwards'})
 }
 }
}
all.forEach((el,i)=>el.onclick=()=>choose(i))
trace.onpointerdown=e=>{
 if(!e.isPrimary)return
 e.preventDefault();trace.setPointerCapture(e.pointerId)
 const a=all[current]
 drag={x:e.clientX,y:e.clientY,ox:a.offsetLeft,oy:a.offsetTop,id:e.pointerId}
 trace.classList.add('drag')
}
trace.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return
 const limit=(v,s)=>Math.max(-12,Math.min(s+12,v))
 place(limit(drag.ox+e.clientX-drag.x,board.clientWidth-trace.offsetWidth),limit(drag.oy+e.clientY-drag.y,board.clientHeight-trace.offsetHeight))
}
function drop(e){
 if(drag?.id!==e.pointerId)return
 const r=trace.getBoundingClientRect(),b=board.getBoundingClientRect()
 const i=Number(r.left+r.width/2>b.left+b.width/2)+2*Number(r.top+r.height/2>b.top+b.height/2)
 trace.classList.remove('drag');drag=null
 if(e.type==='pointercancel')position();else choose(i)
}
trace.onpointerup=trace.onpointercancel=drop
function paint(){
 const end=range(),t=scrollY/Math.max(1,end)
 const f=(a,b)=>media.matches?Number(t>=(a+b)/2):ease(t,a,b)
 const hide=f(.08,.32),black=f(.78,.97)
 $('#work').style.opacity=1-hide
 $('#work').inert=hide>.8||!ready
 $('#desk').style.opacity=1-hide*.88
 $('#shadow').style.clipPath='inset(0 0 0 '+100*(1-f(.19,.43))+'%)'
 $('#loose path').style.strokeDashoffset=1-f(.4,.56)
 $('#faiz').style.clipPath='inset(0 '+100*(1-f(.52,.71))+'% 0 0)'
 $('#black').style.opacity=black
 $('#black').inert=black<.95
 $('#black').style.pointerEvents=black>.95?'auto':'none'
 $('#line').style.opacity=ready?0:1
}
function open(){
 ready=true;$('#intro').hidden=true;$('#intro').style.display='none';$('#line').style.display='none'
 $('#work').style.opacity=1;paint()
}
function intro(){
 if(media.matches||scrollY>0)return open()
 const start=performance.now()
 function tick(now){
 if(ready)return
 const t=(now-start)/1000,u=ease(t,.55,1.65)
 $('#intro').style.opacity=1-u
 $('#work').style.opacity=u
 $('#line path').style.strokeDashoffset=1-ease(t,.12,1.38)
 $('#line').style.opacity=1-ease(t,1.38,1.82)
 if(t<1.82)requestAnimationFrame(tick);else open()
 }
 requestAnimationFrame(tick)
}
function go(n){window.scrollTo({top:n*(range()),behavior:media.matches?'instant':'smooth'})}
// Keep the thread visible as it crosses the gutter. Manual input takes over immediately.
let tour=0
function stopTour(){cancelAnimationFrame(tour);tour=0}
for(const type of ['wheel','touchstart','keydown','pointerdown'])addEventListener(type,stopTour,{passive:true})
$('#pull').onclick=()=>{
 if(media.matches)return go(.73)
 const begin=performance.now(),from=scrollY
 const to=(range())*.73
 function move(now){
  const t=(now-begin)/3100
  scrollTo(0,from+(to-from)*ease(t,0,1))
  if(t<1)tour=requestAnimationFrame(move)
 }
 tour=requestAnimationFrame(move)
}
$('#again').onclick=()=>{go(0);all[current].focus({preventScroll:true})}
addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(!ready)open();else if(scrollY>1)go(0);else leave()}
 if(!ready||scrollY>innerHeight*.6)return
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();choose((current+(e.key==='ArrowLeft'?3:1))%4);all[current].focus({preventScroll:true})}
})
addEventListener('scroll',()=>{if(!ready)open();paint()},{passive:true})
addEventListener('resize',()=>{position();paint()})
media.onchange=()=>{stopTour();open();paint()}

// Scroll the last thread into the reveal. Keep the date separate from the confession.
const chapter=$('#chapter'),truth=$('#truth')
function range(){return Math.max(1,chapter.offsetHeight-innerHeight)}
function leave(){
 if(parent!==window)parent.postMessage('prev','*')
 else location.href='day.html'
}
$('#return').onclick=leave
$('#review').onclick=()=>go(0)
$('#continue').onclick=()=>truth.scrollIntoView({behavior:media.matches?'instant':'smooth'})
$('#album').onclick=()=>{if(parent===window)location.href='../../files.html#album';else parent.postMessage('case-closed','*')}
const beats=[...truth.querySelectorAll('.title h2,.evidence,.portrait,.name,.memory,.duel>*,.relief h3,.twins>*,.echo p,.coda>*,.close strong')]
let queued=false,played=false
function story(){
 queued=false
 const h=innerHeight
 for(const beat of beats){
  const rect=beat.getBoundingClientRect()
  if(rect.bottom< -h||rect.top>2*h)continue
  const k=media.matches?1:ease(h-rect.top,0,Math.min(.36*h,rect.height+110))
  if(beat.matches('.evidence'))beat.style.setProperty('--u',k)
  if(beat.matches('.cell,.portrait'))beat.style.clipPath='inset(0 '+100*(1-k)+'% 0 0)'
  else if(beat.matches('strong')){
   beat.style.transform='scale('+(1+.6*(1-k))+')'
   beat.style.opacity=k
  }else beat.style.opacity=k
 }
 if($('.memory').getBoundingClientRect().top<h*.65){
  if(!played){played=true;chime()}
 }else played=false
}
function update(){if(!queued){queued=true;requestAnimationFrame(story)}}
addEventListener('scroll',update,{passive:true})
addEventListener('resize',update)
media.addEventListener('change',update)
let audio
function note(freq,delay,length,volume){
 if(!audio||audio.state!=='running')return
 const start=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain()
 o.frequency.value=freq
 g.gain.setValueAtTime(.0001,start)
 g.gain.exponentialRampToValueAtTime(volume,start+.024)
 g.gain.exponentialRampToValueAtTime(.0001,start+length)
 o.connect(g).connect(audio.destination);o.start(start);o.stop(start+length)
}
function chime(){[98,392,494,587,784].forEach((f,i)=>note(f,i*.16,1.5,i?.053:.12))}
$('#sound').onclick=async()=>{
 if(!audio)audio=new AudioContext()
 if($('#sound').getAttribute('aria-pressed')==='false'){
  await audio.resume();note(147,0,1.55,.09);note(220,.12,1.25,.045)
  $('#sound').textContent='Sound on';$('#sound').setAttribute('aria-pressed','true')
 }else{await audio.suspend();$('#sound').textContent='Sound off';$('#sound').setAttribute('aria-pressed','false')}
}
addEventListener('pagehide',()=>audio?.close())
story()

$('#work').style.opacity=0;$('#black').style.opacity=0
choose(0,false);paint();$('#work').style.opacity=0
Promise.all([document.fonts.ready,...['strips.png','desk.png','truth.png'].map(src=>{const im=new Image();im.src=src;return im.decode()})]).then(intro,open).finally(()=>{if(parent!==window)parent.postMessage('announcement-ready','*')})
