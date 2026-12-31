// Two damped bodies. Pointer input changes their rest positions and a release
// leaves their velocities intact, so each object settles from its current pose.
(() => {
  const stage = document.querySelector('.stage')
  const finder = document.querySelector('.finder')
  const paper = document.querySelector('.paper-shadow')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n))
  const body = el => ({
    el, p: Array(6).fill(0), v: Array(6).fill(0), goal: Array(6).fill(0)
  })
  const camera = body(finder), print = body(paper)
  let frame = 0, last = 0, drag = null

  function render(b) {
    const s = b.el.style, [x,y,z,rx,ry,rz] = b.p
    for (const [key, value] of Object.entries({mx:x+'px',my:y+'px',mz:z+'px',
      rx:rx+'deg',ry:ry+'deg',rz:rz+'deg',sx:(-ry*.55)+'px',
      sy:(18+rx*.45)+'px',blur:(35+z*.2)+'px'})) s.setProperty('--'+key,value)
    if (b === camera) {
      s.setProperty('--light-x', (35+ry*2)+'%')
      s.setProperty('--light-y', (20-rx*2)+'%')
      s.setProperty('--light', String(Math.min(1, (Math.abs(rx)+Math.abs(ry))*.09)))
    }
  }
  function wake() {
    if (!frame && !reduced.matches && !document.hidden) {
      last = 0
      frame = requestAnimationFrame(step)
    }
  }
  function step(now) {
    const dt = last ? Math.min((now-last)/1000, .04) : 1/120
    last = now
    const steps = Math.max(1, Math.ceil(dt*120)), h = dt/steps
    let moving = false
    for (let j=0;j<steps;j++) {
      for (let i=0;i<6;i++) {
        // The paper follows the camera with its own mass and a slight delay.
        print.goal[i] = camera.p[i] * (i < 3 ? -.22 : -.48)
        for (const b of [camera, print]) {
          const stiffness = b === camera ? 115 : 75
          const damping = b === camera ? 15 : 11
          b.v[i] += (stiffness*(b.goal[i]-b.p[i])-damping*b.v[i])*h
          b.p[i] += b.v[i]*h
        }
      }
    }
    for (const b of [camera,print]) {
      for (let i=0;i<6;i++) {
        if (Math.abs(b.p[i]-b.goal[i]) > .012 || Math.abs(b.v[i]) > .025) moving = true
      }
      render(b)
    }
    if (moving) frame = requestAnimationFrame(step)
    else { frame = 0; last = 0 }
  }
  function aim(x,y,strength=1) {
    camera.goal = [x*14*strength,y*11*strength,3*strength,
      -y*8*strength,x*10*strength,x*1.7*strength]
    wake()
  }
  function rest() { camera.goal.fill(0); wake() }
  function steady() {
    drag = null
    finder.classList.remove('dragging')
    rest()
  }
  stage.addEventListener('pointermove', e => {
    if (reduced.matches || finder.classList.contains('camera-on')) return
    if (drag && e.pointerId === drag.id) {
      aim(clamp((e.clientX-drag.x)/90,-1,1),clamp((e.clientY-drag.y)/90,-1,1))
      return
    }
    if (e.pointerType !== 'mouse') return
    const r = stage.getBoundingClientRect()
    aim(clamp((e.clientX-r.left)/r.width*2-1,-1,1),
      clamp((e.clientY-r.top)/r.height*2-1,-1,1), .42)
  })
  finder.addEventListener('pointerdown', e => {
    if (reduced.matches || finder.classList.contains('camera-on') || e.button !== 0) return
    drag = {id:e.pointerId,x:e.clientX,y:e.clientY}
    finder.setPointerCapture(e.pointerId)
    finder.classList.add('dragging')
  })
  function release(e) {
    if (drag && e.pointerId === drag.id) {
      drag = null; finder.classList.remove('dragging'); rest()
    }
  }
  finder.addEventListener('pointerup',release)
  finder.addEventListener('pointercancel',release)
  finder.addEventListener('lostpointercapture',release)
  stage.addEventListener('pointerleave', () => { if (!drag) rest() })
  finder.addEventListener('keydown', e => {
    if (reduced.matches || finder.classList.contains('camera-on')) return
    const directions = {ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}
    if (directions[e.key]) { e.preventDefault(); aim(...directions[e.key]) }
  })
  finder.addEventListener('keyup',rest)
  finder.addEventListener('blur',rest)
  addEventListener('booth:steady',steady)
  addEventListener('booth:expose', () => {
    if (!reduced.matches) { print.v[2] += 25; print.v[5] -= 5; wake() }
  })
  function reset() {
    cancelAnimationFrame(frame); frame = 0; last = 0; drag = null
    finder.classList.remove('dragging')
    for (const b of [camera,print]) {
      b.p.fill(0); b.v.fill(0); b.goal.fill(0); render(b)
    }
  }
  reduced.addEventListener('change',reset)
  document.addEventListener('visibilitychange',reset)
  addEventListener('resize',reset)
})()
