import {chromium} from 'playwright-core'
import {fileURLToPath} from 'node:url'

const browser=await chromium.launch({channel:'chrome',headless:true})
try{
  const page=await browser.newPage()
  for(const lang of ['IT','EN']){
    await page.goto(new URL('./profile.html?'+lang.toLowerCase(),import.meta.url).href)
    await page.evaluate(()=>document.fonts.ready)
    await page.pdf({path:fileURLToPath(new URL('../public/Mattia-Boschini-'+lang+'.pdf',import.meta.url)),format:'A4',preferCSSPageSize:true,printBackground:true,tagged:true})
  }
}finally{await browser.close()}
