// Offline recipe for one exact build. Never writes into the supplied Hermes directory.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
if(process.argv.length!==3)throw Error('Usage: node optional/generate.cjs <original-dist>');
const stock=fs.realpathSync(process.argv[2]),asset='assets/main-C7ruhEfk.js';
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const src=fs.readFileSync(stock+'/'+asset,'utf8');if(sha(src)!=='21195aa1741d43acb830984cfa410614884d93f76e426bc08e63bb2ea5136fa3')throw Error('unexpected host generation');
const target='(0,Z.jsx)(IDt,{className:`portal-connecting-canvas`,onReady:i,settings:g,src:ZEt})';
const wrapper=`function GammaWingGuard(props){
 const owns=()=>!!document.getElementById('gamma-first-frame')||!!document.querySelector('[data-gamma-boot]');
 const [active,setActive]=Q.useState(owns);
 Q.useLayoutEffect(()=>{if(!active)return;const check=()=>{if(!owns()){obs.disconnect();setActive(false)}};const obs=new MutationObserver(check);obs.observe(document.head,{childList:true});obs.observe(document.body,{childList:true});check();return()=>obs.disconnect()},[active]);
 return active?null:(0,Z.jsx)(IDt,props)
}`;
if(src.split(target).length!==2||src.split('function qDt(e){').length!==2)throw Error('overlay drift');
const next=src.replace('function qDt(e){',()=>wrapper+'function qDt(e){').replace(target,target.replace('IDt','GammaWingGuard'));
const html=fs.readFileSync(path.join(stock,'index.html'),'utf8');
if(sha(html)!=='6688a9841ac908e6fd2f87d77d6a65cd0e0c0ad1137f3f00f0fa0ebf2db52bcd')throw Error('Unexpected index; use plugin only');
const marker='<script type="module"',head=fs.readFileSync(path.join(__dirname,'prepaint.html'),'utf8').replaceAll('\r','');
const index=html.replace(marker,()=>head+'\n    '+marker);
if(sha(index)!=='2c92570073e18139ac4e3c604fb14457a5460d5806f61f5aa27e9c3515ab0e2d'||sha(next)!=='73d3508f378bc21866448663ad7c9070917943c34151fcfc36741d5a8d38969a')throw Error('Recipe mismatch');
const out=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'Gamma-local-'));
fs.mkdirSync(path.join(out,'assets'));fs.writeFileSync(path.join(out,asset),next,{flag:'wx'});fs.writeFileSync(path.join(out,'index.html'),index,{flag:'wx'});console.log(out);
