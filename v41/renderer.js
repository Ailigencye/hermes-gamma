function filament(report,makeSurface){'use strict';
const modern=true, settings={cut:true,zoom:1.05,shell:true,route:'lens',face:4,brand:true,camera:true,jewel:true,orbits:true,packets:true,opacity:1,glow:1,reflect:1};
let cv,g,palette,devicePixelRatio=1,live,playing=false,paused=false,clock=0,previous=null,exit=-1,ready=false,opened=false,lag=0;
const Score=(()=>{
 function rand(n,s){let x=(0x47a91bd1+Math.imul(n+1,0x9e3779b9)+Math.imul(s,0x5bd1e995))|0;x=Math.imul(x^x>>>16,0x21f0aaad);x=Math.imul(x^x>>>15,0x735a2d97);return ((x^x>>>15)>>>0)/4294967296}
 // The sole long event; derive from absolute age so seeking never re-rolls it.
 const seq=[];let next=9;
 function extend(t){while(next<=t){const n=seq.length;
   seq.push({kind:'bloom',n,start:next,duration:4.38});next+=12+6*rand(n,2)
 }}
 function at(t,life){extend(t);let lo=0,hi=seq.length;while(lo<hi){const m=(lo+hi)>>1;if(seq[m].start<=t)lo=m+1;else hi=m}const e=seq[lo-1];return e&&t-e.start<(life??e.duration)?{...e,dt:t-e.start}:null}
 function list(t){extend(t);return seq.filter(e=>e.start<t).map(e=>({...e}))}
 // Transient discharges have an independent clock: no jitter or new paths on seek.
 const flashes=[];let nextArc=7.65;
 function make(n,start){return {n,start,duration:.405+.39*rand(n,13),side:n%2?-1:1,seed:rand(n,15)}}
 function fill(t){while(nextArc<=t){const n=flashes.length;flashes.push(make(n,nextArc));nextArc=n===0?13.34:nextArc+3.75+3.86*rand(n,17)}}
 function sparks(t){fill(t);return flashes.filter(e=>e.start<t).map(e=>({...e}))}
 function spark(t,forced){if(forced&&t-forced.start<1.4)return forced;
  fill(t);let lo=0,hi=flashes.length;while(lo<hi){const i=(lo+hi)>>1;if(flashes[i].start<=t)lo=i+1;else hi=i}
  const e=flashes[lo-1];return e&&t-e.start<e.duration?e:null
 }
 return {at,list,sparks,spark,make,rand}
})();

const PI=Math.PI,tau=PI*2,{sin,cos,sqrt,abs,min,max,pow,exp}=Math;
const sat=v=>max(0,min(1,v)),mix=(a,b,x)=>a+(b-a)*x,ramp=(a,b,x)=>sat((x-a)/(b-a)),smooth=x=>x*x*(3-2*x),S=(a,b,x)=>smooth(ramp(a,b,x)),bell=(x,w)=>exp(-x*x/(w*w)),wrap=v=>v-Math.floor(v),lerp=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)];
let W,H,X,Y,R,scale,geo,ink,bg,accent,edge,ring,hot,signal,shadow,glass,mid,light,grid,canvasTone,glint;
function tint(a,b,k){return '#'+[1,3,5].map(i=>Math.round(mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),sat(k))).toString(16).padStart(2,'0')).join('')}
function alpha(c,v){return c+Math.round(sat(v)*255).toString(16).padStart(2,'0')}
function shade(){({canvasTone,bg,ink,accent,edge,ring,mid,signal,light}=palette);
 hot=tint(ink,signal,.48);shadow=tint(bg,edge,.48);glass=tint(mid,ring,.68);glint=tint(hot,bg,light?.24:.08);grid=tint(edge,mid,.28);
}
function line(points,c,width=1,a=1,closed=false,fill=false){if(a<.002||points.length<2||width<=0)return;g.globalAlpha=sat(a)*layerAlpha;g.beginPath();g.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)g.lineTo(points[i][0],points[i][1]);if(closed)g.closePath();if(fill){g.fillStyle=c;g.fill()}else{g.strokeStyle=c;g.lineWidth=width;g.stroke()}}
function circ(x,y,r,c,a,w=0){if(r<=0||a<.002)return;g.globalAlpha=sat(a)*layerAlpha;g.beginPath();g.arc(x,y,r,0,tau);if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}else{g.fillStyle=c;g.fill()}}
function halo(x,y,r,c,a){if(r<.1||a<.002)return;const grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,c);grad.addColorStop(.22,alpha(c,.53));grad.addColorStop(1,alpha(c,0));circ(x,y,r,grad,a)}
function flare(x,y,r,c,a,star=0){if(a<.002||r<.05)return;halo(x,y,r*6.6,ring,a*.42);halo(x,y,r*2.65,c,a*.62);circ(x,y,r,c,a);if(light) circ(x,y,r*.53,bg,a);if(star){for(let j=0;j<2;j++){const q=r*star*(j?.38:1),d=r*.58;line([[x-q,y],[x,y-d],[x+q,y],[x,y+d]],c,0.8,a*.83,true,true);if(!j){g.save();g.translate(x,y);g.rotate(PI/2);g.translate(-x,-y)}}g.restore()}}
function ray(a,b,c,op,w=1,head=0){if(op<.002)return;const brush=g.createLinearGradient(a[0],a[1],b[0],b[1]);brush.addColorStop(0,alpha(c,0));brush.addColorStop(.72,alpha(c,.55));brush.addColorStop(1,c);line([a,b],brush,w*4,op*.1);line([a,b],brush,w,op);if(head)flare(...b,head,c,op,5)}
function wave(x,y,r,k,op){if(op<.003||r<=0)return;g.save();g.translate(x,y);g.scale(1,k);circ(0,0,r,mid,op,.88);circ(0,0,r*.97,ring,op*.52,.68);g.restore()}
const intro=5.9,waitEnd=10.8,duration=3.2;
const splitTimes=[1.45,2.20,2.43,2.66];
function meteor(t){
 if(modern)return {x:arrivalPoint(t)[0]}; const v=1-ramp(0,1.1,t);
 return {x:X*(1-v**3),length:min(.41*W,3.2*R)*v*v};
}
// Grid appears only under the expanding signal. The ripple itself IS track 0.
function arrival(t){
 const {x,length}=meteor(t);
 if(length>.03)ray([x-length,Y],[x,Y],mid,S(0,.09,length),1.16*scale);
 const a=S(1.45,1.73,t)*(1-S(1.84,2.54,t));if(a<=.002)return;
 const r=R*2.42*(1-(1-ramp(1.45,2.45,t))**2);
 g.save();g.translate(X,Y);g.scale(1,.49);g.beginPath();g.arc(0,0,r,0,tau);g.clip();
 const b=g.createRadialGradient(0,0,r*.13,0,0,r);b.addColorStop(0,grid);b.addColorStop(1,alpha(grid,0));
 for(let i=-15;i<=15;i++){const z=i*R*.21;for(let k of [-1,1])line([[-R*3,z-R*2.4*k],[R*3,z+R*2.4*k]],b,1.16,a*.72)}g.restore();
}
// Four planes, each with its own along-track speed, precession, and deployment order.
const lenses=[{size:1.015,ratio:.91,tilt:-.14,speed:.032,delay:.06},{size:.889,ratio:.525,tilt:-1.09,speed:-.062,delay:.14},{size:1.096,ratio:.29,tilt:.29,speed:.049,delay:.23},{size:.649,ratio:.84,tilt:.76,speed:-.041,delay:.38}];
function calibration(t,d){const a=S(2.01,2.76,t)*(1-S(.04,.64,d));if(a<.002)return;
 for(let j=0;j<4;j++){g.save();g.translate(X,Y);g.rotate(j*PI/2);let tip=R*(1.15-.04*S(2,2.74,t));line([[tip-6,0],[tip+8,0]],mid,.9,a*.56);line([[tip+1,-3],[tip+1,3]],mid,.85,a*.63);if(j!==1){line([[tip+15,0],[tip+R*.355,0]],grid,.72,a*.49);circ(tip+R*.37,0,1.15,mid,a*.42)}g.restore()}
 const spark=S(4.5,4.77,t)*(1-S(4.77,5.25,t));if(spark>0)wave(X,Y,R*(.25+1.13*S(4.46,5.24,t)),1,spark*.41*a);
}
// Each face is a separate polished pane. Inner prism and filament are drawn between the two skins.
// One emitter from first contact through the prism to the text insertion point.
function corePose(d){if(modern&&opt.route==='lens')return lensPose(d);
 const k=deploy(3,d),swell=1+(modern?0:.08)*S(.13,.60,d),collapse=S(.60,1.88,d);
 const size=swell*(1-collapse);
 if(!d)return {x:X,y:Y,collapse,size};
 if(d<=1.95){const b=geo.box;return {x:mix(X,b.x+b.w/2,k),y:mix(Y,b.y+b.h/2,k),collapse,size}}
 const b=geo.box,p=[b.x+b.w/2,b.y+b.h/2],end=geo.caret;
 const control=[mix(p[0],end[0],.57),end[1]-min(12,b.h*.09)],u=S(1.95,2.53,d);
 const [x,y]=lerp(lerp(p,control,u),lerp(control,end,u),u);
 return {x,y,size,collapse};
}
function emitter(t,d,drive,pose){
 const flash=S(1.30,1.388,t)*(1-S(1.388,1.55,t)),charge=S(1.10,1.30,t)*(1-S(1.30,1.38,t));
 const wake=bell(t-4.64,.175),collect=S(.35,1.8,d),flight=S(1.95,2.53,d),land=S(2.5,2.69,d);
 const x=t<1.1?meteor(t).x:pose.x,y=pose.y+drop(t);
 const gain=drive*.78+wake+.92*collect;
 const r=(modern?(t<1.1?arrivalPoint(t)[2]:1):1)*scale*mix(2.55+gain*1.61-charge*.9+flash*2.12,1.34,flight);
 const rays=4+3*(1-S(1.08,1.3,t))+11*flash+gain*2.4;
 if(d>1.95&&d<2.71){let a=pose;for(let i=1;i<=18;i++){
  const b=corePose(max(1.95,d-.009*i));line([[a.x,a.y],[b.x,b.y]],signal,1.6,(1-land)*(1-i/19)**1.5);a=b;
 }}
 halo(x,y,mix(R*.32,r*5,collect),ring,(.12*S(1.34,1.57,t)+.27*flash+.18*gain)*(1-land));
 flare(x,y,r,tint(hot,signal,collect),(1-.45*charge)*(1-land),rays*(1-flight)*(modern?1-S(0,.18,d):1));
 // On paper-like palettes, use reflected paper light inside the dark contour.
 if(light){const reflected=S(3.65,4.25,t)*(1-land);
  halo(x,y,r*3.4,bg,reflected*(.47+.26*gain));
  circ(x,y,r*.69,bg,.96*reflected);
 }
}
function oldGem(t,d,drive,pose){
 const grow=S(3.28,3.96,t),shell=S(3.71,4.37,t),internal=S(4.02,4.52,t)*(1-S(1.10,1.68,d));
 const {x:X,y:Y,collapse,size}=pose;
 if(!grow||size<.001)return;
 const pulse=bell(t-4.64,.175),breath=sin((t-intro)*tau/2.4),open=1-S(1.4,1.86,d),turn=.36+t*.285+.26*sin(t*.48)+collapse*.42;
 const base=R*(1+.009*breath+.016*drive+.025*pulse)*size;
 const rad=base*.301*(.46+.54*grow),height=base*.47*(.35+.65*grow),ztilt=.135*sin(t*.58)+.065;
 const project=(x,y,z)=>{const f=1+z/R*.21;return [X+f*(x+y*.072*sin(t*.38)),Y+f*(y-z*ztilt),z]};
 const tip=project(0,-height,0),end=project(0,height,0),faces=[];
 const rim=(n,upper)=>{const a=turn+tau*n/6+(upper?0:PI/6);return project(cos(a)*rad*(upper?.96:1),height*(upper?-.163:.163),rad*sin(a))};
 for(let i=0;i<6;i++){let a=rim(i,true),b=rim(i+1,true),c=rim(i,false),e=rim(i+1,false);for(const [vs,q,l] of [[[tip,a,b],.5,0],[[a,b,c],.5,1],[[b,c,e],1,2],[[c,e,end],1,3]]){
  const angle=turn+tau*(i+q)/6,zn=sin(angle),shine=pow(max(0,cos(angle-2.24-l*.37)),8);faces.push({vs,zn,shine,l,angle})}}
 faces.sort((a,b)=>a.zn-b.zn);
 halo(X,Y,R*.67*size,ring,(.19+.22*drive+.24*pulse)*grow*open);
 function skin({vs,zn,shine,l,angle}){const front=zn>0,[A,B,C]=vs,op=(front?1:.46)*open;const ends=l===0||l===3;const coat=S(3.71+l*.083,4.13+l*.075,t)*(1-S(ends?.61:.83,ends?1.14:1.44,d));
  if(coat){const grad=g.createLinearGradient(...A.slice(0,2),...C.slice(0,2));const k=.5+.5*cos(angle*2.1+.71*l);
   grad.addColorStop(0,tint(shadow,ring,.11+.78*k));grad.addColorStop(.32,tint(glass,hot,.12+shine*.85));grad.addColorStop(1,tint(bg,ring,.04+k*.67));
   line(vs,grad,1,op*coat*(.32+shine*.46+.07*(l===0)),true,true);
   const cut=lerp(B,C,.17+.14*k);line([A,B,cut],shine>.34?hot:bg,1,coat*op*(.12+shine*.27),true,true);
   if(front){const m=lerp(A,lerp(B,C,.5),.62);line(vs.map(p=>lerp(p,m,.067)),mid,.52,op*coat*(.19+shine*.42),true);line([A,cut],ink,.53,op*coat*(.22+.4*shine));}}
  let f=S(3.28+l*.078,3.77+l*.086,t);for(let i=0;i<3;i++){let u=vs[i],v=vs[(i+1)%3];line([u,lerp(u,v,f)],front?hot:mid,(front?.95:.65)*scale,op*f*(.38+.46*shine+.11*pulse))}
 }
 faces.filter(f=>f.zn<=0).forEach(skin);
 if(internal){const a=internal*open;halo(X,Y,rad*1.22,mid,a*(.32+drive*.24));for(let j=0;j<5;j++){let v=turn*-1.62+j*tau/5;let v1=project(rad*.49*cos(v),0,rad*.49*sin(v)),v2=project(rad*.49*cos(v+tau/5),0,rad*.49*sin(v+tau/5));let P=[lerp(tip,[X,Y],.38),v1,lerp(end,[X,Y],.38),v2];line(P,j%2?mid:ink,.8,a*(.16+.2*sin(v)**2),true,true);line(P,hot,.8,a*.69,true)}
 for(let i=-4;i<=4;i++){const y=Y+i*height*.103;line([[X-rad*.19,y],[X+rad*.19,y]],hot,.7,.47*a)}
 ray(lerp(tip,[X,Y],.14),[X,Y],hot,a,2);ray(lerp(end,[X,Y],.14),[X,Y],hot,a,2)}
 faces.filter(f=>f.zn>0).forEach(skin);
 for(const p of [tip,end])flare(p[0],p[1],1.65*scale,hot,shell*open*(1-S(.64,1.47,d)),4);
}
// Index-based jitter: 11 seconds plus the difference of two +/-1.5s offsets.
// Absolute lookup stays O(1) even when the preview is scrubbed hours ahead.
function eventStart(i){
 if(i===0)return 7.32;
 let n=(0x6d2b79f5+Math.imul(i,0x9e3779b9))|0;
 n=Math.imul(n^(n>>>16),0x21f0aaad);n=Math.imul(n^(n>>>15),0x735a2d97);
 return 7.32+i*11+3*((n^(n>>>15))>>>0)/4294967296-1.5;
}
function eventAt(t){
 let i=max(0,Math.floor((t-7.32+1.5)/11));
 if(i>0&&eventStart(i)>t)i--;
 return {i,start:eventStart(i),kind:i%2?'relay':'beam',duration:i%2?3.08:2.86};
}
// Pick a real projected intersection at the transfer time, never a free-floating cue.
let junction=null;
function crossing(e){
 if(junction?.start===e.start)return junction;
 const a=makeTrack(0,e.start+1.2,0),b=makeTrack(2,e.start+1.2,0);
 let u=0,v=0,best=Infinity;
 function probe(i,j){let p=a.at(i),q=b.at(j);const dist=(p[0]-q[0])**2+(p[1]-q[1])**2;
  if(dist<best){u=i;v=j;best=dist}}
 const base=e.i%4===1?0:.5;
 for(let i=-10;i<=10;i++)for(let j=-10;j<=10;j++)probe(base+i/48,base+j/48);
 for(let step=1/96;step>.000002;step/=2){let x=u,y=v;for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)probe(x+i*step,y+j*step)}
 return junction={start:e.start,u,v};
}
function relay(e,dt,tracks,gate){
 const {u,v}=crossing(e);
 function path(s){
  if(s<1.2)return tracks[0].at(u-.39*(1-S(0,1.20,s)));
  const p=tracks[2].at(v+.31*S(1.2,2.31,s));
  return lerp(p,[X,Y],S(2.24,2.77,s));
 }
 let p=path(dt),a=gate*S(0,.3,dt)*(1-S(2.68,2.86,dt));
 for(let j=0;j<21;j++){const q=path(max(0,dt-(j+1)*.014));line([p,q],mid,2.15*scale,a*(1-j/21)**1.5);p=q}
 const m=path(dt);flare(m[0],m[1],(2.48+1.3*bell(dt-1.2,.12))*scale,hot,a,6);
 return gate*bell(dt-2.76,.15);
}
function beamCycle(t,d,tracks){
 if(t<4.36){for(let j=0;j<4;j++){
  const a=.42+PI/2*j,k=ramp(3.28+j*.083,4.03+j*.083,t),op=sin(PI*k);
  const from=[X+R*1.18*cos(a),Y+R*1.18*sin(a)];
  ray(lerp(from,[X,Y],k*k),lerp(from,[X,Y],1-(1-k)**3),mid,op,.95,1.42*scale)
 }}
 if(t<intro||d>=.38)return 0;
 const e=eventAt(t),dt=t-e.start,gate=1-S(0,.38,d);
 const u=wrap((t-intro)/2.4),pulse=sin(PI*u)**6*gate;
 const ripple=S(.42,.94,u),a=S(.42,.55,u)*(1-S(.72,.96,u))*gate;
 if(a>.001){const points=[];for(let j=0;j<96;j++)points.push(lerp([X,Y],tracks[3].at(j/96),.14+.86*ripple));
  line(points,mid,.92,a*(light?.20:.27),true)}
 let response=0;
 if(dt>=0&&dt<e.duration){
  if(e.kind==='relay')response=relay(e,dt,tracks,gate);
  else{
   for(let j=0;j<2;j++){
    const p=j?ramp(1.46,2.86,dt):ramp(0,1.13,dt);if(p<=0||p>=1)continue;
    const f=j?p**1.48:1-(1-p)**1.75,span=X+12,x0=j?X:X-span;
    const x=x0+span*f,len=span*.52*(j?p:1-p)**.58;
    ray([max(x0,x-len),Y],[x,Y],mid,gate*sin(PI*p)**.53,1.2,2.35*scale);
   }
   response=gate*bell(dt-1.29,.245);
  }
 }
 return .55*pulse+response*(1-.44*pulse);
}
function oldWord(t,d){let a=S(5.06,5.86,t)*(1-S(.05,.62,d));if(a<.001)return;const text='HERMES',fs=max(14,R*.136),pitch=fs*(1.19+.44*(1-a));
 g.textAlign='center';g.textBaseline='middle';g.font=`500 ${fs}px "Bahnschrift","Segoe UI",sans-serif`;g.fillStyle=ink;
 for(let i=0;i<6;i++){let f=S(5.04+i*.066,5.56+i*.066,t);g.globalAlpha=a*f;g.fillText(text[i],X+(i-2.5)*pitch,Y+R*1.37+fs*.6*(1-f))}
}
// Perimeter parameter starts at the middle of the right edge; a quarter always ends at a side midpoint.
function perimeter(box,u){const {x,y,w,h,r:rr}=box,r=min(rr,w*.5,h*.5),cx=x+w/2,cy=y+h/2,k=wrap(u)*4,j=Math.floor(k),p=k-j;
 const dx=w/2-r,dy=h/2-r,a=j%2?dx:dy,b=j%2?dy:dx,L=a+b+r*PI/2,l=L*p;
 let ex,ey;if(l<a){ex=b+r;ey=l}else if(l>L-b){ex=L-l;ey=a+r}else{const angle=(l-a)/r;ex=b+r*cos(angle);ey=a+r*sin(angle)}
 return [[cx+ex,cy+ey],[cx-ey,cy+ex],[cx-ex,cy-ey],[cx+ey,cy-ex]][j]}
function deploy(i,d){return S(.23+lenses[i].delay,1.57+lenses[i].delay,d)}
function makeTrack(i,t,d){
 const lens=lenses[i],start=splitTimes[i];if(t<=start)return null;
 const birth=i?S(start,start+.24,t):S(1.45,1.50,t);
 const k=deploy(i,d),align=S(.18+lens.delay,1.38+lens.delay,d),lift=1-S(1.56+lens.delay,2.42+lens.delay,d);
 const etch=i?S(start+.04,start+.48,t):S(1.93,2.39,t);
 const peel=i?S(start,start+.66,t):S(2.69,3.39,t);
 const twist=sin(t*(.22+.062*i)+1.9*i),angle=lens.tilt+twist*[.17,.27,.188,.47][i];
 const tilt=mix(i===0?angle*peel:angle,i===1?-PI/2:0,align),ct=cos(tilt),st=sin(tilt);
 const ratio=mix(cos(peel*Math.acos(lens.ratio+.052*sin(t*.51+i*2.54))),i===1||i===2?.73:1,align),depth=sqrt(max(0,1-ratio*ratio));
 const radius=i?mix(lenses[0].size,lens.size,peel):lens.size*(1-(1-ramp(1.45,2.20,t))**3);
 const size=R*radius*(1-.068*bell(d-.25,.17)*S(0,.09,d)+.12*sin(PI*k));
 const turn=lens.speed*t+.128*i,lighting=bell(t-[5.09,4.95,4.82,4.69][i],.143)+(i===3&&t>intro?.39*bell(wrap((t-intro)/2.4)-.86,.068)*(1-S(0,.35,d)):0),on=.67+.33*S(4.5,5.16,t);
 function at(u,off=0,side=0){const angle=(u+(i===1?.25:0))*tau,ca=cos(angle),sa=sin(angle),z=sa*depth*(i===1?-1:1),p=1/(1-z*.108*(1-align));
  const rad=(size+off*(1-k))*p,ax=ca*rad,ay=sa*ratio*rad;
  let x=X+ax*ct-ay*st+z*R*vx*(1-k),y=Y+ax*st+ay*ct+z*R*vy*(1-k);
  if(k>0){const {frame:f,box:b,divider:v,header:h}=geo;let to;
   if(i===0||i===3)to=perimeter(i===0?f:b,u);
   if(i===1){const right=side?side>0:cos(u*tau)>0;const a=right?(u>.5?u-.75:u+.25)*2:(.75-u)*2;to=[right?f.x+f.w:v,mix(f.y+f.r,f.y+f.h-f.r,sat(a))]}
   if(i===2){const lower=side?side>0:sin(u*tau)>0;let a=lower?(.5-u)*2:((u<.25?u+1:u)-.5)*2;to=[mix(lower?f.x+f.r:v,f.x+f.w-f.r,sat(a)),lower?f.y+f.h:h]}
   const bend=k*(1-k)*.28;x=mix(x,to[0],k)+bend*(x-X);y=mix(y,to[1],k)+bend*(y-Y);
  }return [x,y,z]}
 return {i,k,birth,lift,turn,lighting,on,at,d,t,etch,ct,st,size,ratio}}
// Cache the fine metalwork in each moving orbital plane. Carriers, flare, crystal and light paths remain live.
const plates=Array(8);let slot=0,scheduled=-1;
function recycle(){for(const p of plates)if(p)p.img.width=p.img.height=1;plates.fill(null)}
function plate(a,front,paint){
 const {i,t,ct,st,ratio,size}=a,j=2*i+Number(front),dpr=cv.width/W;
 const reach=Math.ceil(1.155*size+21*scale),px=Math.ceil(2*reach*dpr),py=Math.ceil(2*(reach*(lenses[i].ratio+.053)+8)*dpr);
 let p=plates[j];
 if(!p||p.stamp!==ink+bg+ring+mid+edge||p.dpr!==dpr||p.r!==R||scheduled===j){
  if(!p||p.dpr!==dpr||p.r!==R){const img=makeCanvas();img.width=px;img.height=py;const ctx=img.getContext('2d');ctx.lineCap=ctx.lineJoin='round';p=plates[j]={img,ctx,r:R,dpr,py,px}}
  p.size=size;p.ratio=ratio;p.stamp=ink+bg+ring+mid+edge;p.time=t;
  const was=g;try{g=p.ctx;g.resetTransform();g.clearRect(0,0,p.px,p.py);g.translate(p.px/2,p.py/2);g.scale(dpr,dpr);g.transform(ct,-st,st,ct,0,0);g.translate(-X,-Y);paint()}finally{g=was}
 }
 g.save();g.globalAlpha=1;g.translate(X,Y);g.transform(ct,st,-st,ct,0,0);g.scale(size/p.size,size/p.size*ratio/p.ratio);g.drawImage(p.img,-p.px/(2*dpr),-p.py/(2*dpr),p.px/dpr,p.py/dpr);g.restore();
}
function classicArm(track,front){if(!track)return;const {i,k,birth,lift,turn,lighting,on,at,d,t,etch}=track;if(lift<=.002)return;
 const fade=etch*(1-S(.05,.68,k)),spoke=[.98,.84,1,.76][i],strength=lift*birth*spoke,metal=tint(mid,ink,.38),band=tint(edge,ring,.47),n=144;
 const trigger=S(4.12+i*.12,4.9+i*.12,t),travel=wrap(.09+i*.23+t*lenses[i].speed*2.35),gate=trigger*(1-S(.01,.35,d));
 if(i===0&&!front&&etch<1){
  const radius=at(0)[0]-X;
  circ(X,Y,radius,ring,birth*.14*(1-etch),4*scale);
  circ(X,Y,radius,mid,birth*.89*(1-etch*etch),1.35*scale);
 }
 if(!etch)return;
// Join adjacent engraved spans once their material dissolves. Retain exact split sides and rounded corners.
 function ribbon(){
  const start=i===1?(front?.25:.75):(front?0:.5),side=i===1?(front?-1:1):i===2?(front?1:-1):0;
  const knots=[];for(let j=0;j<=72;j++)knots.push(start+j/144);
  if(i===0||i===3){const b=i===0?geo.frame:geo.box,flat=(b.w+b.h)*.5-2*b.r+PI*b.r*.5;
    for(let j=start*4;j<start*4+2;j++){const enter=((j%2?b.w:b.h)*.5-b.r)/flat;for(let h=0;h<=8;h++)knots.push((j+enter+PI*b.r*h/(16*flat))*.25)}knots.sort((a,b)=>a-b)}
  const points=knots.map(u=>at(i===1&&u>1?u-1:u,0,side));
  const w=mix((i===0?1:i===3?.8:1.18)*scale*(front?1.2:.94),1.13,k);
  line(points,i===0?metal:mid,w,strength*mix(front?.87:.55,.92,k));
  if(fade>.015){const outer=knots.map(u=>at(i===1&&u>1?u-1:u,4*scale,side));line(outer,metal,.69,fade*.43*strength)}
 }
function metalwork(){
// One submission per optical material and light level. Keep every original vertex and engraving.
 const groups=new Map();
 function path(points,c,w=1,a=1,closed=false,fill=false){
   if(a<.002)return;
   const width=fill?0:Math.round(w*8)/8,opacity=Math.round(sat(a)*10);
   const id=(((c===bg?0:c===mid?1:c===band?2:c===metal?3:4)*128+(width*8))*16)+opacity;
   let item=groups.get(id);if(!item){item={c,width,a:0,n:0,path:new Path2D};groups.set(id,item)}
   item.a+=a;item.n++;const p=item.path;p.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)p.lineTo(points[i][0],points[i][1]);if(closed)p.closePath();
 }
 function flush(){for(const {c,width,a,n,path}of groups.values()){g.globalAlpha=sat(a/n);if(!width){g.fillStyle=c;g.fill(path)}else{g.strokeStyle=c;g.lineWidth=width;g.stroke(path)}}}
 // Runs of 5 degrees avoid a faceted line. Keep the splits on exact meridians during opening.
 for(let s=0;s<n;s+=2){const u=(s+1)/n,q=wrap(u-turn),side=i===1?Math.sign(cos(tau*u)):i===2?Math.sign(sin(tau*u)):0;
  const near=i===1?(u>.25&&u<.75):u<.5;if(near!==front)continue;const m=at(u,0,side),z=m[2];
  const u0=s/n,u1=(s+2)/n,A=at(u0,0,side),B=at(u1,0,side),pos=[A,m,B],nz=.5+z*.5;
  const notch=wrap(q*(i===0?4:3)),seam=S(.018,.098,notch)*(1-S(.901,.982,notch)),streak=S(.071,.167,notch)*(1-S(.34,.425,notch));
  const gloss=pow(max(0,cos((q-.09)*tau*3)),8),dim=mix(.17+.83*seam,1,S(.04,.36,k)),intensity=strength*dim;
  const a=intensity*sqrt(etch)*mix((.37+.58*nz+.27*gloss+(d?lighting:0)*.56)*on,.92,k);
  if(front&&fade>.05)path(pos,bg,(i===3?3:4)*scale,intensity*.73*fade*etch);
  if(fade>.01&&seam>.003){let width=(i===0?5.2:i===3?2.7:4.35)*scale,outer=[at(u0,width,side),at(u,width,side),at(u1,width,side)];
   path([A,m,B,outer[2],outer[1],outer[0]],gloss>.52?mid:band,1,a*fade*seam*(.14+.16*nz+gloss*.16),true,true);
   path(outer,metal,.69,a*fade*seam*(.44+.37*gloss));
   if(streak)path([at(u0,width*.64,side),at(u,width*.64,side),at(u1,width*.64,side)],hot,1.6*scale,a*fade*.79*streak);
  }
  const w=mix((i===0?1:i===3?.8:1.18)*scale*(.9+.38*nz),1.13,k);
  let contour=pos;
  if(k>.03&&(i===0||i===3)){
   const b=i===0?geo.frame:geo.box,flat=(b.w+b.h)*.5-2*b.r+PI*b.r*.5;
   const sideStart=Math.floor(4*u),entry=((sideStart%2?b.w:b.h)*.5-b.r)/flat,exitCorner=entry+PI*b.r*.5/flat;
   const e0=(sideStart+entry)*.25,e1=(sideStart+exitCorner)*.25;
   if(u1>=e0&&u0<=e1){const us=[u0,u,u1];for(let h=0;h<=8;h++){let q=mix(e0,e1,h/8);if(q>u0&&q<u1)us.push(q)}contour=us.sort((a,b)=>a-b).map(v=>at(v))}
  }
  path(contour,gloss>.55||(d&&lighting>.6)?hot:i===0?metal:mid,w,a);
  if(i===0&&fade>.01){for(let h=0;h<3;h++){const j=s*1.5+h;if(j%2)continue;const f=j/(1.5*n);const major=j%9===0;path([at(f,8*scale,side),at(f,(major?15:j%3===0?12:10.4)*scale,side)],metal,major?1.05:light?.55:.66,a*fade*(major?.93:light?.48:.69))}}
  if((i===1||i===2)&&streak&&fade>.01){for(let j=0;j<2;j++){const v=u0+j/n;path([at(v,1*scale,side),at(v,4.2*scale,side)],hot,.75,a*.88*fade*streak)}}
 }
 flush();
 }
 if(!modern&&t>[2.62,2.88,3.11,3.34][i]&&k===0){
  plate(track,front,metalwork);
  // Separate the wake/breath glint so it can travel every frame even when a plate is reused.
  if(lighting>.006){const arc=[],from=i===1?(front?.25:.75):(front?0:.5);for(let j=0;j<=72;j++)arc.push(at(from+j/144));line(arc,hot,1.3*scale,lighting*.44*strength)}
 }else if(k>.045)ribbon();else metalwork();
 if(fade>.001){for(let j=0;j<(i===0?4:2);j++){let u=wrap(turn+j/(i===0?4:2)+.022),p=at(u);if((p[2]>0)!==front)continue;
   const a=fade*strength*(.7+.24*p[2]);circ(p[0],p[1],3.4*scale,bg,a);circ(p[0],p[1],3.4*scale,mid,a,.9);circ(p[0],p[1],1.38*scale,hot,a);
  }}
 if(gate>0){const dir=i%2?-1:1;for(let j=16;j>=1;j--){const q=travel-dir*j*.0058,p=at(q);if((p[2]>0)!==front)continue;line([p,at(q+dir*.0058)],hot,1.75*scale,gate*(1-j/17)**1.4*(front?1:.57))}
 const p=at(travel);if((p[2]>0)===front)flare(p[0],p[1],(i===0?2.3:1.82)*scale,hot,gate*(front?1:.63),i===0?7:3)}
 if(k>0&&k<1&&front){const a=sin(PI*k)**.65;for(const u of (i===1?[.25,.75]:i===2?[0,.5]:[.125,.375,.625,.875]))for(const side of (i===1||i===2?[-1,1]:[0])){const p=at(u,0,side);flare(p[0],p[1],1.85*scale,hot,a,5)}}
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

function measure(){
 const dpr=min(2,devicePixelRatio||1);cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);g.setTransform(cv.width/W,0,0,cv.height/H,0,0);g.lineJoin='round';g.lineCap='round';
 X=W*.5;R=Math.max(1,min(H*.248,W*.294,286));scale=min(1.45,max(.72,R/175));Y=H/2;
geo=live||{frame:{x:0,y:0,w:W,h:H,r:0}};shade();recycle()}
// The reference's target mapping and timing are retained; the release material
// contains only continuous luminous strokes. Each half owns both of its endpoints.
function releaseArm(track,front){
 const {i,k,birth,lift,at}=track,opacity=lift*birth;if(opacity<.001)return;
 const split=i===1||i===2,flat=i===1,side=flat?(front?-1:1):front?1:-1;
 const start=flat?(front?.25:.75):front?0:.5;
 const sampling=Array.from({length:145},(_,n)=>start+.5*n/144);
 if(!split&&k>.02){
  const b=i===0?geo.frame:geo.box,len=(b.w+b.h)*.5-2*b.r+PI*b.r*.5;
  for(let j=0;j<4;j++){
   const entry=((j%2?b.w:b.h)*.5-b.r)/len,exitCorner=entry+PI*.5*b.r/len;
   for(let n=0;n<=12;n++){const u=(j+mix(entry,exitCorner,n/12))*.25;if(u>start&&u<start+.5)sampling.push(u)}
  }sampling.sort((a,b)=>a-b)
 }
 const curve=sampling.map(v=>at(v>1?v-1:v,0,split?side:0));
 const edge=tint(signal,ink,light?.52:.34),core=tint(edge,mid,.33*k),intensity=opacity*mix(front?.97:.65,.85,k);
 line(curve,signal,(5.6-2.6*k)*scale,intensity*.133*(1-k));
 line(curve,core,mix(1.46*scale,1.08,k),intensity);
}

// The preview desktop is live DOM. Only its optical aperture is painted on canvas.
function lensPose(d){
 const collapse=S(1.20,1.68,d),size=(1-.109*bell(d-.944,.13)*S(.66,.85,d)+.182*bell(d-1.165,.1)*S(.7,.92,d))*(1-collapse);
 const u=S(1.74,2.53,d),a=[X,Y],b=geo.caret||a;
 const control=[mix(X,b[0],.18),Y-min(H*.09,R*.43)];
 const [x,y]=lerp(lerp(a,control,u),lerp(control,b,u),u);
 return {collapse,size,x,y}
}
function lensExit(d,rings,queue,mesh,pose){
 const home=.884*R,limit=Math.hypot(max(X,W-X),max(Y,H-Y))+4;
 const pulse=S(.981,1.172,d)*(1-S(1.205,1.586,d));
 const focus=S(1.23,2.038,d),expand=S(1.266,2.235,d),radius=mix(home,limit,expand);
 Object.assign(mesh,{burst:pulse,limit,aperturePx:radius,focus});
 if(!d)return;
 const rim=tint(signal,ink,light?.44:.25),spec=light?bg:ink;
 if(opt.orbits&&d<1.33)for(const [i,m] of rings.entries()){
  const presence=(m.id===3?m.q:S(.17,.59,d))*(1-S(1.07,1.288,d));if(presence<.001)continue;
  for(const s of [-1,1])queue(s*(1.18-.072*i),()=>{
    const points=[];for(let n=0;n<=96;n++)points.push(m.raw((s<0?.5:0)+n/192,m.unit));
    const a=presence*(s<0?.53:.89)*(m.id===3?.59:1);
    line(points,signal,5.7*scale,.13*a*opt.glow);line(points,rim,1.21*scale,a);
  })
 }
 // The transmitted wave touches the inner wall exactly as the aperture takes over.
 if(d>.78&&d<2.236){
  const density=S(.78,1.137,d)*(1-S(1.83,2.235,d));
  queue(-1.65,()=>{
   const edge=1-min(.26,34*scale/radius),wash=g.createRadialGradient(X,Y,0,X,Y,radius);
   for(const [k,c,a] of [[0,ring,.012],[edge*.76,ring,.04],[edge,signal,.08],[mix(edge,1,.68),ring,.19],[1,signal,.42]])wash.addColorStop(k,alpha(c,a));
   circ(X,Y,radius,wash,density);
   g.save();g.beginPath();g.arc(X,Y,radius,0,tau);g.clip();
   const sx=X-radius*.47,sy=Y-radius*.605,mist=g.createRadialGradient(sx,sy,0,sx,sy,radius*.69);
   mist.addColorStop(0,alpha(spec,.29));mist.addColorStop(1,alpha(spec,0));circ(sx,sy,radius*.71,mist,density);g.restore();
   const thickness=scale*(3+6*(1-expand)+pulse*2);
   circ(X,Y,radius-thickness,rim,density*.52,.88*scale);
   circ(X,Y,radius-1.7*scale,signal,.21*density,6*scale);
   circ(X,Y,radius,rim,density,scale*1.4);
   for(const dir of [-1,1]){
    const theta=(dir===1?.81:-2.34)+.44*expand,span=dir===1?.52:.96;
    for(let a=-16;a<16;a++){
     const at=n=>[X+(radius-2*scale)*cos(theta+span*n/16),Y+(radius-2*scale)*sin(theta+span*n/16)];
     line([at(a),at(a+1)],spec,scale*2.3,density*cos(PI*(a+.5)/32)**2)
    }
   }
  });
  if(d>=1.016&&d<1.37)queue(1.29,()=>{
   const p=S(1.016,1.31,d),r=mix(R*.054,home,p),a=S(.01,.21,p)*(1-S(1.296,1.37,d));
   circ(X,Y,r,signal,a*.135,scale*12);circ(X,Y,r,rim,a*.91,scale*1.55);circ(X,Y,r*.982,spec,a*.72,scale*.83)
  });
 }
}


let alloyKey,alloyLUT,layerAlpha=1;
function instrument(t,d,drive,pose,departing){
 const mesh=state.mesh,open=(.037*state.bloom-.019*state.charge)*S(4.44,4.68,t);
 const steel=tint(ink,mid,.21),groove=tint(bg,ink,light?.64:.072),
    lip=tint(ink,ring,.28),ray=tint(signal,ink,light?.27:.49),shine=light?bg:ink,
    shadow=tint(bg,ink,light?.23:.105),fire=light?tint(ink,signal,.52):glint;
 const epoch=launch+(t-launch)*S(4.44,6.88,t);
 const a1=.13-(t-7)/39,a2=.05+(t-7)/23,face=.991+.006*sin(epoch*.24),skew=.62+.064*sin(.31*epoch);
 const radii=[1.267+open,.986+open*.46,.784+open*.23],widths=[.147,.057,.031];
 Object.assign(mesh,{bridges:0,tilts:[0,face,skew],rings:[],echoes:[],levels:3,widths,radii,arc:null});
 // At a fixed world angle each luminous slice shares one sphere until it parks.
 mesh.front=state.ball;
 const radii0=[1.267,.986,.784,.559];
 const build=radii0.map((radius,i)=>S(radius,radius+[.457,.471,.413,.327][i],state.shock));
 const lens=opt.route==='lens';
 const release=lenses.map((l,i)=>lens?S(.025+i*.03,.53+i*.045,d):S(.013*i,.21+.012*i,d));
 const stock=build.slice(0,3).map((b,i)=>b*(1-release[i]));
 const lock=[0,1,2,3].map(i=>S(.425+.043*i,.976+.05*i,d));
 Object.assign(mesh,{nodeCount:0,stock,alignment:lock,route:opt.route});
mesh.trim=release;mesh.clean=release.every(x=>x===1);
 const ringData=[];mesh.routes=4;mesh.error=0;mesh.build=build;mesh.motion=lenses.map((_,i)=>deploy(i,d));mesh.dot=[pose.x,pose.y];
 const slotAngle=[-.148+.034*sin(epoch*.119)+vx*.23,-.23,-1.075+.195*sin(.173*epoch)+vx*.33];
 function frame(angle,ratio,id,unit){
  const b=build[id],k=mesh.motion[id],q=release[id],index=ringData.length;
  const fuse=id===3&&!lens?S(0,.24,d):0;
  const turn=mix(angle,.16+.115*sin(.23*epoch)+vx*.22,fuse);
  ratio=mix(ratio,.53+.057*sin(epoch*.36),fuse);
  const align=lens?lock[id]:S(.18+lenses[id].delay,1.38+lenses[id].delay,d);
  const tilt=lens?turn:mix(turn,id===1?-PI/2:0,align),c=cos(tilt),s=sin(tilt);
  const nz1=lens?1-(1-ratio)*(1-align)**2:mix(ratio,id===1||id===2?.73:1,align),z=sqrt(max(0,1-nz1*nz1));
  const reach=lens?mix(1,(.884-.018*index)/unit,align):1-.068*bell(d-.25,.17)*S(0,.09,d)+.12*sin(PI*k);
  function raw(u,r,h=0){const a=tau*u,m=r*cos(a),n=r*sin(a),dep=n*z+h*nz1,l=R*reach/(1-.095*dep*(1-align)),v=n*nz1-h*z;
   return [X+l*(c*m-s*v+dep*vx*.71*(1-align)),Y+l*(s*m+c*v+dep*vy*.69*(1-align)),dep]}
  // Extrusion normal to a material spine. Leads reach the two edges first;
  // the bevels close behind them, then the sidewall grows in depth.
  function gauge(u){
   if(b===0||b===1)return b;
   const n=[4,3,6,1][id],lag=.18*(.5-.5*cos(tau*n*(u-seed)));
   return S(lag,.89+lag*.55,b)
  }
  function hardware(u,r,h=0){const w=gauge(u),thin=id<3?(.34+.66*S(.01,.36,stock[id])):(1-.94*q)*(.016+.984*w);
   return raw(u,unit+(r-unit)*thin,h*thin*S(.11,.92,w))}
  const seed=[.062+(t-7)/74,.13-(t-7)/39,.05+(t-7)/23,.25+(index-3)/6][id];
  const data={id,k,b,q,turn,raw,unit,seed,align,gauge};ringData.push(data);return hardware
 }
 const main=frame(slotAngle[0],cos(1.105+.011*cos(.19*epoch)+vy*.52),0,radii[0]),bearing=frame(slotAngle[1],face,1,radii[1]),brace=frame(slotAngle[2],skew,2,radii[2]);
 const shells=[main,bearing,brace];
 const path=(f,a,b,r,h=0,n=Math.ceil(abs(b-a)*186)+1)=>Array.from({length:n+1},(_,i)=>f(mix(a,b,i/n),r,h));
 function rail(f,a,b,r,h,col,w,opacity=1){line(path(f,a,b,r,h),col,w*scale,opacity)}
 function band(f,a,b,r,w,h,col,opacity=1){line(path(f,a,b,r+w/2,h).concat(path(f,b,a,r-w/2,h)),col,1,opacity,true,true)}
 const sorted=[];
 function queue(z,paint){sorted.push({z,paint})}
 function optical(z,paint){queue(z,component(3,paint))}
 function pin(p,r,c,a){circ(p[0],p[1],r*scale,c,a)}

 // The same distant key, local field and three discharge contacts feed every material.
 const K=state.key=[-.55,-.74,.39],dark=light?ink:bg,white=light?bg:ink;
 const lacquer=tint(dark,steel,light?.42:.17),photon=tint(signal,white,light?.07:.63);
 if(alloyKey!==dark+white){alloyKey=dark+white;alloyLUT=Array.from({length:512},(_,i)=>tint(dark,white,.04+.93*i/511))}
 const metal=k=>alloyLUT[Math.round(sat(k)*511)],sz=min(1.45,max(.72,R/169)),micro=S(95,178,R);
 const phase=.062+(t-7)/74,ang0=-.148+.034*sin(epoch*.119)+vx*.23;
 Object.assign(mesh,{blades:0,windows:0,modules:4,ports:0,aperture:open,phase,dial:a1,tilts:[cos(1.105+.011*cos(.19*epoch)+vy*.52),face,skew],returns:0});
 const fill=(v,c,a=1)=>line(v,c,1,a,true,true),outline=(v,c,w,a=1)=>line(v,c,w*sz,a,true);
 function grad(A,B,stops){let z=g.createLinearGradient(A[0],A[1],B[0],B[1]);for(const [i,c] of stops)z.addColorStop(i,c);return z}
 function lightAt(u,theta){const angle=u*tau+theta;return sat(.49+.52*(K[0]*cos(angle)+K[1]*sin(angle)))}
 function coat(f,a,b,r,rotation,grade){
  const v=[];for(let j=0;j<=16;j++){const s=j/16,u=mix(a,b,s),q=u*tau+rotation,
   diffuse=lightAt(u,rotation),spec=pow(abs(cos(q+.73-vx*1.4+vy)),31),cut=pow(abs(cos(q-1.03+vx)),71);
   v.push([s,metal(grade+.32*diffuse+.4*spec+.19*cut)])}
  return grad(f(a,r),f(b,r),v)
 }
 function reflected(f,layer,r,front){const discharge=mesh.arc;if(!discharge)return;
  const p=discharge.ends[layer],a=discharge.amp;
  if(front!==null&&(p[2]>0)!==front)return;
  const rad=R*(layer===0?.22:.15),beam=g.createRadialGradient(p[0],p[1],0,p[0],p[1],rad);
  for(const [stop,str] of [[0,1],[.23,.87],[.54,.32],[1,0]])beam.addColorStop(stop,alpha(photon,str));
  const u=discharge.angles[layer],spread=.069;
  band(f,u-spread,u+spread,r,widths[layer]*.86,layer===0?.039:.012,beam,a*.83);
  rail(f,u-spread,u+spread,r-widths[layer]*.38,.02,beam,1.96,a);mesh.returns++
 }
 function pulse(r){return max(state.force*bell(state.shock-r,.183),state.power*bell(state.radius/R-r,.137))}
 function shade(ps,width,amount){g.save();g.translate(1.25*sz,2.45*sz);line(ps,dark,(width+3)*sz,.14*amount);line(ps,dark,width*sz,.49*amount);g.restore()}
 function half(f,near){const p=f(0,2.4),q=f(.5,2.4),s=near?1:-1,dx=(q[1]-p[1])*s,dy=(p[0]-q[0])*s;
  g.save();g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.lineTo(q[0]+dx,q[1]+dy);g.lineTo(p[0]+dx,p[1]+dy);g.closePath();g.clip();g.lineCap='butt';g.lineJoin='miter';g.miterLimit=2.3
 }
 // Relays outlive the 4.38 s optical event. Use the same screen-space radius as annulus().
 const clock=age,flashEvent=opt.packets?Score.at(clock,7):null,life=flashEvent?flashEvent.dt:-1;
 const since=opt.lastEnergy==null?100:age-opt.lastEnergy;
 const glowCore=tint(white,signal,light?.12:.14),tubeColor=tint(signal,ink,light?.16:.04);
 // Solve for projected contact at the time of the wave, not the pose four seconds later.
 const spanAt=j=>j%2?.081:.096;
 function arrival(j,mid,dt){
  let h=mid?1.52:1.41;
  for(let k=0;k<5;k++){
   const T=t-dt+h,xx=.021*sin(.47*T),yy=.017*cos(.39*T),a=mid?-.23:-.148+.034*sin(T*.119)+xx*.23;
   const ratio=mid?.991+.006*sin(.24*T):cos(1.105+.011*cos(.19*T)+yy*.52);
   const theta=tau*(mid?.13-(T-7)/39+j/3:.062+(T-7)/74+j*.25+(spanAt(j)+.25-spanAt(j+1))*.5);
   const r=(mid?.986:1.267)+(.037*blossom(h)-.019*S(0,.4,h)*(1-S(.4,1.2,h)))*(mid?.46:1);
   const m=r*cos(theta),n=r*sin(theta),z=n*sqrt(1-ratio*ratio),y=n*ratio;
   const distance=Math.hypot(m*cos(a)-y*sin(a)+z*xx*.71,m*sin(a)+y*cos(a)+z*yy*.69)/(1-.095*z);
   h=.41+(distance-.08)/.82;
  }return h
 }
 function cycle(j,mid){
  const hit=arrival(j,mid,life),q=life-hit,old=since<7?since-arrival(j,mid,since):100;
  const envelope=s=>S(0,.24,s)*(1-S(3.48,4.48,s));
  const lift=s=>S(.075,.74,s)*(1-S(2.7,3.73,s));
  return {hit,power:max(envelope(q),envelope(old),S(.14,.78,build[mid?1:0])*(1-S(6.48,7.17,t))),lift:max(lift(q),lift(old))}
 }
 mesh.guides=Array.from({length:4},(_,j)=>cycle(j,false));mesh.pods=Array.from({length:3},(_,j)=>cycle(j,true));mesh.crowns=0;
 mesh.arcPanels=0;mesh.angles=[];
 function chassis(near){const f=shells[0],r=radii[0],h=.031+.014*state.bloom,depth=-.041,load=pulse(r),bar=path.bind(null,f);
  half(f,near);
  const span=i=>i%2?.081:.096;
  // Only the openings between the plates expose the glass. Draw it before all opaque solids.
  for(let j=0;j<4;j++){
   const a=phase+j*.25+span(j)-.012,b=phase+(j+1)*.25-span(j+1)+.012;
   const pts=bar(a,b,r,.004,22),k=mesh.guides[j].power;
   const glassLevel=S(.83,1,stock[0]);if(!glassLevel)continue;const oldAlpha=layerAlpha;layerAlpha*=glassLevel;
   line(pts,metal(.19),3.2*sz,.77);line(pts,signal,(1.68+3.84*k)*sz,.52+.48*k);
   line(pts,signal,14.5*sz,.18*k);line(pts,signal,8.3*sz,.23*k);
   line(pts,glowCore,(.72+2.48*k)*sz,.74+.26*k);line(pts,white,1.45*sz,k);
   layerAlpha=oldAlpha;if(near)mesh.bridges++
  }
  // True concentric arcs except at four planar scarf transitions. End faces are radial.
  for(let j=0;j<4;j++){
   const u=phase+j*.25,extent=span(j),a=u-extent,b=u+extent;
   const power=(mesh.guides[j].power+mesh.guides[(j+3)%4].power)*.5;
   const thin=.038,thick=j%2?.064:.069,at=q=>u+q*extent;
   if(near){mesh.arcPanels++;for(const s of [-1,1]){
     const da=tau*extent*.134,ax=(r+s*thick)*cos(da)-(r+s*thin),ay=(r+s*thick)*sin(da);
     mesh.angles.push(180-Math.atan2(abs(ax),ay)*180/PI,180-Math.atan2(abs((r+s*thin)*cos(da)-(r+s*thick)),(r+s*thin)*sin(da))*180/PI)
   }}
   if((near?1:-1)*sin(tau*u)<-sin(tau*(extent+.05)))continue;
   const p=(q,w,z)=>f(at(q),r+w,z);
   function edgeAt(sign,z,cut=0){const wide=sign*(thick-cut),narrow=sign*(thin-cut);
    return [...bar(at(-1),at(-.604),r+wide,z,12),...bar(at(-.47),at(.47),r+narrow,z,32),...bar(at(.604),at(1),r+wide,z,12)]}
   const z=.022+.007*state.bloom,base=-.028,poly=(A,B)=>A.concat(B.slice().reverse());
   const A=edgeAt(-1,z),B=edgeAt(1,z),C=edgeAt(-1,base),D=edgeAt(1,base),roof=poly(A,B);
   const alloy=coat(f,a,b,r,ang0,light?.29:.147),key=coat(f,a,b,r,ang0,.43);
   const side=near?1:-1,U=near?B:A,L=near?D:C;
   if(near)shade(bar(a,b,r,base),R*.061/sz,.39);
   fill(poly(C,D),metal(.16));fill(poly(U,L),coat(f,a,b,r,ang0,.051));fill(poly(U,L),dark,.36);
   line(L,metal(.68),.77*sz,.76);line(edgeAt(side,-.009),metal(.075),1.06*sz,.89);
   for(const k of [0,A.length-1])fill([A[k],B[k],D[k],C[k]],metal(.235));
   fill(roof,alloy);outline(roof,metal(.092),.88);
   const outer=edgeAt(1,z,.007),inner=edgeAt(-1,z,.007);
   fill(poly(B,outer),key);fill(poly(A,inner),metal(.19),.9);line(B,metal(.94),.64*sz,.86);
   line(inner,metal(.76),.63*sz,.62);
   for(const s of [-1,1]){
    const shoulder=[p(s*.47,thin,z),p(s*.604,thick,z),p(s*.604,-thick,z),p(s*.47,-thin,z)];
    fill(shoulder,metal(s>0?.15:.87),.29);line(shoulder.slice(0,2),white,.84*sz,.87);
    const sleeve=bar(at(s*.648),at(s*.936),r,z,11);
    line(sleeve,metal(.092),4.3*sz,.97);line(sleeve,ray,1.25*sz,.87);
    for(const q of [.664,.924]){const pivot=p(q*s,0,z);pin(pivot,1.96,metal(.11),1);pin(pivot,1.05,metal(.79),1)}
    for(const q of [.766,.797,.828])line([p(q*s,thick*.45,z),p(q*s,thick*.79,z)],metal(.058),.79*sz,micro*.79)
   }
   const inset=bar(at(-.48),at(.48),r-.004,z,28);line(inset,metal(.07),2.62*sz,.96);line(inset,signal,1.32*sz,.49+.48*power);line(inset,glowCore,.66*sz,.31+.65*power);
  }
  reflected(f,0,r,near);g.restore()
 }

 // Recessed vernier moves separately from its three saddles.
 function race(){const f=bearing,r=radii[1],w=widths[1],load=pulse(r),rotor=.021+(t-7)/59;
  mesh.vernier=rotor;
  const satin=grad(f(.63,r),f(.13,r),[[0,metal(.73)],[.14,metal(.3)],[.26,metal(.82)],[.31,metal(.41)],[.6,metal(.13)],[.82,metal(.51)],[.92,metal(.84)],[1,metal(.28)]]);
  band(f,0,1,r,w,0,satin);rail(f,0,1,r+w*.5,0,steel,.85,.86);rail(f,0,1,r+.005,0,metal(.068),3.8,.96);
  rail(f,0,1,r+.008,0,metal(.59),.68);rail(f,0,1,r-.029,0,ray,1.04,.58+.34*load+.14*state.lamp);
  rail(f,0,1,r-.061,0,lip,.72,.58);
  for(const major of [false,true]){
   g.beginPath();for(let j=0;j<60;j++){
    if((j%5===0)!==major)continue;const u=rotor+j/60,p=f(u,r-.057),q=f(u,r-(major?.03:.043));
    g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);mesh.ticks++
   }
   g.strokeStyle=major?lip:steel;g.lineWidth=(major?1.42:.76)*sz;g.globalAlpha=(major?.91:.51)*layerAlpha;g.stroke()
  }
  for(let j=0;j<3;j++){
   const u=a1+j/3,v=rotor+j/3;
   rail(f,v+.015,v+.096,r+.005,.004,fire,1.26,.94);
   for(let k=0;k<6;k++)rail(f,v+.096+.008*k,v+.1+.008*k,r+.005,.005,ray,1.38,.8-.09*k);
   const pod=mesh.pods[j],L=pod.lift,k=pod.power;
   // Conservative separation in 3D: outer rail's innermost support vs. the whole shoe.
   const innerLimit=radii[0]-.078-.019-.009,bodyRadius=Math.hypot(r+.054,.032)+.009;
   const shift=L*min(.056,max(0,innerLimit-bodyRadius-.052));
   Object.assign(pod,{shift,axis:'radial',clearance:innerLimit-bodyRadius-shift});
   const origin=f(u,r),target=f(u,r+shift);
   g.save();g.translate(target[0]-origin[0],target[1]-origin[1]);
   shade(path(f,u-.033,u+.033,r),.081*R/sz,.83);
   const shape=[[-.04,.012],[-.022,.054],[.011,.054],[.041,.014],[.024,-.016],[.008,-.056],[-.019,-.056],[-.026,-.018]];
   const pad=s=>shape.map(([x,y])=>f(u+s*x,r+y*s,.017));
   const rim=pad(1);fill(rim,metal(.065));outline(rim,lip,.96);
   fill(pad(.88),coat(f,u-.042,u+.035,r,-.23,.2));
   line(rim.slice(0,4),white,.83*sz,.95);
   // Socket, glowing insert and pivots ride on the same rigid carrier.
   const core=(rr,hh,s)=>[[-.015,0],[-.011,-.021],[.01,-.021],[.015,0],[.011,.021],[-.011,.021]].map(([x,y])=>f(u+x*s,rr+y*s,hh));
   const socket=core(r,.021,1.18);fill(socket,metal(.045));outline(socket,metal(.66),.76);
   const anchor=f(u,r,.023),rr=r,hh=.024,tip=f(u,rr,hh);
   const island=core(rr,hh,1),cut=core(rr,hh+.004,.77);
   if(k>.002){fill(core(r,.022,.9),signal,.38*k);halo(anchor[0],anchor[1],R*.103,signal,.54*k);
    halo(tip[0],tip[1],R*.117,signal,.68*k);
    g.save();g.translate(1.2*sz,2*sz);fill(island,dark,.43*L);g.restore();}
   fill(island,metal(.18));outline(island,tint(metal(.62),tubeColor,k),1.06);
   fill(cut,tint(metal(.25),signal,k));line([cut[1],cut[2]],metal(.89),.77*sz,.88);
   rail(f,u-.009,u+.009,rr,hh+.004,ray,1.25,.76);
   fill(core(rr,hh+.007,.58),glowCore,.94*k);rail(f,u-.006,u+.006,rr,hh+.008,white,1.35,k);
   for(const s of [-1,1]){const p=f(u+s*.024,r+.01,.022);pin(p,2.65,metal(.75),1);pin(p,1.97,metal(.07),1);pin(p,.91,metal(.77),.9)}
   line([f(u-.006,r-.046),f(u-.006,r-.071)],ray,1.3*sz,.94)
   g.restore();
  }reflected(f,1,r,null)
 }
 function truss(near){const f=brace,r=radii[2],w=widths[2]*.5,a=near?0:.5,b=a+.5,op=near?.98:.61;
  half(f,near);if(near)shade(path(f,a,b,r),.029*R/sz,.65);
  for(const s of [-1,1]){rail(f,a,b,r+s*w,0,metal(.09),s>0?2.14:1.64,op);rail(f,a,b,r+s*w,.004,lip,s>0?1.24:.78,op)}
  for(let j=0;j<36;j++){
   const u=a2+j/36,offset=j%2?.006:.012;
   if((sin(tau*u)<-.19&&near)||(sin(tau*u)>.19&&!near))continue;
   const pts=[f(u,r-w),f(u+offset,r+w),f(u+.027-offset,r+w),f(u+.027,r-w)];
   line(pts,steel,.87*sz,op*.85);if(j%3===1)pin(pts[1],1.27,metal(.77),op)
  }
  for(let j=0;j<6;j++){
   const u=a2+j/6;
   const insert=[[-.022,0],[-.012,.022],[.015,.022],[.022,0],[.012,-.022],[-.012,-.022]].map(([p,q])=>f(u+p,r+q,.005));
   fill(insert,metal(.19),op);outline(insert,metal(.68),.74,op);
   rail(f,u-.009,u+.009,r,.008,ray,1.43,op);rail(f,u+.024,u+.072,r-w,.006,photon,1.17,op*(.66+.31*pulse(r)))
  }reflected(f,2,r,near);g.restore()
 }
 // Each node owns a non-overlapping angular sector on its actual inclined plane.
 const counts=[4,3,6];
 function extent(i,n){return i===0?(n%2?.081:.096):.5/counts[i]}
 function stencil(i){
  const m=ringData[i],n=counts[i];g.beginPath();
  for(let h=0;h<n;h++){
   const u=m.seed+h/n,half=stock[i]*extent(i,h)+(i===0?S(.83,1,stock[i])*(.125-extent(i,h)):0);
   g.moveTo(X,Y);
   for(let k=0;k<=18;k++){
    const p=m.raw(u+half*(k/9-1),m.unit*1.63);g.lineTo(p[0],p[1]);
   }g.closePath()
  }g.clip()
 }
 function component(id,paint){return ()=>{
  const strength=id===4?1:id===5?1-S(0,.16,max(0,departing)):id<3?S(0,.065,stock[id]):S(.20,.865,build[id])*(1-release[id]);
  if((id===4?!opt.jewel:!opt.orbits)||strength<.0001)return;
  const clip=id<3&&stock[id]<1;
  if(clip){g.save();stencil(id)}
  layerAlpha=strength;try{paint()}finally{layerAlpha=1;if(clip)g.restore()}
 }}
 queue(-1.1,component(0,()=>chassis(false)));queue(-.42,component(2,()=>truss(false)));queue(-.003,component(1,race));
 queue(0,component(4,()=>crystal(t,d,drive,pose)));queue(.42,component(2,()=>truss(true)));queue(1.1,component(0,()=>chassis(true)));
 // Great-circle basis is shared by projection, true plane intersections and the two travelling fronts.
 mesh.beams=[];mesh.junctions=0;
 const normals=[],radius=.559+.018*state.bloom;
 for(let j=0;j<3;j++){
  const ang=.16+j*PI/3+.115*sin(.23*epoch)+vx*.22,ratio=.53+.057*sin(epoch*.36+j*2.094),z0=sqrt(1-ratio*ratio);
  const f=frame(ang,ratio,3,radius),spin=t/(11+j*2)+j/3;
  if(j===1)state.reflectArc=path(f,.5,1,radius);
  normals.push([sin(ang)*z0,-cos(ang)*z0,ratio]);
  const past=state.radius/R-radius,echo=state.power*S(0,.041,past)*bell(past-.05-.077*j,.071);
  const source=.75,P=f(source,radius),start=Math.hypot(P[0]-X,P[1]-Y)/R;
  const flight=(state.radius/R-start-.025*j)/(.277+.039*j),progress=sat(flight),drive=state.power*S(0,.089,flight)*(1-S(1.01,1.26,flight));
  mesh.beams.push(progress);mesh.echoes.push(echo);mesh.rings.push(0);
  if(build[3]<=.2||release[3]>=1)continue;const segments=36;for(let k=0;k<segments;k++){
   const u=k/segments,v=(k+1)/segments,m=(u+v)/2,p=f(m,radius),z=p[2],near=.50+.43*z/radius;
   const dist=Math.hypot(p[0]-X,p[1]-Y)/R,hot=state.power*bell(state.radius/R-dist,.052),gleam=pow(.5+.5*cos(tau*(m-spin)),16);
   mesh.rings[j]=max(mesh.rings[j],hot);
   const du=2*abs(wrap(m-source+.5)-.5),lag=progress-du;
   const wave=drive*bell(lag,lag>0?.15:.045),pulse=min(1,hot*.46+echo*(.47+.23*near)+wave);

   optical(z*.71,()=>{const ps=path(f,u,v,radius,0,3);
    line(ps,signal,(2.06+pulse*3.82)*sz,.064*near+.22*pulse+.082*gleam);
    if(near>.42&&R>120)line(path(f,u,v,radius+.008,0,3),ray,.55*sz,.19*near+.17*wave);
    line(ps,pulse>.005?tint(ray,fire,pulse):ray,(.85+.31*gleam+.78*pulse)*sz,.18+.61*near+.34*gleam+.82*pulse);
   });
  }
  if(drive>.004)for(const s of [-1,1]){const p=f(source+s*progress*.5,radius);optical(p[2]*.71+.016,()=>{
    halo(p[0],p[1],7.4*sz,signal,drive*.75);pin(p,1.21,photon,drive);pin(p,.65,white,drive)
  })}
 }
 for(let i=0;i<3;i++){
  const [a,b,c]=normals[i],[d,e,f]=normals[(i+1)%3],U=b*f-c*e,V=c*d-a*f,Z=a*e-b*d;
  for(const side of [-1,1]){
   const n=radius*side/Math.hypot(U,V,Z),z=Z*n,h=R/(1-.095*z),x=X+h*(U*n+z*vx*.71),y=Y+h*(V*n+z*vy*.69);
   const spec=pow(.5+.5*cos(t*.92+side*1.25+i*2.094),17),a=spec*.73+pulse(Math.hypot(x-X,y-Y)/R)*.46;
   mesh.junctions++;if(a>.01&&build[3]>.97)optical(z*.71+.009,()=>{halo(x,y,6*sz,signal,a*.72);circ(x,y,1.08*sz,fire,a)})
  }
 }
 // Two conducting paths meet on a single moving contact on the middle race.
 const e=t>=8.05?opt.flash:null;
 if(e&&t>=e.start&&t<e.start+e.duration){
  const dt=t-e.start,x=dt/e.duration,side=e.side,n=e.n,noise=k=>Score.rand(n,k)*2-1;
  const amp=S(0,.067,x)*(1-S(.47,1,x))*(.56+.45*bell(x-.12,.145)+(e.seed>.49?.39:.11)*bell(x-.49,.054));
  // Lock the chosen contact in rotor coordinates at ignition; never search again mid-strike.
  const phase0=.062+(e.start-7)/74,want=side>0?.042+.022*e.seed:.454-.021*e.seed;
  const m=Math.round((want-phase0)*4),limit=m%2?.068:.081,base=phase0+m/4;
  const u=base+max(-limit,min(limit,want-base))+dt/74;
  const up=noise(41)>.17?-1:1,theta=side>0?0:.5;
  const v=theta+.0366+side*up*(.053+.031*e.seed)-dt/39;
  const aim=(theta+side*up*(.071+.03*noise(43)))*tau;
  const rot=-1.075+.195*sin(.173*e.start);
  const w=Math.atan2(sin(aim-rot)/(.62+.064*sin(.31*e.start)),cos(aim-rot))/tau+dt/23;
  const A=shells[0](u,radii[0],.012),B=bearing(v,radii[1],.024),C=brace(w,radii[2],.005);
  mesh.arc={n,amp,duration:e.duration,ends:[A,B,C],angles:[u,v,w]};
  function strike(P,Q,seed,k){
    const dx=Q[0]-P[0],dy=Q[1]-P[1],len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len;
    const strength=amp*S(k,k+.067,x),a=min(.07*R,len*.154),pts=[];
    for(let i=0;i<=18;i++){
      const q=i/18,r=q+(i&&i<18?.022*noise(seed+97+i):0),envelope=pow(max(0,sin(q*Math.PI)),.56);
      const j=a*envelope*(noise(seed+i)*.72+.31*sin(25*dt+i*1.89)+.19*sin(43*dt+2.16*i));
      pts.push([P[0]+dx*r+j*nx,P[1]+dy*r+j*ny])
    }
    g.lineJoin='miter';g.miterLimit=2.24;line(pts,signal,7*scale,.063*strength);line(pts,signal,3.65*scale,.205*strength);
    line(pts,signal,1.89*scale,.95*strength);line(pts,light?tint(signal,bg,.68):shine,.78*scale,strength);
    for(let i of [5,11]){
      const s=i===5?1:-1,F=pts[i],fork=[F];
      for(let z=1;z<5;z++){const b=(z*.26+noise(seed+z+30)*.32)*s*a;fork.push([F[0]+nx*b+dx*z*.037,F[1]+ny*b+dy*z*.037])}
      line(fork,signal,2.4*scale,strength*.34);line(fork,fire,.83*scale,.9*strength)
    }
    for(const p of [P,Q]){halo(p[0],p[1],17*scale,signal,.74*strength);pin(p,2.2,fire,strength);pin(p,1.28,shine,strength)}
  }
  queue(1.14,component(5,()=>strike(A,B,97,0)));queue(.62,component(5,()=>strike(B,C,291,.072)));
 }

 // Spherical deposition: every equator is projected by its final ring basis.
 // The rear half is occluded by the crystal, not painted over its faces.
 function projectLight(m,idx){
  const {id,unit,b,q,raw,gauge}=m,K=state.ball/1.405,r=min(unit,state.ball);
  const onset=S(.027,.31,K),linger=1-S(.31,.96,b),hotspot=bell(state.ball-unit,.078);
  const energy=onset*(id<3?(1-S(.91,1,stock[id]))*(1-S(lens?.47:.06,lens?.64:.24,d)):linger*(1-q)),surge=pulse(unit),color=tint(signal,ink,light?.39:.31);
  mesh.shells.push({r,goal:unit,alpha:energy,vertex:raw(.144,r)});
  if(!opt.orbits||energy<=.0001)return;
  for(let side of [-1,1]){
   const base=side<0?.5:0,depth=side<0?.51:1;
   const z=side*[1.114,.67,.44,.31][id];
   queue(z,()=>{
    const front=depth*energy,section=[];
    for(let n=0;n<=88;n++)section.push(raw(base+n/176,r));
    const s=sz*(id===3?.68:1),linePower=front*(.75+.25*K),lift=hotspot*.62+surge;
    line(section,signal,s*(8.1+lift*4),linePower*(.066+.047*lift)*opt.glow);
    line(section,ring,s*(3.24+lift*2.4),linePower*(.23+.14*lift));
    line(section,color,s*(1.19+.49*lift),linePower*(.94-.29*b));
    if(side>0)line(section,light?bg:ink,.56*s,linePower*(.45+.27*lift));
   })
  }
 }
 ringData.forEach(projectLight);
 // Keep the previous mapping available for comparison.
 mesh.route=opt.route||'arch';mesh.bow=0;
 ringData.slice(0,3).forEach((m,id)=>{
  const n=counts[id],grain=stock[id],spark=sin(PI*grain),stop=S(m.unit-.005,m.unit+.052,state.ball)*(1-S(.53,.77,d));
  if(!opt.orbits||stop<.001)return;
  for(let h=0;h<n;h++){
   const u=m.seed+h/n,p=m.raw(u,m.unit),near=p[2]>=0,shine=near?1:.57;
   mesh.nodeCount++;
   const node=stop*(1-S(0,.24,grain));
   if(node>.001)queue(near?1.16:-1.03,()=>{
    halo(p[0],p[1],sz*(6.9+5*pulse(m.unit)),signal,node*shine*.61);
    pin(p,1.61,ray,node*shine);pin(p,.92,photon,node*shine)
   });
   if(spark>.002)for(let sign of [-1,1]){
    const v=u+sign*extent(id,h)*grain,M=m.raw(v,m.unit),w=widths[id]*.39*(.4+.6*S(0,.23,grain));
    const heat=stop*pow(spark,.52)*(M[2]>0?1:.63);
    queue(M[2]>0?1.21:-.21,()=>{
     const end=[m.raw(v,m.unit-w),m.raw(v,m.unit+w)];
     line(end,signal,3.8*sz,.28*heat);line(end,photon,1.24*sz,.94*heat);
     halo(M[0],M[1],sz*(id?7:10),signal,.66*heat);pin(M,1.24,fire,heat);
    });
   }
  }
 });
 if(lens){
   lensExit(d,ringData,queue,mesh,pose);
   g.save();g.lineCap='butt';g.lineJoin='round';sorted.sort((a,b)=>a.z-b.z).forEach(e=>e.paint());g.restore();mesh.spans=sorted.length;return
 }
 const pathsOut=ringData.slice(0,4).map((m,i)=>{
  const {k,q,raw,unit,seed}=m,lens=lenses[i];
  function at(u,off=0,side=0){
   const p=raw(u+(i===1?.25:0),unit+off*(1-k)/R),z=p[2]/unit*(i===1?-1:1);let x=p[0],y=p[1];
     if(k>0){const {frame:f,box:b,divider:v,header:h}=geo;let to;
   if(i===0||i===3)to=perimeter(i===0?f:b,u);
   if(i===1){const right=side?side>0:cos(u*tau)>0;const a=right?(u>.5?u-.75:u+.25)*2:(.75-u)*2;to=[right?f.x+f.w:v,mix(f.y+f.r,f.y+f.h-f.r,sat(a))]}
   if(i===2){const lower=side?side>0:sin(u*tau)>0;let a=lower?(.5-u)*2:((u<.25?u+1:u)-.5)*2;to=[mix(lower?f.x+f.r:v,f.x+f.w-f.r,sat(a)),lower?f.y+f.h:h]}
   const bend=k*(1-k)*.28;x=mix(x,to[0],k)+bend*(x-X);y=mix(y,to[1],k)+bend*(y-Y);
// Keep the same perimeter, real desktop anchors and masks as the comparison.
// Travel along the edge is unchanged. Across it, the curve is progressively
// seated from both ends, so it is never a rigid straight bar in translation.
if(mesh.route==='arch'&&(i===2||i===1)&&k>0&&k<1){
 const normal=i===2?1:0;
 const source=p[normal],target=to[normal],current=normal?y:x;
 const q=i===2?abs(sin(tau*u)):abs(cos(tau*u));
 const edgeLead=i===2?.215:.14;
 const arrive=1-edgeLead*(1-q*q),start=edgeLead*.65*q*q;
 const zeta=sat((k-start)/(arrive-start));
 const flex=mix(zeta,smooth(zeta),.32);
 const bow=sin(PI*zeta)*q*q*(i===2?.096:.051)*min(geo.frame.h,geo.frame.w*.69);
 const sign=normal?(target===f.y+f.h?-1:1):(target===v?1:-1);
 const position=mix(source,target,flex)+sign*bow;
 mesh.bow=max(mesh.bow,abs(position-current));
 if(normal)y=position;else x=position;
}


  }return [x,y,z]}

  return {i,k,birth:q,lift:1-S(1.56+lens.delay,2.42+lens.delay,d),turn:seed-(i===1?.25:0),lighting:0,on:1,at,d,t,etch:1}
 });
 const f=geo.frame;
 mesh.split=[];
 for(const [i,u] of [[1,.25],[1,.75],[2,0],[2,.5]]){
  const a=pathsOut[i].at(u,0,-1),b=pathsOut[i].at(u,0,1);
  mesh.split.push(Math.hypot(a[0]-b[0],a[1]-b[1]));
 }
 for(let j=0;j<4;j++)if(pathsOut[j].k>=1){
  for(let k=0;k<40;k++){
   const v=(k+.5)/40,p=pathsOut[j].at(v);
   const delta=j===0||j===3?Math.hypot(...perimeter(j===0?f:geo.box,v).map((z,i)=>z-p[i])):j===1?abs(p[0]-(cos(v*tau)>0?f.x+f.w:geo.divider)):abs(p[1]-(sin(v*tau)>0?f.y+f.h:geo.header));
   mesh.error=max(mesh.error,delta)
  }
 }
 
 if(opt.orbits&&d>0){
  for(const track of pathsOut){
   const {i}=track;
   if(track.birth>0){queue(-1.23,()=>releaseArm(track,false));queue(1.24,()=>releaseArm(track,true))}

  }
 }
 g.save();g.lineCap='butt';g.lineJoin='round';sorted.sort((a,b)=>a.z-b.z).forEach(e=>e.paint());g.restore();mesh.spans=sorted.length;
}
// Optics · instrument section in a local radial / axial frame. Depth positive towards camera.
// The thin paths and the solids share a centreline all the way to the composer.
let finish;
function coatings(){
 const metal=tint(ink,mid,light?.10:.28),spec=light?tint(bg,ink,.035):tint(ink,bg,.015);
 const tintGlass=tint(metal,ring,light?.19:.42),rim=tint(ink,signal,light?.17:.35);
 const ramp=(a,b)=>Array.from({length:48},(_,j)=>tint(a,b,j/47));
 return {spec,metal,rim,tintGlass,edge:tint(bg,metal,light?.58:.37),
  substrate:ramp(tint(bg,metal,light?.44:.082),light?tint(bg,metal,.09):tint(ink,metal,.17)),
  wall:ramp(tint(bg,metal,light?.71:.054),light?tint(bg,metal,.26):tint(bg,metal,.63)),
  reflected:ramp(tint(bg,rim,light?.37:.36),light?tint(metal,signal,.37):ink)}
}
const stock=[ // projected radial width, extrusion, solidity and optical density
 [6.45,4.6,.98,.94],[4.55,3.15,.78,.77],[3.6,1.97,.53,.57],[1.14,.66,.19,.19]
];
function renderBench(t,d,drive,pose){
 if(opt.shell)return assembly(t,d,drive,pose);
 const back=[],near=[],mesh=state.mesh;
 for(const a of tracks){if(!a||a.lift<.002||(!a.i))continue;
  if(!a.i&&a.etch<1){const r=a.at(0)[0]-X;circ(X,Y,r,mid,a.birth*(1-a.etch)*.92,1.28*scale);circ(X,Y,r,ring,a.birth*(1-a.etch)*.125,4*scale)}
  if(a.etch<.001)continue;mesh.levels++;
  const [width,depth,solid,opacity]=stock[a.i],i=a.i,k=a.k;
  const release=S(.05+.063*i,.46+.063*i,d),thin=(1-S(.025,.51,k))*(1-.26*release),body=(1-S(.02,.64,k))*a.etch;
  const half=width*scale*thin*a.etch*.5,sideH=depth*scale*(1-S(0,.345,k))*a.etch*.5;
  const nz=a.ratio,sgn=i===1?-1:1,oblique=sqrt(max(0,1-nz*nz))*sgn;
  const nx=a.st*oblique,ny=-a.ct*oblique,metal=a.birth*a.etch*a.lift;
  const tool={i,k,release,body,solid,opacity,metal,half,sideH,turn:a.turn,a,thin,nx,ny,nz};
  mesh.depth=max(mesh.depth,2*sideH*abs(oblique));
  for(const front of [false,true]){
   const start=i===1?(front?.25:.75):(front?0:.5),side=i===1?(front?-1:1):i===2?(front?1:-1):0;
   const gap=.007*release*(1-S(.38,.9,k)),lo=start+gap,hi=start+.5-gap;
   // Combine adjacent profile slices; retain the original sampling density.
   const n=k>.63?1:[8,7,7,3][i],N=n===1?80:i===3?54:90;
   let us=Array.from({length:N+1},(_,j)=>mix(lo,hi,j/N));
   if(k>0&&(i===0||i===3)){
    const b=i?geo.box:geo.frame,flat=(b.w+b.h)*.5-2*b.r+PI*b.r/2;
    for(let j=front?0:2;j<(front?2:4);j++)for(let h=0;h<=10;h++){
     const u=(j+((j%2?b.w:b.h)*.5-b.r+PI*b.r*h/20)/flat)*.25;
     if(u>lo&&u<hi)us.push(u)
    }us.sort((a,b)=>a-b)
   }
   const at=(u,off=0)=>a.at(u>1?u-1:u,off,side);
   // Axial displacement through the same perspective and lens shear as makeTrack().
   function vertex(u){
    const p=at(u);if(thin<.002)return {p,u};
    const q=at(u,half),r=at(u,-half),foreshorten=1/(1-p[2]*.108*(1-k));
    const hx=sideH*((nx+nz*.108*(p[0]-X)/R)*foreshorten+nz*vx*(1-k));
    const hy=sideH*((ny+nz*.108*(p[1]-Y)/R)*foreshorten+nz*vy*(1-k));
    return {p,u,out:[q[0]+hx,q[1]+hy],inside:[r[0]+hx,r[1]+hy],foot:front?[q[0]-hx,q[1]-hy]:[r[0]-hx,r[1]-hy]}
   }
   const verts=us.map(vertex),end=verts.length-1;
   for(let j=0;j<n;j++){
    const l=Math.round(end*j/n),h=Math.round(end*(j+1)/n),c=verts[(l+h)>>1];
    const z=c.p[2]*a.size/R;
    (front?near:back).push({tool,front,z,verts,l,h,c});mesh.spans++
   }
  }
 }
 haloCase(t);
 const order=(a,b)=>a.z-b.z;
 g.lineCap='butt';back.sort(order).forEach(polish);g.lineCap='round';
 if(opt.jewel)crystal(t,d,drive,pose);
 g.lineCap='butt';near.sort(order).forEach(polish);g.lineCap='round';
}
function polish({tool,front,z,verts,l,h,c}){
 const {i,k,release,body,solid,opacity,metal,half,sideH,turn,a,thin,nx,ny,nz}=tool;
 const depth=S(-.89,.89,z),p=c.p,dist=state.power?Math.hypot(p[0]-X,p[1]-Y):0;
 const cross=state.power?state.power*bell((dist-state.radius)/R,.107):0;
 const incidence=sat(state.lamp*lenses[0].size/lenses[i].size+.7*cross+.18*release);
 const lit=sat(incidence*.89+.28*cross),guide=i===3?.13+.27*lit+.35*cross+.21*release:opacity;
 const vis=metal*mix(guide*(.51+.49*depth),.99,S(.02,.77,k));
 const P=[];for(let j=l;j<=h;j++)P.push(verts[j].p);
 if(thin>.002&&i!==3){
  const A=[],B=[],C=[];for(let j=l;j<=h;j++){const v=verts[j];A.push(v.out);B.push(v.inside);C.push(v.foot)}
  const vane=front?A:B;
  // With a central source the inner face catches light. The outside only sees grazes.
  const angle=(c.u+(i===1?.25:0))*tau,radial=cos(angle)*a.ct-sin(angle)*nz*a.st;
  const ndot=radial*(.62+vx*1.9)+(sin(angle)*nz*a.ct+cos(angle)*a.st)*(-.66+vy)+z*.34;
  const glint=sat(opt.reflect*(pow(abs(ndot),8)*.62+pow(max(0,1-abs(radial+z*.42-vx*1.6)),5)*.54));
  const v=vis*body,face=sat(.13+.36*depth+.13*(nx*.35-ny*.7+nz)+.12*ndot+.52*glint);
  const channel=sat((front?.18:.57)*lit+.31*glint+.09*depth);
  const idx=x=>Math.round(47*sat(x));
  // Occlusion is local to the profile; a narrow penumbra at projected overlaps.
  line(P,bg,(half+sideH)*1.86+scale*1.75,v*solid*(.19+.61*depth));
  const top=A.concat(B.slice().reverse()),wall=vane.concat(C.slice().reverse());
  if(sideH>.01){line(wall,finish.wall[idx(channel)],1,metal*body*solid*(.71+.27*depth),true,true);
   line(C,front?finish.edge:finish.reflected[idx(lit)],.71*scale,v*(front?.77:.85))}
  // The radial profile has two bevels and a dark seat for a recessed glass inlay.
  if(!i){
   const aa=c.out,bb=c.inside,mat=g.createLinearGradient(aa[0],aa[1],bb[0],bb[1]);
   mat.addColorStop(0,finish.substrate[idx(.69*face+.26)]);
   mat.addColorStop(.21,finish.substrate[idx(face*.61)]);
   mat.addColorStop(.33,finish.wall[idx(.75*channel)]);
   mat.addColorStop(.81,finish.substrate[idx(face*.93+.06)]);
   mat.addColorStop(1,finish.reflected[idx(.21+lit*.73)]);
   line(top,mat,1,v*(i===0?.99:.77),true,true)
  }else line(top,finish.substrate[idx(face)],1,v*(i===1?.82:.57),true,true);
  line(A,finish.metal,.79*scale,v*(.48+.42*depth));
  line(B,finish.reflected[idx(.24+.63*lit+glint*.35)],(i?.92:1.22)*scale,v*(.68+.31*lit));
  // Bevel glints depend on view and surface normal, never on engraving phase.
  if(glint>.04)line(A,finish.spec,1.23*scale,v*glint);if(glint>.09)line(B,finish.spec,.69*scale,v*(.19+.68*glint));
  if(i===0){
   const q0=verts[l].u,q1=verts[h].u;
   for(let n=Math.ceil((q0-turn)*48-1e-9);n<(q1-turn)*48-1e-9;n++){
    const u=n/48+turn,index=(u-q0)/(q1-q0)*(h-l),k0=min(h-1,l+Math.floor(max(0,index))),f=sat(index-k0+l);
    const one=verts[k0],two=verts[k0+1],out=lerp(one.out,two.out,f),inside=lerp(one.inside,two.inside,f);
    const major=n%4===0;state.mesh.ticks++;
    line([lerp(out,inside,.09),lerp(out,inside,major?.8:.44)],major?finish.spec:ink,(major?1.01:.73)*scale,v*(.26+.65*depth)*(major?1:.72))
   }
  }
 }
 const stage=S(.06,.73,k),w=mix(i===0?1.34:i===1?1.08:.85,1.16,stage)*scale;
 if(i===3||thin>.002)line(P,finish.reflected[Math.round(47*lit)],w,vis*(i===3?.81:.34)*(1-stage));
 const ignition=bell(a.t-[5.09,4.95,4.82,4.69][i],.14),flare=sat(cross+.72*ignition+.33*release*(1-stage));
 line(P,finish.rim,3.1*scale,metal*(.15*flare+.14*sin(PI*k))*opt.glow);
 line(P,light?finish.metal:ink,w,vis*(.86*stage+.87*flare));
}
// Coordinates describe strokes in a ten-unit cap-height grid. No font or raster logo.
const faces4=[
 {name:'Axis',width:1.11,weight:1.18,space:4.12,shear:0,strokes:[
  [[0,0,0,10],[0,5,10,5],[10,0,10,10]],
  [[10,0,1.5,0,0,1.5,0,10,10,10],[0,5,7.4,5]],
  [[0,10,0,0,8.4,0,10,1.6,10,3.8,8.5,5.3,0,5.3],[5.4,5.3,10,10]],
  [[0,10,0,0,5,5.4,10,0,10,10]],
  [[10,0,1.5,0,0,1.5,0,10,10,10],[0,5,7.4,5]],
  [[10,0,1.5,0,0,1.5,0,3.6,1.5,5,8.5,5,10,6.5,10,8.5,8.5,10,0,10]]]},
 {name:'Vector',width:1.05,weight:1.56,space:4.46,shear:.22,strokes:[
  [[0,0,0,10],[0,5.3,7.1,5.3,10,3.2],[10,0,10,10]],
  [[0,0,10,0],[8,5,0,5,0,10,10,10]],
  [[0,10,0,0,8.7,0,10,1.3,10,3,8,5,2.7,5],[5.3,5,10,10]],
  [[0,10,0,0,5,6,10,0,10,10]],
  [[0,0,10,0],[8,5,0,5,0,10,10,10]],
  [[10,0,2.5,0,0,2.7,0,4.2,10,5.8,10,7.4,7.5,10,0,10]]]},
 {name:'Prism',width:.92,weight:1,space:5.6,shear:0,strokes:[
  [[0,0,0,10],[0,6.5,10,3.5],[10,0,10,10]],
  [[10,0,0,0,0,10,10,10],[2.2,5,7.5,5]],
  [[0,10,0,0,7,0,10,2.6,7,5.2,3.6,5.2,10,10]],
  [[0,10,0,0,5,7.8,10,0,10,10]],
  [[10,0,0,0,0,10,10,10],[2.2,5,7.5,5]],
  [[10,0,3,0,0,2.6,10,7.4,7,10,0,10]]]},
 {name:'Split',width:1.22,weight:1.43,space:3.7,shear:0,strokes:[
  [[0,0,0,10],[0,5,4.1,5],[6,5,10,5],[10,0,10,10]],
  [[0,0,10,0],[0,5,7,5],[0,10,10,10]],
  [[0,0,9,0,10,1,10,4,9,5,0,5,0,10],[5.4,5,10,10]],
  [[0,10,0,0,4,4.7],[6,4.7,10,0,10,10]],
  [[0,0,10,0],[0,5,7,5],[0,10,10,10]],
  [[10,0,0,0,0,5,4.2,5],[5.9,5,10,5,10,10,0,10]]]}
 ,{name:'Meridian',width:1.12,weight:1.66,space:3.37,shear:.075,strokes:[
  [[0,0,0,4.25],[0,5.75,0,10],[10,0,10,4.25],[10,5.75,10,10],[0,5,10,5]],
  [[10,0,1.52,0,0,1.52,0,3.95],[0,5,7.54,5],[0,6.05,0,10,10,10]],
  [[0,10,0,1.59,1.59,0,8.43,0,10,1.57,10,3.44,8.44,5,2.2,5],[5.25,5,10.18,10]],
  [[0,10,0,0,1.02,0,4.98,5,8.98,0,10,0,10,10]],
  [[10,0,1.52,0,0,1.52,0,3.95],[0,5,7.54,5],[0,6.05,0,10,10,10]],
  [[10,0,1.62,0,0,1.62,0,3.54,1.46,5,8.54,5,10,6.46,10,8.38,8.38,10,0,10]]]}
];
function wash(x,y,w,h,angle,c,a){if(a<.001||w<.1)return;g.save();g.translate(x,y);g.rotate(angle);g.scale(1,h/w);halo(0,0,w,c,a);g.restore()}
// A crisp outer caustic, one-sided intensity falloff. No atmospheric sprites.
function annulus(){
 const r=state.radius,f=state.power;if(f<.001||r<1)return;
 const edge=tint(signal,ink,.42),body=g.createRadialGradient(X,Y,0,X,Y,r);
 for(const [u,a]of [[0,0],[.55,0],[.74,.018],[.85,.065],[.925,.145],[.973,.305],[.996,.53],[1,.69]])body.addColorStop(u,alpha(u>.97?edge:ring,a));
 circ(X,Y,r,body,f*min(1,opt.glow));circ(X,Y,r,edge,f*.76,max(1,1.19*scale));
}
// Sample actual stroke edges in screen space, then undo the typeface's affine
// transform. Only the caustic's immediate neighbourhood bends; no word bounce.
function lensStroke(arr,cx,cy,em,font){
 const shape=[],glint=[];let peak=0;
 function sample(u,v){
  const x=cx+em*((u-5)*font.width-(v-5)*font.shear),y=cy+em*(v-5),dx=x-X,dy=y-Y,dist=Math.hypot(dx,dy)||1;
  const d=(dist-state.radius)/R,k=state.power*bell(d,.096),vivid=state.power*bell(d,.043);
  const bend=-2.8*k*(.93+.42*Math.tanh(d/.049)),f=1.78*vivid;
  const tx=(dx+font.shear*dy)/(font.width*dist),ty=dy/dist;
  shape.push(u+tx*bend,v+ty*bend);glint.push(u+tx*(bend+f),v+ty*(bend+f));
  peak=max(peak,vivid);state.warp=max(state.warp,abs(bend)*em);state.prism=max(state.prism,f*em)
 }
 sample(arr[0],arr[1]);for(let j=2;j<arr.length;j+=2){const x=arr[j-2],y=arr[j-1],n=Math.ceil(Math.hypot(arr[j]-x,arr[j+1]-y)*1.35);
  for(let m=1;m<=n;m++)sample(mix(x,arr[j],m/n),mix(y,arr[j+1],m/n))
 }return {shape,glint,peak}
}
function traceStroke(arr,f,weight,color,a){if(f<=0||a<.003)return;
 let total=0;for(let i=2;i<arr.length;i+=2)total+=Math.hypot(arr[i]-arr[i-2],arr[i+1]-arr[i-1]);
 let left=total*f;g.beginPath();g.moveTo(arr[0],arr[1]);for(let i=2;i<arr.length;i+=2){let x=arr[i-2],y=arr[i-1],dx=arr[i]-x,dy=arr[i+1]-y,q=Math.hypot(dx,dy);if(left<q){g.lineTo(x+dx*left/q,y+dy*left/q);break}g.lineTo(x+dx,y+dy);left-=q}
 g.globalAlpha=sat(a);g.lineWidth=weight;g.strokeStyle=color;g.stroke()
}
function firstWave(){
 const r=state.shock*R,v=state.force;if(v<.001||r<1)return;
 const w=min(r,R*.305),edge=tint(signal,ink,.50),lens=g.createRadialGradient(X,Y,r-w,X,Y,r);
 for(const [p,a]of [[0,0],[.44,.034],[.79,.112],[.96,.245],[1,.46]])lens.addColorStop(p,alpha(p>.9?edge:ring,a));
 circ(X,Y,r,lens,v*min(1,opt.glow));circ(X,Y,r,edge,.8*v,1.22*scale);
 circ(X,Y,r-.26*w,mid,v*.27*opt.glow,.76*scale);
 halo(X,Y,R*.63,ring,.32*bell(r/R-.24,.28)*opt.glow)
}
let film;
function mark(t,d){if(t<=second||d>=.246||state.shock<1.43)return;
 const font=faces4[Number(opt.face)||0],amp=state.echo,px=max(1.22,min(R*.0158,W/104)),pitch=(10+font.space)*font.width*px;
 const x=W*.5+state.label[0],y=H*.5+R*1.342+state.label[1],bottom=state.tip||[X,Y+.42*dial];
 // A permanent fine datum and a single descending reflection. The reflection is
 // composited inside the glyph alpha, not a rectangle sweeping the background.
 const span=3.55*pitch,enter=S(6.54,7.05,t),leaving=1-S(.13,.246,d);
 const half=span*enter*leaving,sw=S(7.20,7.93,t),scan=sw>0&&sw<1&&d===0;
 const angle=mix(-.92,.92,sw),scanY=y+Math.tan(angle)*5.39*px;
 const stage=g,exposing=t<7.14&&d<=0,soft=R*.16;
 const reach=Math.hypot(3.04*pitch+px,y-Y+7*px)+soft;
 const r=mix(max(0,state.shock-.21)*R,reach,S(6.78,7.14,t));
 const left=Math.floor(x-3.32*pitch),top=Math.floor(y-9*px),w=Math.ceil(6.64*pitch)+2,h=Math.ceil(18*px)+2;
 // The emitter never travels. Its optical sheet rotates from the upper
 // edge through the cap midline to the lower edge. Light is returned by the glyph mask.
 const sweep=pow(max(0,sin(PI*sw)),.38),aperture=enter*leaving;
 state.mesh.beam=half;state.mesh.scan=scan?sw:0;state.mesh.complete=t>=7.14;
 const glass=tint(signal,ink,light?.40:.24),spec=light?bg:ink;
 function slit(){
  if(half<1)return;
  const lamp=g.createLinearGradient(x-half,y,x+half,y);
  for(const [u,a] of [[0,0],[.045,.74],[.125,1],[.44,.84],[.5,1],[.56,.84],[.875,1],[.955,.74],[1,0]])lamp.addColorStop(u,alpha(scan?signal:glass,a));
  const center=[[x-half,y],[x+half,y]];
  line(center,lamp,px*(1.25+sweep*1.96),aperture*(.08+.18*sweep)*opt.glow);
  line(center,lamp,max(.76,px*.385),aperture*(.86+.14*sweep));
  if(scan)line([[x-half*.91,y],[x+half*.91,y]],spec,max(.36,.19*px),.92*sweep)
 }
 if(scan){
  const h=abs(scanY-y),length=half*.935,fan=length+1.78*h;
  const arc=angle,focus=1-abs(arc)/.92;
  state.mesh.projector={source:[x,y],pitch:arc,hitY:scanY};
  g.save();g.beginPath();g.moveTo(x-length,y);g.lineTo(x+length,y);g.lineTo(x+fan,scanY);g.lineTo(x-fan,scanY);g.closePath();g.clip();
  if(h>.1){
   const plane=g.createLinearGradient(x,y,x,scanY);
   for(const [p,a] of [[0,.43],[.11,.26],[.4,.135],[.82,.078],[1,.035]])plane.addColorStop(p,alpha(signal,a*sweep));
   g.fillStyle=plane;g.globalAlpha=.91;g.fillRect(x-fan,min(y,scanY),2*fan,h);
   for(const sign of [-1,1])line([[x+sign*length,y],[x+sign*fan,scanY]],signal,.74*scale,.48*sweep);
  }
  g.restore();
  for(const sign of [-1,1])halo(x+sign*length,y,px*(3.1+focus),signal,sweep*.36*opt.glow);
 }
 slit();
 const filmNeeded=exposing||scan;
 if(filmNeeded){if(r<y-Y-8*px)return;
  if(!film)film=makeCanvas();const m=stage.getTransform(),dw=Math.ceil(w*m.a),dh=Math.ceil(h*m.d);
  if(film.width!==dw||film.height!==dh){film.width=dw;film.height=dh}
  g=film.getContext('2d');g.resetTransform();g.clearRect(0,0,dw,dh);g.setTransform(m.a,0,0,m.d,-left*m.a,-top*m.d)
 }
 const fold=S(.008,.177,d);
 if(fold>=1)return;
 state.mesh.wordVisible=true;g.save();
 try{g.translate(0,y);g.scale(1,1-fold);g.translate(0,-y);drawLetters()}finally{g.restore();g=stage}
 if(filmNeeded){const l=film.getContext('2d');l.save();l.globalAlpha=1;
  if(exposing){
   const edge=l.createRadialGradient(X,Y,max(0,r-soft),X,Y,r);
   for(const [p,a] of [[0,1],[.29,.97],[.7,.39],[1,0]])edge.addColorStop(p,alpha(ink,a));
   l.globalCompositeOperation='destination-in';l.fillStyle=edge;l.fillRect(left,top,w,h)
  }else{
   const glow=l.createLinearGradient(0,scanY-2.42*px,0,scanY+2.42*px);
   for(const [p,c,a] of [[0,signal,0],[.17,signal,.36],[.395,signal,1],[.48,spec,1],[.52,spec,1],[.605,signal,1],[.79,signal,.51],[1,signal,0]])glow.addColorStop(p,alpha(c,a*sweep));
   l.globalCompositeOperation='source-atop';l.fillStyle=glow;l.fillRect(left,top,w,h)
  }
  l.restore();g.save();g.globalAlpha=1;
  if(scan){g.shadowColor=alpha(signal,.44*sweep);g.shadowBlur=min(4,px)}
  const m=g.getTransform();g.drawImage(film,left,top,film.width/m.a,film.height/m.d);g.restore()
 }
 function drawLetters(){
 const bright=tint(ink,signal,.21);
 g.save();g.lineCap='butt';g.lineJoin='miter';g.miterLimit=4;
 for(let i=0;i<6;i++){
  const rank=abs(i-2.5)-.5,fade=1;
  const show=fade;if(show<=0)continue;
  const center=x+(i-2.5)*pitch,dist=Math.hypot(center-X,y-Y),offset=(state.radius-dist)/R;
  const breathe=S(-.067,.088,offset)*(1-S(.19,.85,offset))*state.gate*Number(!!opt.jewel),unit=px*(1+.044*breathe),glow=breathe*opt.glow;
  amp[rank]=max(amp[rank],breathe);
  
  g.save();g.translate(center,y);g.transform(unit*font.width,0,-font.shear*unit,unit,0,0);g.translate(-5,-5);
  const sheen=bell((i-2.5)/3-vx*6.7-.16,.39)*opt.reflect;
  const letter=tint(ink,bright,sat(.31*sheen+.55*breathe));
  const density=sat((font.name==='Meridian'?.9:light?.714:.673)+.128*sheen+.29*breathe+.24*bell((r-dist)/R-.18,.115)*state.force);
  const paths=font.strokes[i];paths.forEach((stroke,j)=>{
   let f=S(.09*j,1,show),weight=font.weight*(opt.cut?.86:1)*(1+.12*breathe);
   if(abs(offset)<.36&&state.power>.001){
    const {shape,glint,peak}=lensStroke(stroke,center,y,unit,font);stroke=shape;
    if(peak>.005){traceStroke(glint,f,weight*.85,ring,peak*.8);traceStroke(glint,f,weight*.46,signal,peak*.97)}
   }
   if(glow>.001)traceStroke(stroke,f,weight+1.03,mid,.245*glow);
   traceStroke(stroke,f,weight,letter,density*S(0,.35,show));
   // Angled terminal caps in the local coordinate system of each glyph stroke.
   if(opt.cut&&f>.999){for(const [i,k] of [[0,2],[stroke.length-2,stroke.length-4]]){
    const A=stroke[i],B=stroke[i+1],u=stroke[k]-A,v=stroke[k+1]-B,n=weight*.5/(Math.hypot(u,v)||1);
    line([[A-v*n,B+u*n],[A+v*n,B-u*n],[A-v*n-u*n*.89,B+u*n-v*n*.89]],letter,1,density,true,true)
   }}
  });g.restore()
 }g.restore()
}
}
let vx=0,vy=0,age=0,baseR=0,opt,tracks,state={},dial;
const makeCanvas=()=>makeSurface();
// The first visible object is a seed on the crystal axis, not an incoming carrier.
function arrivalPoint(){return [X,Y,1,0]}
const drop=()=>0;
// Two distinct impulses. The first writes light only. The second presses that light into metal.
const holdSeed=.18,launch=2.48,seat=4.16,second=4.89;
function ignition(t){
 const f=state.flash;
 if(f>.001){
  const h=R*(.12+.64*f),c=light?ink:glint;
  halo(X,Y,h,signal,.39*f*opt.glow);halo(X,Y,h*.53,c,.44*f*opt.glow);
  const band=g.createLinearGradient(X-h,Y,X+h,Y);
  for(const [u,a]of [[0,0],[.38,.13],[.5,1],[.62,.13],[1,0]])band.addColorStop(u,alpha(c,a));
  line([[X-h,Y],[X+h,Y]],band,1.35*scale,.92*f);
  flare(X,Y,scale*(2.3+5.2*f),c,f,7.2);
 }
 if(t<launch||t>4.46||!opt.jewel)return;
 // Project the silhouette of the one expanding sphere using the same perspective as the equators.
 const k=state.ball,r=k*R/sqrt(1-(.095*k)**2),energy=S(.025,.24,k)*(1-S(3.53,4.16,t));
 if(r<.6||energy<.001)return;
 const base=tint(signal,ink,light?.24:.16),spec=light?bg:ink;
 const glow=g.createRadialGradient(X,Y,r*.015,X,Y,r);
 for(const [u,a] of [[0,.015],[.53,.024],[.76,.044],[.885,.078],[.966,.167],[.993,.39],[1,.62]])glow.addColorStop(u,alpha(u>.96?base:ring,a));
 circ(X,Y,r,glow,energy*opt.glow);circ(X,Y,r,base,.83*energy,scale);
 g.save();g.beginPath();g.arc(X,Y,r,0,tau);g.clip();
 const cx=X-.45*r,cy=Y-.55*r;
 const reflex=g.createRadialGradient(cx,cy,.03*r,cx,cy,.82*r);
 for(const [u,a]of [[0,.27],[.15,.19],[.48,.06],[1,0]])reflex.addColorStop(u,alpha(spec,a));
 circ(X,Y,r,reflex,energy*.76*opt.glow);
 for(const sign of [-1,1]){
  const center=sign<0?-2.18:.85,half=sign<0?.85:.49;
  for(let i=-20;i<20;i++){
   const point=n=>[X+r*.993*cos(center+half*n/20),Y+r*.993*sin(center+half*n/20)];
   const a=energy*pow(cos((i+.5)*PI/40),2);
   line([point(i),point(i+1)],spec,scale*(1.1+2.18*a),a*(sign<0?.72:.39));
  }
 }
 g.restore();
}
function blossom(x){return S(.4,1.4,x)*(1-S(2.2,3.4,x))}
function phase(t,depart){
 const e=opt.packets?Score.at(age):null,elapsed=max(0,depart),gate=1-S(0,.4,elapsed),a=e?e.dt:-1;
 const local=a+min(.4,elapsed)*(1-min(.4,elapsed)/.8),radius=R*(.08+.82*max(0,local-.41));
 const power=opt.jewel?S(.41,.85,local)*(1-S(2.37,2.98,local))*gate:0;
 const seedTime=t-holdSeed,flash=S(.159,.231,seedTime)*(1-S(.231,.415,seedTime)),ball=1.405*(1-(1-ramp(launch,seat,t))**3);
 const preload=S(4.39,4.84,t)*(1-S(4.84,5.19,t)),opening=S(4.83,5.29,t)*(1-S(5.47,6.54,t));
 const charge=max(preload,S(0,.4,a)*(1-S(.4,1.2,a)))*gate,bloom=max(opening,blossom(a))*gate;
 const breath=sin(tau*(t-intro)/2.4)*S(intro,intro+.48,t)*gate*(1-.85*charge-.62*bloom);
 // The second wave is a deposition front in orbital space, followed by the mark.
 const elapsedWave=min(2.31,max(0,t-second)),shock=elapsedWave*(1.11-.069*elapsedWave);
 const force=S(second,5.12,t)*(1-S(6.44,7.17,t));
 const wake=bell(t-launch,.19),lamp=sat(.32*S(.34,1.99,t)+.104*breath+.2*charge+.47*bloom+.43*wake);
 return {shock,force,ball,flash,opening,e,event:e?.kind||null,gate,charge,breath,radius,power,lamp,warp:0,prism:0,bloom,
  half:.42*(1+.028*breath-.06*charge),echo:[0,0,0],mesh:{flash,axis:0,wordVisible:false,shells:[],spans:0,ticks:0,levels:0,depth:0}}
}
function crystal(t,d,power,pose){
 const et=2.83+min(1.84,max(0,t-.41-holdSeed)*(1.84/(1.84/.931-holdSeed))),open=S(2.83,3.29,et)*(1-S(1.53,1.88,d));if(open<.002)return;
 const {x,y,size}=pose,beat=bell(t-launch,.18),lightup=power+beat+.66*bell(d-.35,.23),angle=.26*t+.14*sin(t*.48)+vx*1.3+pose.collapse*.47;
 const rise=1+.105*bell(t-launch,.22)-.043*bell(t-2.29,.12),h=dial*state.half*size*rise,r=h*.65;
 const project=(u,v,z)=>[x+(u+vx*z+v*.055*sin(.52*t))*(1+z/R*.16),y+(v+z*(vy-.15-.128*sin(.59*t)))*(1+z/R*.16),z];
 function P(u,v,z){let p=project(u,v,z);p.world=[u,v,z];return p}
 function split(vs){if(!state.bloom)return vs;
  const [a,b,c]=vs.map(p=>p.world),v=b.map((q,i)=>q-a[i]),w=c.map((q,i)=>q-a[i]);
  const n=[v[1]*w[2]-v[2]*w[1],v[2]*w[0]-v[0]*w[2],v[0]*w[1]-v[1]*w[0]];
  const sign=Math.sign(n.reduce((s,x,i)=>s+x*a[i],0)),amount=sign*(.105+.074*state.opening)*h*state.bloom/(Math.hypot(...n)||1);
  return vs.map(p=>project(...p.world.map((q,i)=>q+n[i]*amount)))
 }
 // Build the same 14 vertices and 24 facets as the resting crystal; no loose vertices.
 const born=t<launch,axis=S(.59,1.61,t),spokes=S(.88,1.73,t),fork=.51+.49*S(.92,1.58,t);
 const info=state.mesh;Object.assign(info,{axis,threads:0,glazing:0,bounces:0});
 const apex=P(0,-h*axis,0),root=P(0,h*axis,0),faces=[],gloss=tint(ink,signal,.19),frost=tint(ink,mid,.17);
 state.tip=root;
 const band=(i,j)=>{const a=angle+tau*(i+.25+(j-.5)*.5*fork)/6;return P(cos(a)*r*spokes,(j-.5)*h*.38*fork*axis,sin(a)*r*spokes)};
 const shine=light?bg:ink,lead=tint(signal,ink,light?.55:.69),body=tint(ink,signal,.44);

 function thread(a,b,start,len,front){
  const k=S(start,start+len,t);if(!k||t>=2.10)return;
  const pole=a===apex||a===root;
  if(pole&&k===1)[a,b]=[b,a];
  const point=lerp(a,b,k),weight=(front?.93:.33)*(1-S(1.62,2.1,t));
  line(pole&&k<1?[point,a]:[a,point],body,scale*(front?1.12:.78),weight*.83);
  if(k>=1)return;
  info.threads++;
  const tail=lerp(a,b,max(0,k-.27)),hit=weight*sin(PI*k)**.6;
  line([tail,point],signal,3.8*scale,.21*hit);line([tail,point],lead,1.38*scale,hit);
  halo(point[0],point[1],scale*5,signal,.64*hit*opt.glow);circ(point[0],point[1],1.06*scale,shine,hit)
 }
 function weave(front){
  if(!born||t>2.1)return;
  if(!front&&t<1.5){
   const strength=S(.59,.71,t)*(1-S(.99,1.50,t));
   for(const tip of [apex,root]){line([[x,y],tip],body,scale*.95,strength*.86);info.threads++}
  }
  for(let n=0;n<6;n++){
   const a=band(n,0),b=band(n+1,0),c=band(n,1),e=band(n+1,1),dt=.045*(n%3);
   if((a[2]+c[2]>0)!==front)continue;
   thread(apex,a,.849+dt,.534,front);thread(root,c,.90+dt,.558,front);
   thread(a,b,1.16+dt,.317,front);thread(c,e,1.2+dt,.339,front);
   thread(a,c,1.28+dt,.271,front);thread(c,b,1.34+dt,.301,front)
  }
 }
 for(let n=0;n<6;n++){
  const a=band(n,0),b=band(n+1,0),c=band(n,1),e=band(n+1,1);
  [[apex,a,b],[a,c,b],[b,c,e],[root,e,c]].forEach((vs,j)=>{const u=angle+(n+(j<2?.5:1))*tau/6;faces.push({vs:split(vs),j,u,z:sin(u)})})
 }
 faces.sort((a,b)=>a.z-b.z);
 halo(x,y,r*2.36,ring,(.19+lightup*.15)*open*S(3.47,3.99,et)*opt.glow);
 const coat=(light?.78:1)*(born?S(1.31,1.873,t):1)*(1-S(.53,1.29,d))*opt.opacity*(1+.1*state.breath+.18*state.bloom);
 if(state.bloom>.001)halo(x,y,r*1.53,hot,state.bloom*.54*opt.glow);
 // Flat normals in projected coordinates; keep faces with a glancing incidence optically clear.
 function brilliant({vs,j,u,z}){
  const [A,B,C]=vs,[kx,ky,kz]=state.key,front=z>0;
  const x1=B[0]-A[0],y1=B[1]-A[1],z1=B[2]-A[2],x2=C[0]-A[0],y2=C[1]-A[1],z2=C[2]-A[2];
  let nx=y1*z2-z1*y2,ny=z1*x2-x1*z2,nz=x1*y2-y1*x2;
  const len=Math.hypot(nx,ny,nz)||1,sgn=(nz<0?-1:1)*(front?1:-1)/len;nx*=sgn;ny*=sgn;nz*=sgn;
  const diff=sat(.49+.53*(nx*kx+ny*ky+nz*kz)),rim=pow(1-abs(nz),2.6),spec=pow(sat((nx*kx+ny*ky+nz*(kz+1))/Math.hypot(kx,ky,kz+1)),19);
  const flash=pow(sat(.5+.5*cos(u-2.49+.49*j+vx*.84)),38),cut=sat(.84*spec+.48*flash+.21*state.bloom),shine=light?bg:ink,shade=light?ink:bg;
  const v=lerp(B,C,.33+.19*cos(u)),q=lerp(B,C,.52+.19*cos(u));
  const pale=tint(shine,signal,.26),body=tint(shade,signal,.12+diff*.63),tip=tint(body,shine,.05+.67*diff*diff+.42*cut);
  const glass=g.createLinearGradient(A[0],A[1],C[0],C[1]);
  glass.addColorStop(0,tip);glass.addColorStop(.47,tint(body,shade,.42*(1-diff)));glass.addColorStop(.84,tint(body,pale,.05+.32*cut));glass.addColorStop(1,tint(shade,signal,.12));
  const opacity=coat*(front?.32+.39*abs(2*diff-1)+.23*cut:.28+.21*diff);
  line(vs,glass,1,opacity,true,true);
  line([A,v,C],diff>.59?shine:shade,1,(front?.25:.13)*abs(diff-.38)*coat,true,true);
  line([A,v,q],pale,1,(front?.55:.13)*cut*coat,true,true);
  if(front&&glassArc.length){g.save();g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.lineTo(C[0],C[1]);g.closePath();g.clip();g.translate(r*.18*nx,r*.15*ny);line(glassArc,gloss,.88*scale,coat*.48);g.restore()}
  for(let k=0;k<3;k++){
   const M=vs[k],N=vs[(k+1)%3],facing=abs((M[0]-N[0])*ky-(M[1]-N[1])*kx)/(Math.hypot(M[0]-N[0],M[1]-N[1])||1);
   const gl=sat(.42*diff+.27*facing+.72*cut+.46*rim+.12*state.lamp);
   const width=front?.69+.57*gl:.66,opacity=front?.21+.59*gl:.1+.12*diff;
   if(front)line([M,N],shade,(width+1.17)*scale,.22*gl);
   line([M,N],front?tint(gloss,ink,gl):mid,width*scale,opacity);
   if(front&&cut>.13){const x=.44+.27*sin(t*.99+u+j);line([lerp(M,N,x-.1),lerp(M,N,x+.16)],shine,1.31*scale,.92*cut)}
  }state.mesh.facets++
 }
 if(opt.cut)state.mesh.facets=0;
 // Inset an unfilled triangle into each face. Its three sides advance equal
 // perpendicular distances to the incenter, so a thin tip seals first.
 function frostPane(f){
  const {vs,j,u,z}=f,begin=[1.507,1.364,1.408,1.553][j]+.118*(1+cos(u-.76))*.5;
  const k=S(begin,begin+.54,t);if(k<=0)return;
  if(k>=1){brilliant(f);return}
  info.glazing++;
  const lens=vs.map((p,i)=>{const a=vs[(i+1)%3],b=vs[(i+2)%3];return Math.hypot(a[0]-b[0],a[1]-b[1])});
  const c=[0,1].map(a=>vs.reduce((s,p,i)=>s+p[a]*lens[i],0)/(lens[0]+lens[1]+lens[2]||1));
  const gap=vs.map(p=>lerp(p,c,k));
  const poly=arr=>{g.moveTo(...arr[0].slice(0,2));for(let i=1;i<arr.length;i++)g.lineTo(arr[i][0],arr[i][1]);g.closePath()};
  g.save();g.beginPath();poly(vs);poly(gap);g.clip('evenodd');
  const previous=layerAlpha;layerAlpha*=S(.0,.18,k);
  try{brilliant(f)}finally{layerAlpha=previous;g.restore()}
  const power=(z>0?.77:.17)*sin(k*PI);
  line(gap,signal,scale*2.73,power*.18,true);line(gap,z>0?lead:mid,.79*scale,power,true);
 }
 // Two counterpropagating caustics. All contacts are convex combinations of
 // vertices in the rotating body, never independent particles or off-mesh rays.
 function refract(){
  if(t<=1.795||t>=launch)return;
  for(let j=0;j<2;j++){
   const start=1.795+.066*j,k=S(start,2.379+.031*j,t),v=j?root:apex;
   const side=(i,f)=>lerp(v,band(i+j*3,j),f),opposite=(i,f)=>lerp(j?apex:root,band(i+j*3,1-j),f);
   const pts=[lerp(v,[x,y],.05),side(2,.487),side(5,.846),opposite(2,.704),[x,y]];
   const fade=S(0,.12,k)*(1-S(2.34,2.47,t)),travel=4*k;
   if(!fade)continue;
   for(let n=0;n<4;n++){
    const u=sat(travel-n);if(!u)break;
    const a=pts[n],b=lerp(a,pts[n+1],u),strength=fade*(1-S(.57,2.44,travel-n));
    if(strength<.003)continue;info.bounces++;
    line([a,b],signal,scale*5.25,.23*strength);line([a,b],lead,scale*1.68,strength);line([a,b],shine,.71*scale,strength);
    if(u===1)halo(b[0],b[1],9*scale,signal,.68*strength*opt.glow)
   }
  }
  const focus=bell(t-2.36,.064)*(1-S(2.395,launch,t));
  halo(x,y,r*.89,signal,.63*focus*opt.glow);circ(x,y,scale*3.16,shine,.91*focus)
 }
 function pane({vs,j,u,z}){
  if(opt.cut&&born){frostPane({vs,j,u,z});return}
  if(opt.cut){const formed=S(3.93,4.32,et)*(1-S(1.37,1.84,d));if(formed<.001)return;
   const keep=layerAlpha;layerAlpha*=formed;try{brilliant({vs,j,u,z})}finally{layerAlpha=keep}return}
  const front=z>0,op=(front?1:.42)*open,shine=pow(max(0,cos(u-2.05-j*.46)),14),fresnel=pow(1-abs(z),2.7),[A,B,C]=vs;
  const gl=opt.reflect*(shine+fresnel*.52),v=lerp(B,C,.24+.17*cos(u)),f=lerp(B,C,.84);
  if(state.bloom>.002){line(vs,signal,3.6*scale,op*.14*state.bloom,true);line(vs,ink,.85,op*.52*state.bloom,true)}
  if(coat){
   let grad=g.createLinearGradient(A[0],A[1],C[0],C[1]);
   const s=.5+.5*cos(u*2.15+j*.83);grad.addColorStop(0,light?tint(mid,bg,.2+.77*gl):tint(mid,ink,.24+gl));grad.addColorStop(.35,tint(bg,ring,light?.055+.53*s:.08+.82*s));grad.addColorStop(.78,light?tint(glass,bg,.18+.86*gl):tint(glass,hot,.12+gl*.87));grad.addColorStop(1,tint(shadow,mid,(light?.32:.5)*s));
   line(vs,grad,1,op*coat*(.45+.31*gl),true,true);line([A,v,C],!light&&z>.37?ink:bg,1,op*coat*(.084+.18*gl),true,true);
   line([A,v,f],light?bg:gloss,1,op*coat*(light?.67:.29)*gl,true,true);line([A,lerp(A,v,.94)],light?bg:ink,.55*scale,op*coat*(.18+.37*gl));
   // A second, displaced sampling of the rear ring is confined to each facet.
   if(front&&opt.orbits&&d<.6&&tracks[2]){
    g.save();g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.lineTo(C[0],C[1]);g.closePath();g.clip();g.translate(cos(u)*r*.16,(sin(u+j)*.14+.07)*r);line(glassArc,frost,1.16*scale,op*coat*.49*(1-S(.06,.6,d)));g.restore()
   }
  }
  const draw=S(4.04,4.31,et);for(let m=0;m<3;m++){
   let a=vs[m],b=vs[(m+1)%3];line([a,b],front?frost:mid,(front?1:.68)*scale,op*draw*(light?.32+.39*gl+.14*lightup:.44+.44*gl+.19*lightup));
   const q=wrap((t-4.37)*.417-.09*j-.1*m);if(front&&q<.36)line([lerp(a,b,q*2.5),lerp(a,b,min(1,q*2.5+.1))],ink,1.56*scale,op*draw*sin(q/.36*PI)*.87*(1-S(.55,1.3,d)))
  }
 }
 const glassArc=state.ball<.559?[]:opt.shell&&state.reflectArc?state.reflectArc:tracks[2]?Array.from({length:45},(_,j)=>tracks[2].at(.51+j/92)):[];
 weave(false);faces.filter(f=>f.z<=0).forEach(pane);
 const a=open*S(4.18,4.59,et)*(1-S(1.12,1.77,d));
 if(a){let phi=-.43*t;const top=P(0,-h*.62,0),end=P(0,h*.62,0);
  for(let i=0;i<5;i++){let u=phi+i*tau/5,b=P(r*.5*cos(u),0,r*.5*sin(u)),c=P(r*.5*cos(u+tau/5),0,r*.5*sin(u+tau/5));
   line([top,b,end,c],tint(glass,signal,.6),1,a*(.06+.15*power),true,true);line([top,b,end,c],gloss,.87*scale,a*(opt.cut?.29+.28*sin(u)**2:.48+.42*sin(u)**2),true);line([b,c],mid,.75*scale,a*(opt.cut?.63:1));circ(b[0],b[1],scale*(.9+power),ink,a)
  }
  for(const p of [top,end])ray(p,[x,y],frost,a*.92,1.6*scale);
  halo(x,y,r*.91,light?bg:signal,a*(.43+.34*power)*opt.glow)
 }
 refract();faces.filter(f=>f.z>0).forEach(pane);weave(true);
 if(opt.cut&&et>3.5&&d<.25){for(const [i,p] of [apex,root].entries()){
  const s=pow(.5+.5*cos(2.19*t+1.2*i+vx),34)*(1-S(0,.25,d));if(s<.01)continue;
  const l=scale*(5+8*s),x=p[0],y=p[1];
  const grad=g.createLinearGradient(x-l,y,x+l,y);for(const v of [0,.5,1])grad.addColorStop(v,alpha(ink,v===.5?1:0));
  line([[x-l,y+.24*l],[x+l,y-.24*l]],grad,.92*scale,.94*s);halo(x,y,l,signal,.46*s)
 }}
 for(const p of [apex,root])flare(p[0],p[1],1.43*scale,ink,open*.88*(born?S(.82,1.37,t):1),4*(1-S(0,.21,d)))
}
function draw(time,depart,options,eye){if(!geo||!baseR)return;age=time;opt=options;
 const delay=lag;
 const d=max(depart-delay,0),wall=age+.32*(1-exp(-max(0,depart)/.32));
 const t=wall;
 const focus=modern&&opt.camera?S(4.44,6.6,t)*(1-S(0,1.4,depart)):0;
 vx=focus*(eye[0]*.112+.021*sin(.47*t));vy=focus*(eye[1]*.096+.017*cos(.39*t));
 R=min(baseR*opt.zoom,W*.318,H*.292)*(1+focus*.032*bell(t-3.3,.64)*(1-S(4.5,5.6,t)));dial=R*1.015;X=W*.5+focus*eye[0]*.091*R;Y=H*.5-R*(modern?.231*S(4.44,6.65,t)*(opt.route==='lens'?1-S(.22,1.10,d):1):.185*S(2.64,4.76,t))+focus*eye[1]*.078*R;
 scheduled=slot++%8;g.globalAlpha=1;g.clearRect(0,0,W,H);
 const optical=modern&&opt.route==='lens';
 state=modern?phase(t,depart):{};
 if(optical&&d>.68){
  const open3=S(.95,1.165,d)*(1-S(1.25,1.6,d));state.opening=open3;state.bloom=open3;
  state.lamp=sat(state.lamp+.58*open3);state.charge=S(.69,.953,d)*(1-S(.953,1.11,d));
 }
 if(modern)state.label=[focus*(eye[2]||0)*.0273*R,focus*(eye[3]||0)*.0117*R];tracks=lenses.map((_,i)=>makeTrack(i,t,d));if(d>=duration-1e-8){return}
 if(modern){ignition(t);if(opt.jewel){firstWave();annulus()}}else{arrival(t);calibration(t,d);tracks.forEach(a=>classicArm(a,false))}
 const drive=modern?(.22*S(6.1,6.95,t)+.195*state.breath+.64*state.bloom+.45*state.charge)*state.gate:beamCycle(t,d,tracks),pose=corePose(d);
 if(modern){instrument(t,d,drive,pose,depart);
  if(opt.brand)mark(t,d)
 }else{oldGem(t,d,drive,pose);tracks.forEach(a=>classicArm(a,true));oldWord(t,d)}
 if(!modern||(!optical&&d>=2.53))rimLight(d);if(modern&&t<.48+holdSeed){
  const a=.31+.69*S(0,.10,t);flare(X,Y,scale*(1.17+1.38*S(.025,.18,t)),light?ink:hot,a,3.6)
 }else emitter(modern?4.64+Math.min(2,t-launch):t,d,drive,pose);
 if(modern&&d>2.44&&d<2.71){let s=S(2.44,2.64,d);line([[pose.x,pose.y-s*8],[pose.x,pose.y+s*8]],signal,1.8,s*(1-S(2.61,2.71,d)))}
}
function layout(){measure();baseR=R;junction=null;if(modern&&ink&&bg){finish=coatings();if(light){
  ring=tint(ring,tint(bg,ink,.48),.46);glass=tint(glass,bg,.47);mid=tint(mid,tint(bg,ink,.48),.49);
  signal=tint(signal,tint(bg,ink,.52),.37);hot=tint(signal,bg,.22);glint=tint(hot,bg,.34)
 }}}
// The same projected opening as the lens rim, cut directly into the backing film.
let lastStage=null,lastSend=-Infinity;
function paintFrame(now){
 playing=false;if(paused)return;
 if(previous!==null&&now-previous<10){schedule();return}
 const dt=previous===null?0:min(.032,max(0,(now-previous)/1000));previous=now;
 if(exit<0){clock+=dt;if(ready&&live&&clock>=8.42){exit=0;lag=Score.at(clock)?.4:0}}else exit+=dt;
 const d=max(0,exit-lag);settings.flash=Score.spark(clock);
 draw(clock,exit,settings,[0,0,0,0]);
 if(d>=.91){
  const radius=mix(.884*R,Math.hypot(max(X,W-X),max(Y,H-Y))+4,S(1.266,2.235,d));
  if(d<2.235){g.save();g.globalCompositeOperation='destination-over';g.fillStyle=bg;g.globalAlpha=1;
   g.beginPath();g.rect(-1,-1,W+2,H+2);g.moveTo(X+radius,Y);g.arc(X,Y,radius,0,tau);g.fill('evenodd');
   g.globalAlpha=1-.26*S(.91,1.24,d)-.74*S(1.24,1.93,d);g.fillRect(0,0,W,H);g.restore()}
  if(!opened){opened=true;report({aperture:true})}
 }
 const stage=d>=duration?'done':d>=2.61?'land':d>=1.23?'reveal':exit>=lag?'unfold':clock>=8.05?'wait':'intro';
 if(stage!==lastStage||now-lastSend>=(d>0?12:240)){lastStage=stage;lastSend=now;report({stage,age:clock,d,stamp:performance.timeOrigin+now})}if(stage!=='done')schedule()
}
function schedule(){if(!playing&&!paused&&cv){playing=true;requestAnimationFrame(paintFrame)}}
return m=>{if(m.canvas){cv=m.canvas;g=cv.getContext('2d')}
 if(m.size)[W,H,devicePixelRatio]=m.size;if(m.palette)palette=m.palette;
 if(m.layout){live=m.layout;geo=live}if(m.ready)ready=true;
 if(m.size||m.palette)layout();if(m.pause!=null){paused=m.pause;previous=null}schedule()}
}