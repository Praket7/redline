'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=function(out){
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
 const edit=(s,a,b)=>{assert.equal(s.split(a).length-1,1,'v221 anchor '+a.slice(0,120));return s.replace(a,()=>b)};
 let h=read('game.html'),old=h.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0],s=read(old);
 // Identical triangle order, same narrow phase; visit a bucket only once per ray.
 // Keep original ray for test-only comparison, with no gameplay call sites.
 const a=s.indexOf(' function castRay(origin,direction,maxDistance=420)'),z=s.indexOf('\n return{addGeometry,addCylinderProxy,contact,castRay,stats:',a);assert(a>0&&z>a);
 const legacy=s.slice(a,z).replace('function castRay(','function r221LegacyRay(').replace('return ironCollisions.castRay(origin,direction,maxDistance);','return (ironCollisions.legacyRay||ironCollisions.castRay)(origin,direction,maxDistance);');
 let ray=s.slice(a,z);
 ray=edit(ray,'const step=cellSize*.32;','const step=cellSize*.32;const invX=1/direction.x,invZ=1/direction.z;const y0=origin.y;');
 ray=edit(ray,'const bucket=buckets.get(key(ix+ox,iz+oz));if(!bucket)continue;','const bucket=buckets.get(key(ix+ox,iz+oz));if(!bucket||bucket.r221RayMark===mark)continue;bucket.r221RayMark=mark;');
 ray=edit(ray,'const endY=origin.y+direction.y*nearest;\n     if(Math.max(origin.y,endY)<tri.minY-1||Math.min(origin.y,endY)>tri.maxY+1)continue;','const endY=y0+direction.y*nearest;\n     if(Math.max(y0,endY)<tri.minY-1||Math.min(y0,endY)>tri.maxY+1)continue;\n     // Conservative XZ slab rejection. Pad bounds against floating point edge effects.\n     let lo=0,hi=nearest;const eps=1e-6;\n     if(Math.abs(direction.x)>1e-12){const tx0=(tri.minX-eps-origin.x)*invX,tx1=(tri.maxX+eps-origin.x)*invX;lo=Math.max(lo,Math.min(tx0,tx1));hi=Math.min(hi,Math.max(tx0,tx1));}\n     if(Math.abs(direction.z)>1e-12){const tz0=(tri.minZ-eps-origin.z)*invZ,tz1=(tri.maxZ+eps-origin.z)*invZ;lo=Math.max(lo,Math.min(tz0,tz1));hi=Math.min(hi,Math.max(tz0,tz1));}\n     if(lo>hi)continue;');
 // Exact grid DDA: each intersected cell contains all triangles whose padded
 // bounds intersect it. No skipped cells, no lower-quality collision mesh.
 ray=edit(ray,'const step=cellSize*.32;const invX=1/direction.x,invZ=1/direction.z;const y0=origin.y;','const invX=1/direction.x,invZ=1/direction.z;const y0=origin.y;if(Math.abs(direction.lengthSq()-1)>1e-6)return r221LegacyRay(origin,direction,maxDistance);');
 ray=edit(ray,'for(let t=0;t<=Math.min(maxDistance,nearest);t+=step){\n   const x=origin.x+direction.x*t,z=origin.z+direction.z*t;\n   const ix=Math.floor(x/cellSize),iz=Math.floor(z/cellSize);\n   for(let ox=-1;ox<=1;ox++)for(let oz=-1;oz<=1;oz++){\n    const bucket=buckets.get(key(ix+ox,iz+oz));if(!bucket||bucket.r221RayMark===mark)continue;bucket.r221RayMark=mark;',`let ix=Math.floor(origin.x/cellSize),iz=Math.floor(origin.z/cellSize),entered=0;
  const sx=Math.sign(direction.x),sz=Math.sign(direction.z),dx=sx?Math.abs(cellSize*invX):Infinity,dz=sz?Math.abs(cellSize*invZ):Infinity;
  let tx=sx?((ix+(sx>0?1:0))*cellSize-origin.x)*invX:Infinity,tz=sz?((iz+(sz>0?1:0))*cellSize-origin.z)*invZ:Infinity;
  while(entered<=Math.min(maxDistance,nearest)+1e-7){
   const bucket=buckets.get(key(ix,iz));if(bucket){
`);
 ray=edit(ray,'    }\n   }\n  }\n  return found?','    }\n   }\n   if(tx===Infinity&&tz===Infinity)break;\n   if(tx<tz){entered=tx;tx+=dx;ix+=sx;}else if(tz<tx){entered=tz;tz+=dz;iz+=sz;}else{entered=tx;tx+=dx;tz+=dz;ix+=sx;iz+=sz;}\n  }\n  return found?');
 s=s.slice(0,a)+legacy+'\n'+ray+s.slice(z);
 s=edit(s,'return{addGeometry,addCylinderProxy,contact,castRay,stats:','return{addGeometry,addCylinderProxy,contact,castRay,legacyRay:new URLSearchParams(location.search).get("redlineTest")==="1"?r221LegacyRay:undefined,stats:');
 // Reuse a point within the synchronous sweep. All contact calls remain exact.
 s=edit(s,'const length=from.distanceTo(to),count=Math.max(1,Math.ceil(length/1.7));\n for(let s=1;s<=count;s++){\n  const p=from.clone().lerp(to,s/count);','const length=from.distanceTo(to),count=Math.max(1,Math.ceil(length/1.7)),p=new THREE.Vector3();\n for(let s=1;s<=count;s++){\n  p.copy(from).lerp(to,s/count);');
 // Cache the selected airframe envelope by its complete input tuple, not by wall time.
 s=edit(s,"function r219Envelope(){return REDLINE_AIRFRAMES.envelope(redlineUI.config.handlingMode||'sport',P.t,redlineActiveAirframe(),r218PlayerSpeedReduction());}","let r221EnvelopeCache=null;\n function r219Envelope(){const mode=redlineUI.config.handlingMode||'sport',thrust=P.t,id=redlineActiveAirframe(),reduction=r218PlayerSpeedReduction(),c=r221EnvelopeCache;if(c&&c.mode===mode&&c.thrust===thrust&&c.id===id&&c.reduction===reduction)return c.value;const value=REDLINE_AIRFRAMES.envelope(mode,thrust,id,reduction);r221EnvelopeCache={mode,thrust,id,reduction,value};return value;}");
 // Pick best candidate first, instead of repeatedly testing successively closer craft.
 // Stable sort preserves target precedence; the full terrain ray still runs.
 const begin=s.indexOf('function r188Choose(b){'),end=s.indexOf('\nfunction r188Begin',begin);assert(begin>0&&end>begin);
 s=s.slice(0,begin)+`function r188Choose(b){
 const candidates=[],diag=window.REDLINE_BOT_COMBAT_STATUS;
 for(const target of [st,...CLASH.bots]){
  if(target===b||target!==st&&target.index>=redlineUI.config.bots||!r188Eligible(b,target))continue;
  if(target===st&&(CLASH.bots.some(o=>o!==b&&o.telegraphT>0&&!o.targetBot)||raceT-R188.lastPlayerLock<R188.playerGap))continue;
  const p=target===st?st.p:target.mesh.position,d=b.mesh.position.distanceTo(p),score=d*(target===st?.75:1)*(target===b.r220LastTarget?1.24:1);
  candidates.push({target,p,score});
 }
 candidates.sort((a,b)=>a.score-b.score);
 const from=b.mesh.position.toArray();
 for(const c of candidates){if(!rivalVisible154(from,c.p.toArray())){if(c.target===st)diag.playerOccluded++;continue;}if(c.target===st)diag.playerOpportunities++;return c.target;}
 return null;
}`+s.slice(end);
 // Use the first visible aircraft surface, not the intended target center. The
 // beam cannot pass through an intervening aircraft, shield or terrain.
 s=edit(s,'const from=b.mesh.localToWorld(new THREE.Vector3(0,.7,-2.9)),current=r188Position(target),player=target===st,attack=','const from=b.mesh.localToWorld(new THREE.Vector3(0,.7,-2.9)),intendedPlayer=target===st,attack=');
 const f=s.indexOf(' const radius=player?(IRON?6.8:12):IRON?5.5:11,hitPoint='),g=s.indexOf('\n clashBotEmitRedLasers(b,effectEnd',f);assert(f>0&&g>f);
 s=s.slice(0,f)+` let hitPoint=null,hitTarget=null,nearest=from.distanceTo(resolved);const ray221=new THREE.Ray(from,dir),sphere221=new THREE.Sphere(),point221=new THREE.Vector3();
 for(const q of [st,...CLASH.bots]){
  if(q===b)continue;
  if(q===st){if(r214Settling||REDLINE_PLAYER_CRASH.active)continue;}
  else if(q.index>=redlineUI.config.bots||!q.mesh.visible||q.respawnT>0||q.s4Eliminated||Number.isFinite(q.finishSec))continue;
  sphere221.center.copy(r188Position(q));sphere221.radius=q===st?(IRON?6.8:12):(IRON?5.5:11);
  const pt=ray221.intersectSphere(sphere221,point221);if(!pt)continue;
  const d=from.distanceTo(pt);if(d>1e-5&&d<nearest-1e-6){nearest=d;hitTarget=q;hitPoint=pt.clone();}
 }
 const intercepted=hitTarget!==null;if(intercepted)target=hitTarget;
 const player=target===st,effectEnd=hitPoint||resolved;
 `+s.slice(g);
 s=edit(s,"if(player)diag.playerShots++;","if(player||intendedPlayer)diag.playerShots++;");
 s=edit(s,"if(player)clashGain(2,'LASER EVADED',false);","if(intendedPlayer)clashGain(2,'LASER EVADED',false);");
 // Don't repeatedly mutate the HUD when nothing changed. Preserve presentation.
 s=edit(s,"if(current==='race'){const special=REDLINE_S4.selection()?.mode;document.body.dataset.u172Race=REDLINE_ONLINE.isRacing?'online':special==='free'?'free':special==='combat'?'combat':config.bots===0?'trial':'race';}","if(current==='race'){const special=REDLINE_S4.selection()?.mode,kind=REDLINE_ONLINE.isRacing?'online':special==='free'?'free':special==='combat'?'combat':config.bots===0?'trial':'race';if(document.body.dataset.u172Race!==kind)document.body.dataset.u172Race=kind;}");
 // Frost: exact static bounds for the expensive sampled collision path.
 let fc=read('assets/frost/collision.js');
 const fa=fc.indexOf('function hit(p,r=.9)'),fz=fc.indexOf('\n\nreturn {height:',fa);assert(fa>0&&fz>fa);
 const oldHit=fc.slice(fa,fz).replace('function hit(','function legacyHit(');
 let fastHit=fc.slice(fa,fz);
 fastHit=edit(fastHit,'for(let b of boxes){if(Math.abs(p[0]-b.c[0])>Math.hypot(b.s[0],b.s[2])*.5+r||Math.abs(p[2]-b.c[2])>Math.hypot(b.s[0],b.s[2])*.5+r||Math.abs(p[1]-b.c[1])>b.s[1]*.5+r)continue;let v=sub(p,b.c),x=v[0]*Math.cos(b.yaw)-v[2]*Math.sin(b.yaw),z=v[0]*Math.sin(b.yaw)+v[2]*Math.cos(b.yaw);','for(const o of box221){const b=o.b,dx=p[0]-b.c[0],dy=p[1]-b.c[1],dz=p[2]-b.c[2];if(Math.abs(dx)>o.rad+r||Math.abs(dz)>o.rad+r||Math.abs(dy)>b.s[1]*.5+r)continue;const v=[dx,dy,dz],x=dx*o.cos-dz*o.sin,z=dx*o.sin+dz*o.cos;');
 fastHit=edit(fastHit,'for(let t of tubes){let n=nearest(p,[t.pts],true),q=n.pt;let a=t.pts[0],b=t.pts.at(-1),first=norm(sub(t.pts[1],a)),end=norm(sub(b,t.pts.at(-2)));','for(const o of tube221){const t=o.t,pad=t.gallery?14:Math.abs(t.outer*1.22+r);if(p[0]<o.minX-pad||p[0]>o.maxX+pad||p[2]<o.minZ-pad||p[2]>o.maxZ+pad)continue;let a=o.a,b=o.b,first=o.first,end=o.end;let n=nearest(p,[t.pts],true),q=n.pt;');
 const pre=`const box221=boxes.map(b=>({b,rad:Math.hypot(b.s[0],b.s[2])*.5,cos:Math.cos(b.yaw),sin:Math.sin(b.yaw)}));
 const tube221=tubes.map(t=>({t,minX:Math.min(...t.pts.map(p=>p[0])),maxX:Math.max(...t.pts.map(p=>p[0])),minZ:Math.min(...t.pts.map(p=>p[2])),maxZ:Math.max(...t.pts.map(p=>p[2])),a:t.pts[0],b:t.pts.at(-1),first:norm(sub(t.pts[1],t.pts[0])),end:norm(sub(t.pts.at(-1),t.pts.at(-2)))}));\n`;
 fc=fc.slice(0,fa)+pre+oldHit+'\n'+fastHit+fc.slice(fz);fc=edit(fc,'),hit,bins:bins.size};}', '),hit,legacyHit:new URLSearchParams(location.search).get("redlineTest")==="1"?legacyHit:undefined,bins:bins.size};}');
 new vm.Script(fc);write('assets/frost/collision.js',fc);
 let fr=read('assets/frost/runtime.js');
 fr=edit(fr,'castRay(o,d,max=420){const p=o.clone();for(let x=1.25;x<=max;x+=1.25){p.copy(o).addScaledVector(d,x);if(blocked(p,.3))return {distance:x,point:p.clone(),owner:null};}return null},stats()', 'castRay(o,d,max=420){const p=o.clone();for(let x=1.25;x<=max;x+=1.25){p.copy(o).addScaledVector(d,x);if(blocked(p,.3))return {distance:x,point:p.clone(),owner:null};}return null},legacyRay(o,d,max=420){const p=o.clone(),hit=collision.legacyHit||collision.hit;for(let x=1.25;x<=max;x+=1.25){p.copy(o).addScaledVector(d,x);if(hit([p.x/SCALE,p.y/SCALE,p.z/SCALE],.3/SCALE))return {distance:x,point:p.clone(),owner:null};}return null},stats()');
 new vm.Script(fr);write('assets/frost/runtime.js',fr);
 s=s.replaceAll("window.REDLINE_RELEASE='v220-rival-duels-preview'","window.REDLINE_RELEASE='v221-stage1-qualification-preview'");
 new vm.Script(s);const next='assets/engine163/'+crypto.createHash('sha256').update(s).digest('hex').slice(0,24)+'.js';
 write(next,s);fs.unlinkSync(path.join(out,old));write('game.html',h.replace(old,next));console.log('V221_STAGE1_QUALIFICATION_PASS');
};
