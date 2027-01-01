// Gamma Worker • standalone Hermes Desktop renderer plugin. SDK for lifecycle; DOM for geometry only.
import {host} from '@hermes/plugin-sdk';
export default {id:'gamma-boot',name:'Gamma · 启动轨道',version:'4.1.0',register(ctx){
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),params=new URLSearchParams(location.search);
 const native=()=>document.querySelector('.portal-connecting-stack');
 if(reduce.matches||params.has('win')||params.has('connecting')||window!==window.top||!native()||performance.now()>20000||document.querySelector('[data-gamma-boot]'))return;
 const marker=Symbol.for('hermes.gamma.played');if(document[marker])return;document[marker]=true;
 const root=document.documentElement,layer=document.createElement('div'),css=document.createElement('style');
 const veil=document.createElement('div'),aura=document.createElement('div');let cv=document.createElement('canvas');
 const {min,max}=Math,alpha=(c,v)=>c+Math.round(max(0,min(1,v))*255).toString(16).padStart(2,'0');
 let W,H,geo,ink,bg,accent,edge,ring,mid,signal,light,canvasTone,worker,local,url,ready=false,done=false,started=false,lastAge=0,lastLayout='',stable=0,goneAt=0,lastBeat=performance.now(),dim,theme,nextRead=0,timer,watch,bootTimer;
  layer.dataset.gammaBoot='intro';layer.setAttribute('aria-hidden','true');css.dataset.gammaStyle='';
 layer.style.cssText='position:fixed;inset:0;pointer-events:auto;overflow:hidden;isolation:isolate;z-index:calc(var(--z-connecting,1200) + 1)';
 for(const el of [veil,aura,cv]){el.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';layer.append(el)}
 const sensor=document.createElement('i');sensor.style.cssText='position:absolute;visibility:hidden;width:0;height:0';layer.append(sensor);
 const swatch=document.createElement('canvas');swatch.width=swatch.height=1;const rgb=swatch.getContext('2d',{willReadFrequently:true});if(!rgb)return;
 function readTheme(){
  const color=(key,alt)=>{sensor.style.color=`var(--${key},var(--${alt}))`;const c=getComputedStyle(sensor).color;rgb.clearRect(0,0,1,1);rgb.fillStyle=c;rgb.fillRect(0,0,1,1);return '#'+[...rgb.getImageData(0,0,1,1).data.slice(0,3)].map(n=>n.toString(16).padStart(2,'0')).join('')};
  bg=color('ui-chat-surface-background','theme-background-seed');canvasTone=color('portal-surface-canvas','ui-bg-chrome');ink=color('theme-foreground','foreground');accent=color('theme-primary','theme-foreground');edge=color('dt-border','theme-midground');ring=color('dt-ring','theme-primary');mid=color('theme-midground','dt-ring');signal=color('theme-warm','theme-primary');light=getComputedStyle(root).colorScheme==='light'||root.dataset.hermesMode==='light';veil.style.background=bg;
 }
 // Gamma / optical bench. Canvas coordinates are logical pixels, z is positive toward the viewer.

  const rect=p=>{const a=p.getBoundingClientRect();return {x:a.left,y:a.top,w:a.width,h:a.height,r:min(a.height/2,a.width/2,parseFloat(getComputedStyle(p).borderTopLeftRadius)||0)}};
 function measure(){
  const editors=[...document.querySelectorAll('[data-slot="composer-root"] [contenteditable="true"]')].filter(e=>e.isContentEditable&&e.getAttribute('aria-disabled')!=='true'&&!e.closest('[inert],[aria-hidden="true"]')&&e.checkVisibility({visibilityProperty:true})&&e.getBoundingClientRect().width>12);
  const ed=editors.find(e=>e.contains(document.activeElement))||editors[0];if(!ed)return null;
  const surface=ed.closest('[data-slot="composer-surface"]')||ed.closest('[data-slot="composer-root"]');
  const cover=ed.closest('[data-slot="layout-cover"]');
  // Portal floats its dock beside the thread. Match to the pane under the actual editor, not the first split.
  const point=ed.getBoundingClientRect();
  const bounds=ed.closest('[data-slot="composer-bounds"]')||[...(cover||document).querySelectorAll('[data-slot="composer-bounds"]')].find(node=>{const r=node.getBoundingClientRect();return r.left<=point.x+point.width/2&&r.right>=point.x+point.width/2&&r.top<=point.y+point.height/2&&r.bottom>=point.y+point.height/2});if(!bounds)return null;
  const frame=cover?rect(cover):{x:0,y:0,w:W,h:H,r:0},box=rect(surface),chat=rect(bounds),p=rect(ed);
  if(box.w<40||box.h<12||p.x<0||p.x>W||p.y<0||p.y>H||chat.w<30||!frame.w)return null;
  const cs=getComputedStyle(ed),sel=window.getSelection(),caret=[p.x+(parseFloat(cs.paddingLeft)||0)+1,p.y+p.h/2];
  if(sel?.rangeCount&&ed.contains(sel.focusNode)){const r=sel.getRangeAt(0).cloneRange();r.collapse(false);const b=r.getBoundingClientRect();if(b.height&&b.x>=p.x-1&&b.right<=p.x+p.w+1&&b.y>=p.y-1&&b.y<=p.y+p.h){caret[0]=b.x;caret[1]=b.y+b.height/2}}
  return {ed,frame,box,divider:chat.x-.5,header:chat.y-.5,caret};
 }
// Keep the expensive facet gradients in a small local texture, not a full-window command list.

  const fx=[];let shown=false;
 function sheet(){css.textContent=`#root [data-slot="composer-root"] [contenteditable]{caret-color:transparent!important}`;document.head.append(css);
  // Animate isolated elements without changing inherited variables on the entire React tree.
  const hide=(sel,a,b)=>{for(const node of document.querySelectorAll('#root '+sel)){
    if(node.contains(geo.ed)&&!node.matches('[data-slot=composer-root]'))continue;
    const anim=node.animate([{opacity:0},{opacity:getComputedStyle(node).opacity}],{duration:(b-a)*1000,delay:a*1000,easing:'ease-in-out',fill:'backwards'});anim.pause();anim.currentTime=0;fx.push(anim)}};
  hide('[data-slot=sidebar]',1.32,1.96);hide('[data-slot=layout-cover] [data-window-drag]:not([data-window-drag] [data-window-drag])',1.63,2.15);
  hide('[data-slot=aui_thread-viewport]',1.76,2.23);hide('[data-slot=composer-dock] > :first-child:not([data-slot=composer-root])',1.76,2.23);
  hide('[data-slot=composer-root]',1.29,1.99);hide('[data-slot=portal-composer-placeholder]',2.4,2.68);
  const surface=geo.ed.closest('[data-slot=composer-surface]');if(surface){const pulse=surface.animate([{boxShadow:'none'},{boxShadow:`0 0 0 1.5px ${alpha(ring,.83)},0 0 18px ${alpha(ring,.24)}`,offset:.46},{boxShadow:'none'}],{delay:2360,duration:550,easing:'ease-in-out'});pulse.pause();pulse.currentTime=0;fx.push(pulse)}
 }

 // No DOM references: this same function also supports an inline fallback.
 const events=['pointerdown','pointerup','mousedown','mouseup','click','dblclick','contextmenu','auxclick','wheel','touchstart'];
 const absorb=e=>{if(layer.isConnected&&!document.querySelector('dialog[open],[role=alertdialog],[role=dialog][aria-modal=true],.portal-connecting-stack button')){e.preventDefault();e.stopImmediatePropagation()}};
 function key(e){if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();finish()}else if(ready&&!['Shift','Alt','Control','Meta'].includes(e.key))finish()}
 function release(){clearTimeout(bootTimer);if(url){URL.revokeObjectURL(url);url=null}}
 function finish(){if(done)return;done=true;release();clearTimeout(timer);watch?.disconnect();worker?.terminate();local?.({stop:true});for(const f of fx)f.cancel();for(const e of events)window.removeEventListener(e,absorb,true);window.removeEventListener('keydown',key,true);window.removeEventListener('resize',refresh);document.removeEventListener('visibilitychange',visibility);reduce.removeEventListener('change',finish);css.remove();layer.remove()}
 function send(msg){if(done)return;if(worker)worker.postMessage(msg);else local?.(msg)}
 function visibility(){if(document.hidden&&ready)return finish();lastBeat=performance.now();send({pause:document.hidden})}
 function palette(){readTheme();const R=min(H*.248,W*.294,286);aura.style.background=`radial-gradient(circle ${R*2.45}px at 50% 50%,${alpha(ring,light?.11:.165)},${alpha(ring,light?.045:.068)} 41%,${alpha(ring,0)})`;return {ink,bg,accent,edge,ring,mid,signal,light,canvasTone}}
 function refresh(){if(done)return;W=innerWidth;H=innerHeight;dim=[W,H,min(devicePixelRatio||1,2)];theme=palette();nextRead=0;if(worker||local)send({size:dim,palette:theme})}
 function layout(){const {ed,...data}=geo;return data}
 function onFrame(msg){if(done)return;try{
  if(msg.aperture){veil.style.visibility='hidden';return}if(msg.failed)return fallback();lastBeat=performance.now();lastAge=msg.age||lastAge;
  if(msg.stage==='done')return finish();
  if(!started){started=true;release();layer.dataset.engine='view';veil.style.visibility=aura.style.visibility='hidden';fx.unshift(aura.animate([{opacity:0},{opacity:1}],{duration:1280,delay:460,fill:'both',easing:'ease-in-out'}))}
  if(layer.dataset.gammaBoot!==msg.stage)layer.dataset.gammaBoot=msg.stage;
  if(msg.stage==='unfold'&&!shown){shown=true;
   const lag=max(0,performance.timeOrigin+performance.now()-msg.stamp+msg.d*1000);
   fx.push(aura.animate([{opacity:1},{opacity:0}],{delay:40,duration:750,easing:'ease-in-out',fill:'forwards'}));
   for(const f of fx.slice(1)){f.play();f.currentTime=lag}
  }
  if(msg.stage==='land'&&css.sheet?.cssRules.length){css.sheet.deleteRule(0);const a=document.activeElement;if(!a||a===document.body||a===root||a===geo.ed)geo.ed.focus({preventScroll:true})}
 }catch{finish()}}
 function fallback(){finish()}
 function launch(){
  const post=window.gamma31.start({size:dim,palette:theme},onFrame);if(!post)return finish();worker={postMessage:post,terminate:()=>post({stop:true})};bootTimer=setTimeout(finish,5000);
 }
 function poll(){if(done)return;try{
  const now=performance.now(),wing=native(),socket=host.state.gateway.get();
  if(wing?.querySelector('button')||document.querySelector('[data-remote-boot-retry],dialog[open],[role="alertdialog"],[role="dialog"][aria-modal="true"]')||(!document.hidden&&now-lastBeat>4200))return finish();
  if(ready&&(socket!=='open'||wing||!geo.ed.isConnected))return finish();
  if(W!==innerWidth||H!==innerHeight||dim[2]!==min(2,devicePixelRatio))refresh();
  if(!wing&&!ready){if(!goneAt)goneAt=now;if(socket!=='open'||now-goneAt>1500||document.hidden)return finish();
   const m=measure();if(m){geo=m;const sig=JSON.stringify([m.frame,m.box,m.header,m.divider]);stable=lastLayout===sig?stable+1:0;lastLayout=sig;
    if(stable>=2&&started&&now-goneAt>=310){ready=true;sheet();lastLayout=JSON.stringify(layout());send({ready:true,layout:layout()});nextRead=now+100}}
  }else if(wing){stable=goneAt=0}
  if(ready&&now>=nextRead){const m=measure();if(!m||geo.ed!==m.ed)return finish();geo=m;const data=layout(),sig=JSON.stringify(data);if(lastLayout!==sig){lastLayout=sig;send({layout:data})}nextRead=now+85}
  timer=setTimeout(poll,wing?64:ready?40:22);
 }catch{finish()}}
 ctx.onDispose(finish);try{
  css.textContent='.portal-connecting-stack:not(:has(button))>:is(.portal-connecting-wing,.portal-connecting-copy){display:none!important;animation:none!important}';document.head.append(css);aura.style.opacity=0;document.body.append(layer);refresh();
  watch=new MutationObserver(()=>{if(!done){theme=palette();send({palette:theme})}});watch.observe(root,{attributes:true,attributeFilter:['style','class','data-hermes-mode','data-custom-skin','data-shell']});
  for(const e of events)window.addEventListener(e,absorb,{capture:true,passive:false});window.addEventListener('keydown',key,true);window.addEventListener('resize',refresh);document.addEventListener('visibilitychange',visibility);reduce.addEventListener('change',finish);
  launch();poll();
 }catch{finish()}
}};