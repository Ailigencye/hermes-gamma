const {chromium}=require('@playwright/test'),assert=require('node:assert/strict'),path=require('path');
(async()=>{let b=await chromium.launch({channel:'msedge'});try{
let p=await b.newPage({viewport:{width:800,height:500}}),errors=[];
p.on('pageerror',e=>errors.push(e.message));p.on('request',q=>{if(!q.url().startsWith('file:'))errors.push('external')});
await p.goto(require('url').pathToFileURL(path.resolve('preview.html')).href);assert.deepEqual(errors,[]);
await p.evaluate(()=>{Gamma.inspect(8.7);document.querySelector('#clean').click()});
for(const id of await p.locator('option').evaluateAll(es=>es.map(e=>e.value)))await p.evaluate(id=>{Gamma.choose(id);Gamma.inspect(8.7)},id);
await p.evaluate(()=>Gamma.choose('dionysus-dark'));
if(process.env.FRAMES){for(let i=0;i<=117;i++){await p.evaluate(i=>Gamma.inspect(Math.min(8.5,i/10),i<85?-1:(i-85)/10),i);await p.screenshot({path:path.join(process.env.FRAMES,i+'.png')})}}
await p.evaluate(()=>{Gamma.inspect(9);Gamma.ready()});await p.waitForFunction(()=>Gamma.status().d>=3.2);await p.keyboard.press('r');await p.waitForTimeout(180);assert((await p.evaluate(()=>Gamma.status())).t<1);assert.deepEqual(errors,[]);console.log('preview PASS')
}finally{await b.close()}})()