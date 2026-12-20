// Projector coordinates are measured at the front flange, not the centre of
// the wider silhouette (which includes the rear flange and film roll).
const reelSurface=layer(90,122)
function reel(t){
 const g=reelSurface
 g.clearRect(0,0,90,122)
 g.save();g.translate(-490,-315)
 drawWheel(g,t)
 g.restore()
 c.drawImage(g.canvas,490,315)
}
function drawWheel(c,t){
 function oval(x,y,rx,ry,color,fill=true){
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU)
  if(fill){c.fillStyle=color;c.fill()}else{c.strokeStyle=color;c.stroke()}
 }
 function washPaper(x,y,w,h){
  c.fillStyle=c.createPattern(tooth.canvas,"repeat");c.fillRect(x,y,w,h)
 }
 c.save();c.translate(535.1,375.7);c.rotate(-.033);c.scale(.707,1)
 const turn=t*2.45
 c.beginPath();c.arc(0,0,53.4,0,TAU);c.clip()
 // Film and its shadow are stationary behind the cutouts.
 const film=c.createRadialGradient(-11,0,8,-11,0,66)
 film.addColorStop(0,'#130c0a');film.addColorStop(.57,'#492718');film.addColorStop(.63,'#180f0b')
 film.addColorStop(.68,'#574639');film.addColorStop(1,'#191917')
 oval(0,0,55,55,film)
 for(let j=16;j<=40;j+=1.65){
  c.lineWidth=.62;oval(-11,0,j,j,j%3>1?'#130c0b9a':'#9b613f89',false)
 }
 // Rotate openwork geometry only. Light stays on the right side of the metal.
 const spoke=new Path2D('M-8 10 Q-4 24 -5 40 Q-6 50 -17 51 L17 51 Q6 50 5 40 Q4 24 8 10Z')
 const bronze=c.createLinearGradient(-46,-5,48,0)
 ;['#795037','#d0a061','#986940','#f6bd74','#a37044'].forEach((color,j)=>bronze.addColorStop(j/4,color))
 function wheel(dx,dy,paint,edge){
  c.save();c.translate(dx,dy);c.rotate(turn)
  c.fillStyle=paint;c.strokeStyle=edge;c.lineWidth=.74
  for(let j=0;j<6;j++){
   c.fill(spoke);c.stroke(spoke);c.rotate(TAU/6)
  }
  c.restore()
 }
 wheel(-3,1,'#2b1b14','#140e0d')
 wheel(0,0,bronze,'#51321d')
 c.lineWidth=5;oval(0,0,51.6,51.6,bronze,false)
 c.lineWidth=.85;oval(0,0,52.7,52.7,"#ffde9990",false)
 c.lineWidth=.9;oval(0,0,49.3,49.3,'#61361e',false)
 oval(0,0,18,18,bronze);oval(0,0,17.6,17.6,'#482e21',false)
 for(let j=0;j<6;j++){
  c.save();c.rotate(turn+j*TAU/6)
  oval(0,12,2.5,2.5,'#3c2419');oval(0,51,1.3,1.3,'#442a1d');c.restore()
 }
 c.save();c.globalCompositeOperation="soft-light";c.globalAlpha*=.42;c.drawImage(pagesArt,497,491,46,51,-54,-54,108,108);c.restore()
 c.save();c.globalAlpha*=.88;washPaper(-54,-54,108,108);c.restore()
 c.lineWidth=1.25;oval(1,0,8.5,8.5,"#522e16",false)
 // Keep the original spindle fixed.
 c.beginPath();c.arc(0,0,7.5,0,TAU);c.clip()
 c.scale(1/.707,1);c.rotate(.033);c.drawImage(pagesArt,525,365,21,22,-10.1,-10.7,21,22)
 c.restore()
}

// Treat the open book as two quadrilaterals sharing a slanted binding.
// The painted margins, mounts and pictures travel together on each leaf.
const binding=[[1019,319],[1064,496]]
const outer=[[[1152,290],[1204,460]],[[885,344],[919,520]]]
const mix=(a,b,f)=>a+(b-a)*f
function bookPoint(side,u,v){
 return [0,1].map(k=>mix(mix(binding[0][k],binding[1][k],v),mix(outer[side][0][k],outer[side][1][k],v),u))
}
const album=[]
function makeAlbum(){
 const source=layer(380,270)
 source.drawImage(pagesArt,840,270,380,270,0,0,380,270)
 const data=source.getImageData(0,0,380,270).data
 for(let side=0;side<2;side++){
  const g=layer(256,256),bits=g.createImageData(256,256)
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){
   const [sx,sy]=bookPoint(side,x/255,y/255)
   const a=sx-840,b=sy-270,ix=Math.floor(a),iy=Math.floor(b),k=(ix+iy*380)*4
   for(let ch=0;ch<3;ch++){
    const read=j=>mix(data[k+j+ch],data[k+j+ch+4],a-ix)
    bits.data[4*(x+y*256)+ch]=mix(read(0),read(1520),b-iy)
   }
   bits.data[4*(x+y*256)+3]=255
  }
  // Keep the camera body on the table instead of printing it on the leaf.
  if(side===0)for(let j=0;j<256;j++)for(let k=220;k<256;k++){
   if(k<236+Math.max(0,45-j)*.39)continue
   const at=(k*256+j)*4,sample=((216-k%8)*256+4+j%13)*4
   for(let ch=0;ch<3;ch++)bits.data[at+ch]=bits.data[sample+ch]
  }
  g.putImageData(bits,0,0)
  const alt=layer(256,256);alt.drawImage(g.canvas,0,0)
  // Alternate spread uses the same stock and different illustrated memories.
  if(side){alt.translate(256,0);alt.scale(-1,1)}
  for(let j=0;j<2;j++){
   const art=panels[(j+side*2)%3].art
   const x=side?30:26,y=(side?30:20)+j*107
   alt.save();alt.beginPath();alt.roundRect(x,y,194,88,5);alt.clip()
   if(side&&j===1){alt.drawImage(img,24,621,610,280,x,y,194,88);alt.restore();continue}
   alt.translate(x+93,y+42);alt.scale(1,.73)
   alt.rotate([-.258,-.297,.31][(j+side*2)%3])
   alt.drawImage(art,-195,-145);alt.restore()
  }
  album.push([g,alt].map(ctx=>ctx.getImageData(0,0,256,256).data))
 }
}
// Draw the entire book in one buffer. Shared triangles write opaque pixels
// on the same grid so subpixel coverage cannot leave hairline seams.
const bookScale=2,bookSurface=layer(370*bookScale,320*bookScale)
let bookPixels
function texelMap(p,q,r,sx,sy,dx,dy,tex,light){
 const ax=p[0],ay=p[1],ux=q[0]-ax,uy=q[1]-ay,vx=r[0]-ax,vy=r[1]-ay
 const det=ux*vy-uy*vx
 if(Math.abs(det)<.0001)return
 const lo=Math.max(0,Math.floor(Math.min(ay,q[1],r[1])))
 const hi=Math.min(bookPixels.height,Math.ceil(Math.max(ay,q[1],r[1])))
 const out=bookPixels.data
 for(let y=lo;y<hi;y++){
  const py=y+.5-ay
  let min=Infinity,max=-Infinity
  for(let n=0;n<3;n++){
   const a=n===0?p:n===1?q:r,b=n===0?q:n===1?r:p
   if((a[1]>y+.5)===(b[1]>y+.5))continue
   const x=a[0]+(b[0]-a[0])*(y+.5-a[1])/(b[1]-a[1])
   min=Math.min(x,min);max=Math.max(x,max)
  }
  const end=Math.min(bookPixels.width,Math.ceil(max-.5))
  for(let x=Math.max(0,Math.ceil(min-.5));x<end;x++){
   const px=x+.5-ax
   const a=clamp(sx+dx*(px*vy-py*vx)/det,0,254.99)
   const b=clamp(sy+dy*(py*ux-px*uy)/det,0,254.99)
   const ix=a|0,iy=b|0,j=(iy*256+ix)*4,k=(y*bookPixels.width+x)*4
   for(let ch=0;ch<3;ch++){
    const n=j+ch
    out[k+ch]=light*mix(mix(tex[n],tex[n+4],a-ix),mix(tex[n+1024],tex[n+1028],a-ix),b-iy)
   }
   out[k+3]=255
  }
 }
}
function leafMap(at,side,version,turn=false,angle=0){
 const count=turn?36:8
 function screen(u,v){
  const [x,y]=at(u,v)
  return [(x-850)*bookScale,(y-208)*bookScale]
 }
 for(let i=0;i<count;i++){
  const u=i/count,v=(i+1)/count
  const a=screen(u,0),b=screen(v,0),d=screen(u,1),e=screen(v,1)
  const left=turn?((b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0])<0):side
  const tex=album[+left][turn&&left?1-version:version]
  const lit=turn?1-Math.sin(angle)*(.06+.15*(1-u)**2):1
  texelMap(a,b,d,u*255,0,255/count,255,tex,lit)
  texelMap(e,d,b,v*255,255,-255/count,-255,tex,lit)
 }
}
function flushBook(){
 bookSurface.putImageData(bookPixels,0,0)
 c.drawImage(bookSurface.canvas,850,208,370,320)
 bookPixels.data.fill(0)
}

function turnLeaf(t){
 if(!bookPixels)bookPixels=bookSurface.createImageData(740,640)
 if(!album.length)makeAlbum()
 const cycle=t/3.15,face=Math.floor(cycle)%2
 const f=smooth((cycle%1-.09)/.68)
 if(!face&&f===0||face&&f===1)return
 c.save()
 // The camera sits in front of the album. Never turn paper over its lens or strap.
 c.clip(new Path2D('M843 270H1218V465L1180 480L1116 463L1083 467L1071 493L1054 512L858 543Z'))
 const angle=f*Math.PI
 function point(u,v){
  const a=angle+.43*Math.sin(angle)*u*(.72+.28*v)
  const across=Math.cos(a)*u,height=Math.sin(a)*u
  const [x,y]=bookPoint(across<0?1:0,Math.abs(across),v)
  return [x-9*height,y-height*(65-23*v)]
 }
 if((face&&f!==1)||(!face&&f===1))leafMap((u,v)=>bookPoint(1,u,v),1,1)
 if((!face&&f!==0)||(face&&f===0))leafMap((u,v)=>bookPoint(0,u,v),0,1)
 flushBook()
 if(f===0||f===1){c.restore();return}
 const outline=new Path2D()
 for(let j=0;j<=24;j++)outline.lineTo(...point(j/24,0))
 for(let j=24;j>=0;j--)outline.lineTo(...point(j/24,1))
 outline.closePath()
 c.save();shadow(13*Math.sin(angle),7*Math.sin(angle),.52);c.fillStyle='#e9c892';c.fill(outline);c.restore()
 leafMap(point,0,face,true,angle)
 flushBook()
 c.strokeStyle='#704e33';c.lineWidth=1;c.stroke(outline)
 c.restore()
}
// Repair just the original hand strokes once on the paper texture.
// Preserve the numerals, patina, highlights, thread and both watch cases.
const dials=[
 {x:1374,y:379,dir:1,ends:[[1346,362],[1392,353]]},
 {x:1468,y:478,dir:-1,ends:[[1456,454],[1500,467],[1442,503]]}
]
function clearHands(g,cx,cy){
 for(const {x,y,ends} of dials){
  const ix=215-cx+x-40,iy=310-cy+y-40
  const pixels=g.getImageData(ix,iy,81,81),d=pixels.data,src=d.slice()
  for(let v=-38;v<=38;v++)for(let u=-38;u<=38;u++){
   for(const [ex,ey] of ends){
    const len=Math.hypot(ex-x,ey-y),a=(ex-x)/len,b=(ey-y)/len
    const along=u*a+v*b,perp=v*a-u*b
    if(along< -5||along>len+1||Math.abs(perp)>5)continue
    const k=4*(u+40+(v+40)*81)
    const sample=offset=>4*(Math.round(a*along-b*offset)+40+(Math.round(b*along+a*offset)+40)*81)
    const left=sample(-6),right=sample(6)
    for(let j=0;j<3;j++){
     const value=mix(src[left+j],src[right+j],(perp+6)/12)
     if(src[k+1]<value-9||Math.hypot(u,v)<5)d[k+j]=value+noise(u,v)*8-4
    }
   }
  }
  g.putImageData(pixels,ix,iy)
 }
}
function watches(t){
 for(const {x,y,dir,ends} of dials){
  c.save();c.translate(x,y)
  // Tilt the hand plane to follow the foreshortening of each painted dial.
  if(dir<0)c.transform(1,-.09,-.14,1,0,0)
  else c.transform(1,0,.045,1,0,0)
  ends.forEach(([ex,ey],j)=>{
   c.save()
   const speed=[.113,1.36,2.72][j]
   c.rotate(Math.atan2(ey-y,ex-x)+dir*t*speed)
   const size=j===0?26:j===1?32:36
   c.lineCap='round'
   path('M-4 0H'+size,j===2?'#743521':'#352518',j===2?1:1.65)
   if(j!==2){
    c.lineWidth=1.15;oval(size*.66,0,3.2,1.85,'#322417',false)
    path('M'+(size-5)+' -1.5L'+size+' 0L'+(size-5)+' 1.5Z','#332315',0,true)
   }
   c.restore()
  })
  oval(0,0,3.9,3.9,'#281d12');oval(-.5,-.5,1.95,1.95,'#be9253');oval(-1,-1,.69,.69,'#ffedb7')
  c.restore()
 }
}



