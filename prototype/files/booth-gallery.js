(()=>{
  const entry=document.querySelector('#album .album-booth')
  if(!entry)return
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  entry.addEventListener('click',e=>{
    if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||reduced.matches)return
    e.preventDefault()
    if(entry.dataset.transitioning==='true')return
    entry.dataset.transitioning='true'
    entry.classList.add('firing')
    setTimeout(()=>window.ProjectKBoothIris.leave(entry.href),100)
  })
  addEventListener('pageshow',()=>{
    entry.classList.remove('firing')
    delete entry.dataset.transitioning
  })
  if(new URLSearchParams(location.search).get('return')==='album'){
    const restore=()=>{
      document.querySelector('#album').scrollIntoView({behavior:'instant',block:'start'})
      window.ProjectKBoothIris?.enter()
    }
    if(document.readyState==='complete')restore()
    else addEventListener('load',restore,{once:true})
  }
  const service=window.projectKPhotoBooth
  if(!service)return
  const stripId=new URLSearchParams(location.search).get('strip')
  if(stripId){
    service.snapshot(stripId).then(async session=>{
      if(session.status!=='complete')return
      const blob=await service.image(session.id+'/strip.png')
      const url=URL.createObjectURL(blob),dialog=document.createElement('dialog')
      dialog.className='booth-return-dialog'
      const heading=document.createElement('h3');heading.textContent='Added to your memories'
      const img=document.createElement('img');img.src=url;img.alt='Your completed photo strip'
      const close=document.createElement('button');close.textContent='Back to the gallery'
      close.onclick=()=>dialog.close()
      dialog.append(heading,img,close);document.body.append(dialog)
      dialog.addEventListener('close',()=>{URL.revokeObjectURL(url);dialog.remove()},{once:true})
      dialog.showModal()
      const clean=new URL(location.href);clean.searchParams.delete('strip');history.replaceState(null,'',clean)
    }).catch(()=>{})
  }
  service.gallery().then(sessions=>{
    const album=document.querySelector('#album article')
    if(!sessions.length)return
    const area=document.createElement('div');area.className='booth-gallery'
    const title=document.createElement('h3');title.textContent='Photo Booth memories';area.append(title)
    for(const [i,session] of sessions.entries()){
      const link=document.createElement('a')
      link.href='memory-book.html?strip='+encodeURIComponent(session.id)
      const strip=document.createElement('div');strip.className='booth-mini-strip'
      const people=[...session.participants].sort((a,b)=>a.side-b.side)
      for(let slot=0;slot<4;slot++)for(const person of people){
        const photo=session.uploads.find(u=>u.participant_id===person.participant_id&&u.slot===slot)
        if(!photo)continue
        const img=document.createElement('img');img.alt='Pose '+(slot+1);strip.append(img)
        service.image(photo.object_path).then(blob=>{
          if(!img.isConnected)return
          const url=URL.createObjectURL(blob);img.src=url
          addEventListener('pagehide',()=>URL.revokeObjectURL(url),{once:true})
        }).catch(()=>{})
      }
      link.append(strip,document.createTextNode('Open completed photo strip '+(i+1)+' →'))
      area.append(link)
    }
    album.append(area)
  }).catch(()=>{})
})()
