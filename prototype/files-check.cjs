const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url=name=>require('node:url').pathToFileURL(__dirname+'/'+name+'.html').href
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const [width,height] of [[1200,720],[390,844],[320,568],[844,390]]){
   const p=await browser.newPage({viewport:{width,height},hasTouch:true})
   p.setDefaultTimeout(7000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto(url('pages'))
   const open=p.getByRole('button',{name:'The Files',exact:true})
   if(width===1200){
    for(const [i,name] of ['Back to Lobby','The Files','The Vault','Two Timelines'].entries()){
     await p.getByRole('button',{name,exact:true}).hover()
     await p.waitForFunction(i=>shade.every((v,j)=>j===i?v<.02:v>.54),i)
    }
    await p.mouse.move(0,0)
    await p.waitForFunction(()=>backdropShade===0)
    await p.keyboard.press('Tab')
    await p.waitForFunction(()=>shade.filter(v=>v>.5).length===3)
   }
   await open.tap()
   const f=p.frameLocator('iframe')
   await f.locator('section').first().waitFor()
   await p.waitForTimeout(950)
   const frame=p.frames()[1]
   if(width===390){
    const touch=await p.context().newCDPSession(p)
    const send=(type,y)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x:175,y}]:[]})
    await send('touchStart',690)
    for(let y=650;y>90;y-=40){
     await send('touchMove',y)
     await p.waitForTimeout(30)
    }
    await p.waitForTimeout(180)
    await send('touchEnd')
    await frame.waitForFunction(()=>scrollY>200)
    await frame.evaluate(()=>go(8))
    await p.waitForTimeout(150)
    await frame.evaluate(()=>go(0))
    await frame.waitForFunction(()=>scrollY===0)
   }
   const end=await frame.evaluate(()=>last)
   for(const n of [...Array.from({length:end+1},(_,i)=>i),33,32,31,30,29,28,27,26,22,21,20,19,16,15,14,10,0]){
    const result=await frame.evaluate(async n=>{
     scrollTo(0,stops[n])
     await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
     const r=sections[n].querySelector("article").getBoundingClientRect()
     return [index,Math.round(r.top),Math.round(r.bottom),r.bottom>$('footer').getBoundingClientRect().top||r.top<$('header').getBoundingClientRect().bottom]
    },n)
    assert.equal(result[0],n)
    if(result[3])console.log(width,n,result)
    if(n===2)await f.locator('#blink').tap()
    if(await frame.evaluate(n=>sections[n].id==='garden',n)){
     await f.locator('#laugh').tap()
     assert.equal(await f.locator('#laugh').getAttribute('aria-pressed'),'true')
     await f.locator('#laugh').tap()
    }
    if(await frame.evaluate(n=>sections[n].id==='supper',n)){
     await frame.waitForFunction(()=>clips.every(v=>v.readyState>=1&&v.duration>5))
     await frame.waitForFunction(()=>document.querySelector('#mix').textContent.includes('Pause'))
     await f.locator('#mix').tap()
     assert(await frame.evaluate(()=>clips.every(v=>v.paused)))
    }
    if(n===9)assert.equal(await f.locator('.quiet article').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(252, 246, 231)')
    if(n===20||n===21)assert.equal(await frame.evaluate(()=>getComputedStyle($('.burst')).opacity),String(n-20))
    if(process.env.SHOTS&&n>=42)await p.screenshot({path:process.env.TEMP+'/k'+width+'-'+n+'.jpg'})
    if(n===26||n===27)assert.equal(await frame.evaluate(()=>getComputedStyle($('.film')).getPropertyValue('--advance')),String(n-26))
    if(n===26&&height>500)assert(await frame.evaluate(()=>$('.film i').getBoundingClientRect().bottom<$('#splice').getBoundingClientRect().top))
    if(n===28){
     await f.locator('#study').tap()
     assert(await f.locator('#study').evaluate(el=>el.classList.contains('passed')))
     await f.locator('#study').tap()
     assert.equal(await f.locator('#study span').textContent(),'Pass the notebook ↔')
    }
    if(n===17){
     await f.locator('.pixelSnack').tap()
     assert.equal(await f.locator('.pixelSnack').getAttribute('aria-pressed'),'true')
     await f.locator('.pixelSnack').tap()
    }
    if(n===37)await f.locator('#snap').tap()
    if(n===39){
     assert(await f.locator('.cover img').evaluate(el=>el.naturalWidth>0))
     await f.locator('#tin').tap()
     assert.equal(await f.locator('#tin').getAttribute('aria-expanded'),'true')
     await f.locator('#tin').tap()
    }
    if(n===34)assert(await f.locator('#soft img').evaluate(el=>el.naturalWidth>0))
    if(n===31)assert(await f.locator('#library-hug img').evaluate(el=>el.naturalWidth>0))
   }
   await frame.evaluate(()=>go(15))
   await frame.waitForFunction(()=>index===15)
   await f.locator('#jump').click()
   await f.locator('nav button').first().click()
   await frame.waitForFunction(()=>scrollY===0)
   await p.emulateMedia({reducedMotion:'reduce'})
   for(const [id,value] of [['decoration','1'],['chapter-eight','0']]){
    await frame.evaluate(id=>go(sections.indexOf(document.getElementById(id))),id)
    await frame.waitForFunction(id=>sections[index].id===id,id)
    assert.equal(await frame.evaluate(()=>$('.stillLife').style.getPropertyValue('--chip')),value)
   }
   await frame.evaluate(()=>go(last))
   await f.locator('[data-scene="#yellow-paper"]').tap()
   await frame.waitForFunction(()=>sections[index].id==='yellow-paper')
   assert(await f.locator('#yellow-paper img').evaluate(el=>el.naturalWidth>0))
   for(const n of [45,44]){
    await frame.evaluate(n=>go(n),n)
    await frame.waitForFunction(n=>index===n,n)
    assert.equal(await frame.evaluate(()=>$('.pinnedPrint').style.getPropertyValue('--shelves')),String(n-44))
   }
   for(const n of [36,35]){
    await frame.evaluate(n=>go(n),n)
    await frame.waitForFunction(n=>index===n,n)
    assert.equal(await frame.evaluate(()=>$('.alarm').style.getPropertyValue('--swap')),String(n-35))
   }
   await frame.evaluate(()=>go(33))
   await f.locator('#unwrap').tap()
   await frame.waitForFunction(()=>index===34)
   await frame.evaluate(()=>go(26))
   await f.locator('#splice').tap()
   await frame.waitForFunction(()=>index===27)
   assert.equal(await f.locator('#still-754 b').textContent(),'Kruti')
   await f.locator('#next').tap()
   await frame.waitForFunction(()=>index===28)
   await p.keyboard.press('ArrowLeft')
   await frame.waitForFunction(()=>index===27)
   for(const n of [21,20]){
    await frame.evaluate(n=>go(n),n)
    await frame.waitForFunction(n=>index===n,n)
    assert.equal(await frame.evaluate(()=>getComputedStyle($('.burst')).opacity),String(n-20))
   }
   await f.locator('#jump').click()
   await f.locator('nav button').nth(7).click()
   await frame.waitForFunction(()=>index===7)
   await frame.evaluate(()=>go(0))
   await frame.waitForFunction(()=>index===0)
   await f.getByText('Scroll to begin',{exact:false}).tap()
   await frame.waitForFunction(()=>index===1)
   if(width===390)await f.getByRole('button',{name:'Back'}).tap()
   else await p.keyboard.press('Escape')
   await open.waitFor()
   assert(await open.evaluate(el=>el===document.activeElement))
   assert.deepEqual(errors,[])
   console.log(width,'ok')
   await p.close()
  }
 }finally{await browser.close()}
})()

