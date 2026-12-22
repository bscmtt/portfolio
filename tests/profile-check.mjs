import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const base=process.env.BASE_URL||'http://127.0.0.1:5187/'
const errors=[]
try{
  for(const [width,height] of [[1440,900],[390,844],[360,800],[844,390],[768,1024],[1920,1080]]){
    const p=await browser.newPage({viewport:{width,height},hasTouch:width<900,reducedMotion:'reduce'})
    p.setDefaultTimeout(15000)
    p.setDefaultNavigationTimeout(30000)
    p.on('pageerror',e=>errors.push(e.message))
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,100))})
    await p.goto(base+'#profilo')
    const panel=p.locator('#profilo')
    await p.waitForSelector('#profilo[open]')
    assert.equal(await p.locator('canvas').count(),0)
    assert.equal(await panel.locator('.case').count(),4)
    if(width>850)await panel.locator('.portrait img').evaluate(img=>img.decode())
    assert.match(await panel.innerText(),/ComforTables/)
    assert.equal(await panel.locator('a[href^="mailto:"]').count(),2)
    assert.equal(await panel.locator('a[href="https://github.com/bscmtt/portfolio"]').count(),1)
    assert.equal(await p.locator('link[rel=canonical]').getAttribute('href'),'https://mattia-boschini.comfortables.eu/')
    assert.equal(JSON.parse(await p.locator('[type="application/ld+json"]').textContent()).mainEntity.name,'Mattia Boschini')
    for(const lang of ['IT','EN']){
      if(lang==='EN')await p.click('#quick-lang')
      assert.equal(await p.locator('html').getAttribute('lang'),lang.toLowerCase())
      assert.ok(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1))
      if(process.env.SHOTS)await p.screenshot({path:join(process.env.SHOTS,'Profilo-'+width+'-'+lang+'.png')})
      const [d]=await Promise.all([p.waitForEvent('download'),panel.locator('[download]').click()])
      assert.equal(d.suggestedFilename(),'Mattia-Boschini-'+lang+'.pdf')
      assert.equal(await d.failure(),null)
      await d.saveAs(join(tmpdir(),d.suggestedFilename()))
    }
    await p.click('#quick-lang')
    if(width<=850){
      await p.tap('#to-cases')
      assert.equal(await p.locator(':focus').getAttribute('id'),'case-list')
      assert.ok((await p.locator('#case-list').boundingBox()).y>=56)
    }
    assert.equal(await panel.locator('[data-project]').count(),0)
    await panel.locator('summary').first().click()
    assert.match(await panel.locator('details[open] p').innerText(),/Nginx/)
    assert.equal(await panel.locator('[data-station]').count(),0)
    await p.keyboard.press('Escape')
    await p.waitForSelector('#profilo',{state:'hidden'})
    assert.equal(await p.locator(':focus').getAttribute('id'),'quick')
    assert.equal(await p.getByRole('heading').count(),1)
    if(width===1440){
      await p.waitForSelector("figure.ready canvas")
      const ext=await p.evaluateHandle(()=>document.querySelector('canvas').getContext('webgl2').getExtension('WEBGL_lose_context'))
      if(await ext.evaluate(x=>!!x)){
        await ext.evaluate(x=>x.loseContext())
        await p.waitForSelector('figure:not(.ready) .fallback:visible')
        await p.waitForFunction(()=>document.querySelector('.fallback').naturalWidth>0)
        await ext.evaluate(x=>x.restoreContext())
        await p.waitForSelector('figure.ready')
        console.log('WebGL restored')
      }
    }
    await p.click('.brand:visible')
    await p.waitForSelector('#home.active')
    assert.ok(await p.evaluate(()=>document.querySelector('header nav').getBoundingClientRect().left>=document.querySelector('header .brand').getBoundingClientRect().right))
    await p.emulateMedia({reducedMotion:'no-preference'})
    await p.click('#quick')
    await p.keyboard.press('Escape')
    await p.waitForTimeout(1200)
    assert.equal(await p.locator('dialog[open]').count(),0)
    console.log(width,'profile OK')
    await p.close()
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
