const {chromium}=require('@playwright/test');
const assert=require('node:assert/strict'),fs=require('node:fs');
const js=fs.readFileSync(process.argv[2]||'gamma-boot/plugin.js','utf8').replace(/import .*? from ['"]@hermes\/plugin-sdk['"];?/,'const host={state:{gateway:{get:()=>window.gw}}};').replace('export default','window.plug=');
(async()=>{const b=await chromium.launch({channel:'msedge',headless:true});try{
 for(const mode of ['floating','open','failure','skip','reduce','remote','reload','dispose','lost','onboard','other']){
 const p=await b.newPage({reducedMotion:mode==='reduce'?'reduce':'no-preference'});const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.clock.install({time:new Date('2026-01-01T00:00:00Z')});await p.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
 await p.setContent(`<style>html{color-scheme:dark;--theme-foreground:#fff;--theme-background-seed:#121212;--ui-bg-chrome:color-mix(in srgb,#181818,#121212);--theme-primary:#aba;--theme-warm:#cee;--dt-border:#666;--dt-ring:#ecb;--theme-midground:#aaa}body{margin:0}[data-slot=composer-root]{position:absolute;left:42%;top:45%;border-radius:22px;width:450px;height:105px;padding:16px}</style>
 <div id="root"><div data-slot="composer-bounds" style="margin:60px 0 0 290px;height:600px"><div data-slot="composer-root"><div data-slot="composer-surface"><div data-slot="composer-rich-input" contenteditable="true"><p><br></p></div></div></div></div><div data-glass-opaque id="native"><div class="portal-connecting-stack"></div></div></div>`);
 await p.evaluate(mode=>{if(mode==='floating'){const c=document.querySelector('[data-slot=composer-bounds]');const e=document.querySelector('[data-slot=composer-root]');c.parentNode.append(e);document.querySelector('#root').dataset.slot='layout-cover';}window.gw=mode==='reload'?'open':'idle';if(mode==='reload')native.remove();if(mode==='other')history.replaceState({},'', '?win=secondary')},mode==='other'?'skip':mode);
 await p.addScriptTag({content:mode==='other'?js.replaceAll('location.search',"'?win=secondary'"):js});await p.evaluate(()=>plug.register({onDispose(fn){window.dispose=fn}}));
 const active=()=>p.locator('[data-gamma-boot]').count(),run=t=>p.clock.runFor(t);await run(120);if(['reduce','reload','other'].includes(mode)){assert.equal(await active(),0);await p.close();continue}
 assert.equal(await active(),1,'Gamma should start while native connection view exists');
 if(mode==='dispose')await p.evaluate(()=>dispose());
 if(mode==='skip')await p.keyboard.press('Escape');
 if(mode==='remote')await p.evaluate(()=>native.querySelector('div').append(document.createElement('button')));
 if(mode==='failure')await p.evaluate(()=>native.remove());
 if(['floating','open','lost','onboard'].includes(mode)){
 await p.evaluate(()=>window.gw='open');await run(550);assert.equal(await active(),1);await p.evaluate(mode=>{native.remove();if(mode==='onboard'){document.querySelector('[data-slot=composer-root]').remove()}},mode);
 if(mode==='lost'){await run(3400);await p.evaluate(()=>window.gw='closed')}
 if(mode==='open'||mode==='floating'){await run(3200);assert.equal(await active(),1);await run(2300);assert.equal(await p.evaluate(()=>document.activeElement.isContentEditable),true)}
 }
 await run(1700);assert.equal(await active(),0,mode);assert.equal(await p.locator('[data-gamma-style]').count(),0);assert.deepEqual(errors,[]);await p.close();console.log(mode,'OK');
 }
}finally{await b.close()}})();