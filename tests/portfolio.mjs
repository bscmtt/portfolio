import {tmpdir} from 'node:os'
import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const render = process.argv.includes('--render')
const base = process.env.BASE_URL || 'http://127.0.0.1:5187/'
const browser = await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const errors=[]
async function open(width,height,webgl=false) {
  const page=await browser.newPage({viewport:{width,height},hasTouch:width<600,deviceScaleFactor:webgl && width<600?3:1,reducedMotion:'reduce'})
  page.on('pageerror',err=>errors.push(err.message))
  page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,200))})
  page.on('response',r=>{if(!render && r.status()>=400) errors.push(r.url())})
  await page.addInitScript(({webgl,render})=>{
    const get=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(type,opts){
      if(type==='webgl2'){
        if(!webgl)return null
        if(render)opts={...opts,preserveDrawingBuffer:true}
      }
      return get.call(this,type,opts)
    }
  },{webgl,render})
  await page.goto(base)
  await page.evaluate(()=>document.fonts.ready)
  if(webgl) await page.waitForSelector('figure.ready',{timeout:15000})
  return page
}
async function chapter(page,i) {
  await page.locator('section').nth(i).evaluate(el=>el.scrollIntoView({behavior:'instant'}))
  await page.locator('section').nth(i).locator('xpath=self::*[contains(@class,"active")]').waitFor({timeout:4000})
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
}
try {
  const desktop=await open(1440,900,true)
  assert.equal(await desktop.locator('#startup').count(),0)
  if(render)await desktop.addStyleTag({content:'figure {width: 1080px;height: 932px}'})
  for(const [i,name] of ['pc','line','books','rack','code','mac'].entries()){
    await chapter(desktop,i)
    if(render) {
      // Bake the same edge fade the page applies to the live canvas.
      const data=await desktop.locator('canvas').evaluate(el=>{
        const c=document.createElement('canvas')
        c.width=el.width;c.height=el.height
        const g=c.getContext('2d')
        g.drawImage(el,0,0)
        g.globalCompositeOperation='destination-in'
        for(const [x,y,stops] of [[c.width,0,[[0,0],[.11,1],[.89,1],[1,0]]],[0,c.height,[[.9,1],[1,0]]]]){
          const fade=g.createLinearGradient(0,0,x,y)
          for(const [at,alpha] of stops)fade.addColorStop(at,`rgba(0,0,0,${alpha})`)
          g.fillStyle=fade
          g.fillRect(0,0,c.width,c.height)
        }
        window.faded=c
        return c.toDataURL('image/webp',.94)
      })
      await writeFile('public/'+name+'.webp',Buffer.from(data.split(',')[1],'base64'))
      if(i===0){
        const small=await desktop.evaluate(()=>{
          const c=document.createElement('canvas')
          c.width=720;c.height=600
          c.getContext('2d').drawImage(window.faded,0,0,c.width,c.height)
          return c.toDataURL('image/webp',.9)
        })
        await writeFile('public/pc-small.webp',Buffer.from(small.split(',')[1],'base64'))
      }
    } else await desktop.screenshot({path:tmpdir()+'/mattia-desktop-'+i+'.png'})
  }
  assert.equal(await desktop.locator('#oggi h2').innerText(),'Piacere, Mattia')
  assert.deepEqual(await desktop.locator('section').evaluateAll(nodes=>nodes.map(el=>el.id)),
    ['home','codice','studio','server','sviluppo','oggi'])
  assert.equal(await desktop.locator('#view').getAttribute('data-arrival'),'')
  await desktop.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>window.copied=text}}))
  await desktop.getByRole('button',{name:'Copia email'}).click()
  assert.equal(await desktop.evaluate(()=>window.copied),await desktop.locator('.email a').textContent())
  assert.equal(await desktop.locator('.email [role=status]').textContent(),'Copiata')
  await desktop.keyboard.press('ArrowLeft')
  await desktop.waitForSelector('#sviluppo.active')
  await desktop.click('#lang')
  assert.equal(await desktop.locator('html').getAttribute('lang'),'en')
  await desktop.click('.brand')
  await desktop.click('#projects')
  await desktop.waitForSelector('#sviluppo.active')
  assert.match(await desktop.locator('meta[name=description]').getAttribute('content'),/computer science/)
  await desktop.locator('#lang').focus()
  await desktop.keyboard.press('Tab')
  assert.ok(await desktop.locator('#explore').isHidden())
  assert.equal(await desktop.locator('section.active').getAttribute('id'),'sviluppo')
  assert.equal(await desktop.locator('.timeline a').count(),0)
  assert.equal(await desktop.locator('#home .pdf').getAttribute('href'),'/Mattia-Boschini-EN.pdf')
  assert.match(await desktop.locator('#sviluppo').innerText(),/ComfortAI/)
  await desktop.goto(base+'#pc')
  await desktop.waitForURL('**/#home')
  await desktop.goto(base+'#automazione')
  await desktop.waitForURL('**/#codice')
  await desktop.waitForSelector('#codice.active')
  await desktop.goto(base+'#rete')
  await desktop.waitForURL('**/#server')
  await desktop.waitForSelector('#server.active')
  await desktop.reload()
  await desktop.waitForSelector('html[lang="en"]')
  await desktop.click('#lang')
  await desktop.close()
  if(!render)for(const [w,h] of [[1920,1080],[360,800],[1440,900],[1024,768],[768,1024],[390,844],[360,740],[320,568],[844,390],[640,360],[360,760],[568,320]]) {
    const page=await open(w,h)
    for(let j=0;j<12;j++){
      if(j===6)await page.click('#lang')
      const i=j%6
      await chapter(page,i)
      const bounds=await page.evaluate(i=>{
        const rect=sel=>document.querySelector(sel).getBoundingClientRect()
        const text=rect('section:nth-child('+(i+1)+') article')
        const view=rect('#view')
        return [text.top-rect('header').bottom,innerHeight-text.bottom,innerWidth-text.right,
          view.left<text.right-2 ? view.top-text.bottom : 100,innerWidth-document.documentElement.scrollWidth]
      },i)
      if(Math.min(...bounds)<-1)errors.push([w,h,j,bounds])
      if(j<6 && (w===390 || w===320))await page.screenshot({path:tmpdir()+'/mattia-'+w+'-'+i+'.png'})
    }
    await page.close()
  }
  if(!render) {
    const boot=await browser.newPage({viewport:{width:390,height:844},hasTouch:true})
    await boot.goto(base,{waitUntil:'domcontentloaded'})
    await boot.waitForSelector('#startup .boot-machine')
    await boot.waitForTimeout(660)
    await boot.screenshot({path:tmpdir()+'/mattia-start.png'})
    await boot.waitForSelector('#startup',{state:'detached',timeout:5000})
    await boot.waitForSelector('figure.ready')
    await boot.waitForTimeout(500)
    await boot.screenshot({path:tmpdir()+'/mattia-ready.png'})
    await boot.reload({waitUntil:'domcontentloaded'})
    assert.equal(await boot.locator('#startup').count(),0)
    await boot.waitForSelector('#startup',{state:'detached',timeout:700})
    await boot.close()
    const mobile=await open(390,844,true)
    await mobile.emulateMedia({reducedMotion:'no-preference'})
    await mobile.waitForSelector('#view[data-arrival="1"]')
    const before=Date.now()
    const touch=await mobile.context().newCDPSession(mobile)
    for(const y of [685,620,532,435,340,223,135]){
      await touch.send('Input.dispatchTouchEvent',{type:y===685?'touchStart':'touchMove',touchPoints:[{x:180,y}]})
      await mobile.waitForTimeout(22)
    }
    await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    await mobile.waitForSelector('#view[data-arrival="2"]',{timeout:14000})
    assert.ok(Date.now()-before<5000, 'First stop took too long')
    assert.equal(await mobile.locator('section.active').getAttribute('id'),'codice')
    assert.ok(await mobile.locator('canvas').evaluate(el=>el.width<=el.clientWidth*1.5))
    await mobile.screenshot({path:tmpdir()+'/mattia-touch.png'})
    await chapter(mobile,2)
    await mobile.waitForSelector('#view[data-arrival="3"]',{timeout:14000})
    await mobile.setViewportSize({width:640,height:360})
    await mobile.waitForFunction(()=>document.querySelector('#studio article').getBoundingClientRect().top>=document.querySelector('header').getBoundingClientRect().bottom)
    await mobile.tap('#contact')
    await mobile.waitForSelector('#oggi.active',{timeout:2000})
    assert.equal(await mobile.locator('#contact').isVisible(),false)
    await mobile.tap('.brand')
    await mobile.waitForSelector('#home.active',{timeout:2000})
    await mobile.tap('#projects')
    await mobile.waitForSelector('#sviluppo.active',{timeout:2000})
    await mobile.waitForSelector('#view[data-arrival="5"]')
    await mobile.close()
    const page=await open(1160,780,true)
    await page.emulateMedia({reducedMotion:'no-preference'})
    await page.click('#home .go')
    await page.waitForSelector('#view[data-arrival="2"]')
    await page.waitForSelector('#codice.active')
    await page.mouse.wheel(0,1250)
    await page.waitForFunction(()=>Number(document.documentElement.style.getPropertyValue('--flight'))>.85)
    await page.screenshot({path:tmpdir()+'/mattia-fall.png'})
    await page.waitForSelector('#view[data-arrival="3"]')
    assert.equal(await page.locator('section.active').getAttribute('id'),'studio')
    await page.keyboard.press('ArrowLeft')
    await page.waitForSelector('#view[data-arrival="2"]')
    await page.keyboard.press('ArrowDown')
    await page.waitForSelector('#view[data-arrival="3"]')
    for(const [id,station] of [['server',4],['sviluppo',5],['oggi',6]]){
      await page.keyboard.press('ArrowDown')
      await page.waitForSelector('#view[data-arrival="'+station+'"]',{timeout:14000})
      if(process.env.CAPTURE_ACTIONS){
        await page.waitForTimeout(1400)
        await page.screenshot({path:tmpdir()+'/mattia-action-'+id+'.png'})
      }
    }
    const finishStarted=Date.now()
    await page.waitForSelector('#oggi.active',{timeout:14000})
    await page.waitForFunction(()=>getComputedStyle(document.querySelector('#oggi article')).opacity==='1')
    await page.waitForSelector('#view[data-arrival=""]',{timeout:14000})
    assert.ok(Date.now()-finishStarted < 5000, 'Final gesture exceeds its time budget')
    await page.waitForTimeout(350)
    assert.equal(await page.locator('#view').getAttribute('data-arrival'),'')
    await page.click('.brand')
    await page.waitForSelector('#home.active',{timeout:14000})
    await page.waitForFunction(()=>getComputedStyle(document.querySelector('#home article')).opacity==='1')
    await page.close()
  }
  assert.deepEqual(errors,[])
  console.log(render?'Static renders complete':'Portfolio checks passed')
}finally {await browser.close()}
