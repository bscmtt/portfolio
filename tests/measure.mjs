import {chromium} from 'playwright-core'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
  for(const [width,height] of [[1440,900],[390,844]]){
    const p=await browser.newPage({viewport:{width,height},hasTouch:width<600,deviceScaleFactor:1})
    await p.addInitScript(()=>{
      window.draws=0
      for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
        const gl=WebGL2RenderingContext.prototype,original=gl[name]
        gl[name]=function(...args){window.draws++;return original.apply(this,args)}
      }
    })
    await p.goto((process.env.BASE_URL||'http://127.0.0.1:5187/')+'#home')
    await p.waitForSelector('figure.ready')
    const result=await p.evaluate(async()=>{
      const gl=document.querySelector('canvas').getContext('webgl2')
      const ext=gl.getExtension('WEBGL_debug_renderer_info')
      const gpu=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unknown'
      const ready=performance.now()
      const frames=[],calls=[]
      let then=ready,prev=window.draws
      while(performance.now()-ready<4000){
        await new Promise(resolve=>requestAnimationFrame(resolve))
        const now=performance.now()
        if(window.draws>prev){
          frames.push(now-then);then=now
          calls.push(window.draws-prev);prev=window.draws
        }
      }
      return {gpu,readyMs:Math.round(ready),fps:+(1000*frames.length/(performance.now()-ready)).toFixed(1),drawCallsMedian:calls.sort((a,b)=>a-b)[Math.floor(calls.length/2)],buffer:[gl.drawingBufferWidth,gl.drawingBufferHeight]}
    })
    console.log(width,result)
    await p.emulateMedia({reducedMotion:'reduce'})
    const cdp=await p.context().newCDPSession(p)
    const memory=[]
    for(let i=0;i<4;i++){
      for(const index of [1,2,3,4,5,0]){
        await p.locator('section').nth(index).evaluate(el=>el.scrollIntoView({behavior:'instant'}))
        await p.waitForFunction(i=>document.querySelectorAll('section')[i].classList.contains('active'),index)
      }
      await cdp.send('HeapProfiler.collectGarbage')
      const {usedSize}=await cdp.send('Runtime.getHeapUsage')
      const {nodes,jsEventListeners}=await cdp.send('Memory.getDOMCounters')
      memory.push({heapMB:+(usedSize/1e6).toFixed(2),nodes,jsEventListeners})
    }
    console.log(memory)
    await p.close()
  }
}finally{await browser.close()}
