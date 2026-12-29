// Derive the same drawing engine from the approved V2 sources. No preview markup or dependencies.
const fs=require('node:fs'),path=require('node:path');process.chdir(__dirname);
const read=p=>fs.readFileSync(p,'utf8').replaceAll('\r','');
const optics=read('source/optics.js'),director=read('source/director.js');
function part(s,a,b){const i=s.indexOf(a),j=s.indexOf(b,i+1);if(i<0||j<i)throw Error('V2 API mismatch '+a);return s.slice(i,j)}
const engine=optics.replace('function jewel(', 'function facets(').replace('return {i,k,birth,lift,turn,lighting,on,at,d,t,etch}', 'return {i,k,birth,lift,turn,lighting,on,at,d,t,etch,ct,st,size,ratio}').split('function arm(')[0].concat(read('source/arm.js')).replace(part(optics,'const $=','const PI='),`const $=key=>key==='field'?cv:aura;\n`).replace(part(optics,'function shade()', ' hot=tint('),`function shade(){readTheme();\n`);
const result=read('source/adapter.js').replace('/*ENGINE*/',()=>engine).replace('/*RIM*/',()=>part(director,'function rimLight','const phases='))
 .replace('/*TIME*/',()=>part(director,'function accelerate','function frame(')).replace('/*DRAW*/',()=>part(director,' arrival(t,d);','ui()}'));
if(/#mock|\$\('mock'\)|\bfetch\(|localStorage|\.innerHTML|\bwindow\.Gamma/.test(result))throw Error('unexpected preview or network code');
fs.mkdirSync('gamma-boot',{recursive:true});fs.writeFileSync('gamma-boot/plugin.js',result);console.log('built',Buffer.byteLength(result));