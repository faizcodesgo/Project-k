const {chromium} = require('playwright')
const {pathToFileURL} = require('node:url')
const assert = require('node:assert/strict')
const path = require('node:path')
const base = process.argv[2] || __dirname
const titles = ['the strange day','your clip is no longer urs','this movie is actually ours',
  'Our corner','Fiii','useless Chef','Call of the Night','the letter']
;(async()=>{
  const browser = await chromium.launch({channel:'chrome'})
  try {
    for (const [width,height] of [[1280,720],[390,844],[320,568],[844,390]]) {
      const page = await browser.newPage({viewport:{width,height},hasTouch:true})
      page.setDefaultTimeout(5500)
      const errors = []
      page.on('pageerror',e=>errors.push(e.message))
      page.on('requestfailed',r=>{
        if (r.failure().errorText!=='net::ERR_ABORTED') errors.push(r.url())
      })
      await page.goto(pathToFileURL(path.join(base,'files.html')).href+'#album')
      const gate = page.locator('#visitor #gate')
      await page.waitForFunction(()=>index===last && document.getElementById('visitor').offsetHeight>0)
      assert.deepEqual(await page.locator('#album button').allTextContents(),titles)
      assert.equal(await page.locator('#detour,#mumbaiChapter').count(),0)
      await page.mouse.wheel(0,420)
      await page.locator('#visitor canvas').waitFor()
      await page.keyboard.press('End')
      await gate.waitFor()
      const before = await page.screenshot()
      await page.waitForTimeout(380)
      assert(!before.equals(await page.screenshot()))
      await gate.tap()
      await page.keyboard.press('End')
      await page.locator('#visitorBack').waitFor()
      await page.keyboard.press('Escape')
      await gate.waitFor()
      await page.keyboard.press('Escape')
      await page.waitForFunction(()=>document.activeElement.id==='next')
      await page.emulateMedia({reducedMotion:'reduce'})
      await page.locator('body > footer #next').tap()
      await page.locator('#visitor canvas').waitFor()
      await page.keyboard.press('End')
      await gate.waitFor()
      await page.waitForTimeout(120)
      const still = await page.screenshot()
      await page.waitForTimeout(210)
      assert(still.equals(await page.screenshot()))
      await page.locator('#visitor #reset').tap()
      for(let i=0;i<8;i++){
        const button = page.locator('#album button').nth(i)
        const target = await button.getAttribute('data-scene')
        await button.tap()
        await page.waitForFunction(s=>sections[index]===document.querySelector(s),target)
        await page.evaluate(()=>go(last))
        await page.waitForFunction(()=>index===last)
      }
      assert.deepEqual(errors,[])
      console.log(width,'passed')
      await page.close()
    }
  } finally {await browser.close()}
})()
