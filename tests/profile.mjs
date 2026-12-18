import {chromium} from 'playwright-core'
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
  const page=await browser.newPage()
  for(const lang of ['IT','EN']){
    await page.goto('http://127.0.0.1:5187/tests/profile.html?'+lang.toLowerCase())
    await page.evaluate(()=>document.fonts.ready)
    await page.pdf({path:'public/Mattia-Boschini-'+lang+'.pdf',format:'A4',preferCSSPageSize:true,printBackground:true})
  }
}finally{await browser.close()}
