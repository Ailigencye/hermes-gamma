function gammaRenderer(send,makeCanvas){
 let cv,g,age=0,exit=-1,previous,fast,stage='',raf=0,disposed=false,paused=false,lastBeat=-1e4,palette;
 const PI=Math.PI,tau=PI*2,{sin,cos,sqrt,abs,min,max,pow,exp}=Math;
const sat=v=>max(0,min(1,v)),mix=(a,b,x)=>a+(b-a)*x,ramp=(a,b,x)=>sat((x-a)/(b-a)),smooth=x=>x*x*(3-2*x),S=(a,b,x)=>smooth(ramp(a,b,x)),bell=(x,w)=>exp(-x*x/(w*w)),wrap=v=>v-Math.floor(v),lerp=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)];
let W,H,X,Y,R,scale,geo,ink,bg,accent,edge,ring,hot,signal,shadow,glass,mid,light,grid,canvasTone,glint;
function tint(a,b,k){return '#'+[1,3,5].map(i=>Math.round(mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),sat(k))).toString(16).padStart(2,'0')).join('')}
function alpha(c,v){return c+Math.round(sat(v)*255).toString(16).padStart(2,'0')}
function shade(){readTheme();
 hot=tint(ink,signal,.48);shadow=tint(bg,edge,.48);glass=tint(mid,ring,.68);glint=tint(hot,bg,light?.24:.08);grid=tint(edge,mid,.28);

}
function line(points,c,width=1,a=1,closed=false,fill=false){if(a<.002||points.length<2||width<=0)return;g.globalAlpha=sat(a);g.beginPath();g.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)g.lineTo(points[i][0],points[i][1]);if(closed)g.closePath();if(fill){g.fillStyle=c;g.fill()}else{g.strokeStyle=c;g.lineWidth=width;g.stroke()}}
function circ(x,y,r,c,a,w=0){if(r<=0||a<.002)return;g.globalAlpha=sat(a);g.beginPath();g.arc(x,y,r,0,tau);if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}else{g.fillStyle=c;g.fill()}}
function halo(x,y,r,c,a){if(r<.1||a<.002)return;const grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,c);grad.addColorStop(.22,alpha(c,.53));grad.addColorStop(1,alpha(c,0));circ(x,y,r,grad,a)}
function flare(x,y,r,c,a,star=0){if(a<.002||r<.05)return;halo(x,y,r*6.6,ring,a*.42);halo(x,y,r*2.65,c,a*.62);circ(x,y,r,c,a);if(light) circ(x,y,r*.53,bg,a);if(star){for(let j=0;j<2;j++){const q=r*star*(j?.38:1),d=r*.58;line([[x-q,y],[x,y-d],[x+q,y],[x,y+d]],c,0.8,a*.83,true,true);if(!j){g.save();g.translate(x,y);g.rotate(PI/2);g.translate(-x,-y)}}g.restore()}}
function ray(a,b,c,op,w=1,head=0){if(op<.002)return;const brush=g.createLinearGradient(a[0],a[1],b[0],b[1]);brush.addColorStop(0,alpha(c,0));brush.addColorStop(.72,alpha(c,.55));brush.addColorStop(1,c);line([a,b],brush,w*4,op*.1);line([a,b],brush,w,op);if(head)flare(...b,head,c,op,5)}
function wave(x,y,r,k,op){if(op<.003||r<=0)return;g.save();g.translate(x,y);g.scale(1,k);circ(0,0,r,mid,op,.88);circ(0,0,r*.97,ring,op*.52,.68);g.restore()}
const intro=5.9,waitEnd=10.8,duration=3.2;
const splitTimes=[1.45,2.20,2.43,2.66];
function meteor(t){
 const v=1-ramp(0,1.1,t);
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
function corePose(d){
 const k=deploy(3,d),swell=1+.08*S(.13,.60,d),collapse=S(.60,1.88,d);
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
 const x=t<1.1?meteor(t).x:pose.x,y=pose.y;
 const gain=drive*.78+wake+.92*collect;
 const r=scale*mix(2.55+gain*1.61-charge*.9+flash*2.12,1.34,flight);
 const rays=4+3*(1-S(1.08,1.3,t))+11*flash+gain*2.4;
 if(d>1.95&&d<2.71){let a=pose;for(let i=1;i<=18;i++){
  const b=corePose(max(1.95,d-.009*i));line([[a.x,a.y],[b.x,b.y]],signal,1.6,(1-land)*(1-i/19)**1.5);a=b;
 }}
 halo(x,y,mix(R*.32,r*5,collect),ring,(.12*S(1.34,1.57,t)+.27*flash+.18*gain)*(1-land));
 flare(x,y,r,tint(hot,signal,collect),(1-.45*charge)*(1-land),rays*(1-flight));
 // On paper-like palettes, use reflected paper light inside the dark contour.
 if(light){const reflected=S(3.65,4.25,t)*(1-land);
  halo(x,y,r*3.4,bg,reflected*(.47+.26*gain));
  circ(x,y,r*.69,bg,.96*reflected);
 }
}
function facets(t,d,drive,pose){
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
function word(t,d){let a=S(5.06,5.86,t)*(1-S(.05,.62,d));if(a<.001)return;const text='HERMES',fs=max(14,R*.136),pitch=fs*(1.19+.44*(1-a));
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
  let x=X+ax*ct-ay*st,y=Y+ax*st+ay*ct;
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
function arm(track,front){if(!track)return;const {i,k,birth,lift,turn,lighting,on,at,d,t,etch}=track;if(lift<=.002)return;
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
 if(t>[2.62,2.88,3.11,3.34][i]&&k===0){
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

 let gem;
 function jewel(t,d,drive,pose){
  if(!d)return facets(t,d,drive,pose);
  if(pose.size<.001||d>=1.86)return;
  const dpr=cv.width/W,n=Math.ceil(1.52*R*dpr),stamp=bg+ring+ink+mid+edge;
  if(!gem||gem.n!==n){const img=makeCanvas();img.width=img.height=n;gem={img,n,ctx:img.getContext('2d'),at:-1}}
  if(d-gem.at>.034||stamp!==gem.stamp){gem.at=d;gem.stamp=stamp;const was=g;
   try{g=gem.ctx;g.resetTransform();g.clearRect(0,0,n,n);g.translate(n/2,n/2);g.scale(dpr,dpr);g.lineCap=g.lineJoin='round';facets(t,d,drive,{...pose,x:0,y:0,size:1})}finally{g=was}}
  const span=n/dpr*pose.size;g.globalAlpha=1;g.drawImage(gem.img,pose.x-span/2,pose.y-span/2,span,span);
 }

 function readTheme(){({bg,canvasTone,ink,accent,edge,ring,mid,signal,light}=palette)}
 function resize([width,height,dpr]){W=width;H=height;X=W*.5;Y=H*.5;R=max(1,min(H*.248,W*.294,286));scale=min(1.45,max(.72,R/175));cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);g.setTransform(cv.width/W,0,0,cv.height/H,0,0);g.lineJoin=g.lineCap='round'}
 function accept(m){
  if(disposed)return;
  if(m.stop){disposed=true;cancelAnimationFrame(raf);recycle();return}
  if(m.canvas){cv=m.canvas;g=cv.getContext('2d');if(!g)throw Error('no 2D context');age=m.age||0}
  if(m.size)resize(m.size);if(m.palette){palette=m.palette;shade()}
  if(m.layout)geo=m.layout;
  if(m.ready&&exit<0&&!fast){if(age<intro)fast=accelerate(age);else exit=0}
  if('pause' in m){paused=m.pause;previous=undefined;if(paused){cancelAnimationFrame(raf);raf=0}}
  if(!raf&&!paused)raf=requestAnimationFrame(frame);
 }
 let localLast=false,opened=false;
 function frame(now){
  if(disposed||paused)return;
  try{
   // Let Chromium pace the worker: skipping every other tick delayed late frames in trials.
   const dt=previous==null?0:max(0,min(.075,(now-previous)/1000));previous=now;
   if(fast){fast.elapsed+=dt;const pos=remap(fast,fast.elapsed);age=min(intro,pos);if(pos>=intro)exit=pos-intro;if(fast.elapsed>=fast.span)fast=null}
   else if(exit>=0)exit+=dt;else age+=dt;
   if(exit>=duration){send({stage:'done'});return}
   const d=max(0,exit),t=age+.32*(1-exp(-d/.32));Y=H*.5-R*.185*S(2.64,4.76,t);
   const state=exit>=2.51?'land':exit>=1.41?'reveal':exit>=0?'unfold':age>=intro?'wait':'intro';
   g.globalAlpha=1;const local=exit<0&&age>5.9;
   if(local&&localLast){const pad=Math.ceil(R*1.54+32);g.clearRect(Math.floor(X-pad),Math.floor(Y-pad),2*pad+2,2*pad+2);g.clearRect(0,Math.floor(Y-48),W,98)}else g.clearRect(0,0,W,H);
   localLast=local;scheduled=slot++%8;
   const tracks=lenses.map((_,i)=>makeTrack(i,t,d));
   if(d>=.7&&d<2.08){const r=tracks[0],v=S(.7,1.37,d),outside=S(1.47,2.08,d);g.fillStyle=bg;g.globalAlpha=1-outside;g.beginPath();g.rect(-1,-1,W+2,H+2);
    for(let j=0;j<144;j++){const [x,y]=r.at(j/144);if(j)g.lineTo(x,y);else g.moveTo(x,y)}g.closePath();g.fill('evenodd');if(v<1){g.globalAlpha=1-v;g.fillRect(0,0,W,H)}g.globalAlpha=1}
    arrival(t,d);calibration(t,d);tracks.forEach(a=>arm(a,false));const drive=beamCycle(t,d,tracks),pose=corePose(d);
 jewel(t,d,drive,pose);tracks.forEach(a=>arm(a,true));
 word(t,d);rimLight(d);emitter(t,d,drive,pose);
   // Release the solid backing only after the opening mask has been submitted.
   if(d>=.70&&!opened){opened=true;send({aperture:true})}
   if(state!==stage||now-lastBeat>550){stage=state;lastBeat=now;send({stage,age,d,stamp:performance.timeOrigin+now})}
   raf=requestAnimationFrame(frame);
  }catch(e){send({failed:e.name})}
 }
 return accept;
}
