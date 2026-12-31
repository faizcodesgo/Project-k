(() => {
  const $ = s => document.querySelector(s)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const narrow = matchMedia('(max-width: 720px)')
  const volume = $('#volume'), left = $('#left-leaf'), right = $('#right-leaf')
  const previous = $('#previous'), next = $('#next'), controls = $('.turn-controls')
  const urls = new Map()
  let service = window.projectKPhotoBooth || null
  let entries = [], current = 0, request = 0, animation = null, sheet = null, queued = 0
  let selectedId = new URLSearchParams(location.search).get('strip')
  const stride = () => narrow.matches ? 1 : 2
  const last = () => Math.max(0, Math.floor((entries.length - 1) / stride()) * stride())

  function mount(entry, index) {
    const mount = document.createElement('div')
    mount.className = 'strip-mount'
    const img = document.createElement('img')
    img.src = urls.get(entry.id)
    img.alt = 'Completed photo strip ' + (index + 1)
    const number = document.createElement('span')
    number.className = 'strip-number'
    number.textContent = '✦  ' + String(index + 1).padStart(2, '0') + '  ✦'
    mount.append(img, number)
    return mount
  }

  function draw() {
    current = Math.min(current, last())
    left.replaceChildren()
    right.replaceChildren()
    if (entries.length) {
      if (narrow.matches) right.append(mount(entries[current], current))
      else {
        left.append(mount(entries[current], current))
        if (entries[current + 1]) right.append(mount(entries[current + 1], current + 1))
      }
    }
    controls.hidden = entries.length < 2
    previous.disabled = current === 0
    next.disabled = current >= last()
    const first = String(current + 1).padStart(2, '0')
    const end = String(Math.min(current + stride(), entries.length)).padStart(2, '0')
    $('#page-indicator').textContent = entries.length
      ? (narrow.matches || first === end ? first : first + '–' + end) + ' / ' + String(entries.length).padStart(2, '0')
      : ''
  }

  function settle() {
    animation?.cancel()
    animation = null
    sheet?.remove()
    sheet = null
  }

  function turn(direction) {
    if (animation) { queued = direction; return }
    const target = Math.max(0, Math.min(last(), current + direction * stride()))
    if (target === current) return
    const old = current
    current = target
    draw()
    if (reduced.matches || !volume.animate) return
    if (narrow.matches) {
      animation = right.animate([
        {opacity: .25, transform: 'perspective(900px) rotateY(' + (direction > 0 ? 65 : -65) + 'deg)',
          transformOrigin: direction > 0 ? 'left center' : 'right center'},
        {opacity: 1, transform: 'perspective(900px) rotateY(0deg)'}
      ], {duration: 420, easing: 'cubic-bezier(.22,.72,.2,1)'})
    } else {
      sheet = document.createElement('div')
      sheet.className = 'turning-sheet ' + (direction > 0 ? 'forward' : 'backward')
      const front = document.createElement('div'), back = document.createElement('div')
      front.className = 'turning-face ' + (direction > 0 ? 'right-face' : 'left-face')
      back.className = 'turning-face reverse ' + (direction > 0 ? 'left-face' : 'right-face')
      const frontIndex = direction > 0 ? old + 1 : old
      const backIndex = direction > 0 ? target : target + 1
      if (entries[frontIndex]) front.append(mount(entries[frontIndex], frontIndex))
      if (entries[backIndex]) back.append(mount(entries[backIndex], backIndex))
      sheet.append(front, back)
      volume.append(sheet)
      animation = sheet.animate([
        {transform: 'rotateY(0deg)'},
        {transform: 'rotateY(' + (direction > 0 ? -180 : 180) + 'deg)'}
      ], {duration: 720, easing: 'cubic-bezier(.36,.02,.18,1)', fill: 'both'})
    }
    const active = animation
    active.finished.then(() => {
      if (animation !== active) return
      settle()
      const follow = queued
      queued = 0
      if (follow) turn(follow)
    }).catch(() => {})
  }

  async function refresh(preferredId) {
    const token = ++request
    if (!service) {
      draw()
      return
    }
    try {
      const list = (await service.gallery()).filter(s =>
        s.status === 'complete' && s.participants?.length === 2 &&
        s.participants.every(p => new Set(s.uploads.filter(u =>
          u.participant_id === p.participant_id && u.slot >= 0 && u.slot < 4
        ).map(u => u.slot)).size === 4)
      ).sort((a, b) => String(a.created_at || a.id).localeCompare(String(b.created_at || b.id)))
      if (token !== request) return
      const currentId = entries[current]?.id
      const unchanged = list.length === entries.length && list.every((s, i) => s.id === entries[i].id)
      if (!unchanged) {
        await Promise.all(list.map(async s => {
          if (urls.has(s.id)) return
          const blob = await service.image(s.id + '/strip.png')
          if (token === request && !urls.has(s.id)) urls.set(s.id, URL.createObjectURL(blob))
        }))
        if (token !== request) return
        settle(); queued = 0
        entries = list
        for (const [id, url] of urls) {
          if (!entries.some(s => s.id === id)) { URL.revokeObjectURL(url); urls.delete(id) }
        }
      }
      const wanted = preferredId || selectedId || currentId
      if (wanted) {
        const index = entries.findIndex(s => s.id === wanted)
        if (index >= 0) current = Math.floor(index / stride()) * stride()
      }
      selectedId = null
      draw()
    } catch {
      if (token === request) draw()
    }
  }

  previous.addEventListener('click', () => turn(-1))
  next.addEventListener('click', () => turn(1))
  addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    turn(e.key === 'ArrowLeft' ? -1 : 1)
  })
  narrow.addEventListener('change', () => {
    settle(); queued = 0
    current = Math.floor(current / stride()) * stride()
    draw()
  })
  reduced.addEventListener('change', () => { settle(); queued = 0 })
  window.ProjectKMemoryBook = {
    connect(client, participantId) {
      if (!client || !participantId) return
      service = window.createProjectKPhotoBoothService(client, participantId)
      refresh()
    }
  }
  addEventListener('focus', () => refresh())
  const poll = setInterval(() => { if (service && !document.hidden) refresh() }, 30000)
  addEventListener('pagehide', e => {
    if (e.persisted) return
    clearInterval(poll)
    for (const url of urls.values()) URL.revokeObjectURL(url)
  })
  refresh()
})()
