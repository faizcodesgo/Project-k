function graphite(g,id){
 // Local strokes on page folds, cloth, shadow edges and the sides of the desk.
 const masks=[
 ['M0 0H710L205 310L0 365Z M0 706Q405 561 828 788Q1240 652 1672 570V941H0Z M874 441L1133 374L1012 657Z',-.49],
 ['M0 789L337 514L628 647L679 909H0Z M0 0H690V124L409 88L47 223Z M721 714L1560 583L1672 943H768Z',.71],
 ['M0 0H370L589 353L0 881Z M1420 0H1672V941L1280 745L1522 377Z',-.76],
 ['M0 0H437L396 334L118 548L0 591Z M1162 0H1672V941H915L1220 449Z M0 941V716L530 676L832 764L569 941Z',-.44],
 ['M0 0H305L236 220L0 319Z M133 528L230 272L380 207L506 365L322 454Z M986 362H1536V539H1160Z M0 550H330L177 1019H0Z',-.61],
 ['M0 0H278L211 512L383 839H0Z M623 0H887V887H571L709 569L776 201Z M887 0H1097L990 595L1177 887H887Z M1607 0H1774V887H1638L1545 476Z',.69]]
 const [outline,angle]=masks[id]
 let seed=1234,rand=()=>((seed=seed*16807%2147483647)/2147483647)
 g.save();g.clip(new Path2D(outline));g.globalCompositeOperation='source-over'
 for(const [a,spacing] of [[angle,6],[angle+1.34,13]]){
  g.save();g.translate(840,470);g.rotate(a)
  for(let y=-1080;y<1080;y+=spacing+rand()*2){
   for(let x=-1100;x<1100;){
    let n=31+rand()*124
    g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+n*.58,y+rand()*5-2,x+n,y-2+rand()*4)
    g.strokeStyle=rand()<.23?'rgba(255,249,223,.18)':'rgba(16,13,11,.29)'
    g.lineWidth=.6+rand()*1.4;g.stroke();x+=n+rand()*11
   }
  }g.restore()
 }g.restore()
}
(async()=>{
'use strict'
const host=document.querySelector('#visitor'),reader=document.querySelector('main')
const root=host.attachShadow({mode:'open'})
root.innerHTML=`<style>
*{box-sizing:border-box}:host{position:relative;letter-spacing:normal;line-height:normal;font-size:16px;margin:0;background:#efeadd;color:#201f1a;font-family:NinthPrint,Georgia,serif}
:host:before{content:'';position:absolute;inset:0;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='a'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.78' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Cpath filter='url(%23a)' opacity='.18' d='M0 0h180v180H0z'/%3E%3C/svg%3E");pointer-events:none}
[hidden]{display:none!important}button{cursor:pointer;background:none;border:0;color:inherit;padding:0}button:focus-visible{outline:3px solid #aa3242;outline-offset:6px}
main,article{width:min(86vw,860px);margin:auto;container-type:inline-size;padding:4vh 0 9vh}
header,footer,button,small{font:600 11px/1.5 'Courier New',monospace;letter-spacing:.13em;text-transform:uppercase}
header,footer{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid;padding-bottom:9px}
header b,footer i{color:#842337}header button{min-height:32px}
h1{font:normal clamp(36px,6.1cqw,60px)/1 VisitorItalic;margin:3.6cqw 0 4cqw}
section{position:relative}canvas{display:block;width:100%;height:100%}
section canvas{position:absolute;outline:solid 2px #1a1915;background:#151513}
#book{height:53cqw}#wide{width:71%;height:81%}#hand{right:0;top:14%;width:27%;height:49%}
#eye{right:2%;top:68%;width:52%;height:31%;transform:rotate(-3deg);box-shadow:0 0 0 6px #eee8d9}
#ask{height:57cqw;margin-top:4cqw}#face{width:44%;height:93%}
#ask:before{content:'';position:absolute;inset:23% 1% 12% 44%;background:radial-gradient(ellipse,#27231e42,transparent 69%)}
p{margin:0;position:absolute;left:48%;top:2%;font:normal 3.65cqw/1 VisitorItalic}
#photo{position:absolute;right:1%;width:59%;top:23%;aspect-ratio:1.58;transform:rotate(-5deg);filter:drop-shadow(2px 5px 3px #15120c45) drop-shadow(4px 11px 11px #15120c26);transition:transform .38s, filter .38s}
.print{display:block;background:#fffbef;padding:1.2cqw;height:100%;clip-path:polygon(0 0,100% 0,100% calc(100% - 5cqw),calc(100% - 5cqw) 100%,0 100%)}
.print:after{content:'';position:absolute;bottom:0;right:0;width:5cqw;height:5cqw;background:linear-gradient(135deg,#a8a294,#fffdf1 48%,transparent 51%);filter:drop-shadow(-2px -2px 2px #0005)}
#photo i{position:absolute;right:2cqw;top:2cqw;display:grid;place-items:center;width:clamp(32px,4.8cqw,44px);aspect-ratio:1;background:#fff9e9;color:#681829;border:1px solid #522c2266;font:bold clamp(21px,3cqw,30px)/1 Georgia;transition:transform .3s}
#photo:is(:hover,:focus-visible){transform:rotate(-2deg) translateY(-7px) scale(1.025);filter:drop-shadow(3px 11px 8px #16110c52) drop-shadow(6px 17px 18px #16110c24)}
#photo:is(:hover,:focus-visible) i{transform:translate(3px,-3px)}
#photo:active{transform:scale(.985) rotate(-3deg)}
footer{margin-top:4cqw;border:0;border-top:1px solid;padding:15px 0}
#flight{position:fixed;inset:0;z-index:4;pointer-events:none}
:host(.dark){background:#080807;color:#efeada}:host(.dark):before{display:none}
#black{height:220svh;background:black;text-align:center}
#words{position:sticky;top:0;height:100svh;display:grid;place-content:center;font-size:clamp(26px,5vw,80px);padding:7vw}
#down{position:fixed;bottom:5%;left:50%;transform:translateX(-50%);padding:14px}
#room{height:102cqw;margin:6cqw 0}#rain{width:69%;height:28%}#cup{right:0;top:8%;width:29%;height:34%}#desk{top:31%;width:68%;height:44%}#phone{top:60%;right:1%;width:55%;height:36%;box-shadow:0 0 0 6px #080807}
article button{padding:10px 0}
@media(max-width:620px){
main,article{width:89vw}header,footer,button{font-size:10px}h1{margin:7cqw 0}
#book{height:97cqw}#wide{width:86%;height:58%}#hand{top:47%;width:44%;height:25%;box-shadow:0 0 0 4px #efeadd}#eye{height:23%;width:79%;left:2%;top:74%}
#ask{height:119cqw;margin-top:7cqw}#face{width:61%;height:56%}p{left:66%;font-size:6.4cqw;line-height:1.1;top:8%}#photo{width:89%;right:2%;top:51%}.print{padding:2cqw}
#room{height:162cqw}#rain{width:100%;height:25%}#cup{left:0;top:27%;width:28%;height:32%}#desk{right:0;top:31%;width:69%;height:42%}#phone{width:86%;top:70%;height:29%}}
:host(.still) *{transition:none!important}
#after{position:fixed;inset:0;background:#080807;overflow:auto;scrollbar-width:none;overscroll-behavior:contain;z-index:20;outline:0}
#flight{z-index:21}#room{overflow:visible}
iframe{position:fixed;inset:0;width:100%;height:100%;border:0;z-index:24;background:#eeeadd}

em{display:block;margin-top:1.2cqw;color:#211414;font:normal 3.75cqw/1 VisitorItalic;text-shadow:0 3px 7px #0006,0 0 17px #0004}
#black{height:300svh}#words{font-size:clamp(26px,5vw,80px);text-wrap:balance}
@media(max-width:620px){#ask{height:137cqw}#ask p{top:3%;font-size:5.65cqw}em{margin-top:4cqw;font-size:5.65cqw;line-height:1.12}#photo{top:55%}}
</style>
<main><header><button id=albumBack>← Album &nbsp; / &nbsp; <b>IX</b></button><button id=motion hidden>Still frames</button></header>
<h1>The ninth photograph</h1>
<section id=book><canvas id=wide aria-label="Faiz tugs a print from the album"></canvas><canvas id=hand aria-label="His hands grip the print"></canvas><canvas id=eye aria-label="A glance through his glasses"></canvas></section>
<section id=ask><canvas id=face aria-label="Faiz adjusts his glasses"></canvas><p>I have one last dare for you.<em>dare ya to enter it "Mental"</em></p>
<button id=photo aria-label="Enter the photograph"><span class=print><canvas id=print></canvas></span><i aria-hidden=true>↗</i></button></section>
<footer><i>IX</i><span>01 &nbsp; / &nbsp; 02</span></footer></main>
<div id=after tabindex="-1" hidden><div id=black><div id=words></div><button id=down>Scroll ↓</button></div>
<article><header>28 November 2026<button id=back>↶ The dare</button></header><section id=room><canvas aria-label="Rain streaks the window" id=rain></canvas><canvas id=cup></canvas><canvas id=desk></canvas><canvas aria-label="The phone lights up with a notification" id=phone></canvas></section><footer><button id="announce">← The Announcement</button><span>02 &nbsp; / &nbsp; 02</span></footer></article></div>
<canvas id=flight hidden></canvas>`
const $=s=>root.querySelector(s),canvas=$('#flight');let ctx=canvas.getContext('2d')
let pendingJump=false
function deferJump(){pendingJump=true}
host.addEventListener('continue',deferJump)
const art=await Promise.all(['01-discovery','02-dare',null,'04-notification'].map(async name=>{
 if(!name)return null
 const im=new Image();im.fetchPriority='low';im.src='files/'+name+'.png';await im.decode();return im
}))
const {min,max,sin,cos,PI,round}=Math,W=1672,H=941
const clamp=a=>max(0,min(1,a)),smooth=x=>(x=clamp(x),x*x*(3-2*x)),ease=(x,a,b)=>smooth((x-a)/(b-a)),lerp=(a,b,x)=>a+(b-a)*x
let seed=1997
const rand=()=>((seed=seed*16807%2147483647)/2147483647)
const grains=Array.from({length:490},()=>[rand(),rand(),rand(),rand()])
function surface(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')
}
function shade(g,x,y,r,c){
 const f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,c);f.addColorStop(1,'transparent')
 g.fillStyle=f;g.fillRect(x-r,y-r,2*r,2*r)
}
// Use only small islands of pigment in the original plates. Nothing is read back from local images.
const accents=[
 'M604 366 L645 365 L687 378 L668 424 L640 418 L677 485 L597 519 L565 416 L572 390Z M775 824 Q816 766 938 805 L1100 884 L1330 941 L1072 941 L919 847 L806 873Z',
 'M0 934 L24 783 L76 755 L145 770 L212 608 L274 517 L370 490 Q500 724 700 600 L747 836 L1090 803 L1250 941Z M1223 481 L1233 479 L1141 645 L1129 713 L1125 645Z',
 'M0 728 C161 630 281 579 445 624 Q514 650 624 558 Q729 453 836 489 Q923 529 920 479 C892 422 971 460 980 414 Q979 390 1040 382 L1028 402 Q990 396 1001 437 Q995 460 938 455 Q932 460 939 480 Q951 574 845 529 Q718 486 633 587 C531 706 460 728 321 702 Q188 686 0 879Z',
 'M949 518 L970 515 Q908 634 827 735 L826 848 L812 834 L799 850 L808 722Z'
]
const plates=art.map((im,i)=>{
 if(!im)return null
 const g=surface(W,H)
 g.filter='grayscale(1) contrast(1.09) brightness(1.09)'
 g.drawImage(im,0,0);g.filter='none'
 const [shirt,ribbon]=accents[i].split(' M')
 if(ribbon){
   g.save();g.clip(new Path2D('M'+ribbon));g.globalCompositeOperation='color'
   g.fillStyle='#80283e';g.fillRect(0,0,W,H);g.restore()
 }
 g.save();g.clip(new Path2D(shirt))
 if(i<2){
   g.globalCompositeOperation='color';g.fillStyle='#566f60';g.fillRect(0,0,W,H)
   if(i===1){g.fillStyle='#f5ebd8';g.globalCompositeOperation='color';g.fillRect(48,763,505,73)}
 }else{
   g.filter='saturate(.74)';g.globalAlpha=.9;g.drawImage(im,0,0)
 }
 g.restore()
 g.globalCompositeOperation='multiply';g.fillStyle='#fffbf2';g.fillRect(0,0,W,H)
 g.globalCompositeOperation='source-over'
 graphite(g,i);return g.canvas
})
const media=matchMedia('(prefers-reduced-motion: reduce)')

let w,h,clock=0,still=media.matches,flight=false,start,fromX,fromY,inside=false,until=0,saved=0
const photo=$('#photo'),after=$('#after'),main=$('main'),words=$('#words'),down=$('#down')
function box(x,y,b,d){ctx.beginPath();ctx.rect(x,y,b,d);ctx.clip()}
function dust(t){
 ctx.save();ctx.globalCompositeOperation='screen'
 for(let [x,y,a,b] of grains.slice(0,94)){
   ctx.fillStyle='rgba(255,239,209,'+(.1+.45*b)+')'
   ctx.fillRect(x*W+sin(t*.7+a*15)*9,(H+y*H-t*(6+9*b)%H)%H,1+2*a,1+2*a)
 }
 ctx.restore()
}
function rain(t,x,y,b,d){
 ctx.save();box(x,y,b,d)
 ctx.lineWidth=1.25;ctx.strokeStyle='#f6f5ec68';ctx.beginPath()
 for(let [a,c,v,j] of grains.slice(0,140)){
   let px=x+a*b,py=y+((c+t*(.12+v*.67))%1)*d
   ctx.moveTo(px,py);ctx.lineTo(px-1-j,py+3+14*j)
 }
 ctx.stroke();ctx.restore()
}
const {abs}=Math
const flakes=Array.from({length:640},()=>[rand(),rand(),rand(),rand()])

function passage(progress){
 const t=progress*2.5,g=ctx,x=fromX,y=fromY,d=canvas.width/w
 const open=ease(t,.76,2.22),reach=ease(t,.23,1.12),s=w<=620?Math.max(3,Math.round(w/145)):max(2,Math.round(w/355))
 const fog=g.createRadialGradient(x,y,0,x,y,max(w,h)*.8)
 fog.addColorStop(0,'rgba(0,0,0,'+(.65*ease(t,0,.7))+')')
 fog.addColorStop(.52,'rgba(3,1,7,'+(.58*ease(t,.18,1.7))+')')
 fog.addColorStop(1,'rgba(3,1,7,'+(.95*ease(t,.36,1.96))+')')
 g.fillStyle=fog;g.fillRect(0,0,w,h)
 const edge=(j,sign)=>{
 const f=(j-y)/h,a=flakes[Math.abs(Math.round(j/s))%640]
 const spine=x+w*(.022*sin(f*13)+.009*sin(f*48)+.004*sin(f*129)+.008*(a[0]-.5))
 const swell=1-.46*abs(f)+.045*sin(f*27+sign*3+t*5)+.019*sin(f*95-sign*t*8)
 return Math.round((spine+sign*(s*.7+open*w*1.24*swell+(a[sign+2]-.5)*s*11*open))/s)*s
 }
 for(let j=0;j<h;j+=s){
 if(abs(j-y)>reach*h)continue
 const l=edge(j,-1),b=edge(j,1),a=flakes[(j/s)%640]
 for(const sign of [-1,1]){
 const z=sign<0?l:b
 for(let k=4;k>0;k--){
 g.fillStyle=['','#280f19','#130915bc','#140d1d60','#110d192a'][k]
 g.fillRect(z,j,sign*k*k*(s*.26+open*w*.012)*(1+.3*sin(j*.03+t*6)+a[1]*.4),s+.4)
 }
 if(a[2]>.71) {g.fillStyle=a[3]>.83?'#c38d78':'#74313d';g.fillRect(z,j,sign*s*(1+a[1]*2),s)}
 }
 g.fillStyle='#020103';g.fillRect(l,j,b-l,s+.6)
 }
 for(const [a,b,c,e] of flakes){
 const u=(t-.46-b*.97)/.76
 if(u<=0||u>=1)continue
 const sign=a>.5?1:-1,j=h*c
 if(abs(j-y)>reach*h)continue
 const z=edge(j,sign)+sign*w*(.02+.38*e)*(1-u*u)
 g.save();g.translate(z,j+(y-j)*.24*u*u);g.rotate(a*20+u*5)
 g.globalAlpha=sin(u*Math.PI);g.fillStyle=e>.91?'#b79179':e>.8?'#612532':'#09060a'
 g.fillRect(0,0,s*(1+e*3),s*(1+4*b));g.restore()
 }
 g.fillStyle='rgba(0,0,0,'+ease(t,1.86,2.5)+')';g.fillRect(0,0,w,h)
}

const frames=[
 ['wide',0,804,481,1430,877],['hand',0,863,401,385,354],['eye',1,367,321,590,177],
 ['face',1,360,376,660,732],['print',1,1144,412,724,417],
 ['rain',3,821,180,950,323],['cup',3,254,512,490,561],['desk',3,836,470,1610,880],['phone',3,700,582,685,456]]
function resize(){
 w=innerWidth;h=innerHeight
 const d=min(w<=620?1:devicePixelRatio,1750/w,1750/h)
 canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0)
 for(const [id] of frames){
   const el=$('#'+id)
   const mobile=w<=620
   el.style.backgroundImage=mobile?'url(files/announcement/mobile-'+id+'.png)':''
   el.style.backgroundSize=mobile?'cover':''
   el.style.filter=mobile?'grayscale(.82)':''
   el.style.backgroundPosition=mobile?'center':''
   el.width=mobile?1:round(el.offsetWidth*min(2,devicePixelRatio))
   el.height=mobile?1:round(el.offsetHeight*min(2,devicePixelRatio))
 }
}
function draw([id,i,x,y,b,d]){
 const el=$('#'+id),rect=el.getBoundingClientRect()
 if(rect.bottom< -90||rect.top>h+90)return
 if(w<=620){
   if(id==='phone'){
     const lit=still?1:ease((h-rect.top)/rect.height,.62,1.02)
     el.style.filter='grayscale(.82) brightness('+(0.48+lit*.52)+')'
   }
   return
 }
 const progress=still?.5:clamp((h-rect.top)/(h+rect.height))
 const k=max(el.width/b,el.height/d)*(1+progress*(id==='hand'?.18:.06))
 const g=el.getContext('2d')
 const dy=(progress-.5)*d*.043
 g.setTransform(k,0,0,k,el.width*.5-x*k,el.height*.5-(y+dy)*k)
 g.drawImage(plates[i],0,0)
 const old=ctx;ctx=g
 if(id==='wide')dust(clock)
 if(id==='print')rain(clock,931,165,426,190)
 if(i===3){
   const lit=id==='phone'?(still?1:ease((h-rect.top)/rect.height,.62,1.02)):0

   rain(clock,500,0,608,354)
   shade(ctx,701,582,286,'rgba(0,0,0,'+(.86*(1-lit))+')')
   if(lit<1){
     ctx.save();ctx.globalAlpha=1-lit
     const glass=ctx.createLinearGradient(626,550,780,610)
     glass.addColorStop(0,'#08090a');glass.addColorStop(.52,'#161718');glass.addColorStop(1,'#050507');ctx.fillStyle=glass
     ctx.beginPath();ctx.moveTo(651,546);ctx.lineTo(812,558);ctx.lineTo(763,609);ctx.lineTo(606,594);ctx.closePath();ctx.fill()
     ctx.restore()
   }
   ctx.save();ctx.globalCompositeOperation='screen'
   shade(ctx,704,586,235,'rgba(168,212,244,'+(.32*lit)+')')
   ctx.restore()
   ctx.fillStyle='rgba(0,0,0,'+(.13*(1-lit))+')';ctx.fillRect(0,0,W,H)
 }
 ctx=old
}
let queued=false,timer
function schedule(){
 if(!queued){queued=true;requestAnimationFrame(paint)}
}
function paint(now){
 queued=false
 if(document.hidden||page)return
 const offset=host.getBoundingClientRect().top
 const viewing=offset<h-1||inside||flight
 document.body.classList.toggle('visiting',viewing)
 const inactive=offset<=0||inside||flight
 if(reader.inert!==inactive)reader.inert=inactive
 if(!viewing){if(offset<h+90)draw(frames[0]);return}
 if(flight)schedule()
 if(flight){
   const t=still?1:clamp((now-start)/2500)
   ctx.clearRect(0,0,w,h)
   if(t<1){passage(t);return}
   flight=false;inside=true;canvas.hidden=true;main.inert=true;after.hidden=false
   host.classList.add('dark');after.scrollTop=0;after.focus({preventScroll:true});until=now+(still?0:1200);resize()
 }
 if((!still&&(!inside||after.scrollTop>h))||now<until+700){clearTimeout(timer);timer=setTimeout(schedule,32)}
 clock=still?0:now/1000
 if(inside){
   const s=after.scrollTop/h,second=s>1.02
   after.style.overflow=now>=until?'auto':'hidden'
   const text=second?'WE WERE WRONG.':'WE THOUGHT THE STORY WAS OVER.'
   if(words.textContent!==text)words.textContent=text
   words.style.opacity=still?1:ease(now,until,until+630)*(second?ease(s,1.02,1.3):1-ease(s,.67,1.02))
   down.hidden=now<until+500||s>2.03
 }
 frames.slice(inside?5:0,inside?9:5).forEach(draw)
}
let chapterWarm
function warmAnnouncement(){
 if(chapterWarm)return
 chapterWarm=['phone','rain','read','eyes','hand','book'].map(id=>{
  const im=new Image();im.src='files/announcement/panel-'+id+'.webp';return im
 })
}
function enter(){
 warmAnnouncement()
 if(flight||inside)return
 const r=photo.getBoundingClientRect();fromX=r.left+r.width*.5;fromY=r.top+r.height*.5
 saved=scrollY;flight=true;schedule();start=performance.now();canvas.hidden=false;main.inert=true
 document.documentElement.style.overflow='hidden'
}
const announce=$('#announce')
let page,turning=false,pendingNext=false
const stack=[after]
function createTurn(){
 const sheet=document.createElement('canvas'),g=sheet.getContext('2d')
 sheet.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:26'
 root.append(sheet)
 let w,h,active=false,progress=0,goal=0,then=0
 let front
 const ink=art[3]
 function size(){w=innerWidth;h=innerHeight;const d=Math.min(1.6,devicePixelRatio);sheet.width=w*d;sheet.height=h*d;g.setTransform(d,0,0,d,0,0)}
size();addEventListener('resize',size)

 function settle(i){
  turning=active=false;front.style.clipPath='';front.style.zIndex=''
  front.style.pointerEvents=''
  g.clearRect(0,0,w,h)
  if(!i){removePage();return}
  front.style.visibility='hidden';page.inert=false;page.focus()
  if(pendingNext){pendingNext=false;openChapter(stack.length)}
 }
 function turn(dir){
  if(active){goal=dir>0?1:0;return}
  front=stack.at(-2)
  turning=true
  if(still){settle(dir>0);return}
  // The outgoing sheet is visual only. Let a swipe reach the chapter beneath it.
  front.inert=true;front.style.pointerEvents='none';front.style.zIndex=25
  front.style.visibility='visible';page.inert=false
  progress=dir>0?0:1;goal=1-progress;active=true;then=performance.now()
  draw(then)
 }
 function draw(now){
 const step=(now-then)/(w<=620?420:820);then=now
 progress=Math.min(1,Math.max(0,progress+(goal?step:-step)))
 if(progress===goal){settle(goal);return}
 const t=progress*progress*(3-2*progress),s=Math.sin(Math.PI*t)
 const x=w*t,lean=Math.min(h*.4,w*.43)*s,fold=w*.32*s
 const line=(v)=>x+lean*(.45-v)+.06*w*s*Math.sin(Math.PI*v)
 const edge=v=>line(v)+fold*(.44+.72*v)
 const pts=[]
 for(let k=0;k<=32;k++)pts.push(line(k/32)+'px '+k*3.125+'%')
 front.style.clipPath='polygon('+pts.join(',')+',100% 100%,100% 0%)'
 if(w<=620){
  sheet.style.visibility='hidden'
  requestAnimationFrame(draw)
  return
 }
 sheet.style.visibility=''
 g.clearRect(0,0,w,h)
 g.save();g.beginPath()
 for(let i=0;i<=64;i++)g.lineTo(line(i/64)-1,i*h/64)
 for(let i=64;i>=0;i--)g.lineTo(edge(i/64),i*h/64)
 g.closePath();g.shadowColor='#100a07aa';g.shadowBlur=36*s;g.shadowOffsetX=8*s;g.fillStyle='#ebe4d3';g.fill();g.shadowColor='transparent';g.clip()
 const grad=g.createLinearGradient(0,0,100,0)
 for(const [a,c] of [[0,'#786f61'],[.04,'#c3baaa'],[.19,'#fffdf2'],[.36,'#f9f4e5'],[.8,'#e6dec9'],[.98,'#d6cdba'],[1,'#fffaeb']])grad.addColorStop(a,c)
 for(let y=0;y<h;y+=2){
  const v=y/h,l=line(v),r=edge(v);g.save();g.translate(l,y);g.scale(Math.max(.001,(r-l)/100),1)
  g.fillStyle=grad;g.fillRect(-3,0,107,2.2)
  g.restore()
 }
 g.globalAlpha=.05;g.translate(x*2,0);g.scale(-1,1);if(ink.naturalWidth){const z=Math.max(w/ink.width,h/ink.height);g.drawImage(ink,(w-z*ink.width)/2,(h-z*ink.height)/2,z*ink.width,z*ink.height)}
 g.restore()
 requestAnimationFrame(draw)
}

 return turn
}
const turn=createTurn()
function closePage(){
 if(!page)return
 if(page.style.visibility==='hidden')removePage()
 else turn(-1)
}
function removePage(){
 if(!page)return
 stack.pop().remove()
 const previous=stack.at(-1)
 previous.inert=false
 previous.style.visibility='visible'
 page=previous===after?null:previous
 announce.textContent='← The Announcement'
 if(page){page.focus();page.contentWindow.postMessage('resume','*')}
 else{announce.focus({preventScroll:true});schedule()}
}
function openChapter(index){
 if(turning||stack.length!==index)return
 page=document.createElement('iframe')
 page.title=['','The Announcement','The Explanation and The Goodbye','29 November','The Investigation and The Truth'][index]
 page.style.visibility='hidden'
 page.src='files/announcement/'+['','index','goodbye','day','investigation'][index]+'.html'+(still?'#still':'')
 if(index===1)announce.textContent='Opening…'
 stack.push(page)
 root.append(page)
 const pending=page
 setTimeout(()=>{if(page===pending&&page.style.visibility==='hidden')closePage()},15000)
}
announce.onclick=()=>openChapter(1)
addEventListener('message',e=>{
 if(!page||e.source!==page.contentWindow)return
 if(e.data==='announcement-back'||e.data==='prev')closePage()
 if(e.data==='next'&&stack.length<5){
  if(turning)pendingNext=true
  else openChapter(stack.length)
 }
 if(e.data==='case-closed'&&stack.length===5&&!turning){
  while(page)removePage()
  back();album()
 }
 if(e.data==='announcement-ready'){
  page.style.visibility='visible';stack.at(-2).inert=true;announce.textContent='← The Announcement';turn(1)
 }
})
function back(){
 schedule();
 flight=inside=false;main.inert=false;after.hidden=canvas.hidden=true
 host.classList.remove('dark');document.documentElement.style.overflow='';resize();scrollTo(0,saved);photo.focus({preventScroll:true})
}
function toggle(v){still=v;host.classList.toggle('still',v);schedule();$('#motion').textContent=v?'Use motion':'Still frames'}
photo.onclick=enter;$('#back').onclick=back;$('#motion').onclick=()=>toggle(!still);media.onchange=()=>toggle(media.matches)
down.onclick=()=>after.scrollTo({top:after.scrollTop<h*1.02?h*1.55:h*3,behavior:still?'instant':'smooth'})
function jump(top){scrollTo({top,behavior:still?'instant':'smooth'})}
function album(){jump(scrollY+host.getBoundingClientRect().top-h)}
$('#albumBack').onclick=album
host.removeEventListener('continue',deferJump)
function openPanels(){jump(scrollY+host.getBoundingClientRect().top)}
host.addEventListener('continue',openPanels)
if(pendingJump&&Math.abs(host.getBoundingClientRect().top-h)<3)openPanels()
addEventListener('keydown',e=>{
 if(e.defaultPrevented||document.querySelector('dialog').open||e.ctrlKey||e.metaKey||e.altKey)return
 if(page){if(e.key==='Escape'){e.preventDefault();closePage()}return}
 if(e.key==='Escape'&&(inside||flight)){e.preventDefault();back();return}
 if(flight)return
 if(inside){
   if(e.key==='ArrowLeft'){e.preventDefault();if(after.scrollTop<1)back();else after.scrollBy({top:-h*.85,behavior:still?'instant':'smooth'})}
   if(e.key==='ArrowRight'&&performance.now()>=until){e.preventDefault();after.scrollBy({top:h*.85,behavior:still?'instant':'smooth'})}
   return
 }
 const top=host.getBoundingClientRect().top
 if(top>=h-1)return
 if(e.key==='Escape'){e.preventDefault();album()}
 if(e.key==='ArrowLeft'){e.preventDefault();if(top< -2)jump(scrollY+top);else album()}
 if(e.key==='ArrowRight'){
   e.preventDefault()
   if(photo.getBoundingClientRect().bottom<=h)photo.focus({preventScroll:true})
   else jump(scrollY+top+host.offsetHeight-h)
 }
})
addEventListener('resize',()=>{resize();schedule()})
addEventListener('scroll',schedule,{passive:true})
after.addEventListener('scroll',schedule,{passive:true})
let paused
document.onvisibilitychange=()=>{if(document.hidden)paused=performance.now();else{if(flight)start+=performance.now()-paused;schedule()}}
toggle(still);resize();schedule()
})()
