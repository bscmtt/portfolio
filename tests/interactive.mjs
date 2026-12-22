import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'})
const errors=[]
try{
  for(const [width,height] of [[1440,900],[390,844],[320,568],[844,390]]){
    const p=await b.newPage({viewport:{width,height},reducedMotion:'reduce'})
    p.setDefaultTimeout(7500)
    p.on('pageerror',e=>errors.push(e.message))
    await p.goto((process.env.BASE_URL||'http://127.0.0.1:5187/')+'#home')
    await p.waitForSelector('figure.ready')
    assert.equal(await p.locator('.timeline,#lab,#explore,#audio,#replay-city,[data-station],figure button').count(),0)
    for(const id of ['home','codice','studio','server','sviluppo','oggi']){
      if(id!=='home')await p.keyboard.press('ArrowDown')
      await p.waitForSelector('#'+id+'.active')
      const box=await p.locator('#view canvas').boundingBox()
      assert.ok(box.width>0 && box.height>0)
      await p.mouse.click(box.x+box.width/2,box.y+box.height/2)
      assert.equal(await p.locator('dialog[open]').count(),0)
    }
    assert.deepEqual(errors,[])
    console.log(width,'OK')
    await p.close()
  }
}finally{await b.close()}
