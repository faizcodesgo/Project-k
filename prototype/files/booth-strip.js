(()=>{
  async function decode(blob){
    if(typeof createImageBitmap==='function')return createImageBitmap(blob)
    const url=URL.createObjectURL(blob)
    try{
      const img=new Image();img.src=url;await img.decode();return img
    }finally{URL.revokeObjectURL(url)}
  }
  window.renderProjectKPhotoStrip=async function(blobs){
    if(blobs.length!==8)throw new Error('A completed strip needs eight photos.')
    const images=await Promise.all(blobs.map(decode))
    try{
      const canvas=document.createElement('canvas')
      const margin=30,gap=14,w=400,h=480
      canvas.width=margin*2+w*2+gap
      canvas.height=margin*2+h*4+gap*3+54
      const ctx=canvas.getContext('2d')
      ctx.fillStyle='#f4e9d8';ctx.fillRect(0,0,canvas.width,canvas.height)
      ctx.fillStyle='#30221f';ctx.fillRect(12,12,canvas.width-24,canvas.height-24)
      for(let i=0;i<8;i++){
        const img=images[i],x=margin+(i%2)*(w+gap),y=margin+Math.floor(i/2)*(h+gap)
        const iw=img.width||img.naturalWidth,ih=img.height||img.naturalHeight
        const scale=Math.max(w/iw,h/ih),sw=w/scale,sh=h/scale
        ctx.drawImage(img,(iw-sw)/2,(ih-sh)/2,sw,sh,x,y,w,h)
      }
      ctx.fillStyle='#f4e9d8';ctx.font='italic 25px Georgia';ctx.textAlign='center'
      ctx.fillText('Project K · Photo Booth',canvas.width/2,canvas.height-27)
      return await new Promise((resolve,reject)=>canvas.toBlob(
        blob=>blob?resolve(blob):reject(new Error('The strip could not be rendered.')),'image/png'))
    }finally{images.forEach(img=>img.close?.())}
  }
})()
