import {chromium} from 'playwright'
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
const page=await browser.newPage({viewport:{width:1056,height:594}})
page.on('console',m=>console.log(m.text().slice(0,600)))
page.on('pageerror',console.error)
for(const h of ['','0','650','1250']){
await page.goto('http://localhost:5173/?'+h+''+(h?'#'+h:''))
await page.waitForTimeout(600)
await page.screenshot({path:'/tmp/a'+h+'.jpg'})
}
await browser.close()
