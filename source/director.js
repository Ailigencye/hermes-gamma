const paths={replay:'M3 4v6h6 M3.4 10a9 9 0 1 1 .8 6',pause:'M8 5v14M16 5v14',play:'M6 4l13 8-13 8Z',loop:'M12 12C8 5 2 6 2 12s6 7 10 0 10-6 10 0-6 7-10 0Z',arrow:'M4 12h16m-7-7 7 7-7 7',down:'m6 9 6 6 6-6',theme:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 3v18M15 5v14m3-11v8',expand:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',restore:'M3 9h6V3m6 0v6h6M9 21v-6H3m12 6v-6h6',chat:'M21 11c0 5-4 9-9 9-1.5 0-3-.3-4.4-1L3 21l1.4-5A9 9 0 1 1 21 11Z',folder:'M3 5h7l2 3h9v12H3z',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 6v6l4 2',panel:'M3 4h18v16H3zM9 4v16',plus:'M12 4v16M4 12h16',rect:'M4 4h16v16H4z',minus:'M4 12h16',close:'M5 5l14 14M5 19 19 5',tiles:'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',terminal:'m4 5 7 7-7 7m9 0h7',settings:'M3 6h4m4 0h10M3 17h10m4 0h4M7 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0M13 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0',mic:'M9 6a3 3 0 1 1 6 0v6a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v4',up:'M12 20V4M5 11l7-7 7 7',dots:'M5 12h1m6 0h1m6 0h1',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',compose:'M12 4H4v16h16v-8M10 14v-3l9-9 3 3-9 9z'};
const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
document.querySelectorAll('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon));
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let fast=null;
let age=reduce.matches?6.8:0,exit=-1,paused=reduce.matches,hold=true,queued=false,rate=1,last,raf=0,frames=0,caption='',startPose=0;
const boxOf=(el,r)=>{let a=$(el).getBoundingClientRect(),s=$('stage').getBoundingClientRect();return {x:a.left-s.left,y:a.top-s.top,w:a.width,h:a.height,r}};
function measure(){W=$('stage').clientWidth;H=$('stage').clientHeight;if(!W||!H)return;
 const dpr=min(2,devicePixelRatio||1);cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);g.setTransform(cv.width/W,0,0,cv.height/H,0,0);g.lineJoin='round';g.lineCap='round';
 X=W*.5;R=Math.max(1,min(H*.248,W*.294,286));scale=min(1.45,max(.72,R/175));Y=H/2;
 const frame=boxOf('frame',15),box=boxOf('box',21),chat=boxOf('chat'),head=boxOf('header'),caret=boxOf('caret');
 geo={frame,box,divider:chat.x-.5,header:head.y+head.h-.5,caret:[caret.x+caret.w/2,caret.y+caret.h/2]};shade();paint()}
function visible(name,amount){$(name).style.opacity=sat(amount)}
function reveal(tracks,d){
 const cursor=$('caret'),show=S(2.505,2.68,d);
 cursor.classList.toggle('settled',d>=duration);
 cursor.style.opacity=d>=duration?'':String(show);
 cursor.style.transform=`scaleY(${.12+.88*show})`;
 const mock=$('mock');if(d<.71){mock.style.visibility='hidden';return}mock.style.visibility='visible';mock.style.backgroundColor=alpha(canvasTone,S(.88,1.73,d));
 const {frame:f,box:b}=geo,r=tracks[0],s=tracks[1],h=tracks[2],c=tracks[3];
 // The changing outer contour is also the actual mask on the workspace, not a scene cut.
 if(r.k<1){let clip=[];for(let j=0;j<128;j++){const [x,y]=r.at(j/128);clip.push(`${(x-f.x).toFixed(2)}px ${(y-f.y).toFixed(2)}px`)}$('frame').style.clipPath=`polygon(${clip})`}else $('frame').style.clipPath='none';
 // Let each travelling rim supply the only visible stroke until it lands.
 function lock(id,k,prop='borderColor'){$(id).style[prop]=k<.999?'transparent':''}
 lock('frame',r.k);lock('side',s.k,'borderRightColor');lock('header',h.k,'borderBottomColor');lock('box',c.k);
 visible('frame',S(.71,1.36,d));visible('rail',S(1.59,2.06,d));visible('sideTop',S(1.67,2.04,d));visible('headerItems',S(1.76,2.16,d));$('rail').style.clipPath=`inset(0 0 ${(1-S(1.21,1.88,d))*100}% 0)`;
 $('side').style.clipPath=`inset(0 0 0 ${(1-S(.62,.995,s.k))*100}%)`;visible('rows',S(1.35,1.98,d));$('rows').style.transform=`translateY(${(1-S(1.37,2.04,d))*12}px)`;
 $('header').style.clipPath=`inset(0 ${(1-S(.65,.993,h.k))*100}% 0 0)`;
 const open=S(.52,1,c.k);$('box').style.clipPath=open>=1?'none':`inset(${(1-open)*48}% ${(1-open)*50}% round 21px)`;visible('box',open);visible('greeting',S(1.97,2.48,d));visible('placeholder',S(2.46,2.72,d));visible('boxTools',S(1.89,2.32,d));
 const pulse=bell(d-2.6,.205)*(1-S(2.64,3.14,d));$('box').style.boxShadow=pulse>.002?`0 0 0 1.5px ${alpha(ring,.83*pulse)},0 0 ${18*pulse}px ${alpha(ring,.24*pulse)},inset 0 0 18px ${alpha(mid,.13*pulse)}`:'';
}
function rimLight(d){if(d<=0||d>=3.14)return;const target=geo.caret,b=geo.box;
 // Pull active carriers off the moving tracks; the compressed crystal becomes the last carrier.
 if(d<.61){for(let i=0;i<4;i++){const t=age+.32*(1-exp(-d/.32)),r=makeTrack(i,t,d),p=r.at(wrap(.09+i*.23+t*lenses[i].speed*2.35)),u=S(.018*i,.38+.05*i,d);ray(lerp(p,[X,Y],u*u),lerp(p,[X,Y],u),hot,sin(PI*u),1.23,1.9*scale)}}
 if(d<2.53)return;
 // Distance along the left side from the side midpoint to the measured caret height.
 const quarter=(b.w+b.h)/2-2*b.r+PI*b.r/2;
 const origin=.5+max(0,min(b.h/2-b.r,b.y+b.h/2-target[1]))/(4*quarter);
 const u=S(2.53,3.12,d);if(u>0&&u<1){for(let j of [-1,1]){for(let n=0;n<24;n++){let k=origin+j*(u*.5-n*.0038);line([perimeter(b,k),perimeter(b,k-j*.0038)],signal,1.65,(1-n/24)*sin(PI*u)**.55)}}}
}
const phases=['信号抵达','结构建立','核心生成','系统唤醒','循环等待','就绪展开','界面落定'];
function phase(){return exit>=1.86?6:exit>=0?5:age>=intro?4:age>=4.54?3:age>=3.28?2:age>=1.45?1:0}
function ui(){const i=phase(),done=exit>=duration;const info=queued?'加速交接':done?'桌面示意':i===4?(hold?'等待就绪':'自动展开'):'';
 const next=[i,info,paused,hold,rate,done,exit>=0].join();if(next!==caption){caption=next;$('number').textContent='0'+(i+1);$('name').textContent=phases[i];$('detail').textContent=info;
 $('pause').innerHTML=icon(paused||done?'play':'pause');$('pause').disabled=done;$('pause').title=paused?'继续 · 空格':'暂停 · 空格';$('pause').setAttribute('aria-label',paused?'继续':'暂停');$('rate').textContent=rate+'×';$('hold').setAttribute('aria-pressed',hold);$('hold').disabled=exit>=0&&!done;
 $('readyText').textContent=done?'重看展开':queued?'已排队':exit>=0?'展开中':'模拟就绪';$('ready').disabled=!done&&((exit>=0&&!paused)||queued);if(!done&&exit>=0&&paused)$('readyText').textContent='继续展开'}
 const time=exit>=0?waitEnd+exit:min(age,waitEnd);if(time===waitEnd&&$('scrub').value==='1080'&&exit<0)return;$('scrub').value=Math.round(time*100);$('scrub').style.setProperty('--pct',`${time/14*100}%`);$('scrub').setAttribute('aria-valuetext',phases[i]);
}
function paint(){if(!geo)return;frames++;const d=max(0,exit),t=age+.32*(1-exp(-d/.32));Y=H*.5-R*.185*S(2.64,4.76,t);g.globalAlpha=1;g.clearRect(0,0,W,H);
 $('aura').style.opacity=S(.46,1.74,t)*(1-S(.21,1.86,d));if(d>=duration){$('mock').style.visibility='visible';reveal([{k:1},{k:1},{k:1},{k:1}],duration);ui();return}
 const tracks=lenses.map((_,i)=>makeTrack(i,t,d));reveal(tracks,d);
 
 arrival(t,d);calibration(t,d);tracks.forEach(a=>arm(a,false));const drive=beamCycle(t,d,tracks),pose=corePose(d);
 jewel(t,d,drive,pose);tracks.forEach(a=>arm(a,true));
 word(t,d);rimLight(d);emitter(t,d,drive,pose);ui()}
function schedule(){if(!raf&&!paused&&!document.hidden&&exit<duration)raf=requestAnimationFrame(frame)}
// Integral of a smooth speed ramp. Preserve entry/exit speed and every key pose.
// Late ready signals have a speed ceiling; do not snap to an expired deadline.
function accelerate(at){
 const distance=intro+2.66-at,span=max(4.46-at,distance/2.58+.28),rampTime=min(.34,span*.18);
 return {at,span,rampTime,elapsed:0,extra:(distance-span)/(span-rampTime)};
}
function remap(f,elapsed){
 const {at,span,rampTime:r,extra}=f;
 const area=x=>{let u=x/r;return r*u**3*(1-u*.5)};
 const integral=elapsed<r?area(elapsed):elapsed<span-r?elapsed-r*.5:span-r-area(max(0,span-elapsed));
 return at+elapsed+extra*integral;
}
function frame(stamp){
 raf=0;if(paused||document.hidden)return;
 const dt=last===undefined?0:min(.18,max(0,(stamp-last)*.001))*rate;last=stamp;
 if(fast){
  fast.elapsed+=dt;const pos=remap(fast,fast.elapsed);
  age=min(intro,pos);
  if(pos>=intro){queued=false;startPose=intro;exit=min(duration,pos-intro)}
  if(fast.elapsed>=fast.span)fast=null;
 }else if(exit>=0)exit=min(duration,exit+dt);
 else {age+=dt;if(!hold&&age>=waitEnd){startPose=age;exit=0}}
 paint();schedule();
}
function resetClock(){cancelAnimationFrame(raf);raf=0;last=undefined;paint();schedule()}
function replay(){fast=null;startPose=0;age=0;exit=-1;paused=queued=false;resetClock()}
function ready(){if(exit>=0&&exit<duration){if(paused)pause();return}if(exit>=duration){age=startPose||waitEnd;exit=0}else if(age<intro){queued=true;fast=accelerate(age)}else{startPose=age;exit=0}paused=false;resetClock()}
function pause(){if(exit>=duration)return;paused=!paused;resetClock()}
function waitMode(){if(exit>=0&&exit<duration)return;fast=null;if(exit>=duration){hold=true;age=startPose||intro;exit=-1;paused=false}else hold=!hold;queued=false;resetClock()}
function legible(fill,t){const lum=c=>[1,3,5].reduce((sum,i,j)=>{let x=parseInt(c.slice(i,i+2),16)/255;return sum+[.2126,.7152,.0722][j]*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4)},0);
 const l=lum(fill),score=c=>(max(l,lum(c))+.05)/(min(l,lum(c))+.05);
 return [t['dt-primary-foreground'],t['theme-foreground'],t['ui-bg-chrome'],t['portal-composer-cta-ink'],t['theme-background-seed']].sort((a,b)=>score(b)-score(a))[0]}
function choose(k){const theme=catalog.themes[k];if(!theme)return;root.style.colorScheme=theme.mode;for(const [key,v] of Object.entries(theme.tokens))root.style.setProperty('--'+key,v);root.style.setProperty('--button-ink',legible(theme.tokens['theme-midground'],theme.tokens));root.style.setProperty('--send-ink',legible(theme.tokens['portal-composer-cta-fill'],theme.tokens));$('chosen').textContent=theme.label+' · '+(theme.mode==='light'?'浅':'深');$('theme').value=k;measure()}
function inspect(a,d=-1){fast=null;age=max(0,a);exit=d<0?-1:min(duration,d);if(exit>=0){age=max(intro,age);startPose=age}queued=false;paused=true;resetClock()}
function clean(){document.body.classList.toggle('clean');measure()}
function skip(){fast=null;startPose=max(age,intro);age=startPose;exit=duration;paused=queued=false;resetClock()}
const options=$('theme');for(const [id,x] of Object.entries(catalog.themes)){const o=new Option(x.label+' · '+(x.mode==='light'?'浅色':'深色')+(id===catalog.current?'（当前桌面）':''),id);options.add(o)}
$('box').querySelector('.tools').id='boxTools';options.onchange=()=>choose(options.value);$('hold').onclick=waitMode;$('ready').onclick=ready;$('pause').onclick=pause;$('replay').onclick=replay;$('clean').onclick=$('peek').onclick=clean;
$('rate').onclick=()=>{rate=rate===1?.35:rate===.35?.65:1;ui()};$('scrub').oninput=e=>{let v=Number(e.target.value)/100;if(v<waitEnd)inspect(v);else inspect(waitEnd,v>=14?duration:v-waitEnd)};
window.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||e.target.tagName==='SELECT')return;const k=e.key.toLowerCase();if(k==='r')replay();else if(k==='h')clean();else if(k==='escape'){if(document.body.classList.contains('clean'))clean();else skip()}else if(k===' '||k==='enter'){if(e.target.matches('button:focus-visible'))return;k===' '?pause():ready()}else return;e.preventDefault()});
window.addEventListener('resize',measure);new ResizeObserver(measure).observe($('stage'));document.addEventListener('visibilitychange',resetClock);reduce.addEventListener('change',e=>{if(e.matches){paused=true;resetClock()}});
window.Gamma={inspect,ready,replay,choose,status:()=>({age,exit,paused,queued,hold,frames,phase:phase()+1,geometry:geo,theme:options.value,raf,event:eventAt(age),pose:corePose(max(0,exit))})};
choose(catalog.current);schedule();