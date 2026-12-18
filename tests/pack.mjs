import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const station=Number(process.argv[2]??2)
const dest=process.env.TO_CHAPTER
const id=['home','pc','codice','studio','server','sviluppo','oggi'][station]
const samples=process.argv.length>3 ? process.argv.slice(3).map(Number) : [390,760,1070,1410,1680,1790,1860,1930,2530,3220,4280,5460,6310]
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try {
 const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true})
 const errors=[]
 page.on('pageerror',err=>errors.push(err.message))
 await page.addInitScript(()=>{
   const frames=new Map()
   let key=0,now=0
   window.requestAnimationFrame=cb=>{frames.set(++key,cb);return key}
   window.cancelAnimationFrame=id=>frames.delete(id)
   window.step=(ms)=>{
     while(ms>0){
       const dt=Math.min(40,ms)
       ms-=dt
       now+=dt
       const queue=[...frames.values()]
       frames.clear()
       for(const cb of queue)cb(now)
     }
   }
 })
 await page.goto((process.env.BASE_URL||'http://127.0.0.1:5187/')+'#'+id)
 await page.waitForSelector('canvas',{state:'attached'})
 await page.evaluate(id=>{
   document.documentElement.style.scrollBehavior='auto'
   window.step(40)
   document.getElementById(id).scrollIntoView({behavior:'instant'})
 },id)
 await page.waitForTimeout(300)
 await page.evaluate(({id,station})=>{
   document.documentElement.style.scrollSnapType='none'
   window.scrollTo(0,document.getElementById(id).offsetTop)
   dispatchEvent(new Event('scroll'))
   for(let i=0;i<180 && document.querySelector('#view').dataset.arrival!==String(station);i++)window.step(40)
 },{id,station})
 assert.equal(await page.locator('#view').getAttribute('data-arrival'),String(station))
 // Optional transition captures, e.g. TO_CHAPTER=codice node tests/pack.mjs 1 450 650 900
 if(dest)await page.evaluate(dest=>{
   window.step(7600)
   window.scrollTo(0,document.getElementById(dest).offsetTop)
   dispatchEvent(new Event('scroll'))
 },dest)
 const clip=await page.locator('#view').boundingBox()
 let prev=0
 for(const ms of samples){
   await page.evaluate(dt=>window.step(dt),ms-prev)
   prev=ms
   if(!dest)assert.equal(await page.locator("section.active").getAttribute("id"),id)
   await page.screenshot({clip,path:'/private/tmp/mattia-'+(station===2?'pack':id)+'-'+ms+'.png'})
 }
 if(dest){
   await page.evaluate(()=>window.step(2600))
   assert.equal(await page.locator("section.active").getAttribute("id"),dest)
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
