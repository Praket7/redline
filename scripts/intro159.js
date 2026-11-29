(()=>{'use strict';
const internal=()=>{try{const flag=sessionStorage.getItem('redline159.internal')==='1';if(flag)sessionStorage.removeItem('redline159.internal');return flag||['redline_v27_launch_after_world_swap','redline_v27_online_after_swap','redline_v128_online_after_swap','redline_stage2_open_replay'].some(k=>sessionStorage.getItem(k)==='1')}catch{return false}};
const skip=internal()||matchMedia('(prefers-reduced-motion: reduce)').matches;
const status={phase:skip?'skipped':'entry',frames:0,events:[],duration:0,reason:skip?'internal-or-reduced-motion':null};window.REDLINE_INTRO161=()=>({...status,events:status.events.slice()});if(skip)return;
const e=document.createElement('div');e.id='rl159Intro';e.setAttribute('aria-label','REDLINE startup cinematic');e.innerHTML='<canvas aria-hidden="true"></canvas><span class="intro-brand">RED<span>LINE</span></span><span class="intro-caption">FLIGHT SYSTEMS</span><button type="button">Skip intro</button>';document.body.append(e);
const c=e.querySelector('canvas'),ctx=c.getContext('2d',{alpha:false}),button=e.querySelector('button');let frame,done=false,start=performance.now(),w=0,h=0,phaseIndex=-1;const phases=['entry','aim','shot','blackout'],centers=[.48,1.22,1.89,2.26];
const faces=[],v=(x,y,z)=>[x,y,z];
function polygon(points,color){faces.push({points,color});}
function box(cx,cy,cz,x,y,z,colors){const p=[v(cx-x,cy-y,cz-z),v(cx+x,cy-y,cz-z),v(cx+x,cy+y,cz-z),v(cx-x,cy+y,cz-z),v(cx-x,cy-y,cz+z),v(cx+x,cy-y,cz+z),v(cx+x,cy+y,cz+z),v(cx-x,cy+y,cz+z)];for(const [i,a] of [[0,[0,1,2,3]],[1,[4,7,6,5]],[2,[0,4,5,1]],[3,[3,2,6,7]],[4,[0,3,7,4]],[5,[1,5,6,2]]])polygon(a.map(k=>p[k]),colors[i%colors.length]);}
const hull=['#697886','#465361','#38434f','#99a5ac','#4c5965','#65717b'];
box(0,0,0,.52,.49,.57,hull);box(0,0,.58,.38,.32,.05,['#0e1922','#17232e','#394957']);box(0,-.37,.64,.055,.05,.11,['#f64343','#ff8069','#cc2027']);box(0,.49,-.10,.25,.065,.25,hull);
for(const side of [-1,1]){
 box(side*.93,0,0,.47,.09,.12,hull);
 const x=side*1.43;const outline=[[-1.02,-.48],[-.62,-.91],[.62,-.91],[1.02,-.48],[1.02,.48],[.62,.91],[-.62,.91],[-1.02,.48]];
 for(const dx of [-.085,.085]){polygon(outline.map(([y,z])=>[x+dx,y,z]),'#293644');const inner=outline.map(([y,z])=>[x+dx*1.02,y*.90,z*.90]);polygon(inner,'#111a26');for(let i=0;i<8;i++){let a=outline[i],b=outline[(i+1)%8];polygon([[x+dx,a[0],a[1]],[x+dx,b[0],b[1]],[x+dx,b[0]*.90,b[1]*.90],[x+dx,a[0]*.90,a[1]*.90]],'#73818d');}for(const a of [-.66,-.33,0,.33,.66])polygon([[x+dx*1.05,-.88,a-.012],[x+dx*1.05,.88,a-.012],[x+dx*1.05,.88,a+.012],[x+dx*1.05,-.88,a+.012]],'#394b5c');}
 box(x,0,0,.10,.13,.88,hull);box(x,0,0,.11,.9,.045,hull);
}
const stars=Array.from({length:90},(_,i)=>({x:((i*199+37)%997)/997,y:((i*137+91)%991)/991,a:.15+(i%7)*.065,r:i%13===0?1.5:.7}));
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
function phase(t){return t<.90?'entry':t<1.65?'aim':t<2.10?'shot':'blackout'}
function draw(now){if(done)return;let t=Math.max(0,Math.min(2.45,(now-start)/1000));let next=phases.indexOf(phase(t));if(next>phaseIndex+1){next=phaseIndex+1;t=centers[next];}phaseIndex=Math.max(phaseIndex,next);status.duration=t*1000;const p=phase(t);if(status.phase!==p||!status.events.length){status.phase=p;status.events.push({phase:p,ms:Math.round(t*1000)});e.dataset.phase=p;}
 const d=Math.min(devicePixelRatio,1.25),ww=Math.max(1,Math.round(innerWidth*d)),hh=Math.max(1,Math.round(innerHeight*d));if(w!==ww||h!==hh){w=c.width=ww;h=c.height=hh;}
 const bg=ctx.createRadialGradient(w*.52,h*.42,0,w*.52,h*.42,Math.max(w,h)*.7);bg.addColorStop(0,'#22323f');bg.addColorStop(.48,'#101820');bg.addColorStop(1,'#030507');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 for(const s of stars){ctx.fillStyle='rgba(182,205,226,'+s.a+')';ctx.fillRect(s.x*w,s.y*h,s.r*d,s.r*d);}
 const entry=ease(t/.9),aim=ease((t-.9)/.75),shot=ease((t-1.65)/.45);const yaw=-1.24*(1-aim),roll=-.31*(1-entry)+.14*Math.sin(aim*Math.PI),pitch=.15*(1-aim),scale=Math.min(w,h)*(.115+.074*entry+.012*shot),cx=w*(.5-.76*(1-entry)),cy=h*(.49+.13*(1-entry));const co=Math.cos(yaw),si=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),cr=Math.cos(roll),sr=Math.sin(roll);
 function transform([x,y,z]){const xx=x*co+z*si,zz=-x*si+z*co,yy=y*cp-zz*sp,z2=y*sp+zz*cp;const x2=xx*cr-yy*sr,y2=xx*sr+yy*cr,k=5/(5-z2);return [cx+x2*scale*k,cy-y2*scale*k,z2];}
 const sorted=faces.map(f=>({pts:f.points.map(transform),color:f.color})).sort((a,b)=>a.pts.reduce((s,p)=>s+p[2],0)/a.pts.length-b.pts.reduce((s,p)=>s+p[2],0)/b.pts.length);
 ctx.lineJoin='round';for(const f of sorted){ctx.beginPath();f.pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=f.color;ctx.fill();ctx.strokeStyle='#17212b';ctx.lineWidth=.7*d;ctx.stroke();}
 if(t>=1.65&&t<2.10){const q=(t-1.65)/.45,from=transform([0,-.37,.76]),target=[w*.5,h*.5],r=Math.max(2,Math.min(w,h)*(.008+q*q*.12));const x=from[0]+(target[0]-from[0])*q,y=from[1]+(target[1]-from[1])*q;const laser=ctx.createRadialGradient(x,y,0,x,y,r);laser.addColorStop(0,'rgba(255,235,220,.95)');laser.addColorStop(.18,'rgba(255,78,60,.95)');laser.addColorStop(.55,'rgba(255,25,37,.60)');laser.addColorStop(1,'rgba(255,30,40,0)');ctx.fillStyle=laser;ctx.fillRect(x-r,y-r,r*2,r*2);}
 if(t>=2.03){ctx.fillStyle='rgba(0,0,0,'+ease((t-2.03)/.18)+')';ctx.fillRect(0,0,w,h);}
 status.frames++;if(t<2.45)frame=requestAnimationFrame(draw);else frame=requestAnimationFrame(()=>finish('complete'));
}
const key=x=>{if(x.key==='Escape'){x.preventDefault();finish('escape')}};
function finish(reason){if(done)return;done=true;cancelAnimationFrame(frame);status.duration=performance.now()-start;status.reason=reason;status.phase='finished';e.remove();window.removeEventListener('keydown',key);window.dispatchEvent(new Event('redline:intro-finished'));}
button.addEventListener('click',()=>finish('skip'));window.addEventListener('keydown',key);frame=requestAnimationFrame(draw);setTimeout(()=>finish('watchdog'),3600);
})();