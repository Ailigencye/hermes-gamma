// Windows only. Verify before creating a new sibling, never modify the original.
const fs=require('fs'),path=require('path'),assert=require('assert'),hash=x=>require('crypto').createHash('sha256').update(x).digest('hex');
if(process.platform!=='win32'||!process.argv[2]||process.argv.length>4||process.argv[3]&&process.argv[3]!=='--apply')throw Error('node v31/install.cjs <folder containing Hermes.exe> [--apply]');
const home=fs.realpathSync(process.argv[2]),target=path.join(path.dirname(home),'Hermes-Gamma-3.1.0');
const sub='resources/app.asar.unpacked/dist',src=path.join(home,sub)+'/',dst=path.join(target,sub)+'/';
const read=f=>fs.readFileSync(f,'utf8'),own=f=>read(path.join(__dirname,f)).replaceAll('\r',''),original=own('../gamma-boot/plugin.js');
assert.equal(hash(original),'b81d2336232e0f30b8ecd2df7c96e98fa54664d4652c876563ea963c81af108b');
assert.equal(hash(fs.readFileSync(path.join(home,'Hermes.exe'))),'1aaf7bd24a99ac62b9150ca3d1303debc7140a836669d43cba217f7a05a39c70','Unsupported Hermes.exe');
assert.equal(hash(fs.readFileSync(path.join(home,'resources/app.asar'))),'8d598982ddc5e0c7f77d0198c24e89a380f51908788ff00778613a589ed44883','Unsupported app.asar');
const sdk='assets/sdk-D1wFRdEz.js',entry='electron-main.mjs',pre='electron-preload.js';const base={ [sdk]:'626c91b0a6d56f0b19ae29c6fc43eb1b403449e315b0033042af76a278ace4c3',[entry]:'56b5756f3d26b2d9cecf7de936fdb00f43fb910e79aab6d97692e976fe29597b',[pre]:'26d023ec07156a648eec65e0a4f9f00089e40692ab9de46177f4d0500db49afe'};
for(const f in base)assert.equal(hash(read(src+f)),base[f],`Unsupported build: ${f}`);
const asset='assets/main-C7ruhEfk.js';let html=read(src+'index.html'),wing=read(src+asset);
if(hash(html)==='6688a9841ac908e6fd2f87d77d6a65cd0e0c0ad1137f3f00f0fa0ebf2db52bcd'){
 const src=wing;
if(hash(src)!=='21195aa1741d43acb830984cfa410614884d93f76e426bc08e63bb2ea5136fa3')throw Error('unexpected host generation');
const target='(0,Z.jsx)(IDt,{className:`portal-connecting-canvas`,onReady:i,settings:g,src:ZEt})';
const wrapper=`function GammaWingGuard(props){
 const owns=()=>!!document.getElementById('gamma-first-frame')||!!document.querySelector('[data-gamma-boot]');
 const [active,setActive]=Q.useState(owns);
 Q.useLayoutEffect(()=>{if(!active)return;const check=()=>{if(!owns()){obs.disconnect();setActive(false)}};const obs=new MutationObserver(check);obs.observe(document.head,{childList:true});obs.observe(document.body,{childList:true});check();return()=>obs.disconnect()},[active]);
 return active?null:(0,Z.jsx)(IDt,props)
}`;
if(src.split(target).length!==2||src.split('function qDt(e){').length!==2)throw Error('overlay drift');
const next=src.replace('function qDt(e){',()=>wrapper+'function qDt(e){').replace(target,target.replace('IDt','GammaWingGuard'));
wing=next;html=html.replace('<script type="module"',()=>own('../optional/prepaint.html')+'\n    <script type="module"');}
assert.equal(hash(wing),'73d3508f378bc21866448663ad7c9070917943c34151fcfc36741d5a8d38969a');assert.equal(hash(html),'2c92570073e18139ac4e3c604fb14457a5460d5806f61f5aa27e9c3515ab0e2d');
html=html.replaceAll("window.addEventListener('pointerdown',release,true);",'').replaceAll("window.removeEventListener('pointerdown',release,true)",'').replace('document.head.append(gate);',`document.head.append(gate);
      const controller=new AbortController(),limitInput=setTimeout(()=>controller.abort(),120000);
      const guardInput=e=>{if(!gate.isConnected&&!document.querySelector('[data-gamma-boot]')){clearTimeout(limitInput);controller.abort();return}
        if(document.querySelector('.portal-connecting-stack button,dialog[open],[role=alertdialog],[role=dialog][aria-modal=true]'))return;
        e.preventDefault();e.stopImmediatePropagation()};
      for(const action of ['pointerdown','mousedown','mouseup','pointerup','click','contextmenu','auxclick'])window.addEventListener(action,guardInput,{capture:true,passive:false,signal:controller.signal});`).replace('visibility:hidden!important','display:none!important');
const code=own('renderer.js');assert(code.length>16000);const marker='async function xB(e,t,n={}){Bz();';assert.equal(read(src+sdk).split(marker).length,2);
const files={'index.html':html,[asset]:wing,[pre]:read(src+pre)+'\n'+own('host.js'),[entry]:read(src+entry)+'\n'+own('main.mjs').trimEnd()+'\n','gamma31-preload.cjs':own('orbit.cjs'),'gamma31.html':own('template.html').replace('/*CODE*/',()=>JSON.stringify(code)),[sdk]:read(src+sdk).replace(marker,()=>marker+'if(typeof e==="string"&&e.replaceAll("\\r","")==='+JSON.stringify(original.replaceAll('\r',''))+')e='+JSON.stringify(own('adapter.js'))+';')};
assert.equal(hash(html),'42cf17d666a2e43f3b0517e51ac07c3ac2fa22fdf322a69c527aee9d0d09d298');
if(fs.existsSync(target))throw Error('Destination already exists; refusing to overwrite');
function check(dir){for(const item of fs.readdirSync(dir,{withFileTypes:true})){if(item.isSymbolicLink())throw Error('Links are not supported');if(item.isDirectory())check(path.join(dir,item.name))}}
check(home);console.log('Compatible host. New folder:',target);if(process.argv[3]!=='--apply'){console.log('Check only. Nothing written.');process.exit(0)}
fs.mkdirSync(target);fs.cpSync(home,target,{recursive:true,force:false,errorOnExist:true});
for(const [name,data] of Object.entries(files)){fs.writeFileSync(dst+name,data);assert.equal(hash(read(dst+name)),hash(data))}
console.log('Verified. Enable the bundled gamma-boot plugin and start the NEW Hermes.exe.');
