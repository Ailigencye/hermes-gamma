// Gamma V2 • standalone Hermes Desktop renderer plugin. SDK for lifecycle; DOM for geometry only.
import {host} from '@hermes/plugin-sdk';
export default {id:'gamma-boot',name:'Gamma · 启动轨道',version:'2.3.0',register(ctx){
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),params=new URLSearchParams(location.search);
 const native=()=>document.querySelector('.portal-connecting-stack');
 if(reduce.matches||params.has('win')||params.has('connecting')||window!==window.top||!native()||performance.now()>20000||document.querySelector('[data-gamma-boot]'))return;
 const marker=Symbol.for('hermes.gamma.played');if(document[marker])return;document[marker]=true;
 const root=document.documentElement,layer=document.createElement('div'),css=document.createElement('style');
 const veil=document.createElement('div'),aura=document.createElement('div'),cv=document.createElement('canvas');let g=cv.getContext('2d');if(!g)return;
 layer.dataset.gammaBoot='intro';layer.setAttribute('aria-hidden','true');css.dataset.gammaStyle='';
 layer.style.cssText='position:fixed;inset:0;pointer-events:none;overflow:hidden;isolation:isolate;z-index:calc(var(--z-connecting,1200) + 1)';
 for(const el of [veil,aura,cv]){el.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';layer.append(el)}
 const sensor=document.createElement('i');sensor.style.cssText='position:absolute;visibility:hidden;width:0;height:0';layer.append(sensor);
 const swatch=document.createElement('canvas');swatch.width=swatch.height=1;const rgb=swatch.getContext('2d',{willReadFrequently:true});if(!rgb)return;
 function readTheme(){
  const color=(key,alt)=>{sensor.style.color=`var(--${key},var(--${alt}))`;const c=getComputedStyle(sensor).color;rgb.clearRect(0,0,1,1);rgb.fillStyle=c;rgb.fillRect(0,0,1,1);return '#'+[...rgb.getImageData(0,0,1,1).data.slice(0,3)].map(n=>n.toString(16).padStart(2,'0')).join('')};
  bg=color('ui-chat-surface-background','theme-background-seed');canvasTone=color('portal-surface-canvas','ui-bg-chrome');ink=color('theme-foreground','foreground');accent=color('theme-primary','theme-foreground');edge=color('dt-border','theme-midground');ring=color('dt-ring','theme-primary');mid=color('theme-midground','dt-ring');signal=color('theme-warm','theme-primary');light=getComputedStyle(root).colorScheme==='light'||root.dataset.hermesMode==='light';veil.style.background=bg;
 }
 /*ENGINE*/
 /*RIM*/
 /*TIME*/
 let age=0,exit=-1,fast=null,raf=0,stopped=false,previous,ready=false,dirty=true,goneAt=0,stable=0,lastBox='',focused=false,watchdog;
 const observer=new MutationObserver(()=>dirty=true);
 function end(){if(stopped)return;stopped=true;for(const f of fx)f.cancel();if(gem)gem.img.width=1;recycle();retire();cancelAnimationFrame(raf);clearTimeout(watchdog);observer.disconnect();window.removeEventListener('keydown',skip,true);window.removeEventListener('pointerdown',end,true);reduce.removeEventListener('change',end);document.removeEventListener('visibilitychange',visibility);quiet.remove();css.remove();layer.remove();cv.width=cv.height=1}
 function skip(e){if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();end()}else if(ready&&!['Shift','Alt','Control','Meta'].includes(e.key))end()}
 function visibility(){if(document.hidden&&ready)end();previous=undefined}
 function size(){W=innerWidth;H=innerHeight;const ratio=min(devicePixelRatio||1,2);cv.width=Math.round(W*ratio);cv.height=Math.round(H*ratio);g.setTransform(cv.width/W,0,0,cv.height/H,0,0);g.lineJoin=g.lineCap='round';X=W/2;Y=H/2;R=max(1,min(H*.248,W*.294,286));scale=min(1.45,max(.72,R/175));dirty=true}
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
 let gem;
 function jewel(t,d,drive,pose){
  if(!d)return facets(t,d,drive,pose);
  if(pose.size<.001||d>=1.86)return;
  const dpr=cv.width/W,n=Math.ceil(1.52*R*dpr),stamp=bg+ring+ink+mid+edge;
  if(!gem||gem.n!==n){const img=document.createElement('canvas');img.width=img.height=n;gem={img,n,ctx:img.getContext('2d',{willReadFrequently:true}),at:-1}}
  if(d-gem.at>.034||stamp!==gem.stamp){gem.at=d;gem.stamp=stamp;const was=g;
   try{g=gem.ctx;g.resetTransform();g.clearRect(0,0,n,n);g.translate(n/2,n/2);g.scale(dpr,dpr);g.lineCap=g.lineJoin='round';facets(t,d,drive,{...pose,x:0,y:0,size:1})}finally{g=was}}
  const span=n/dpr*pose.size;g.globalAlpha=1;g.drawImage(gem.img,pose.x-span/2,pose.y-span/2,span,span);
 }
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
 function reveal(tracks,d){
  if(!ready||exit<0)return;
  if(!shown){shown=true;for(const f of fx)f.play()}
  if(d<.7)return;
  if(veil.style.visibility!=='hidden')veil.style.visibility='hidden';

  if(d<2.08){const r=tracks[0],v=S(.7,1.37,d),outside=S(1.47,2.08,d);g.fillStyle=bg;g.globalAlpha=1-outside;g.beginPath();g.rect(-1,-1,W+2,H+2);
   for(let j=0;j<144;j++){const [x,y]=r.at(j/144);if(j)g.lineTo(x,y);else g.moveTo(x,y)}g.closePath();g.fill('evenodd');if(v<1){g.globalAlpha=1-v;g.fillRect(0,0,W,H)}g.globalAlpha=1}
 }
 // Stamp the exact canvas flare and trail once. The compositor moves both even during a long React commit.
 let lastGlow=-1,fly=null,stampDirty=false;
 function retire(){if(!fly)return;for(const fx of fly.fx)fx.cancel();fly.group.remove();fly=null}
 function launch(now){
  if(!layer.animate||fast||age>=1.1)return;
  const size=Math.ceil(24*scale),len=.41*W,group=document.createElement('div');
  group.style.cssText=`position:absolute;left:0;top:${Y}px;width:0;height:0;will-change:transform;pointer-events:none`;
  const sprite=(width,height,x,y,paint)=>{
   const c=document.createElement('canvas'),res=cv.width/W;c.width=Math.ceil(width*res);c.height=Math.ceil(height*res);
   c.style.cssText=`position:absolute;left:${x}px;top:${y}px;width:${width}px;height:${height}px;transform-origin:right center;pointer-events:none`;
   const old=g;try{g=c.getContext('2d');g.scale(c.width/width,c.height/height);g.lineCap='round';paint()}finally{g=old}
   group.append(c);return c;
  };
  const tail=sprite(len,24,-len,-12,()=>ray([0,12],[len,12],mid,1,1.16*scale));
  sprite(2*size,2*size,-size,-size,()=>flare(size,size,2.55*scale,hot,1,7));
  layer.append(group);fly={group,fx:[],epoch:now-age*1000};
  for(const [el,from,to,b] of [[group,'translate3d(0px,0,0)',`translate3d(${X}px,0,0)`,1],[tail,'scaleX(1)','scaleX(0)',2/3]]){
   const a=el.animate([{transform:from},{transform:to}],{duration:1100,easing:`cubic-bezier(.33333333,${b},.66666667,1)`,fill:'both'});
   a.startTime=now-age*1000;fly.fx.push(a);
  }
 }
 let nextSafety=0,wingNode=null,nextMeasure=0,lastWidth,lastHeight,clockOpen=false,priorStamp,steady=0,armed=performance.now();
 function frame(now){
  if(stopped)return;
  try{
   const wing=wingNode?.isConnected?wingNode:(wingNode=native()),socket=host.state.gateway.get();
   if((!wing&&!ready)||now>=nextSafety){nextSafety=now+80;if(wing?.querySelector('button')||document.querySelector('[data-remote-boot-retry],dialog[open],[role="alertdialog"],[role="dialog"][aria-modal="true"]'))return end()}
   if(ready&&(socket!=='open'||wing))return end();
   if(!wing&&!ready){
    if(!goneAt)goneAt=now;if(socket!=='open'||now-goneAt>1300)return end();
    const m=measure();if(m){const sig=JSON.stringify([m.box,m.frame,m.divider,m.header]);stable=lastBox===sig?stable+1:0;lastBox=sig;
     if(stable>=2){geo=m;ready=true;sheet();if(age<intro)fast=accelerate(age);else exit=0}}
   }else goneAt=0;
   if(!W||W!==innerWidth||H!==innerHeight||cv.width!==Math.round(innerWidth*min(2,devicePixelRatio)))size();
   if(dirty){shade();dirty=false;stampDirty=true}
   if(ready){if(!geo.ed.isConnected)return end();if(now-nextMeasure>=0||W!==lastWidth||H!==lastHeight){const m=measure();if(!m||m.ed!==geo.ed)return end();geo=m;lastWidth=W;lastHeight=H;nextMeasure=now+(exit>1.9?48:110)}}
   if(!geo)geo={box:{x:X,y:Y,w:0,h:0,r:0},frame:{x:0,y:0,w:W,h:H,r:0},caret:[X,Y]};
   // First module evaluation and layout can block rAF for hundreds of ms. Start only after consecutive live frames.
   if(!clockOpen){const gap=now-(priorStamp??now);priorStamp=now;steady=gap>0&&gap<33?steady+1:0;
    if(!ready&&steady<4&&now-armed<700){raf=window.requestAnimationFrame(frame);return}
    clockOpen=true;previous=now;stampDirty=true;
   }
   if(stampDirty){stampDirty=false;retire();launch(now)}
   if(fast&&fly)retire();
   const dt=previous==null?0:min(age<1.5?.038:.075,max(0,(now-previous)/1000));previous=now;
   if(fly){age=min(1.1,max(age,(now-fly.epoch)*.001));if(age>=1.1)retire()}
   else if(fast){fast.elapsed+=dt;const pos=remap(fast,fast.elapsed);age=min(intro,pos);if(pos>=intro)exit=pos-intro;if(fast.elapsed>=fast.span)fast=null}
   else if(exit>=0)exit+=dt;else age+=dt;
   if(exit>=duration)return end();
   const d=max(0,exit),t=age+.32*(1-exp(-d/.32));Y=H*.5-R*.185*S(2.64,4.76,t);
   const stage=exit>=2.51?'land':exit>=1.41?'reveal':exit>=0?'unfold':age>=intro?'wait':'intro';if(layer.dataset.gammaBoot!==stage)layer.dataset.gammaBoot=stage;
   if(d>=2.51&&!focused){focused=true;css.sheet.deleteRule(css.sheet.cssRules.length-1);const a=document.activeElement;if(!a||a===document.body||a===root||a===geo.ed)geo.ed.focus({preventScroll:true})}
   if(!fly){g.globalAlpha=1;g.clearRect(0,0,W,H)}
   const glow=S(.46,1.74,t)*(1-S(.04,.79,d));if(glow!==lastGlow){aura.style.opacity=glow;lastGlow=glow}
   scheduled=slot++%8;const tracks=lenses.map((_,i)=>makeTrack(i,t,d));reveal(tracks,d);
   if(!fly){/*DRAW*/}
   raf=requestAnimationFrame(frame);
  }catch(error){end();console.warn('[gamma-boot] native fallback:',error.name,error.message)}
 }
 ctx.onDispose(end);document.body.append(layer);const quiet=document.createElement('style');quiet.dataset.gammaStyle='';quiet.textContent='.portal-connecting-stack:not(:has(button)) .portal-connecting-canvas{width:1px!important;height:1px!important}';document.head.append(quiet);document.getElementById('gamma-first-frame')?.remove();observer.observe(root,{attributes:true,attributeFilter:['style','class','data-hermes-mode','data-custom-skin','data-shell']});
 reduce.addEventListener('change',end);window.addEventListener('keydown',skip,true);window.addEventListener('pointerdown',end,true);document.addEventListener('visibilitychange',visibility);
 // A suspended renderer must never hide a completed boot or its recovery controls.
 function guard(){if(stopped)return;if(!native()||ready)return end();watchdog=setTimeout(guard,120000)}
 watchdog=setTimeout(guard,120000);frame(performance.now());
}};