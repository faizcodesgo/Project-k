
(async()=>{

const host=document.getElementById('visitor')
const root=host.attachShadow({mode:'open'})
root.innerHTML=`<style>
*{box-sizing:border-box}
:host{margin:0;background:#080e1c;color:#fff0d9;--amber:#ffcb89;font:16px Book,Georgia,serif}
main{position:fixed;z-index:1;inset:0;overflow:hidden;isolation:isolate}canvas,#texture{position:absolute;width:100%;height:100%;inset:0}
#texture{opacity:.9;pointer-events:none}
.small,button{font:12px 'Courier New',monospace;letter-spacing:.17em;text-transform:uppercase;color:var(--amber)}
#words{position:absolute;left:7%;top:46%;transform:translateY(-50%);font:normal min(4.45vw,8.4vh)/1.09 VisitorItalic,Georgia,serif;letter-spacing:-.015em;white-space:pre-line;text-shadow:0 2px 14px #090b16}
#words span{display:flex;align-items:center;gap:18px;margin-bottom:1.7em}
button{border:0;background:transparent;cursor:pointer;min-height:44px;padding:10px;color:inherit}
button:hover,button:focus-visible{color:var(--amber);outline:1px solid currentColor;outline-offset:3px}
header,footer{position:absolute;display:flex;align-items:center;justify-content:space-between;left:3.5%;right:3.5%;text-shadow:0 1px 4px #000}
header{top:2.4%;gap:12px}header span{margin-right:auto}header button,footer button{background:#090e19b8;border-radius:2px;color:#ffefd5}
footer{bottom:2%;justify-content:center}
#track{position:absolute;bottom:0;left:0;width:100%;height:3px;background:#fff1ce1c}
#meter{height:100%;background:#efb978;transform-origin:left}
#gate{position:absolute;left:7%;top:69%;font-weight:bold;border:1px solid #ecc58f;padding:16px 22px;background:#101220e6}
#hole{position:absolute;transform:translate(-50%,-50%);border-radius:50%;outline-offset:-6px}
#hole:hover{outline:0;box-shadow:inset 0 0 65px #ffb14955}
#status{position:absolute;left:50%;top:52%;transform:translate(-50%,-50%);text-align:center}
#status p{font-size:clamp(32px,5vw,74px);margin:0 0 .4em}
#status button{border-bottom:1px solid var(--amber)}
[hidden]{display:none!important}
@media(max-aspect-ratio: 1/1){
#words{top:10%;left:4%;width:92%;text-align:center;transform:none;font-size:min(9.5vw,4.8vh)}
#words span{justify-content:center;margin-bottom:.65em}#words span:after{display:none}
.small,button{font-size:10px;letter-spacing:.09em}
#gate{left:50%;top:auto;bottom:6%;white-space:nowrap;transform:translateX(-50%);padding:12px 16px}
header{top:1%}footer{bottom:1%}}
@media(max-height:490px){header{top:0}footer{bottom:0}button,.small{font-size:9px}#gate{padding:8px;top:70%}#words span{margin-bottom:.65em}}
</style><main hidden>
<canvas aria-hidden="true"></canvas>
<div id="texture"></div>
<div id="words" hidden><span class="small">Faiz</span><div id="copy"></div></div>
<header><span class="small" id="chapter">Project K</span><button id="reset">Memory book</button><button id="motion" aria-pressed="false">Still frames</button></header>
<button id="hole" aria-label="Enter the portal" hidden></button><button id="gate" hidden>Enter the unknown &nbsp; ↗</button>
<div id="status" hidden><button id="visitorBack">Back to the album</button></div>
<footer><button id="visitorNext">Scroll &nbsp; ↓</button></footer>
<div id="track"><div id="meter"></div></div>
<div role="status" id="describe" style="position:absolute;clip-path:inset(100%);height:1px"></div>
</main>`
const stage=root.querySelector('main')
const album=document.getElementById('album')
const reader=document.querySelector('body > main')
const $=id=>root.getElementById(id), canvas=root.querySelector('canvas'), g=canvas.getContext('2d',{alpha:false})
const [ring,sky,blue]=await Promise.all(['files/rim-amber.webp','files/sky-amber.webp','files/sky-blue.webp'].map(async src=>{let i=new Image;i.src=src;await i.decode();return i}))
const tex=document.createElement('canvas').getContext('2d');tex.canvas.width=960;tex.canvas.height=540
let seed=7,rnd=()=>((seed=seed*16807%2147483647)/2147483647),{sin,cos,PI,round:R}=Math;
let dots=Array.from({length:2600},()=>[rnd(),rnd(),rnd(),rnd()]);
let grain=tex.createImageData(960,540);for(let i=0;i<grain.data.length;i+=4){grain.data[i]=grain.data[i+1]=grain.data[i+2]=rnd()*255;grain.data[i+3]=32*rnd()}tex.putImageData(grain,0,0)

$('texture').style.backgroundImage='url('+tex.canvas.toDataURL()+')'
const I='#151320',S='#c16441',F='#ea9354',H='#ffbe6b',L='#ffe19a',D='#863d32',M='#42654d',G='#263f37',B='#141f26';
const {hypot,atan2,acos,max,min,abs,exp}=Math,cl=n=>min(1,max(0,n)),sm=n=>(n=cl(n),n*n*(3-2*n)),mix=(a,b,p)=>a+(b-a)*p;
function save(x=0,y=0,a=0,z=1){g.save();g.translate(x,y);g.rotate(a);g.scale(z,z)}
function end(){g.restore()}
function path(c,d,b,w=3){let p=new Path2D(d);if(c){g.fillStyle=c;g.fill(p)}if(b){g.strokeStyle=b;g.lineWidth=w;g.stroke(p)}}
function line(c,w,d){path(null,d,c,w)}
function el(c,x,y,w,h,a=0){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,a,0,PI*2);g.fill()}
function rect(c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h)}
function glow(x,y,r,c){let f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,c);f.addColorStop(1,'transparent');rect(f,x-r,y-r,r*2,r*2)}
let t,q,k;
// Only the invitation has a clock. Camera position and dialogue stay on scroll.
let orbit=0,waiting=0,lastTick=null,lastDraw=0
function invitation(){
 const strength=q(11.3,12.18)*(1-q(14,14.55))
 const phase=waiting%8.7
 const pulse=(center,width)=>exp(-(((phase-center)/width)**2))
 const glance=strength*sm((phase-.67)/.38)*(1-sm((phase-1.65)/.42))
 const gesture=strength*(pulse(2.28,.34)+.63*pulse(2.95,.28))
 return {glance,gesture,blink:strength*(pulse(1.9,.078)+pulse(5.84,.085)),breath:strength*sin(waiting*1.94)}
}
function face(look,blink,slip,grin,tilt,turn,hair){
save(0,0,tilt,.99);g.scale(.96,1.08)
path(I,'M-50 26 Q-62 18 -58 6 Q-83 9 -78 -13 Q-90 -22 -72 -34 Q-76 -49 -61 -56 Q-47 -59 -43 -64 Q-48 -77 -30 -77 Q-14 -89 4 -72 Q28 -89 34 -66 Q50 -70 60 -58 Q78 -53 67 -36 Q89 -27 71 -11 Q78 9 60 14 Q61 27 47 29 L25 37 L-32 39Z',H,2.5)
path(S,'M-46 -24 Q-45 -53 1 -52 Q44 -59 50 -28 L48 12 L36 34 L18 48 Q8 56 -3 54 L-36 34 L-47 14Z',I,4)
path(F,'M-31 -21 L-17 -38 L25 -42 L44 -21 L45 11 L34 32 L16 46 L4 47 L-19 31 L-23 15Z')
path(H,'M31 -35 L44 -19 L45 10 L33 32 L23 39 L29 29 L39 19 L37 7 L29 12 L30 -3 L20 -15Z')
path(D,'M-42 -11 L-38 21 L-32 29 L-27 15 L-21 6 L-23 -6 L-6 -17 L-2 -28 L6 -19 L30 -27 L39 -18 L33 -39 L-22 -47Z')
for(let h of [-1,1]){save(h*46,10);g.scale(h,1);path(F,'M-2 -7 Q9 -20 14 -9 Q18 3 8 10 L-2 12',I,3);line(D,3,'M3 2 Q7 -9 10 -4 L6 3 L7 6');end()}
save(turn,0);
for(let h of [-1,1]){
save(h*21,0);let brow=(h<0?grin*4:0);
save(0,-brow);path(I,'M-14 -12 Q-3 -24 10 -17 L15 -12 Q2 -16 -12 -9Z');end()
save(0,1);g.scale(1,max(.035,.82-blink));path('#ffdfad','M-11 0 Q-6 -10 4 -7 Q10 -6 11 1 Q4 10 -7 6Z');el('#593026',look,0,5.7,7.6);el(I,look+.5,-.6,3.7,5.5);el('#fff3da',look-1.4,-3,1.65,1.5);line(I,2.4,'M-11 -1 Q-4 -11 6 -6 L11 -2');end()
if(blink>.5)line(I,2.6,'M-11 0 Q-2 6 10 1')
line('#a74936',1.5,'M-9 13 L-11 16 M-4 13 L-6 16');end()}
path('#b95537','M1 1 L6 15 L-1 18 L-4 15Z');line('#6c3229',1.8,'M1 17 L5 16')
save(4,30,-.13*grin);path('#722f29','M-12 0 Q0 '+(3+grin*2)+' 14 '+(-4*grin)+' Q1 '+(3+12*grin)+' -12 0');if(grin>.04)path('#ffdeac','M-9 1 Q1 4 12 '+(-3*grin)+' Q0 '+(3+8*grin)+' -9 1');line(I,2.2,'M-13 0 Q0 '+(3+grin*2)+' 14 '+(-4*grin));end()
save(0,slip,.006*slip)
line(I,5,'M-54 -3 L-39 0 M-5 -2 Q0 -6 5 -2 M39 0 L50 -5')
for(let h of [-1,1]){save(h*21,0);path('#44203918','M-17 -8 Q-1 -12 17 -9 L16 7 Q15 12 10 12 L-10 12 Q-15 12 -16 6Z',I,5);path('#fff7d03b','M-14 -6 L-6 -7 L-12 6Z');line(H,1.35,'M4 -11 L13 -11 L17 -10');end()}
end();end()
save(0,-34,hair)
path('#1e1826','M-45 44 Q-52 32 -52 24 Q-60 34 -67 21 L-61 19 Q-80 21 -79 6 Q-65 13 -66 3 Q-82 -7 -60 -22 Q-43 -22 -44 -34 Q-28 -54 -6 -36 Q6 -33 15 -41 Q39 -47 32 -23 Q59 -36 65 -17 Q78 -6 61 1 Q77 12 64 25 Q55 15 52 41 L44 40 Q45 12 30 5 Q33 14 41 18 Q25 18 20 4 Q0 13 -1 25 Q-6 13 3 0 Q-7 12 -25 20 Q-22 15 -22 7 Q-33 25 -46 25Z',I,3)
path('#48303a','M-69 1 Q-79 -10 -58 -17 Q-38 -17 -40 -29 Q-24 -47 -6 -29 Q-19 -35 -30 -22 Q-41 -8 -54 -11 Q-57 2 -69 1 M-45 9 Q-30 -4 -22 -18 Q-9 -28 9 -23 Q14 -8 -16 -1 L-8 -13 Q-30 -3 -28 6Z M13 -14 Q30 -33 51 -21 L59 -11 Q44 -18 38 -11 Q19 -15 14 -5Z M36 -6 Q51 -11 60 7 L53 3 L58 12Z')
path('#845343','M-67 -9 L-55 -16 L-42 -16 L-52 -12 L-59 -12 L-63 -7Z M-29 -29 Q-22 -43 -7 -32 L-18 -33Z M-18 -15 Q-6 -25 4 -19 L-6 -18Z M27 -19 Q47 -31 53 -17 L43 -21Z')
line(H,2.6,'M-76 10 Q-89 0 -67 -18 L-57 -20 M-47 -28 Q-37 -51 -12 -40 M5 -37 Q38 -58 32 -25 M44 -24 Q62 -29 66 -13 M69 -4 Q80 4 70 14')
line('#e68141',2,'M-44 -34 Q-36 -54 -20 -48 M16 -40 Q33 -58 41 -42 M55 -21 Q73 -26 74 -15 M-65 24 Q-73 28 -82 18');end();end()}

function seg(x,y,u,v,w,d,c,b,rim){let l=hypot(u-x,v-y);save(x,y,atan2(v-y,u-x));g.scale(l/100,1);path(c,'M0 '+(-w)+' Q50 '+(-w-2)+' 100 '+(-d)+' L100 '+d+' Q50 '+(w+1)+' 0 '+w+'Z',I,3);path(b,'M0 '+(-w+2)+' L46 '+(-w+3)+' L26 -5 L84 -11 L100 '+(-d+1)+' L100 '+(d*.4)+' L58 1 L38 7 L0 1Z');if(w>=33){path('#575979','M8 9 L38 12 L20 18 L58 17 L67 22 L43 21 L81 26 L33 24Z');line('#918490',1.1,'M3 27 L22 26 M36 25 L73 23 M68 -16 L91 -20');path('#191d32','M42 -15 L59 -14 L77 -24 L70 -15 L98 -18 L67 -9Z')}line(rim,3,'M-1 '+w+' Q43 '+(w+2)+' 100 '+d);end()}
function jeans(x,y,kx,ky,fx,fy,a){
seg(x,y,kx,ky,42,33,'#45486a','#26263e','#ba7852');el('#2b2c47',kx,ky,34,36);seg(kx,ky,fx,fy,33,26,'#3e4363','#20223a','#fab35f');
save(kx,ky,atan2(fy-ky,fx-kx)-1.57);path('#28283f','M-32 5 L-20 -9 L22 -23 L-6 -6 L26 -5 L-5 3 L-19 34 L-13 10Z');line('#777185',3,'M-26 -4 L-7 -13 L8 -15 M-23 17 L-13 4');end()
save(fx,fy,a);path(S,'M-21 -10 L18 -9 L20 24 L-22 26Z',I,3);path('#aa846c','M-32 -24 L30 -27 L32 -5 L-33 -2Z',I,3);path('#e7b981','M-30 -22 L-2 -23 L-14 -8 L-30 -6Z');line(L,3,'M-32 0 L-32 -24 L25 -27')
path('#e9c398','M-24 11 Q-16 19 2 13 L10 6 L24 9 L39 25 Q65 29 65 39 L65 50 L-29 50 Q-31 32 -24 11Z',I,4)
path('#a9795c','M-25 15 L-12 20 L-21 21 L-17 33 L0 34 L10 25 L20 32 L8 37 L-27 37Z');line(I,2,'M-28 39 L44 39 L64 36 M1 16 L26 33 L38 26 M-12 23 L-7 31');line('#fff2ce',4,'M10 16 L24 13 M15 21 L28 18 M20 26 L33 23 M-26 44 L59 44');line(L,3,'M-27 38 L-24 11 M39 26 Q60 27 64 35');end()}
let fore;function arm(x,y,u,v,side,amount){
let ex,ey;
if(t<3.5){ex=side<0?k(1,656,2.3,690,3.48,765):k(1,1115,2.3,1068,3.48,1097);ey=k(1,1070,2.1,855,2.44,852,3.48,768)}
else if(side<0){ex=k(3.5,744,4.62,756,4.89,753,5.36,703,5.99,703,6.44,728,6.8,749,9.44,749,10.56,759);ey=k(3.5,695,3.87,605,4.58,345,4.81,342,5.42,288,5.94,289,6.6,341,9.34,341,10.53,326)}
else {ex=k(3.5,1088,4.57,1004,9.24,1004,9.98,1067,10.6,1097);ey=k(3.5,702,3.95,637,4.55,341,9.25,341,10,332,10.6,309)}
if(side<0&&t>4.65){ex-=q(4.65,5.38)*41*(1-q(5.98,6.48));ey+=q(4.65,5.38)*15*(1-q(5.98,6.48))}seg(x,y,ex,ey,24,19,F,S,H);el(D,ex,ey,20,20);let drawFore=()=>{seg(ex,ey,u,v,19,12,F,S,H);el(F,ex,ey,16,16)};if(side<0&&t>=3.5)fore=drawFore;else drawFore()
save(x,y,atan2(ey-y,ex-x)-PI/2);path(M,'M-27 0 Q-35 18 -32 57 L-36 69 Q-8 58 29 71 L32 44 L29 13 Q23 -16 0 -18Z',I,3);path(G,'M-26 20 L-7 57 L-14 20 L1 42 L13 55 L26 40 L28 68 L1 61 L-32 65Z');line('#9c985b',3,'M-30 58 L-26 25 M-30 66 L-8 62');line(H,3,'M-31 44 L-28 9 Q-25 -17 -5 -18');end()
}
function fist(x,y){save(x,y);path(S,'M-22 -1 L-18 -17 L14 -15 L24 -1 L18 12 L-15 11Z',I,3);for(let j=0;j<4;j++){save(-16+j*10,2+abs(1.4-j)*2);path(F,'M-5 -7 L-6 8 Q0 17 5 10 L5 -6',I,2);line(H,2,'M-4 4 L-3 -6 L3 -8');end()}end()}
function palm(x,y,a,p){save(x,y,a);path(F,'M-12 -7 L-14 -24 Q-14 -37 -7 -34 L7 -30 L14 -22 L11 2Z',I,3);for(let j=0;j<4;j++){save(-11+j*6,-26+j*2,p*(j-1)*.13);path(j==0?H:F,'M-3 1 L-4 -12 L3 -12 L4 4',I,1.5);save(0,-11,(1-p)*1.97);path(F,'M-4 0 L-3 -14 Q0 -19 3 -14 L4 1',I,1.5);end();end()}path(H,'M9 0 L-3 -15 L-1 -26 L5 -16 L18 -22 L21 -17 L12 -7Z',D,2);end()}
function shirt(x,y,lean,scale){
save(x,y);g.transform(1,0,-lean/204,scale,0,0);
path(M,'M-80 -208 Q-58 -224 -26 -222 L31 -220 L83 -206 L71 -136 L62 -90 L69 -53 L65 -42 L76 -4 L43 -15 L13 -12 L-48 1 L-76 14 L-60 -25 L-68 -25 L-58 -67 L-69 -122Z',I,2)
path(G,'M-79 -205 L-55 -187 L-42 -122 L-45 -182 L-26 -100 L-11 -76 L-32 -87 L-1 -61 L34 -42 L6 -70 L40 -53 L21 -91 L48 -87 L66 -165 L61 -87 L67 -55 L44 -59 L62 -34 L12 -50 L-21 -58 L-52 -46 L-61 -28 L-47 -23 L-75 11 L-59 -24 L-64 -26 L-57 -69 L-68 -123Z')
path(B,'M-69 -8 Q-27 -48 14 -33 L61 -29 L29 -22 L11 -27 L-41 -12 L-11 -12 L-64 7Z M-66 -163 L-53 -118 L-51 -148 L-38 -81 L-54 -96Z M64 -145 L44 -94 L57 -101 L48 -73 L60 -81Z')
path('#67835a','M-58 -213 L-22 -220 L12 -200 L44 -203 L28 -195 L-21 -197Z M-30 -64 L-3 -56 L-49 -57Z');line('#e1ab5c',3,'M-79 -209 L-32 -223 M37 -219 L83 -206 M70 -135 L62 -91 L67 -56 M67 -33 L76 -4');
path('#182b28','M-47 -105 L-28 -78 L-4 -71 L-27 -84Z M20 -115 L36 -92 L42 -72 L29 -91Z M31 -184 L42 -189 L50 -161 L63 -185 L54 -149 L44 -134Z')
line('#808c5b',1.7,'M-46 -201 L-36 -181 L-31 -172 M-55 -37 L-30 -50 L-12 -49 M29 -204 L40 -203 L48 -186')
path(B,'M-42 -222 Q-25 -189 47 -215 L24 -229Z');end()}

function actor(){
if(t<.52)return;let climb=t<3.5,stand=q(3.65,4.55),point=q(9.22,10.27),adjust=q(4.78,5.42)-q(5.87,6.55),hold=q(3.55,4.41)
let x=climb?k(1,877,2.5,855,3.48,885):k(3.5,826,3.94,841,4.65,880,8.99,880,10.56,904)
let y=climb?k(1.2,1310,2.07,1070,2.36,1086,2.95,966,3.47,872):k(3.48,610,3.67,631,4.52,420,4.83,430,5.2,427)
let lean=climb?k(1,0,2.35,-15,3.5,46):k(3.5,65,4.7,3,5.65,-9,6.44,-8,8.98,-8,9.84,22,10.9,7)
let idle=invitation()
lean+=idle.glance*6-idle.gesture*3
let breath=climb?0:sin(t*3.54)*3.4+idle.breath*4,scale=climb?k(1,.86,2.56,.93,3.49,.71):mix(.78,1,stand)+breath/204
let sx=x+lean,sy=y-202*scale,hx=sx+lean*.22,hy=sy-83+k(4.78,0,5.4,13,5.89,4,6.43,-2,7.2,-6,7.75,0)
let lx=climb?695:k(3.5,709,4.72,778,5.04,858,5.22,837,5.42,800,5.95,800,6.27,853,6.68,785,9.43,785,10.5,806),
ly=climb?k(1.15,951,1.49,840,1.7,850):k(3.5,862,3.76,861,4.48,453,4.78,453,5.19,259,5.45,188,5.85,180,6.23,264,6.68,455,9.3,443,10.52,410),
rx=climb?1080:k(3.5,1080,4.54,964,9.24,964,9.75,1147,10.48,1199),
ry=climb?k(1.4,951,1.79,837,1.98,854):k(3.5,862,3.76,861,4.54,454,9.24,443,9.76,380,10.14,303,10.6,277)
rx-=idle.gesture*16
ry-=idle.gesture*31+idle.breath*4
hy+=idle.gesture*4
if(!climb){
let footA=k(3.5,798,3.74,845),footB=k(3.51,782,3.96,725,4.23,845);
el('#47232eb0',837,888,93,8);el('#47232e88',1012,888,90*stand,7)
for(let side of [1,-1]){let a=x+side*38,b=y+5,u=side<0?798:k(3.51,1072,4.33,963),v=side<0?footA:footB;
let diff=hypot(u-a,v-b),r=atan2(v-b,u-a)-acos(cl(diff/418))*(side<0?1:.74);
jeans(a,b,a+209*cos(r),b+209*sin(r),u,v,side<0?-.23*(1-q(3.5,3.77)):.46*(1-q(4.03,4.31)))}
path('#292941','M'+(x-74)+' '+(y-21)+' l149 -7 l-8 61 l-59 29 l-74 -14Z');line('#8e7161',3,'M'+(x-60)+' '+(y-13)+' l96 3 l32 12')
}
arm(sx+70,sy,rx,ry,1);arm(sx-70,sy,lx,ly,-1)
shirt(x,y,lean,scale)
save(sx,sy);path(S,'M-22 -80 L23 -78 L30 -16 Q8 2 -24 -14Z',I,3);path(D,'M-20 -64 L23 -64 L-12 -16 L-20 -19Z');line(H,3,'M24 -54 L30 -17');end()
save(hx,hy);face(k(1,-4,2.25,-4,2.42,4,3.44,4,4.64,-2,6.3,-2,6.47,0,9.25,0,9.57,5,10.72,5,10.91,0)+idle.glance*5,
max(idle.blink,...[2.57,4.55,6.38,8.36,10.63].map(a=>exp(-(((t-a)/.054)**2))),q(5.31,5.45)-q(5.79,5.93)),
k(1,0,3.5,7,5.4,7,5.67,0),k(2,0,2.96,.75,4.5,0,7.35,0,8.2,.93,10,.3,11.3,1),
k(1,0,2.27,-.13,3.5,.17,4.67,0,5.57,.04,6.74,-.17,8.47,-.09,9.95,.1,10.96,-.16)+idle.glance*.21-idle.gesture*.06,k(1,0,2.4,3,6.4,0,9.3,0,9.79,5,10.96,0)+idle.glance*5,sin(t*4)*.021+idle.breath*.016);end()
if(!climb){
fore();palm(lx,ly,mix(3.12,.42,adjust),adjust*.39);palm(rx,ry,3.08-point*1.92-idle.gesture*.67,point-idle.gesture*.56)
}else{
let h=q(2.96,3.48);if(h>0)jeans(x,990,800,991-228*h,829,977,0)
paper(850,1);g.save();g.beginPath();g.rect(-1000,0,4000,860);g.clip();fist(lx,ly);fist(rx,ry);g.restore()
}
}
function paper(y,flex){
save(0,y);if(flex)g.globalAlpha=q(.52,1.36)
for(let i=0;i<5;i++){let c=['#ffedbb','#ce9861','#ffdaa0','#976649','#efc88d'][i],d='M-900 800';
for(let j=-900;j<=3000;j+=5){let h=sin(j*.017)*3+sin(j*.075)*1.5+dots[300+j/5+i*7][2]*6+flex*exp(-(((j-873)/150)**2))*k(1,0,1.5,-41,2.01,-15,2.46,-19,3.1,-3);d+=' L'+j+' '+(h+i*4)}
path(c,d+' L3000 800Z')}
for(let [a,b,c,d] of dots)rect(b>.58?'#81553836':'#ffffc158',a*2260-110,c*117+14,1+d*15,1+b*2)
for(let j=0;j<36;j++){let h=81+j*3;line(j%3?'#955037':'#f7d090',2,'M-300 '+h+' Q750 '+(h-6)+' 2450 '+(h+11))}
rect('#37202a',-2500,192,6000,4200);rect('#c48e53',-300,192,2700,3);end()}
function eclipse(){
let p=q(9.63,11.42),r=315*p;if(!p)return;save(1430,477,-.37);glow(0,0,705*p,'#ff732280');el('#050718',0,0,r,r)
let clock=still?0:orbit
g.globalCompositeOperation='lighter';save(0,0,t*.16+clock*.21);g.globalAlpha=.6+.055*sin(clock*1.58);g.drawImage(ring,-r*1.85,-r*1.85,r*3.7,r*3.7);end()
for(let [a,b,c,d] of dots){let z=2*PI*a+(t+clock)*(.37+.33*c),l=r*(1+1.61*b*b),x=cos(z)*l,y=sin(z)*l*.107+(d-.5)*b*80;if(sin(z)<0&&abs(x)<r)continue;el('rgba(255,166,73,'+(.84*c*p)+')',x,y,1+c*2,1+c)}
save();g.scale(1,.083);g.globalAlpha=.36;g.drawImage(ring,-r*2.85,-r*2.85,r*5.7,r*5.7);end();end()}

const render=time=>{
t=time;q=(a,b)=>sm((t-a)/(b-a));k=(...v)=>{let n=v[1];for(let i=2;i<v.length;i+=2)n+=(v[i+1]-v[i-1])*q(v[i-2],v[i]);return n};

const W=canvas.width,Ht=canvas.height,A=W/Ht,mobile=A<=1,unit=Ht/1080,half=540*A;
g.save();g.scale(unit,unit);g.lineJoin='round';g.lineCap='round';
rect('#090d1c',0,0,half*2,1080);g.globalAlpha=.43;g.drawImage(sky,half-1200,-470,2400,2400);g.globalAlpha=1;glow(half+85,747,1050,'#364356');glow(half+455,559,790,'#f7802826')
for(let [a,b,c,d] of dots.slice(0,660))el('rgba(255,215,146,'+c*.59+')',half*2*a,b*1110-2*t*d,1+d,1+d)
let z=t<3.5?k(.76,1,2.26,2.2,3.5,1.75):k(3.5,2.65,3.91,2.52,5.06,1.82,6.52,1.71,9.2,1.71,10.99,1.04),cx=t<3.5?k(.76,960,2.26,883,3.5,870):k(3.5,851,4.92,865,6.72,728,9.26,728,11.16,960),cy=t<3.5?k(.76,305,2.27,756,3.5,691):k(3.5,843,4.11,822,5.06,278,6.52,281,9.22,281,11.1,465);
if(mobile){
let r=min(1,half/294)
z=t<3.5?k(.7,half/800,2.2,1.26*r,3.5,1.19*r):k(3.5,1.4*r,4.1,1.4*r,5.1,1.10*r,6.65,1.22*r,9.2,1.22*r,11.25,min(.93,half/528))
cx=t<3.5?k(.7,960,2,880):k(3.5,880,9.35,880,11.3,1245)
cy=t<3.5?k(.7,305,2.15,750,3.5,652):k(3.5,794,4.1,783,5.1,324,6.62,197,9.25,197,11.27,380)
}else {
let fit=min(1,half/930)
z*=fit;cx+=q(6.2,7.1)*min(110,max(0,(half-960)*.24))*(-1)
}
let flight=cl((t-14)/4.4),dive=sm(flight/.51),portalX=half+(1430-cx)*z,portalY=540+(477-cy)*z
if(flight<.52){
save(half,540,0,z*(1+5*dive));g.translate(-mix(cx,1430,dive),-mix(cy,477,dive))

eclipse();if(t>=3.5)paper(890,0);actor();if(t>9.5){g.globalCompositeOperation="lighter";g.globalAlpha=q(9.5,11.47)*.44;glow(1194,290,210,"#ff914b");glow(1045,147,215,"#fb8834a0")}end()
}
if(flight>0){
save(half,540);g.globalAlpha=sm((flight-.08)/.31);rect('#030519',-half,-540,half*2,1080);g.globalCompositeOperation='lighter'
let dist=flight*flight*4.65
for(let i=0;i<3;i++){let u=(i/3+dist*.33)%1,s=(half+690)*.23/(1.06-u);save(0,0,i*2+flight*.54);g.globalAlpha=sin(PI*u)*sm((flight-.08)/.28)*.83;g.drawImage(blue,-s,-s,s*2,s*2);end()}
for(let [a,b,c,d] of dots.slice(0,1300)){let depth=(b+dist)%1,theta=PI*2*a,r=(half+540)*(.003+.49*c*c)/(1.04-depth),u=r*(1+.32*depth*flight);if(r>half+850)continue;g.globalAlpha=sin(depth*PI)*sm(flight/.43)*d;g.strokeStyle=flight<.33?'#ffdb97':'#badbff';g.lineWidth=1+d*2;g.beginPath();g.moveTo(cos(theta)*r,sin(theta)*r);g.lineTo(cos(theta)*u,sin(theta)*u);g.stroke()}
g.globalAlpha=sm(flight/.6);glow(0,0,120+flight**5*1320,'#b6e2ff');end()
g.globalAlpha=sm((flight-.73)/.23);rect('black',0,0,2*half,1080);g.globalAlpha=1}
end()
let hole=$('hole');Object.assign(hole.style,{left:portalX/(2*half)*100+'%',top:portalY/10.8+'%',width:485*z/1080*innerHeight+'px',height:485*z/1080*innerHeight+'px'})
}
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
let still=reduced.matches,entered=false,step=1,queued=false,current=0,manual=false;
const stops=[0,2.26,3.33,4.04,5.62,7.61,9.86,13.7,16.55,18.4]
function layout(){
let w=innerWidth,h=innerHeight,scale=min(devicePixelRatio,1760/w,1490/h)
canvas.width=R(w*scale);canvas.height=R(h*scale)
step=max(145,min(h*.32,w*.43,310));setLength()
}

function origin(){return scrollY+reader.getBoundingClientRect().bottom-innerHeight}
function setLength(){host.style.height=Math.ceil(step*(entered?18.4:14))+'px'}
function move(v){scrollTo(0,Math.round(origin()+step*v))}
function start(v){
  entered=false
  setLength()
  move(v)
  if(!v){paint();document.getElementById('next').focus({preventScroll:true})}
  schedule()
}
function write(id,txt){if($(id).textContent!==txt)$(id).textContent=txt}
function paint(now=performance.now()){
queued=false

const offset=scrollY-origin()
const visible=offset>1
stage.hidden=!visible
host.inert=!visible
document.body.classList.toggle('visiting',visible)
if(!visible){
  current=lastDraw=orbit=waiting=0
  lastTick=null
  album.style.removeProperty('--lift')
  album.style.removeProperty('--fade')
  reader.inert=false
  return
}
const span=entered?18.4:14
const p=cl(offset/(step*span)),v=current=p*span
const lift=still?1:sm(v/1.88)
album.style.setProperty('--lift',lift)
album.style.setProperty('--fade',sm(v/.75))
reader.inert=v>1.1
let f=still?stops.filter(n=>entered||n<=14).reduce((a,b)=>abs(v-a)<abs(v-b)?a:b):v
if(still&&entered&&v>14.05)f=v<17.3?16.55:18.4
const active=!still&&!document.hidden&&f>9.63&&f<15.7
if(active){
 const dt=lastTick===null?0:min(80,max(0,now-lastTick))/1000
 lastTick=now
 orbit+=dt
 if(f>=11.3)waiting+=dt
 schedule()
 if(f===lastDraw&&now-lastRender<31)return
}else lastTick=null
if(f<11.3||still)waiting=0
if(f<9.63||still)orbit=0
lastDraw=f;lastRender=now
render(max(0,f))
let text=f<6.55?'':f<8.77?"Wait... you're\nactually leaving?":f<11.54?'Well, before you go,\nI have one last\nchallenge.':f<=14.03?'I dare you to\nenter this portal.':''
$('words').hidden=!text;write('copy',text)
$('words').style.opacity=still?1:min(1,...[6.55,8.77,11.54].map(n=>abs(f-n)*6))
let offer=!entered&&f>=12.18
$('gate').hidden=$('hole').hidden=!offer
$('status').hidden=f<18.33
$('meter').style.transform='scaleX('+p+')'
write('chapter',f<6.55?'The visitor':f<14.05?'The dare':'The crossing')
write('visitorNext',entered&&v>=14?'Scroll through   ↓':'Scroll   ↓')
$('visitorNext').hidden=offer||f>=18.33
$('motion').setAttribute('aria-pressed',String(still));write('motion',still?'Use motion':'Still frames')
write('describe',f<3.5?'Faiz climbs over the torn page.':f<5?'His shoes land on the paper.':f<6.55?'He adjusts his glasses.':text||'The amber portal opens into blue light.')
}
function schedule(){if(!queued){queued=true;requestAnimationFrame(paint)}}
let lastRender=0
document.addEventListener('visibilitychange',()=>{lastTick=null;schedule()})
function next(direction){
let list=stops.filter(n=>entered||n<14)
if(direction<0)list.reverse()
let goal=list.find(n=>(n-current)*direction>.09)
if(goal===0||direction<0&&goal==null)start(0)
else if(goal!=null)move(goal)
else if(!entered&&direction>0)$('gate').focus({preventScroll:true})
}
$('visitorNext').onclick=()=>next(1)
$('gate').onclick=$('hole').onclick=()=>{entered=true;setLength();move(14.28);schedule();$('visitorNext').hidden=false;$('visitorNext').focus({preventScroll:true})}
$('reset').onclick=()=>start(0);$('visitorBack').onclick=()=>start(0)
$('motion').onclick=()=>{still=!still;manual=true;schedule()}
reduced.onchange=()=>{if(!manual){still=reduced.matches;schedule()}}
addEventListener('scroll',()=>{if(entered&&scrollY-origin()<step*14.01){entered=false;setLength()}schedule()},{passive:true})
addEventListener('resize',()=>{let v=current;layout();if(v>0)move(v);schedule()})
addEventListener('keydown',e=>{
if(e.defaultPrevented||document.querySelector('dialog').open||stage.hidden||e.altKey||e.ctrlKey||e.metaKey)return
if(e.key==='Escape'){e.preventDefault();if(entered){start(14);paint();$('gate').focus({preventScroll:true})}else start(0)}
if(['ArrowRight','ArrowLeft','ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();next(['ArrowRight','ArrowDown'].includes(e.key)?1:-1)}
})
host.addEventListener('continue',()=>{
  const top=origin()+step*2.26
  scrollTo({top,behavior:still?'instant':'smooth'})
})
layout()
paint()
})().catch(err=>{
 console.error(err)
 document.getElementById('next').textContent='Replay ↑'
 document.getElementById('next').onclick=()=>scrollTo(0,0)
})
