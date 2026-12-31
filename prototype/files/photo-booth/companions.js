(() => {
  const $ = s => document.querySelector(s)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const cat = $('.cat-companion')
  cat.append($('#cat-art').content.cloneNode(true))
  const pupils = cat.querySelector('.cat-pupils')
  let targetX=0, targetY=0, eyeX=0, eyeY=0, eyeFrame=0, blinkTimer=0, blinkEnd=0
  function moveEyes() {
    if (reduced.matches || document.hidden) { eyeFrame=0; return }
    eyeX += (targetX-eyeX)*.24; eyeY += (targetY-eyeY)*.24
    pupils.setAttribute('transform','translate('+Math.round(eyeX*2)/2+' '+Math.round(eyeY*2)/2+')')
    if (Math.abs(targetX-eyeX)+Math.abs(targetY-eyeY)>.08) eyeFrame=requestAnimationFrame(moveEyes)
    else eyeFrame=0
  }
  function gaze(x,y) {
    if (reduced.matches) return
    targetX=x; targetY=y
    if (!eyeFrame) eyeFrame=requestAnimationFrame(moveEyes)
  }
  addEventListener('pointermove',e=>{
    const r=cat.getBoundingClientRect()
    const dx=e.clientX-r.left-r.width*.45, dy=e.clientY-r.top-r.height*.45
    const length=Math.max(100,Math.hypot(dx,dy))
    gaze(1.15*dx/length,.75*dy/length)
  },{passive:true})
  document.documentElement.addEventListener('pointerleave',()=>gaze(0,0))
  function blink() {
    clearTimeout(blinkTimer)
    if (reduced.matches || document.hidden) return
    blinkTimer=setTimeout(()=>{
      cat.classList.add('blinking')
      blinkEnd=setTimeout(()=>{cat.classList.remove('blinking');blink()},140)
    },2200+Math.random()*4200)
  }
  function resetCat() {
    clearTimeout(blinkTimer); clearTimeout(blinkEnd); cat.classList.remove('blinking')
    cancelAnimationFrame(eyeFrame); eyeFrame=0
    if (reduced.matches || document.hidden) {
      targetX=targetY=eyeX=eyeY=0; pupils.removeAttribute('transform')
    } else blink()
  }
  reduced.addEventListener('change',resetCat)
  document.addEventListener('visibilitychange',resetCat)
  blink()


})()
