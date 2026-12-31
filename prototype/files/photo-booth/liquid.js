(() => {
  const ns = 'http://www.w3.org/2000/svg'
  const assetBase = new URL('.', document.currentScript.src)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const clamp = n => Math.max(0, Math.min(1,n))
  // Closed Catmull Rom curves keep the liquid edge smooth at every sample.
  function curve(points) {
    const n = points.length
    let d = 'M' + points[0].join(' ')
    for (let i=0;i<n;i++) {
      const a=points[(i+n-1)%n], b=points[i], c=points[(i+1)%n], e=points[(i+2)%n]
      d += 'C'+[b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,
        c[0]-(e[0]-b[0])/6,c[1]-(e[1]-b[1])/6,...c].join(' ')
    }
    return d+'Z'
  }
  function blob(cx,cy,r,phase,amount) {
    return curve(Array.from({length:24},(_,i) => {
      const a=i*Math.PI/12
      const radius=r*(1+amount*(.57*Math.sin(3*a+phase)+.29*Math.cos(5*a-phase*.7)+.14*Math.sin(7*a+phase)))
      return [cx+Math.cos(a)*radius,cy+Math.sin(a)*radius]
    }))
  }
  let curtain=null, frame=0, finish=null, settleActive=null, sequence=0
  function cancelTransition() {
    const cancelledId=sequence++
    cancelAnimationFrame(frame);frame=0
    curtain?.remove();curtain=null
    const resolve=finish;finish=null;settleActive=null
    resolve?.({completed:false,id:cancelledId})
  }
  function animate(open, duration=500) {
    cancelTransition()
    const id=sequence
    if (reduced.matches) return Promise.resolve({completed:true,id})
    const w=innerWidth,h=innerHeight,cx=w*.5,cy=h*.5,max=Math.hypot(w,h)*.75
    curtain=document.createElement('div')
    curtain.className='liquid-curtain'
    curtain.setAttribute('aria-hidden','true')
    const paper=new URL('lobby-paper.webp',assetBase).href
    curtain.innerHTML=`<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
      <defs><mask id="liquid-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}">
        <rect width="${w}" height="${h}" fill="white"/>
        <path class="aperture" fill="black"/>
        <g class="drops" fill="black"><circle/><circle/><circle/></g>
      </mask></defs>
      <g mask="url(#liquid-mask)">
        <rect width="${w}" height="${h}" fill="#f5e6cf"/>
        <image href="${paper}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>
      </g>
      <path class="rim" fill="none" stroke="#ed5d26" stroke-width="3" opacity=".85"/>
    </svg>`
    document.body.append(curtain)
    const aperture=curtain.querySelector('.aperture'),rim=curtain.querySelector('.rim')
    const drops=[...curtain.querySelectorAll('.drops circle')]
    return new Promise(resolve => {
      finish=resolve
      const complete=(keepCurtain=false)=>{
        if(id!==sequence)return
        cancelAnimationFrame(frame);frame=0
        if(!keepCurtain){curtain?.remove();curtain=null}
        finish=null;settleActive=null
        resolve({completed:true,id})
      }
      settleActive=()=>complete(!open)
      const start=performance.now()
      function tick(now) {
        const t=clamp((now-start)/duration)
        const eased=t*t*(3-2*t), progress=open?eased:1-eased
        const r=Math.max(.01,max*progress)
        const d=blob(cx,cy,r,t*3.8, .15*Math.sin(Math.PI*t))
        aperture.setAttribute('d',d);rim.setAttribute('d',d)
        rim.setAttribute('opacity',String(.85*Math.sin(Math.PI*t)))
        drops.forEach((el,i) => {
          const a=1.1+i*2.15+t*.3, dr=r*(1.12+i*.055)
          el.setAttribute('cx',cx+Math.cos(a)*dr)
          el.setAttribute('cy',cy+Math.sin(a)*dr)
          el.setAttribute('r',Math.max(0,r*(.022+i*.008)*Math.sin(Math.PI*t)))
        })
        if (t<1) frame=requestAnimationFrame(tick)
        else complete(!open)
      }
      frame=requestAnimationFrame(tick)
    })
  }
  window.ProjectKBoothIris={
    enter:()=>animate(true),
    leave:url=>animate(false).then(result=>{
      if(result.completed&&result.id===sequence)location.assign(url)
    })
  }
  addEventListener('pageshow',e=>{if(e.persisted){cancelTransition();animate(true)}})
  reduced.addEventListener('change',()=>{if(reduced.matches)settleActive?.()})

  let energy=0, phase=0, aimX=0, aimY=0, liquidFrame=0, last=0
  function ripple() {
    if (!liquidFrame && !reduced.matches) liquidFrame=requestAnimationFrame(flow)
  }
  function flow(now) {
    const dt=last?Math.min(.04,(now-last)/1000):1/60
    last=now;phase+=dt*3;energy*=Math.exp(-2.5*dt)
    const surface=document.querySelector('.liquid-surface')
    if(surface) surface.setAttribute('d',blob(120+aimX*energy*3,120+aimY*energy*3,
      81,phase,.025+Math.min(.14,energy*.075)))
    if(energy>.015) liquidFrame=requestAnimationFrame(flow)
    else { liquidFrame=0;last=0 }
  }
  document.addEventListener('pointermove',e=>{
    const screen=e.target.closest?.('.finder-screen')
    if(!screen || reduced.matches) return
    const r=screen.getBoundingClientRect()
    aimX=(e.clientX-r.left)/r.width*2-1;aimY=(e.clientY-r.top)/r.height*2-1
    energy=Math.max(energy,.8);ripple()
  })
  addEventListener('booth:expose',()=>{
    if(reduced.matches) return
    energy=2; ripple()
    const screen=document.querySelector('.finder-screen')
    if(!screen) return
    screen.querySelector('.liquid-exposure')?.remove()
    const svg=document.createElementNS(ns,'svg')
    svg.classList.add('liquid-exposure');svg.setAttribute('viewBox','0 0 240 240')
    svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true')
    const path=document.createElementNS(ns,'path')
    path.setAttribute('fill','#e8d8b9');path.setAttribute('stroke','#8fa8ae')
    svg.append(path);screen.append(svg)
    const start=performance.now()
    function flash(now) {
      const t=clamp((now-start)/520)
      path.setAttribute('d',blob(120,120,185*Math.sin(t*Math.PI/2),t*4,.22*(1-t)))
      svg.style.opacity=String(.8*(1-t))
      if(t<1 && svg.isConnected) requestAnimationFrame(flash)
      else svg.remove()
    }
    requestAnimationFrame(flash)
  })
})()
