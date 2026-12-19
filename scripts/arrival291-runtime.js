/* Render-only race arrival. The simulation's grid/airframe pose remains authoritative. */
const r291Arrival={active:false,open:false,handled:false,warming:false,primed:false,t:1,started:0,animated:0,prev:0,delay:0,side:1,travel:0,boom:0};
const r291MotionQuery=window.matchMedia?.('(prefers-reduced-motion: reduce)');
const r291Smooth=x=>{const u=Math.max(0,Math.min(1,x));return u*u*(3-2*u);};
function r291Finish(){
 const a=r291Arrival;
 if(!a.active)return;
 a.active=false;a.open=false;a.t=1;
 delete document.body.dataset.r291Arrival;
}
function r291Cancel(){
 r291Finish();r291Arrival.handled=false;r291Arrival.warming=false;r291Arrival.primed=false;
}
function r291Prepare(now){
 const a=r291Arrival;
 if(!r277Start.active||mode!=='count'||redlineUI.current!=='race'){
  if(a.active)r291Cancel();
  return;
 }
 if(a.active){
  if(r291MotionQuery?.matches||redlineUI.config.reducedMotion||REDLINE_ONLINE.isRacing||REDLINE_SHARED_WORLD.racing)a.t=1;
  else if(a.open){
   if(now<a.started+a.delay)return;
   a.animated+=Math.min(83,Math.max(0,now-a.prev));a.prev=now;
   a.t=now-a.started-a.delay>3200?1:Math.min(1,a.animated/1120);
  }
  return;
 }
 if(a.handled||r291MotionQuery?.matches||redlineUI.config.reducedMotion||REDLINE_ONLINE.isRacing||REDLINE_SHARED_WORLD.racing)return;
 // Draw the selected craft's ordinary visible pose under the course footage.
 // Otherwise its first shader and texture uploads can freeze the moving shot.
 if(!a.primed){a.warming=true;return;}
 const f=new THREE.Vector3(Math.sin(st.yaw),0,Math.cos(st.yaw));
 const p=dr.position;
 // Bound the presentation to the clear side and rear of the true grid point.
 // The clearance probe is run once, never on a race frame after the arrival.
 const backRoom=CLIFF_COLLIDER.castRay(p,f,48)?.distance??48;
 const right=new THREE.Vector3(f.z,0,-f.x);
 const free=s=>{
  const q=cam.position.clone().addScaledVector(right,8*s).addScaledVector(f,8);q.y+=7;
  return !CLIFF_COLLIDER.contact(q,3)&&q.y>=gh(q.x,q.z)+3;
 };
 const side=free(1)?1:free(-1)?-1:0;
 const wide=innerWidth>=780;
 a.boom=Math.min(8,Math.max(0,backRoom-28));
 a.travel=Math.min(wide?42:38,Math.max(9,backRoom-3));
 a.side=side;a.open=false;a.active=true;a.handled=true;a.t=0;
}
function r291Exterior(){return r291Arrival.warming||r291Arrival.active&&r291Arrival.t<.94;}
let r291Nodes=null;
function r291Apply(){
 const a=r291Arrival,fpv=redlineUI.config.view===1;
 if(!(a.warming&&fpv)&&(!a.active||a.t>=1))return null;
 const t=a.t;
 if(!r291Nodes){
  const v=()=>new THREE.Vector3(),q=()=>new THREE.Quaternion();
  r291Nodes={camera:v(),craft:v(),rear:v(),right:v(),look:v(),pose:q(),visible:true};
 }
 const m=r291Nodes;m.camera.copy(cam.position);m.craft.copy(dr.position);m.pose.copy(cam.quaternion);m.visible=dr.visible;
 m.rear.set(Math.sin(st.yaw),0,Math.cos(st.yaw));m.right.set(m.rear.z,0,-m.rear.x);
 if(a.warming){
  dr.visible=true;cam.position.addScaledVector(m.rear,26);cam.position.y+=9;
  m.look.copy(m.craft).addScaledVector(m.rear,-10);cam.lookAt(m.look);
  cam.updateMatrixWorld();dr.updateMatrixWorld(true);return m;
 }
 const hold=1-r291Smooth(t),slide=1-r291Smooth((t-.025)/.78);
 if(fpv){
  const exterior=1-r291Smooth((t-.47)/.53);
  cam.position.addScaledVector(m.rear,(25+a.boom*hold)*exterior).addScaledVector(m.right,a.side*6*hold);
  cam.position.y+=6.5*exterior+5*hold;
  dr.visible=t<.79||m.visible&&t>=.94;
 }else{
  cam.position.addScaledVector(m.rear,a.boom*hold).addScaledVector(m.right,a.side*7*hold);
  cam.position.y+=7.5*hold;
 }
 dr.position.addScaledVector(m.rear,a.travel*slide);
 dr.position.y-=2.6*slide;
 m.look.copy(m.craft).addScaledVector(m.rear,-(16+80*r291Smooth(t)));
 m.look.y+=1.5+5*hold;
 cam.lookAt(m.look);
 cam.quaternion.slerp(m.pose,r291Smooth((t-.5)/.5));
 cam.updateMatrixWorld();dr.updateMatrixWorld(true);
 return m;
}
function r291Restore(m){
 if(!m)return;
 cam.position.copy(m.camera);cam.quaternion.copy(m.pose);dr.position.copy(m.craft);dr.visible=m.visible;
 cam.updateMatrixWorld();dr.updateMatrixWorld(true);
}
window.REDLINE_ARRIVAL291=()=>({active:r291Arrival.active,visible:r291Arrival.open,progress:r291Arrival.t,handled:r291Arrival.handled,airframe:redlineActiveAirframe(),course:REDLINE_WORLD});
