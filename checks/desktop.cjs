const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true})
try{
const p=await b.newPage({viewport:{width:1360,height:830},deviceScaleFactor:0.6})
p.setDefaultTimeout(10000)
p.on('pageerror',e=>console.log('error',e.message))
p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,100))})
const origin='http://127.0.0.1:8083'
let populated=false
await p.route('**/api/**',r=>{
const key=new URL(r.request().url()).pathname.slice(5)
const fake={'auth/login':{accessToken:'fixture',name:'Alex'},'auth/refresh':{accessToken:'fixture'},'settings/profile':{name:'Alex',email:'alex@example.test'},'settings/business':{},clients:[{id:1,name:'Studio',email:'test@example.test'}],'clients/invoices':[{id:1,status:'PAID',clientName:'Studio',amount:43000,dueDate:'2026-12-01'},{id:2,status:'PENDING',amount:20000,clientName:'Studio',dueDate:'2027-01-10'}],projects:[{id:1,name:'Brand launch',status:'ACTIVE',deadline:'2026-12-31',client:{name:'Studio'}}],expenses:[{name:'Hosting',amount:2100,date:'2026-11-12',id:1}]}
return r.fulfill({json:(populated||key.startsWith('auth/')||key.startsWith('settings/'))?fake[key]||[]:[]})
})
async function shot(name){
await p.waitForTimeout(1000)
console.log(name,await p.evaluate(()=>[document.body.innerText.slice(0,35),...Array.from(document.querySelectorAll('main,.fos-content')).map(x=>x.scrollWidth-x.clientWidth)]))
await p.screenshot({path:'../desktop-'+name+'.png'})
}
await p.goto(origin+'/login')
await p.locator('#email').waitFor()
await shot('login')
await p.locator('#email').fill('Alex')
await p.locator('#password').fill('example')
await p.locator('#password').press('Enter')
await p.waitForURL(origin+'/')
await shot('empty')
await p.getByText('Add first client',{exact:false}).click()
await shot('create')
populated=true
await p.goto(origin+'/')
await p.getByText('Payment follow-up').waitFor()
await shot('full')
await p.getByLabel('Toggle sidebar').click(); await p.locator('.fos-rail').waitFor({state:'hidden'}); await p.getByLabel('Toggle sidebar').click(); await p.getByLabel('Toggle theme').click()
await shot('light')
await p.getByLabel('Find a page or action').click()
await p.getByLabel('Search pages and actions').fill('invoice')
await p.getByText('Create invoice',{exact:true}).click()
await p.getByRole('dialog').getByRole('heading',{name:'Create Invoice'}).waitFor()
await p.keyboard.press('Escape')
await p.goto(origin+'/')
await p.getByText('Payment follow-up').waitFor(); await p.keyboard.press('Control+k')
await p.getByLabel('Search pages and actions').fill('projects')

await p.locator('[role=dialog]').getByText('Projects',{exact:true}).click()
await shot('projects')
for (let key of ['invoices','expenses','clients','recurring-invoices','reports','settings','register']){
if(key==='register')await p.evaluate(()=>{sessionStorage.clear();localStorage.clear()})
await p.goto(origin+'/'+key);await shot(key)
if(key==='invoices'){
await p.locator('button[aria-label^="Actions for"]').first().click()
const dl=p.waitForEvent('download')
await p.getByText('Download PDF',{exact:true}).click()
console.log('PDF action', (await dl).suggestedFilename())
await p.getByText('New Invoice',{exact:true}).click()
await shot('createinvoice')
await p.keyboard.press('Escape')
}
}
}finally{await b.close()}
})()
