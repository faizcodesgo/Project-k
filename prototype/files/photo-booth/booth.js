(() => {
  const $ = selector => document.querySelector(selector)
  const video = $('#live'), audio = $('#song'), rows = $('#rows')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const delay = ms => new Promise(resolve => setTimeout(resolve, ms))
  const ticks = Array.from({length:72}, (_,i) => `<path d="M120 9v${i%6 === 0 ? 8 : 3}" transform="rotate(${i*5} 120 120)"/>`).join('')
  const lens = `<svg class="lens" viewBox="0 0 240 240" aria-hidden="true">
    <defs>
      <radialGradient id="lens-glass" cx="36%" cy="25%"><stop stop-color="#d9dfd6"/><stop offset=".45" stop-color="#a9bdc2"/><stop offset="1" stop-color="#718b97"/></radialGradient>
      <linearGradient id="lens-metal" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#e5d2ae"/><stop offset=".35" stop-color="#a8b5b4"/><stop offset=".7" stop-color="#71828a"/><stop offset="1" stop-color="#c9b796"/></linearGradient>
    </defs>
    <circle cx="120" cy="120" r="116" fill="#d5c3a4" stroke="#544b3e"/>
    <circle cx="120" cy="120" r="108" fill="none" stroke="#6f6655" opacity=".7"/>
    <g stroke="#594f42" stroke-width="1" opacity=".8">${ticks}</g>
    <circle cx="120" cy="120" r="98" fill="url(#lens-metal)" stroke="#635b4e"/>
    <circle cx="120" cy="120" r="91" fill="#e3d6bb" stroke="#6e6758"/>
    <path class="liquid-surface" d="M120 39C162 39 200 77 201 120S165 201 120 201 39 165 39 120 78 39 120 39Z" fill="url(#lens-glass)" stroke="#617b87" stroke-width="1.3"/>
    <path class="liquid-glint" d="M52 91Q64 62 90 53" fill="none" stroke="#f7ebd2" stroke-width="3" stroke-linecap="round"/>
  </svg>`
  const cat = `<span class="cat-divider" aria-hidden="true"><img src="files/photo-booth/pixel-cat.svg" alt=""></span>`
  let service = null, session = null, stream = null, side = 0
  let own = Array(4).fill(null), remote = new Map(), cache = new Map(), dirty = new Set()
  let running = false, opening = false, generation = 0, active = -1, count = '', busy = false
  let sound = false, unsubscribe = null, poll = null, scheduled = null, syncing = false
  let message = '', cells = [], completed = false, submitted = false, shownComplete = false

  function say(text = '') { message = text; $('#message').textContent = text }
  function setSound(enabled) {
    sound = enabled
    $('#sound').setAttribute('aria-pressed', String(sound))
    $('#sound span:not(.magnetic-face)').textContent = sound ? 'Music on' : 'Music off'
    if (!sound) audio.pause()
  }
  function playSound() {
    if (sound && audio.getAttribute('src') && audio.paused) audio.play().catch(() => setSound(false))
  }
  function actionLabel(text) {
    const arrow = document.createElement('span')
    arrow.setAttribute('aria-hidden', 'true'); arrow.textContent = '→'
    const action=$('#main-action')
    ;(action.querySelector('.magnetic-face') || action).replaceChildren(document.createTextNode(text + ' '), arrow)
  }
  function makeCells() {
    for (let i = 0; i < 4; i++) {
      const row = document.createElement('div'); row.className = 'pair'
      for (let s = 0; s < 2; s++) {
        const cell = document.createElement('div'); cell.className = 'cell'
        const content = document.createElement('div'); content.className = 'content'
        cell.append(content)
        if (i === 0 && s === 0) cell.insertAdjacentHTML('beforeend', cat)
        const retake = document.createElement('button')
        retake.className = 'retake'; retake.textContent = 'Retake'; retake.hidden = true
        retake.setAttribute('aria-label', 'Retake photo ' + (i + 1))
        retake.onclick = () => retakePhoto(i)
        cell.append(retake); row.append(cell); cells.push({cell, content, retake})
      }
      rows.append(row)
    }
  }
  function draw() {
    submitted = !!session && session.uploads.filter(u => u.participant_id === service?.participantId).length === 4 && dirty.size === 0
    completed = session?.status === 'complete'
    $('#half-head').children[0].textContent = side === 0 ? 'Your half' : 'Their half'
    $('#half-head').children[1].textContent = side === 1 ? 'Your half' : 'Their half'
    for (let i = 0; i < 4; i++) for (let s = 0; s < 2; s++) {
      const {cell, content, retake} = cells[i * 2 + s]
      const shot = s === side ? own[i] : remote.get(s + ':' + i)
      if (shot) {
        let img = content.querySelector('img')
        if (!img || img.src !== shot.url) {
          img = document.createElement('img'); img.src = shot.url
          img.alt = (s === side ? 'Your' : 'Their') + ' photo ' + (i + 1)
          content.replaceChildren(img)
        }
      } else {
        content.replaceChildren()
      }
      cell.classList.toggle('waiting-cell', submitted && !completed && s !== side && !shot)
      retake.hidden = !(s === side && shot && !running && !submitted && !completed && !busy)
      retake.disabled = busy || running
    }
    const n = own.filter(Boolean).length
    $('.finder').classList.toggle('camera-on', !!stream)
    if (stream) window.dispatchEvent(new Event('booth:steady'))
    $('.stage').classList.toggle('result', submitted || completed)
    if (completed && !shownComplete) {
      shownComplete = true
      const paper = $('.paper-shadow')
      paper.classList.add('unfold')
      paper.addEventListener('animationend', () => paper.classList.remove('unfold'), {once:true})
    }
    $('.finder-count').textContent = count
    const main = $('#main-action'), stop = $('#stop')
    main.hidden = completed || submitted
    main.disabled = busy || running || opening
    stop.hidden = !stream && !running
    ;(stop.querySelector('.magnetic-face') || stop).textContent = running ? 'Stop capture' : 'Close camera'
    $('#invite').hidden = !(session?.invite_code && !completed && submitted)
    $('#finish-return').hidden = !completed
    $('#title').replaceChildren()
    const em = document.createElement('em')
    if (completed) {
      $('#title').append('Our ', em); em.textContent = 'strip'
      $('#intro').textContent = 'Both halves are together. Your strip is ready for The Files.'
    } else if (submitted) {
      $('#title').append('Your ', em); em.textContent = 'half'
      $('#intro').textContent = 'Your photos are saved. Invite your other half to complete the strip.'
    } else {
      $('#title').append('Photo ', em); em.textContent = 'booth'
      $('#intro').textContent = n === 4
        ? 'Review your four photos. Retake any pose before saving your half.'
        : 'Take your half. Invite your other half to finish the strip, wherever they are.'
    }
    actionLabel(busy ? 'Saving…' : opening ? 'Opening camera…' : running ? 'Capturing…' : n === 4 ? 'Save my half' :
      stream ? 'Take photo ' + (n + 1) + ' of 4' : 'Open camera')
    if (n === 4 && !service && !running) main.disabled = true
    $('#message').textContent = message
    if (completed && session) {
      const url = new URL($('#return').href); url.searchParams.set('strip', session.id)
      $('#return').href = url.href
    }
  }
  function releaseCamera() {
    if (stream) stream.getTracks().forEach(track => track.stop())
    stream = null; video.pause(); video.srcObject = null; video.hidden = true
  }
  function stop() {
    generation++; running = false; active = -1; count = ''
    releaseCamera(); draw()
  }
  async function openCamera() {
    if (stream) return true
    if (opening) return false
    if (!navigator.mediaDevices?.getUserMedia) {
      say('Camera access requires a supported browser on HTTPS or localhost.'); return false
    }
    const token = generation
    opening = true; draw()
    try {
      const media = await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:1280},height:{ideal:1280}},audio:false})
      if (token !== generation) { media.getTracks().forEach(track => track.stop()); return false }
      stream = media; video.srcObject = media; video.hidden = false
      await video.play()
      active = own.findIndex(p => !p)
      if (active < 0) active = 0
      say(''); draw()
      if (matchMedia('(max-width: 700px)').matches)
        $('.finder').scrollIntoView({block:'center', behavior:reduced.matches ? 'instant' : 'smooth'})
      return true
    } catch {
      releaseCamera(); say('Camera unavailable. Check camera permission and try again.'); draw(); return false
    } finally { opening = false; draw() }
  }
  async function photograph() {
    const w = video.videoWidth, h = video.videoHeight, size = Math.min(w, h)
    if (!size) throw Error('Camera is not ready.')
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 900
    const ctx = canvas.getContext('2d'); ctx.translate(900, 0); ctx.scale(-1, 1)
    ctx.drawImage(video, (w-size)/2, (h-size)/2, size, size, 0, 0, 900, 900)
    return new Promise((resolve, reject) => canvas.toBlob(blob =>
      blob ? resolve(blob) : reject(Error('Could not capture photo.')), 'image/jpeg', .92))
  }
  async function capture(indices) {
    if (!stream || running) return
    const token = ++generation; running = true; say('')
    playSound()
    try {
      for (const i of indices) {
        active = i
        for (let n = 3; n >= 1; n--) {
          if (token !== generation) return
          count = String(n); draw(); await delay(1000)
        }
        if (token !== generation) return
        count = ''
        say('Developing photo…')
        const blob = await photograph()
        if (token !== generation) return
        if (dirty.has(i) && own[i]?.url) URL.revokeObjectURL(own[i].url)
        own[i] = {blob, url: URL.createObjectURL(blob)}; dirty.add(i)
        const cell = $('.finder')
        window.dispatchEvent(new Event('booth:expose'))
        cell.classList.remove('expose'); void cell.offsetWidth; cell.classList.add('expose')
        active = -1; draw()
        cell.classList.remove('expose')
      }
      if (token !== generation) return
      running = false; active = -1
      if (own.every(Boolean)) releaseCamera()
      draw()
      if (own.filter(Boolean).length === 4 && !service)
        say('Shared album is not connected yet. Your photos remain in this tab until you leave.')
    } catch {
      if (token !== generation) return
      stop(); say('Capture failed. Please open the camera and try again.')
    }
  }
  async function retakePhoto(i) {
    if (running || busy || submitted || completed) return
    if (await openCamera()) await capture([i])
  }
  function setSessionUrl(id) {
    const url = new URL(location.href)
    url.search = ''; url.searchParams.set('session', id)
    history.replaceState(null, '', url)
  }
  function watchSession(id) {
    unsubscribe?.(); clearInterval(poll)
    unsubscribe = service.watch(id, scheduleSync)
    poll = setInterval(() => { if (!document.hidden) scheduleSync() }, 15000)
  }
  function scheduleSync() {
    clearTimeout(scheduled)
    scheduled = setTimeout(() => sync().catch(() => say('Could not refresh the shared strip. Try again later.')), 300)
  }
  function ready(s) {
    return s.participants.length === 2 && s.participants.every(p =>
      new Set(s.uploads.filter(u => u.participant_id === p.participant_id && u.slot >= 0 && u.slot < 4).map(u => u.slot)).size === 4)
  }
  async function applySession(s) {
    const me = s.participants.find(p => p.participant_id === service.participantId)
    if (!me) throw Error('This participant has not joined the session.')
    const next = new Map()
    for (const upload of s.uploads) {
      const person = s.participants.find(p => p.participant_id === upload.participant_id)
      if (!person || upload.slot < 0 || upload.slot > 3) continue
      let photo = cache.get(upload.object_path)
      if (!photo) {
        const blob = await service.image(upload.object_path)
        photo = {blob, url: URL.createObjectURL(blob)}; cache.set(upload.object_path, photo)
      }
      next.set(person.side + ':' + upload.slot, photo)
    }
    session = s; side = me.side; remote = next
    for (let i = 0; i < 4; i++) {
      const saved = next.get(side + ':' + i)
      if (saved && !dirty.has(i)) own[i] = saved
    }
    if (s.status === 'complete') {
      stop(); say('The completed strip has been added to the shared album.')
    } else if (s.uploads.filter(u => u.participant_id === service.participantId).length === 4 && !dirty.size) {
      say('Waiting for your other half to finish.')
    }
    draw()
  }
  async function sync() {
    if (!service || !session || busy || syncing) return
    syncing = true
    try {
      let next = await service.snapshot(session.id)
      if (ready(next) && next.status !== 'complete') next = await service.finalize(next.id)
      await applySession(next)
    } finally { syncing = false }
  }
  async function saveHalf() {
    if (!service || busy || own.some(p => !p)) return
    busy = true; draw()
    try {
      if (!session) {
        session = await service.create()
        setSessionUrl(session.id); watchSession(session.id)
      }
      const files = own.map((p, i) => new File([p.blob], 'pose-' + (i + 1) + '.jpg', {type:'image/jpeg'}))
      const next = await service.submit(session.id, files)
      dirty.clear(); cache.clear()
      await applySession(next)
    } catch {
      say('Could not finish saving. Uploaded photos stay in the session. Try saving again.')
    } finally { busy = false; draw(); if (session) scheduleSync() }
  }
  async function connect(client, participantId) {
    if (!client || !participantId) return
    service = window.createProjectKPhotoBoothService(client, participantId)
    const query = new URLSearchParams(location.search)
    try {
      let s = null
      if (query.has('invite')) s = await service.join(query.get('invite'))
      else if (query.has('session')) s = await service.snapshot(query.get('session'))
      if (s) {
        session = s; setSessionUrl(s.id)
        await applySession(s); watchSession(s.id); scheduleSync()
      } else { say(''); draw() }
    } catch { say('Could not open this shared session. Check the invitation and try again.'); draw() }
  }
  $('#main-action').onclick = async () => {
    if (busy || running || opening) return
    const missing = own.map((p, i) => p ? -1 : i).filter(i => i >= 0)
    if (!missing.length) return saveHalf()
    if (!stream) { await openCamera(); return }
    await capture([missing[0]])
  }
  $('#stop').onclick = () => { stop(); say('Capture stopped. Your completed photos are still here.') }
  $('#sound').onclick = () => {
    setSound(!sound)
    if (sound) playSound()
  }
  $('#invite').onclick = async () => {
    if (!session?.invite_code) return
    const url = new URL(location.href); url.search = ''; url.searchParams.set('invite', session.invite_code)
    try { await navigator.clipboard.writeText(url.href); say('Invitation copied.') }
    catch { $('#invite-field').hidden = false; $('#invite-url').value = url.href; $('#invite-url').select() }
  }
  let returning=false
  function leave() { generation++; releaseCamera(); audio.pause() }
  function returnToFiles() {
    if(returning)return
    returning=true
    leave()
    window.ProjectKBoothIris.leave($('#return').href)
  }
  $('#return').addEventListener('click', e => {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault();returnToFiles()
  })
  $('#finish-return').onclick = e => { e.preventDefault();returnToFiles() }
  addEventListener('keydown', e => { if (e.key === 'Escape' && (stream || running)) stop() })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && (stream || running || opening)) { stop(); say('Camera closed while the page was in the background.') }
    if (document.hidden) audio.pause()
    else {
      if (sound) playSound()
      if (session) scheduleSync()
    }
  })
  addEventListener('pagehide', () => { leave(); unsubscribe?.(); clearInterval(poll) })
  addEventListener('pageshow', e => {
    if(e.persisted){returning=false;if(session){watchSession(session.id);scheduleSync()}}
  })
  window.ProjectKLiveBooth = {connect}
  window.ProjectKBoothAudio = {
    setSource(url) {
      if (!url) return
      audio.src = url
      audio.loop = true
      audio.volume = 0.36
      $('#sound').hidden = false
      setSound(true); playSound()
    }
  }
  $('.engraving').innerHTML = lens
  makeCells(); draw()
  if (window.ProjectKPhotoBoothConnection?.client && window.ProjectKPhotoBoothConnection?.participantId) connect(window.ProjectKPhotoBoothConnection.client, window.ProjectKPhotoBoothConnection.participantId)
  window.ProjectKBoothIris.enter()
  window.ProjectKBoothAudio.setSource('files/photo-booth/music/predicson_music-khwabon-ki-baarish-318815.mp3')
})()
