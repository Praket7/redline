/* REDLINE v222 presentation-only frame budget. Hysteresis on sustained tail latency. */
(function(root){'use strict';
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function create(){
 let ema=16.67,ratio=1,level=0,lastChange=-Infinity,lastTime=null,fastBad=0,pressure=0,good=0,lastTier=null,lastCap=null,frames=0,cursor=0,count=0,tail=16.67,tailCheck=0;
 const samples=new Float64Array(240),recent=new Float64Array(90);let recentCursor=0,recentCount=0,reason='initial';
 function clearRecent(){recentCursor=recentCount=tailCheck=0;pressure=fastBad=good=0;tail=16.67;}
 function result(change){return {ratio,level,change};}
 return {
 sample(now,tier,cap,dt){
  cap=clamp(cap,.5,1.5);
  if(tier!==lastTier){lastTier=tier;lastCap=cap;ratio=cap;level=tier==='performance'?1:0;lastTime=lastChange=now;ema=16.67;clearRecent();reason='preset';return result(true);}
  if(cap!==lastCap){lastCap=cap;const before=ratio;ratio=Math.min(cap,ratio);if(ratio!==before){lastChange=now;clearRecent();reason='cap';lastTime=now;return result(true);}}
  if(lastTime===null){lastTime=now;return result(false);}
  const delta=Number.isFinite(dt)?dt:now-lastTime;lastTime=now;
  if(!Number.isFinite(delta)||delta<=0||delta>1000){clearRecent();ema=16.67;return result(false);}
  frames++;samples[cursor++%samples.length]=delta;count=Math.min(count+1,samples.length);
  recent[recentCursor++%recent.length]=delta;recentCount=Math.min(recentCount+1,recent.length);
  // One isolated loading or GC hitch must not force a resolution drop.
  ema+=.075*(clamp(delta,4,60)-ema);
  fastBad=ema>22?fastBad+1:Math.max(0,fastBad-2);
  if(recentCount===recent.length&&++tailCheck>=30){
   tailCheck=0;const sorted=Array.from(recent).sort((a,b)=>a-b);tail=sorted[Math.floor((sorted.length-1)*.95)];
   pressure=tail>20.5?pressure+1:Math.max(0,pressure-1);
  }
  if(recentCount===recent.length&&tail<=18.3&&ema<=17.6)good++;else good=0;
  if((fastBad>=12||pressure>=2)&&now-lastChange>=1400){
   if(level<2){level++;reason='effects';}else if(ratio>.5001){ratio=Math.max(.5,ratio*.92);reason='resolution';}else return result(false);
   lastChange=now;clearRecent();return result(true);
  }
  if(good>=240&&now-lastChange>=6000){
   const prev=ratio,prior=level;
   if(ratio<cap-.01)ratio=Math.min(cap,ratio+.05);else if(level>(tier==='performance'?1:0))level--;
   if(ratio!==prev||level!==prior){lastChange=now;clearRecent();reason='recovery';return result(true);}good=0;
  }
  return result(false);
 },
 suspend(){lastTime=null;clearRecent();ema=16.67;},
 reset(){lastTier=null;lastTime=null;lastCap=null;cursor=count=frames=0;clearRecent();},
 get level(){return level;},get ratio(){return ratio;},
 stats(){const a=Array.from(samples.slice(0,count)).sort((x,y)=>x-y);return {frameEMA:ema,ratio,level,frames,sampleCount:count,p50Ms:count?a[Math.floor((count-1)*.5)]:null,p95Ms:count?a[Math.floor((count-1)*.95)]:null,p99Ms:count?a[Math.floor((count-1)*.99)]:null,slowFrames:a.filter(x=>x>33.34).length,controlP95:recentCount===recent.length?tail:null,reason};}
 };
}
function budgets(level){return [{shadowMs:50,mirrorMs:84,radarMs:33,reflections:true,fx:'full'},{shadowMs:150,mirrorMs:200,radarMs:66,reflections:false,fx:'reduced'},{shadowMs:300,mirrorMs:330,radarMs:100,reflections:false,fx:'minimal'}][clamp(Math.floor(level)||0,0,2)];}
const api={create,budgets};if(typeof module==='object'&&module.exports)module.exports=api;root.REDLINE_PERF152=api;
})(globalThis);
