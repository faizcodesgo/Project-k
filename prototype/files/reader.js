const $ = selector => document.querySelector(selector)
const sections = [...document.querySelectorAll('section')]
const last = sections.length - 1
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const curve=document.querySelector('.curve'), curveLength=curve.getTotalLength()
const menu = $('dialog')
$('#laugh').onclick=()=>{
  const button=$('#laugh')
  const later=button.getAttribute('aria-pressed')!=='true'
  button.setAttribute('aria-pressed',String(later))
  button.querySelector('span').textContent=later?'← Three seconds earlier':'Three seconds later →'
}
const clips=[...document.querySelectorAll('#supper video')]
const nicknames = [...document.querySelectorAll('.scraps span')]
const lids = $('.lids')
$('#splice').onclick=()=>go(sections.indexOf($('#still-754')))
$('#blink').onclick=()=>blinkEyes(lids)
function blinkEyes(eyes){
  if(motion.matches)return
  eyes.getAnimations().forEach(animation=>animation.cancel())
  eyes.animate([{transform:'scaleY(1)'},{transform:'scaleY(.055)'},{transform:'scaleY(1)'}],
    {duration:260,iterations:2,easing:'ease-in-out'})
}
let index = -1, pending = false, stops = []
const clamp = x => Math.min(1, Math.max(0,x))
function ease(x) {
  const t = clamp(x)
  return t*t*(3-2*t)
}
const numbers=n=>String(n+1).padStart(2,'0')
const second=sections.indexOf($('#chapter-two'))
const third=sections.indexOf($('#chapter-three'))
const chapters=[
  [0,'I','Nine days earlier'],
  [second,'II','What did you bring?'],
  [third,'III','The movie we didn’t watch','Movie day'],
  [sections.indexOf($('#chapter-four')),'IV','The library'],
  [sections.indexOf($('#chapter-five')),'V','Did you pack that?','The gift'],
  [sections.indexOf($('#chapter-six')),'VI','One task'],
  [sections.indexOf($('#chapter-seven')),'VII','The whole day'],
  [sections.indexOf($('#chapter-eight')),'VIII','The letter'],
  [sections.indexOf($('#album')),'✧','Memory book']
]
document.querySelectorAll('[data-scene]').forEach(photo=>{
  photo.onclick=()=>go(sections.indexOf($(photo.dataset.scene)))
})
$('#unwrap').onclick=()=>go(sections.indexOf($('#soft')))
$('#tin').onclick=()=>{
  const open=$('#tin').classList.toggle('lifted')
  $('#tin').setAttribute('aria-expanded',String(open))
  $('#tin').setAttribute('aria-label',open?'Close the cake lid':'Lift the lid to see the cake')
  $('.lift').textContent=open?'Close the lid ↓':'Lift the lid ↑'
}
$('#snap').onclick=()=>{
  const shot=$('#snap .strip')
  const blurry=shot.classList.toggle('blurry')
  $('#snap span:last-child').textContent=blurry?'Okay, one more. ↻':'One more? ↻'
  if(motion.matches)return
  shot.getAnimations().forEach(a=>a.cancel())
  shot.animate([{opacity:.35},{opacity:1}],{duration:290})
}
const links=sections.map((section,i)=>{
  const start=chapters.find(c=>c[0]===i)
  if(start){
    const chapter=document.createElement('small')
    chapter.textContent=start[1]+' · '+start[2]
    $('nav').append(chapter)
  }
  const link=document.createElement('button')
  link.textContent=numbers(i)+'   '+section.dataset.label
  link.onclick=()=>{menu.close();go(i)}
  $('nav').append(link)
  return link
})
$('#jump').onclick=()=>{
  menu.showModal()
  links[index].focus()
}
function measure(){
  const limit=scrollY+$('main').getBoundingClientRect().bottom-innerHeight
  stops=sections.map((s,i)=>{
    const box=s.getBoundingClientRect()
    return i===0?0:i===last?limit:scrollY+box.top+(box.height-innerHeight)/2
  })
  draw()
}
// Every scene shares native scroll. Reversals and interrupted jumps need no queued tweens.
function draw(){
  pending=false
  const y=scrollY
  if(index===last && y>stops[last]+1)return
  const current=stops.reduce((best,stop,i)=>Math.abs(stop-y)<Math.abs(stops[best]-y)?i:best,0)
  const approach=(selector,start,end)=>{
    if(motion.matches)return 1
    const stop=stops[sections.indexOf($(selector))]
    return ease((y-stop+innerHeight*start)/(innerHeight*(start-end)))
  }
  const change=(selector,name,value)=>$(selector).style.setProperty('--'+name,value)
  const travel=motion.matches?0:clamp(y/innerHeight)
  $('.desk').style.transform='translateY('+travel*12+'%)'
  change('.reply','drift',travel*55+'px')
  $('.date strong').textContent=numbers(17-Math.round(9*approach('.rewind',.84,.12)))
  nicknames.forEach((note,i)=>{
    const reveal=approach('.rewind',.9-i*.075,.47-i*.075)
    note.style.setProperty('--rise',(1-reveal)*(i%2?-65:65)+'%')
    note.style.opacity=reveal
  })
  const blink=approach('.yep',.34,.23)-approach('.yep',.23,.10)
  change('.lids','lid',1-.94*blink)
  change('.doodle','drift',35*(1-approach('.yep',.6,.07))+'px')
  change('.eyes','offset',((1-approach('.recognise',.85,.04))*48)+'%')
  change('.picture','shift',(1-approach('.seated',.9,.06))*95+'%')
  const focus=approach('.green',.65,.05)-approach('.punch',.56,.02)
  change('.picture','focus',focus)
  change('.plan','count',approach('.teacher',.46,0))
  const green=motion.matches?Number(current>=sections.indexOf($('.green'))):approach('.green',.42,.02)
  change('.rear','green',green)
  change('.correction','pals',approach('.correction',.34,.01))
  change('.correction','strike',approach('.correction',.5,.29))
  change('.correction','write',100*(1-approach('.correction',.28,0))+'%')
  const reveal=motion.matches?Number(current>=sections.indexOf($('.reveal'))):approach('.reveal',.88,.09)
  change('.print','pull',1-reveal)
  change('.checkin','travel',approach('.journey',.65,.06))
  change('.souvenir','tilt',(1-approach('.counter',.74,.05))*15+'deg')
  change('.breakfast','dawn',approach('.early',.95,.05))
  const cut=motion.matches?Number(current>third+1):approach('.colour',.84,.14)
  change('.cut','cut',cut)
  change('.cut','pop',ease((cut-.52)*3))
  change('.shopping','look',approach('.shopping',.85,.04))
  change('.committee','open',approach('.committee',.68,.12))
  change('.bookworm','peek',approach('.bookworm',.69,.08))
  change('.whatif','elapsed',approach('.whatif',.78,.04))
  change('.askAgain','ask',approach('.askAgain',.52,.16))
  const advance=motion.matches?Number(current>=sections.indexOf($('.askAgain'))):approach('.askAgain',.9,.08)
  change('.film','advance',advance)
  change('.qubit','draw',approach('#chapter-four',.72,.08))
  change('.assumption','cross',approach('.assumption',.46,.08))
  change('#chapter-five','circle',approach('#chapter-five',.57,.08))
  change('.defence','admit',approach('#packing',.37,.03))
  change('#packing','peel',motion.matches?0:approach('#soft',.99,.52))
  change('#soft','unfold',approach('#soft',.84,.09))
  const swap=motion.matches?Number(current>=sections.indexOf($('#swap'))):approach('#swap',.75,.18)
  change('.alarm','swap',swap)
  change('#pizza','slice',approach('#pizza',.67,.06))
  change('#powder','blue',approach('#powder',.55,.03))
  change('#memory-book','open',approach('#memory-book',1,.72))
  change('#memory-book','first',approach('#memory-book',.78,.52))
  change('#memory-book','second',approach('#memory-book',.62,.39))
  change('#memory-book','tape',approach('#memory-book',.43,.31))
  change('#memory-book','cat',approach('#memory-book',.34,.16))
  change('#memory-book','ink',approach('#memory-book',.2,0))
  change('#memory-book','turn',motion.matches?0:approach('#chapter-seven',.92,.36))
  change('#garden','frame',approach('#garden',.62,.01))
  change('#home-again','reply',approach('#home-again',.22,0))
  change('#memory-box','open',approach('#memory-box',.85,.58))
  change('#study-plan','math',approach('#study-plan',.83,.38))
  change('#study-plan','ring',approach('#study-plan',.4,.03))
  const chalk=approach('#can-hear',.87,.42)
  change('#can-hear','write',chalk)
  const tip=curve.getPointAtLength(chalk*curveLength)
  document.querySelector('.pencil').setAttribute('transform','translate('+tip.x+' '+tip.y+')')
  const shelves=motion.matches?Number(current>=sections.indexOf($('#shelves'))):approach('#shelves',.84,.16)
  change('.pinnedPrint','shelves',shelves)
  change('#street','settle',approach('#street',.83,.13))
  change('#home-again','echo',approach('#home-again',.48,.03))
  const chip=motion.matches?Number(current>=sections.indexOf($('#decoration'))):approach('#decoration',.95,.08)
  change('.stillLife','chip',chip)
  change('#blue-ink','ink',approach('#blue-ink',.67,.04))
  change('#memory-box','send',approach('#memory-box',.68,.22))
  change('#memory-box','answer',approach('#memory-box',.24,.02))
  change('#can-hear','signal',approach('#can-hear',.42,.18))
  change('#can-hear','no',approach('#can-hear',.14,0))
  change('.mascot','jump',approach('.committee',.34,.05))
  change('#track','progress',clamp(y/stops[last]))
  if(current!==index){
    index=current
    const [,roman,title,short]=chapters.filter(c=>c[0]<=index).pop()
    $('#jump').textContent=roman+'  '+(short||title)+'  ☰'
    links.forEach((link,i)=>link.setAttribute('aria-current',String(i===index)))
    $('output').textContent=numbers(index)+' / '+numbers(last)
    const nextChapter=chapters.find(c=>c[0]===index+1)
    $('#next').textContent=index===last?'Continue ↓':sections[index+1].id==='album'?'Memory book ↓':nextChapter?'Chapter '+nextChapter[1]+' ↓':index?'Continue ↓':'Scroll to begin ↓'
  }
}
function go(n){
  scrollTo({top:stops[Math.max(0,Math.min(last,n))],behavior:motion.matches?'instant':'smooth'})
}
function back(){
  if(parent!==window)parent.postMessage('files-back','*')
  else location.href='pages.html'
}
$('#back').onclick=back
$('#next').onclick=()=>index===last?$('#visitor').dispatchEvent(new Event('continue')):go(index+1)
addEventListener('keydown',e=>{
  if(menu.open||e.target.tagName==='VIDEO'||scrollY>stops[last]+1)return
  if(index===last&&e.key==='ArrowRight'){e.preventDefault();$('#next').click();return}
  if(e.key==='Escape')back()
  if(e.key==='ArrowRight'||e.key==='ArrowLeft')go(index+(e.key==='ArrowRight'?1:-1))
})
addEventListener('scroll',()=>{
  if(!pending){pending=true;requestAnimationFrame(draw)}
},{passive:true})
addEventListener('resize',measure)
motion.addEventListener('change',draw)
new ResizeObserver(measure).observe($('main'))
measure()



