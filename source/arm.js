// Cache the fine metalwork in each moving orbital plane. Carriers, flare, crystal and light paths remain live.
const plates=Array(8);let slot=0,scheduled=-1;
function recycle(){for(const p of plates)if(p)p.img.width=p.img.height=1;plates.fill(null)}
function plate(a,front,paint){
 const {i,t,ct,st,ratio,size}=a,j=2*i+Number(front),dpr=cv.width/W;
 const reach=Math.ceil(1.155*size+21*scale),px=Math.ceil(2*reach*dpr),py=Math.ceil(2*(reach*(lenses[i].ratio+.053)+8)*dpr);
 let p=plates[j];
 if(!p||p.stamp!==ink+bg+ring+mid+edge||p.dpr!==dpr||p.r!==R||scheduled===j){
  if(!p||p.dpr!==dpr||p.r!==R){const img=document.createElement('canvas');img.width=px;img.height=py;const ctx=img.getContext('2d',{willReadFrequently:true});ctx.lineCap=ctx.lineJoin='round';p=plates[j]={img,ctx,r:R,dpr,py,px}}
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