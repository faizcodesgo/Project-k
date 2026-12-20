// The climber and letter exchange impulses at the lower web. All lengths are in art pixels.
const panels=[
 {corners:[148,386,462,469,418,614,105,550],amp:12},
 {corners:[1032,217,1294,297,1245,452,978,371],amp:17},
 {corners:[1321,440,1558,365,1609,558,1373,619],amp:14}
]
const bones={}
let rig,cord,cloth
const polygon=a=>new Path2D('M'+a.join(' ')+'Z')
function prepareRig(){
 
 
 function bone(name,path){
  const g=layer(260,200)
  g.translate(-670,-310);g.clip(polygon(path));g.drawImage(img,0,0)
  const bits=g.getImageData(0,0,260,200),d=bits.data
  for(let i=0;i<d.length;i+=4){
   d[i+3]*=clamp((216-d[i+1])/65,0,1)
   if(name==="grip"&&d[i]-d[i+1]>40){
    if(i/4%260<144)d[i+3]=0
    else {d[i]=42;d[i+1]=31;d[i+2]=25}
   }
  }
  g.putImageData(bits,0,0);bones[name]=g.canvas
 }
 bone('torso',[752,407,783,389,817,389,843,405,837,377,901,370,897,436,850,429,844,444,811,439,805,474,782,472,783,443,759,435])
 bone('grip',[792,326,803,324,832,377,844,408,827,416,791,416])
 bone('thigh',[782,424,794,441,750,484,738,473,743,454])
 bone('boot',[685,493,684,463,711,449,755,467,751,483])
 bone('knee',[756,431,777,426,769,449,733,457,727,423,743,420,744,439])
 bone('shoe',[697,389,746,393,737,432,726,433])
 bone('reach',[830,426,850,422,877,458,867,470,848,448,826,437])
 bone('wrist',[856,462,867,450,914,495,906,503,895,503,876,474])
 // Clear only the footprints of moving ink. Diffuse the sky colours from the perimeter.
 const mask=layer()
 mask.lineJoin='round'
 function clear(path,pad){
  mask.lineWidth=pad;mask.fill(path);mask.stroke(path)
 }
 for(const p of panels){
  const a=p.corners
  p.x=(a[0]+a[2]+a[4]+a[6])/4;p.y=(a[1]+a[3]+a[5]+a[7])/4
  const g=layer(390,290)
  g.translate(195-p.x,145-p.y);g.clip(polygon(a));g.drawImage(img,0,0);p.art=g.canvas
  clear(polygon(a),6)
 }
 clear(polygon([586,340,673,326,753,332,784,365,794,325,815,329,831,364,901,374,925,515,664,514,693,394,745,383,693,362,646,385,591,372]),7)
 clear(polygon([748,0,754,0,803,329,797,329]),3)
 const m=mask.getImageData(0,0,W,H).data
 const pixels=paper.getImageData(0,0,W,H),d=pixels.data
 // Interpolate across the hidden area and restore paper grain. Avoid sampling title ink.
 for(let y=0;y<640;y++){
  let x=0
  while(x<W){
   if(!m[4*(y*W+x)+3]){x++;continue}
   const lo=x
   while(x<W&&m[4*(y*W+x)+3])x++
   const hi=x
   for(let i=lo;i<hi;i++){
    const k=4*(y*W+i),t=(i-lo+1)/(hi-lo+1)
    const grain=10*(noise(i,y)-.5)
    for(let j=0;j<3;j++){
     const a=d[4*(y*W+lo-1)+j],b=d[4*(y*W+hi)+j]
     d[k+j]=(1-t)*Math.max(a,188-j*10)+t*Math.max(b,188-j*10)+grain
    }
   }
  }
 }
 paper.putImageData(pixels,0,0)
 const smooth=layer();smooth.filter='blur(5px)';smooth.drawImage(paper.canvas,0,0)
 smooth.globalCompositeOperation='destination-in';smooth.filter='blur(3px)';smooth.drawImage(mask.canvas,0,0)
 paper.drawImage(smooth.canvas,0,0)
}
const wind=t=>Math.sin(t*1.76)+.45*Math.sin(t*3.37+1.8)
function resetRig(){
 rig={x:844,y:313,vx:-55,vy:0,a:-.09,w:0,load:0,tension:0,leg:0,legV:0}
 if(reduce.matches)Object.assign(rig,{x:804,y:337,vx:0,a:0,load:1,tension:1})
 cord=Array.from({length:17},(_,i)=>({x:804+(rig.x-804)*i/16,y:-30+(rig.y+30)*i/16,v:0}))
 updateHand()
 const neck=joint(44,70)
 cloth=Array.from({length:25},(_,i)=>({x:neck[0]-i*10,y:neck[1]-i*2.25,angle:.22,omega:0}))
}
function joint(x,y){
 const [u,v]=rotate(x,y,rig.a)
 return [rig.x+u,rig.y+v]
}
function updateHand(){
 const reach=joint(101+rig.load*3,141+rig.load*17)
 hand[0]=reach[0];hand[1]=reach[1]
}
function support(dt){
 const r=rig,dx=r.x-804,dy=r.y+30,L=Math.hypot(dx,dy)
 const speed=(dx*r.vx+dy*r.vy)/L
 const tension=L>329?Math.max(0,(L-329)*88+7*speed):0
 r.vx+=dt*(-dx/L*tension-1.15*r.vx+48*wind(clock))
 const excess=r.x-clamp(r.x,781,930)
 if(excess)r.vx-=dt*(excess*280+Math.sign(excess)*Math.max(0,Math.sign(excess)*r.vx)*22)
 r.vy+=dt*(1500-dy/L*tension-1.8*r.vy)
 r.w+=dt*(-44*(r.a+.1)-5*r.w)
 // Filter tension before extending the arm. Raw impulses alternate between taut and slack.
 r.tension*=Math.exp(-9*dt)
 r.load+=(Math.min(.97,r.tension)-r.load)*(1-Math.exp(-27*dt))
 updateHand()
}
function integrateRig(dt){
 const r=rig
 r.x+=r.vx*dt;r.y+=r.vy*dt;r.a+=r.w*dt
 r.legV+=dt*(30*(-r.a*.6+r.vy*.0018+r.vx*.0009-r.leg)-5*r.legV)
 r.leg+=r.legV*dt
 updateHand()
 // Transverse waves propagate between fixed ceiling and moving fist.
 cord[16].x=r.x
 for(let i=1;i<16;i++){
  const q=cord[i]
  q.v+=dt*((cord[i-1].x+cord[i+1].x-2*q.x)*(2200+1800*r.load)-4*q.v-590+570*wind(clock-i*.08))
 }
 for(let i=1;i<=16;i++){
  const q=cord[i];q.x+=dt*q.v;q.y=-30+(r.y+30)*i/16
 }
 // Inextensible ribbon. Airflow drives angular springs, with delayed response along each seam.
 const neck=joint(44,70)
 cloth[0].x=neck[0];cloth[0].y=neck[1]
 for(let i=1;i<cloth.length;i++){
  const p=cloth[i],q=cloth[i-1]
  const phase=clock*5.8-i*.37
  const target=.26+.38*Math.sin(phase)+.17*Math.sin(phase*1.63)+.0015*r.vy+.13*wind(clock-i*.04)
  p.omega+=dt*(138*(target-p.angle)-13*p.omega)
  p.angle+=dt*p.omega
  p.x=q.x-10.3*Math.cos(p.angle);p.y=q.y-10.3*Math.sin(p.angle)
 }
}
function paintRig(g){
 const r=rig
 g.save();g.strokeStyle='#1b1612';g.lineWidth=2.2;g.lineCap='round'
 g.beginPath()
 if(mobile){g.moveTo(1230,-285-oy)
  for(let i=1;i<=16;i++){
   const f=i/16,k=1-f
   g.lineTo(cord[i].x+426*k*k*(1+2*f)+3*k*f*(50*k+110*f),k*k*k*(-285-oy)+3*k*f*(180*k+119*f)+r.y*f*f*f)
  }}
 else{
  g.moveTo(cord[0].x,-30)
  for(const p of cord.slice(1))g.lineTo(p.x,p.y)
 }
 g.stroke()
 g.save();g.translate(r.x,r.y);g.rotate(r.a);g.translate(-802,-338)
 function draw(name,x=0,y=0,a=0){
  g.save();g.translate(x,y);g.rotate(a);g.drawImage(bones[name],670-x,310-y);g.restore()
 }
 draw('grip')
 g.save();g.translate(775,433);g.rotate(r.leg);g.translate(-775,-433)
 draw('knee');draw('shoe',733,426,-r.leg*.9);g.restore()
 g.save();g.translate(783,438);g.rotate(r.leg*.75);g.translate(-783,-438)
 draw('thigh');draw('boot',747,474,r.leg*.7);g.restore()
 draw('torso')
 // Two-link inverse kinematics. The elbow straightens under the load.
 const dx=64+3*r.load,dy=49+17*r.load
 const theta=Math.atan2(dy,dx),bend=Math.acos(clamp(Math.hypot(dx,dy)/94,0,1))
 const angle=theta+bend
 draw('reach',839,430,angle-.88)
 const elbow=[839+47*Math.cos(angle),430+47*Math.sin(angle)]
 g.translate(...elbow);g.rotate(theta-bend-Math.atan2(39,40));const wristScale=47/Math.hypot(40,39);g.scale(wristScale,wristScale);g.drawImage(bones.wrist,670-866,310-459)
 g.restore()
 g.lineJoin='round'
 for(let side of [-1,1]){
  g.beginPath()
  for(let i=0;i<cloth.length;i++){
   const p=cloth[i],u=i/24,w=(3+8*Math.sin(u*Math.PI))*(1-u**4)
   const y=p.y+side*(w*.58+u*8*Math.sin(u*11-clock*4))
   g.lineTo(p.x,y-w*.55)
  }
  for(let i=24;i>=0;i--){
   const p=cloth[i],u=i/24,w=(3+8*Math.sin(u*Math.PI))*(1-u**4)
   g.lineTo(p.x,p.y+side*(w*.58+u*8*Math.sin(u*11-clock*4))+w*.55)
  }
  g.closePath();g.fillStyle=side<0?'#c44019':'#e7612d';g.fill()
  g.strokeStyle='#862b13';g.lineWidth=.9;g.stroke()
 }
 g.restore()
}
function atmosphere(g){
 const t=clock
 panels.forEach((p,i)=>{
  const [x,y,s]=mobile?[[151,870,.65],[740,485,.64],[773,698,.48]][i]:[p.x,p.y,1]
  const phase=t*(.86+i*.13)+i*2.2
  g.save();g.translate(x+p.amp*.6*Math.sin(phase),y+p.amp*Math.cos(phase*1.2))
  g.rotate(.035*Math.sin(phase+.8));g.scale(s*(1+.022*Math.cos(phase)),s)
  g.drawImage(p.art,-195,-145);g.restore()
 })
}
function rain(g){
 const width=mobile?885:W,height=mobile?1380:H
 g.save()
 for(let n=0;n<3;n++){
  g.lineWidth=.8+n*.42;g.strokeStyle=['#587a9055','#718ba34a','#fff9edaa'][n]
  g.beginPath()
  for(let i=0;i<220-n*48;i++){
   const j=i+n*300,spd=390+n*290+noise(j,3)*180
   const y=(noise(j,7)*(height+70)+clock*spd)%(height+70)-35
   const x=(noise(j,12)*width-y*.42+width+12*wind(clock+j*.01))%width
   const h=7+n*9+noise(j,4)*11
   g.moveTo(x,y);g.lineTo(x-.42*h,y+h)
  }
  g.stroke()
 }
 g.restore()
}




