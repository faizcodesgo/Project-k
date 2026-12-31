(() => {
  const $ = s => document.querySelector(s)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const trail=$('.turtle-trail'), walker=$('.turtle-walk')
  let x=0, direction=1, last=0, pause=0, walking=false, visible=false, turtleFrame=0
  function turtleStep(now) {
    turtleFrame=0
    if (!walking || reduced.matches || document.hidden) { last=0; return }
    const dt=last?Math.min(.05,(now-last)/1000):0; last=now
    const limit=Math.max(0,trail.clientWidth-walker.offsetWidth)
    if (pause>0) pause-=dt
    else {
      x+=direction*13*dt
      if (x>=limit || x<=0) {
        x=Math.max(0,Math.min(limit,x)); direction*=-1; pause=1.25
      }
    }
    walker.style.transform='translateX('+x+'px) scaleX('+direction+')'
    walker.classList.toggle('resting',pause>0)
    turtleFrame=requestAnimationFrame(turtleStep)
  }
  function updateWalker() {
    walking=visible && !reduced.matches && !document.hidden
    cancelAnimationFrame(turtleFrame); turtleFrame=0; last=0
    if (walking) turtleFrame=requestAnimationFrame(turtleStep)
  }
  const observer=new IntersectionObserver(entries=>{
    visible=entries[0].isIntersecting; updateWalker()
  })
  observer.observe(trail)
  reduced.addEventListener('change',updateWalker)
  document.addEventListener('visibilitychange',updateWalker)
  addEventListener('resize',()=>{x=Math.min(x,Math.max(0,trail.clientWidth-walker.offsetWidth))})


})()
