import {chromium} from 'playwright-core'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try {
 const page=await browser.newPage({viewport:{width:1040,height:710}})
 page.on('pageerror',err=>console.log(err))
 await page.goto('http://127.0.0.1:5187/')
 await page.waitForSelector('figure.ready')
 await page.addStyleTag({content:'html {scroll-behavior:auto}'})
 for(const id of process.argv.slice(2)){
   await page.emulateMedia({reducedMotion:'reduce'})
   await page.locator('#'+id).scrollIntoViewIfNeeded()
   await page.waitForSelector('#'+id+'.active')
   await page.waitForTimeout(100)
   await page.emulateMedia({reducedMotion:'no-preference'})
   await page.waitForSelector('#view:not([data-arrival=""])')
   await page.waitForTimeout(process.env.POSE_MS ? Number(process.env.POSE_MS) : 1870)
   await page.locator('#view').screenshot({path:'/private/tmp/mattia-pose-'+id+'.png'})
   console.log(id)
 }
}finally{await browser.close()}
