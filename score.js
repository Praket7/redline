/* Original REDLINE score. Lazy decoded Web Audio loops, phase-locked intensity stems, event ducking. */
(function(root){'use strict';
const cues=Object.freeze({title:{title:'Take Flight',bpm:106},hangar:{title:'After Hours',bpm:112},raven:{title:'Red Sector',bpm:150,layer:true},grand:{title:'Canyon Current',bpm:138,layer:true},iron:{title:'Heavy Industry',bpm:132,layer:true},frost:{title:'Blue Velocity',bpm:172,layer:true},results:{title:'Above the Limits',bpm:100}});
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function choose(s){if(s.phase==='results')return 'results';if(['race','final','count','loading'].includes(s.phase))return ['raven','grand','iron','frost'].includes(s.course)?s.course:'grand';if(s.phase==='replay')return 'results';if(['solo','multiplayer','hangar','garage','settings','controls','profile','lobby','course','career','leaderboards','daily','friends','replays','customize','online'].includes(s.screen))return 'hangar';return 'title';}
function create(env,ctx,master){
 const mix=ctx.createGain(),space=ctx.createBiquadFilter(),low=ctx.createBiquadFilter();mix.gain.value=0;space.type='peaking';space.frequency.value=2400;space.Q.value=.8;space.gain.value=-3.2;low.type='lowpass';low.frequency.value=18000;mix.connect(space);space.connect(low);low.connect(master);
 let current=null,desired='title',lastState={phase:'menu',screen:'landing'},volume=.72,muted=false,hidden=!!env.document?.hidden,unlocked=false,epoch=0,requested=null,error='',duckUntil=0,duck=0,starts=0,transitions=0,retryAt=0,disposed=false;
 const cache=new Map(),inflight=new Map(),retiring=new Set();
 const param=(p,v,tau=.09)=>{if(Math.abs(p.value-v)>.002)p.setTargetAtTime(v,ctx.currentTime,tau);};
 const allowed=()=>unlocked&&!hidden&&!muted&&volume>0&&!disposed;
 function release(v){if(!v)return;for(const x of v.sources){try{x.source.stop();}catch{}try{x.source.disconnect();x.gain.disconnect();}catch{}}try{v.group.disconnect();}catch{}retiring.delete(v);}
 function stopAll(){epoch++;requested=null;release(current);current=null;for(const v of retiring)release(v);}
 async function load(key){if(cache.has(key)){const value=cache.get(key);cache.delete(key);cache.set(key,value);return value;}if(inflight.has(key))return inflight.get(key);
  const cue=cues[key];const decode=async suffix=>{const r=await env.fetch('./assets/music/'+key+suffix+'-152.mp3',{cache:'force-cache'});if(!r.ok)throw Error('score HTTP '+r.status);return ctx.decodeAudioData(await r.arrayBuffer());};
  const p=Promise.all([decode(''),cue.layer?decode('-intensity'):Promise.resolve(null)]).then(([base,layer])=>{const value={base,layer};cache.set(key,value);while(cache.size>2){const k=cache.keys().next().value;cache.delete(k);}return value;}).finally(()=>inflight.delete(key));inflight.set(key,p);return p;
 }
 function begin(key,buffers){const now=ctx.currentTime+.045,group=ctx.createGain();group.gain.setValueAtTime(0,now);group.gain.linearRampToValueAtTime(1,now+.65);group.connect(mix);
  const sources=[];const duration=Math.min(24*4*60/cues[key].bpm,buffers.base.duration,buffers.layer?.duration??Infinity);
  for(const [type,buffer] of Object.entries(buffers)){if(!buffer)continue;const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=buffer;source.loop=true;source.loopStart=0;source.loopEnd=duration;gain.gain.value=type==='base'?.78:0;source.connect(gain);gain.connect(group);source.start(now);sources.push({type,source,gain});}
  if(current){for(const v of retiring)release(v);const old=current;retiring.add(old);old.group.gain.cancelScheduledValues(now);old.group.gain.setValueAtTime(old.group.gain.value,now);old.group.gain.linearRampToValueAtTime(0,now+.65);for(const x of old.sources){try{x.source.stop(now+.70);}catch{}}env.setTimeout(()=>release(old),800);transitions++;}
  current={key,sources,group,started:now,duration};starts++;
 }
 function ensure(){if(!allowed()||current?.key===desired||requested===desired||ctx.currentTime<retryAt)return;const key=desired,token=++epoch;requested=key;load(key).then(b=>{if(token!==epoch||!allowed()||desired!==key)return;error='';begin(key,b);}).catch(e=>{if(token===epoch){error=String(e);retryAt=ctx.currentTime+8;}}).finally(()=>{if(token===epoch)requested=null;});}
 function update(s={}){lastState=s;if(s.phase!=='pause'){const next=choose(s);if(next!==desired){desired=next;requested=null;epoch++;retryAt=0;}}ensure();if(!allowed())return;const now=ctx.currentTime,race=['race','final'].includes(s.phase),intensity=clamp((Number(s.speed)||0)/290*.52+(s.boost?.26:0)+(Number(s.combo)||1)*.065+(s.redline?.16:0)+(s.phase==='final'?.15:0),0,1);
  const level=(s.phase==='pause'?.27:s.phase==='count'?.48:s.phase==='loading'?.54:race?.86:.69)*volume;
  param(mix.gain,level*(now<duckUntil?duck:1),.08);param(low.frequency,s.phase==='pause'?1300:s.shield?8500:18000,.13);
  const layer=current?.sources.find(x=>x.type==='layer');if(layer)param(layer.gain.gain,race?intensity*.82:0,.40);
 }
 function start(){unlocked=true;ensure();}
 function event(type){const factors={count:[.45,.28],go:[.72,.3],laser:[.73,.2],hit:[.48,.48],crash:[.30,.8],checkpoint:[.78,.17],finish:[.48,.75],shield:[.65,.3],emp:[.55,.4],refuel:[.7,.18],boost:[.80,.25],final:[.64,.3]};const a=factors[type];if(a){duck=ctx.currentTime<duckUntil?Math.min(duck,a[0]):a[0];duckUntil=Math.max(duckUntil,ctx.currentTime+a[1]);}}
 function visibility(){hidden=!!env.document?.hidden;if(hidden)stopAll();else ensure();}
 env.document?.addEventListener('visibilitychange',visibility);env.addEventListener?.('pagehide',()=>{hidden=true;stopAll();});env.addEventListener?.('pageshow',visibility);
 return {start,update,event,beginRace(){},resetRace(){},finishRace(){event('finish');},setVolume(v){volume=clamp(Number(v)||0,0,1);if(volume===0)stopAll();else ensure();},setMuted(v){muted=!!v;if(muted)stopAll();else ensure();},status(){return {track:current?cues[current.key].title:null,cue:current?.key||null,desired,playing:!!current&&allowed(),ready:!!current,phase:lastState.phase,starts,transitions,volume,muted,hidden,sourceCount:(current?.sources.length||0)+[...retiring].reduce((n,v)=>n+v.sources.length,0),cachedTracks:cache.size,error,adaptive:true,original:true};},dispose(){disposed=true;stopAll();cache.clear();mix.disconnect();space.disconnect();low.disconnect();}};
}
const api={create,choose,cues};if(typeof module==='object'&&module.exports)module.exports=api;root.REDLINE_SCORE=api;
})(globalThis);
