import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'

const b=await chromium.launch({channel:'chrome'})
const base=process.env.BASE_URL||'http://127.0.0.1:5187/'
const errors=[]
try{
  for(const [width,height] of [[1440,900],[390,844],[320,568]]){
    const p=await b.newPage({viewport:{width,height},hasTouch:width<600})
    p.on('pageerror',e=>errors.push(e.message))
    p.setDefaultTimeout(14000)
    await p.goto(base+'#studio')
    await p.waitForSelector('figure.ready')
    await p.waitForSelector('#studio.active')
    await p.evaluate(()=>{
      window.states=[]
      const view=document.querySelector('#view')
      const observer=new MutationObserver(()=>{
        window.states.push([view.dataset.network,Number(document.documentElement.style.getPropertyValue('--route'))*5,performance.now()])
      })
      observer.observe(view,{attributeFilter:['data-network']})
    })
    await p.mouse.wheel(0,800)
    await p.mouse.wheel(0,800)
    await p.waitForSelector('#view[data-arrival="4"]')
    await p.waitForSelector('#view[data-network="console"]')
    assert.equal(await p.evaluate(()=>Math.round(scrollY/document.querySelector('#codice').offsetTop)),3)
    await p.mouse.wheel(0,800)
    await p.waitForSelector('#view[data-arrival="5"]')
    const states=await p.evaluate(()=>window.states)
    const phase=n=>states.find(([name])=>name===n)
    assert.ok(phase('console')[1]<3)
    assert.ok(phase('building')[1]<3.07)
    assert.ok(phase('lighting')[1]<3.2)
    assert.ok(phase('city')[1]<3.11)
    console.log(width,states.map(([s,x])=>[s,x.toFixed(2)]))
    const snap=async label=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+label+'-'+width+'.png'})}
    const click=async locator=>width<600?locator.tap():locator.click()
    await p.waitForSelector('html:not(.travelling)')
    await snap('Progetti')
    assert.deepEqual(await p.locator('section.active dt').allTextContents(),['ComforTables','Dental','ComfortAI','InvisionTech Group'])
    assert.ok(await p.locator('#explore').isHidden())
    assert.equal(await p.locator('section.active :is(button,input,a)').count(),0)
    await p.waitForSelector('#view[data-arrival=""]')
    await snap('Progetti')
    await p.keyboard.press('ArrowDown')
    await p.waitForSelector('#view[data-arrival="6"]')
    await p.waitForSelector('#view[data-greeting="reach"]')
    await snap('Stretta')
    await p.waitForSelector('#view[data-greeting="done"]')
    await p.locator('#server').evaluate(el=>el.scrollIntoView({behavior:'instant'}))
    await p.waitForSelector('#view[data-arrival="4"]')
    await p.waitForSelector('#view[data-network="city"]')
    await snap('Citta')
    await p.keyboard.press('ArrowDown')
    await p.waitForFunction(()=>Number(document.documentElement.style.getPropertyValue('--route'))*5>3.32)
    await p.keyboard.press('ArrowUp')
    await p.waitForSelector('#view[data-arrival="4"]')
    await p.click('#contact')
    await p.waitForSelector('#view[data-arrival="6"]')
    await p.waitForSelector('#view[data-arrival=""]')
    await snap('Finale')
    await p.close()
  }
  assert.deepEqual(errors,[])
}finally{await b.close()}
