(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const launch = document.querySelector('.book-launch')
  const back = document.querySelector('.reader-top .back')
  const volume = document.querySelector('.open-volume')
  const cover = document.querySelector('.reader-cover')
  let animations = [], leaving = false, destination = ''
  const ease = 'cubic-bezier(.22,1,.36,1)'

  function cancelAnimations() {
    for (const animation of animations) animation.cancel()
    animations = []
  }

  function reset() {
    cancelAnimations()
    leaving = false
    destination = ''
  }

  addEventListener('pageshow', event => { if (event.persisted) reset() })
  reduced.addEventListener('change', () => {
    if (!reduced.matches) return
    cancelAnimations()
    if (leaving && destination) location.assign(destination)
    else if (cover) cover.hidden = true
  })

  if (volume && cover) {
    try {
      if (!reduced.matches && sessionStorage.getItem('project-k-book-opening') === '1') {
        sessionStorage.removeItem('project-k-book-opening')
        cover.hidden = false
        const zoom = volume.animate([
          {transform:'scale(.86) translateY(20px)',opacity:.7},
          {transform:'scale(1.025)',opacity:1,offset:.74},
          {transform:'scale(1)',opacity:1}
        ], {duration:700,easing:'cubic-bezier(.22,.75,.25,1)'})
        const hinge = cover.animate([
          {transform:'rotateY(0deg)',opacity:1},
          {transform:'rotateY(-90deg)',opacity:.48,offset:.78},
          {transform:'rotateY(-103deg)',opacity:0}
        ], {duration:760,easing:'cubic-bezier(.3,.02,.18,1)',fill:'both'})
        animations = [zoom, hinge]
        Promise.all([zoom.finished, hinge.finished]).then(() => {
          if (!reduced.matches && animations.includes(hinge)) cover.hidden = true
          animations = animations.filter(animation => animation !== zoom && animation !== hinge)
        }).catch(() => {})
      } else {
        cover.hidden = true
      }
    } catch {
      cover.hidden = true
    }
  }

  async function navigate(event, link, element, opening) {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || reduced.matches || !element?.animate) return
    event.preventDefault()
    if (leaving) return
    leaving = true
    destination = link.href
    cancelAnimations()

    let transitions
    if (opening) {
      const rect = element.getBoundingClientRect()
      const x = (innerWidth / 2 - rect.left - rect.width / 2) * .35
      const y = (innerHeight / 2 - rect.top - rect.height / 2) * .35
      const motion = element.animate([
        {transform:'rotate(-8deg) scale(1)',opacity:1},
        {transform:'translate(' + x + 'px,' + y + 'px) rotate(0deg) scale(1.45)',opacity:.2}
      ], {duration:460,easing:ease,fill:'forwards'})
      animations = [motion]
      transitions = [motion.finished]
    } else if (volume && cover) {
      cover.hidden = false
      const hinge = cover.animate([
        {transform:'rotateY(-103deg)',opacity:0},
        {transform:'rotateY(0deg)',opacity:1}
      ], {duration:520,easing:'cubic-bezier(.32,.02,.18,1)',fill:'forwards'})
      const zoom = volume.animate([
        {transform:'scale(1)',opacity:1},
        {transform:'scale(.84) translateY(18px)',opacity:.35}
      ], {duration:560,easing:ease,fill:'forwards'})
      animations = [hinge, zoom]
      transitions = [hinge.finished, zoom.finished]
    } else {
      location.assign(link.href)
      return
    }

    try {
      await Promise.all(transitions)
    } catch {
      if (reduced.matches) location.assign(link.href)
      else reset()
      return
    }
    if (opening) {
      try { sessionStorage.setItem('project-k-book-opening', '1') } catch {}
    }
    location.assign(link.href)
  }

  launch?.addEventListener('click', event => navigate(event, launch, launch.querySelector('.mini-volume'), true))
  back?.addEventListener('click', event => navigate(event, back, volume, false))
})()
