// Independent FPV dashboard overlay. No GLB cockpit required. Units: m/s, metres, 0..1 boost.
export const SIZE=[2112,704];
const circle=(x,y,r)=>({x,y,rx:r,ry:r});
const oval=(x,y,rx,ry)=>({x,y,rx,ry});
const poly=(x,y,rx,ry,points)=>({x,y,rx,ry,points});
export const layouts={
 apex:{color:'#49e9ed', faces:{alt:circle(524,380,170),speed:circle(1057,328,256),boost:circle(1595,380,166)}},
 skycar:{color:'#8df35c',faces:{speed:circle(573,373,210),alt:circle(1054,253,186),boost:circle(1536,370,211)}},
 podracer:{color:'#62dfff',boostColor:'#ffbc34',faces:{speed:poly(543,414,224,170,[[295,464],[335,327],[410,253],[524,234],[655,247],[741,325],[786,420],[727,530],[643,585],[373,582]]),alt:circle(1057,312,190),boost:poly(1560,413,216,169,[[1332,421],[1370,326],[1450,254],[1562,233],[1684,253],[1758,330],[1800,452],[1720,576],[1433,578],[1360,517]])}},
 batmobile:{color:'#ff4037',faces:{speed:poly(489,370,245,150,[[217,443],[230,341],[290,267],[380,214],[535,205],[660,248],[746,335],[777,418],[690,419],[651,520],[365,526],[316,500],[229,499]]),alt:poly(1054,376,170,112,[[883,293],[923,257],[1180,257],[1228,298],[1200,448],[1174,493],[934,493],[902,450]]),boost:poly(1646,370,226,151,[[1417,445],[1420,331],[1474,257],[1570,205],[1710,205],[1807,254],[1861,335],[1863,447],[1790,516],[1502,516]])}}
};
const finite=(n)=>Number.isFinite(n)?n:0, clamp=(n,a,b)=>Math.max(a,Math.min(b,finite(n)));
export function values(state={}){return {speed:Math.round(clamp(finite(state.speedMps)*3.6,0,9999)),alt:Math.round(clamp(state.altitudeM,0,99999)),boost:Math.round(clamp(state.boost01,0,1)*100)}}
const info={speed:['SPEED','KM/H'],alt:['ALTITUDE','M'],boost:['BOOST','%']};
function facePath(ctx,f){ctx.beginPath();if(f.points){f.points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath()}else ctx.ellipse(f.x,f.y,f.rx,f.ry,0,0,Math.PI*2)}
export function renderPanel(ctx,id,img,state={},options={}){
 const l=layouts[id];if(!l)throw Error('Unknown dashboard: '+id);const v=values(state);const w=ctx.canvas.width,h=ctx.canvas.height;
 ctx.clearRect(0,0,w,h);ctx.save();ctx.scale(w/SIZE[0],h/SIZE[1]);ctx.drawImage(img,0,0,...SIZE);
 for(const [key,f] of Object.entries(l.faces)){
  const {x,y,rx,ry}=f, c=key==='boost'&&l.boostColor?l.boostColor:l.color, max=key==='speed'?Math.max(1,finite(options.maxSpeedKmh)||800):key==='alt'?Math.max(1,finite(options.maxAltitudeM)||310):100,p=clamp(v[key]/max,0,1);
  ctx.save();facePath(ctx,f);ctx.clip();const bg=ctx.createRadialGradient(x,y,0,x,y,Math.max(rx,ry));bg.addColorStop(0,id==='batmobile'?'#200909':'#0c2025');bg.addColorStop(1,'#030709');ctx.fillStyle=bg;ctx.fillRect(x-rx-100,y-ry-100,2*rx+200,2*ry+200);
  // Actual live meter: separate segments and a numerical readout; no stale baked values.
  const start=Math.PI*.79,span=Math.PI*1.42,n=id==='skycar'?24:20;const compact=id==='batmobile'&&key==='alt';
  if(!compact){for(let i=0;i<n;i++){let a=start+span*i/n,b=start+span*(i+.75)/n;ctx.beginPath();ctx.ellipse(x,y,rx*.82,ry*.82,0,a,b);ctx.strokeStyle=i/n<p?c:'#26343a';ctx.lineWidth=Math.max(5,Math.min(rx,ry)*.055);ctx.shadowColor=c;ctx.shadowBlur=i/n<p?9:0;ctx.stroke()}ctx.shadowBlur=0;}
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=c;ctx.font=`600 ${Math.round(ry*.19)}px system-ui, sans-serif`;ctx.fillText(info[key][0],x,y-ry*.44,rx*1.5);
  ctx.fillStyle='#effbfa';ctx.shadowColor=c;ctx.shadowBlur=9;ctx.font=`bold ${Math.round(ry*(compact?.65:.56))}px ui-monospace, monospace`;ctx.fillText(String(v[key]).padStart(key==='boost'?2:3,'0'),x,y+ry*.02,rx*1.42);ctx.shadowBlur=0;ctx.fillStyle=c;ctx.font=`600 ${Math.round(ry*.17)}px system-ui, sans-serif`;ctx.fillText(info[key][1],x,y+ry*.43);
  if(compact){ctx.fillStyle='#321619';ctx.fillRect(x-rx*.7,y+ry*.68,rx*1.4,6);ctx.fillStyle=c;ctx.fillRect(x-rx*.7,y+ry*.68,rx*1.4*p,6)}
  ctx.restore();
 }
 ctx.restore();return v;
}
