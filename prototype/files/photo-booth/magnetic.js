(() => {
  const selector = '.album-booth, .top .back, .reader-top .back, .top .sound, .actions .primary, .actions .secondary, .retake, .book-launch, .turn-controls button'
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const items = new Map()
  let pointer = null, pressed = null, frame = 0, last = 0
  function attach(el) {
    if (!items.has(el)) {
      const c = getComputedStyle(el)
      el.style.setProperty('--mag-bg',c.backgroundColor)
      el.style.setProperty('--mag-border',c.borderTopWidth+' '+c.borderTopStyle+' '+c.borderTopColor)
      el.style.setProperty('--mag-radius',c.borderRadius)
      el.style.setProperty('--mag-shadow',c.boxShadow)
      items.set(el,{x:0,y:0,s:1,vx:0,vy:0,vs:0,tx:0,ty:0,ts:1})
      el.classList.add('magnetic')
    }
    if (!el.querySelector(':scope > .magnetic-face')) {
      const face=document.createElement('span')
      face.className='magnetic-face'
      face.append(...el.childNodes)
      el.append(face)
    }
  }
  function scan() {
    document.querySelectorAll(selector).forEach(attach)
    for (const el of items.keys()) if (!el.isConnected) items.delete(el)
  }
  function wake() {
    if (!frame && !document.hidden) { last=0; frame=requestAnimationFrame(step) }
  }
  function step(now) {
    const dt=last ? Math.min(.04,(now-last)/1000) : 1/60
    last=now
    let moving=false, nearest=null, distance=Infinity
    if (pointer && !reduced.matches) for (const [el] of items) {
      if (el.disabled || el.hidden || el.closest('[inert]') || !el.getClientRects().length) continue
      const r=el.getBoundingClientRect(), dx=pointer.x-r.left-r.width/2, dy=pointer.y-r.top-r.height/2
      const d=Math.hypot(Math.max(0,Math.abs(dx)-r.width/2),Math.max(0,Math.abs(dy)-r.height/2))
      if (d<48 && d<distance) { nearest=el; distance=d }
    }
    for (const [el,b] of items) {
      const near=el===nearest
      el.classList.toggle('is-near',near)
      b.tx=b.ty=0; b.ts=pressed===el ? .94 : 1
      if (near) {
        const r=el.getBoundingClientRect(), dx=pointer.x-r.left-r.width/2, dy=pointer.y-r.top-r.height/2
        const pull=(1-distance/48)**2
        b.tx=Math.max(-10,Math.min(10,dx*.26*pull))
        b.ty=Math.max(-7,Math.min(7,dy*.24*pull))
      }
      if (reduced.matches) { b.x=b.y=b.vx=b.vy=b.vs=0; b.s=1 }
      else {
        const count=Math.max(1,Math.ceil(dt*120)), h=dt/count
        for (let i=0;i<count;i++) {
          b.vx+=(190*(b.tx-b.x)-21*b.vx)*h
          b.vy+=(190*(b.ty-b.y)-21*b.vy)*h
          b.vs+=(190*(b.ts-b.s)-21*b.vs)*h
          b.x+=b.vx*h; b.y+=b.vy*h; b.s+=b.vs*h
        }
      }
      el.style.setProperty('--mag-x',b.x+'px')
      el.style.setProperty('--mag-y',b.y+'px')
      el.style.setProperty('--mag-scale',b.s)
      if (Math.abs(b.tx-b.x)+Math.abs(b.ty-b.y)+Math.abs(b.ts-b.s)+
        Math.abs(b.vx)+Math.abs(b.vy)+Math.abs(b.vs)>.025) moving=true
    }
    if (moving) frame=requestAnimationFrame(step)
    else { frame=0; last=0 }
  }
  function reset() { pointer=null; pressed=null; wake() }
  addEventListener('pointermove',e=>{
    if (e.pointerType==='mouse' && !reduced.matches) { pointer={x:e.clientX,y:e.clientY}; wake() }
  },{passive:true})
  addEventListener('pointerdown',e=>{
    pressed=e.target.closest('.magnetic')
    if (e.pointerType!=='mouse') pointer=null
    wake()
  },{passive:true})
  addEventListener('pointerup',()=>{pressed=null;wake()})
  addEventListener('pointercancel',reset)
  document.documentElement.addEventListener('pointerleave',reset)
  addEventListener('blur',reset)
  addEventListener('scroll',reset,{passive:true})
  addEventListener('resize',reset)
  document.addEventListener('visibilitychange',reset)
  reduced.addEventListener('change',reset)
  scan()
  new MutationObserver(scan).observe(document.body,{childList:true,subtree:true})
})()
