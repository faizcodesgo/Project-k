(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const canvas = document.createElement('canvas')
  canvas.className = 'lobby-rain'
  canvas.setAttribute('aria-hidden', 'true')
  document.body.prepend(canvas)
  const g = canvas.getContext('2d', {alpha:true})
  let mobile = matchMedia('(max-width:700px)').matches
  let width = mobile ? 885 : 1672
  let height = mobile ? 1380 : 941
  let clock = 0, last = 0, frame = 0

  const noise = (x,y) => {
    const a = Math.sin(x*41.173+y*87.71)*43758.545
    return a-Math.floor(a)
  }
  const wind = t => Math.sin(t*1.76)+.45*Math.sin(t*3.37+1.8)

  function resize() {
    mobile = matchMedia('(max-width:700px)').matches
    width = mobile ? 885 : 1672
    height = mobile ? 1380 : 941
    const ratio = Math.min(2, devicePixelRatio || 1)
    canvas.width = Math.max(1, Math.round(innerWidth*ratio))
    canvas.height = Math.max(1, Math.round(innerHeight*ratio))
    g.setTransform(ratio*innerWidth/width,0,0,ratio*innerHeight/height,0,0)
    last = 0
  }

  function paint(now) {
    frame = 0
    if (reduced.matches || document.hidden) { last = 0; return }
    const dt = last ? Math.min(.05,(now-last)/1000) : 1/60
    last = now
    clock += dt
    g.clearRect(0,0,width,height)
    g.save()
    for (let n=0;n<3;n++) {
      g.lineWidth=.8+n*.42
      g.strokeStyle=['#587a9055','#718ba34a','#fff9edaa'][n]
      g.beginPath()
      for (let i=0;i<220-n*48;i++) {
        const j=i+n*300, speed=390+n*290+noise(j,3)*180
        const y=(noise(j,7)*(height+70)+clock*speed)%(height+70)-35
        const x=(noise(j,12)*width-y*.42+width+12*wind(clock+j*.01))%width
        const length=7+n*9+noise(j,4)*11
        g.moveTo(x,y);g.lineTo(x-.42*length,y+length)
      }
      g.stroke()
    }
    g.restore()
    frame=requestAnimationFrame(paint)
  }

  function run() {
    cancelAnimationFrame(frame);frame=0;last=0
    g.clearRect(0,0,width,height)
    if (!reduced.matches && !document.hidden) frame=requestAnimationFrame(paint)
  }
  resize();run()
  addEventListener('resize',()=>{resize();run()},{passive:true})
  document.addEventListener('visibilitychange',run)
  reduced.addEventListener('change',run)
})()
