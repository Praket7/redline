'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=function(out){
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s),source=n=>fs.readFileSync(path.join(__dirname,n),'utf8');
 const edit=(s,a,b)=>{assert.equal(s.split(a).length-1,1,'v235 anchor '+a.slice(0,100));return s.replace(a,()=>b)};
 let h=read('game.html'),old=h.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0],s=read(old),r=read('rivals154.js'),d='$'+'{';
 // V232: corrected state reference is in study231-runtime. Isolate policy revisions.
 s=edit(s,"const KEY='redline_pace229_v1'","const KEY='redline_pace232_v1'");
 s=edit(s,"const KEY='redline_study231_v1',PROTOCOL='redline-v231-paired-v1'","const KEY='redline_study232_v1',PROTOCOL='redline-v232-paired-v1'");
 // V233: testable prediction for adaptive lane selection; fixed levels retain reference line scoring.
 const prediction="function projectedLaneRisk(s,ctx,lane){const f=norm(ctx.forward),side=norm([-f[2],0,f[0]]),v=ctx.v||f.map(x=>x*ctx.speed),targetOffset=dot(sub(ctx.target,ctx.p),side)+lane;let risk=0;const radius=Math.max(2.4,ctx.radius||2.4);for(const q of ctx.others||[]){if(q.active===false||q.id===ctx.id)continue;const rel=sub(q.p,ctx.p),ahead=dot(rel,f);if(ahead< -20||ahead>100||Math.abs(rel[1])>12)continue;const dv=sub(q.v||f.map(x=>x*(q.speed||0)),v);for(const t of [.35,.7,1.05]){const progress=Math.min(1,t/.7),long=ahead+dot(dv,f)*t,lat=dot(rel,side)+dot(dv,side)*t-targetOffset*progress,vert=rel[1]+dv[1]*t;if(Math.abs(long)<radius*3&&Math.abs(vert)<radius*1.5){const margin=Math.max(0,radius*1.6-Math.abs(lat));risk=Math.max(risk,margin*(1-Math.abs(long)/(radius*3))*.35);}}}return risk;}\n";
 r=edit(r,'function chooseLane(s,ctx,tr){',prediction+'function chooseLane(s,ctx,tr){');
 r=edit(r,'ranked.push({lane,target,score});','if(s.level==="adaptive"&&tr.lead&&tr.lead.along<85)score+=projectedLaneRisk(s,ctx,lane);ranked.push({lane,target,score});');
 r=edit(r,'elite?1:Math.max(.94,P.pace)','elite?1:s.level==="adaptive"?Math.max(.975,P.pace):Math.max(.94,P.pace)');
 r=edit(r,'if(s.boost)desired=cap;','if(s.boost)desired=cap*(s.level==="adaptive"?clamp(1+Math.min(0,s.adapt)*.40,.90,1):1);');
 r=edit(r,'traffic,chooseLane,hazardPlan','traffic,chooseLane,projectedLaneRisk,hazardPlan');
 // Adaptive boost still uses physical envelope; adjusted target and trigger agree.
 s=edit(s,'d.desired>=pilotEnvelope.boostSpeed*Math.min(1,style215.pace)*((REDLINE_WORLD','d.desired>=pilotEnvelope.boostSpeed*Math.min(1,style215.pace)*(ai.level==="adaptive"?cl(1+Math.min(0,ai.adapt)*.40,.90,1):1)*((REDLINE_WORLD');
 // V234: fairness, no surprise rearm after losing focus; preserve shared physical flight engine.
 s=edit(s,'let r229ThreatEl=null',source('gameplay235.js')+'\nconst r235Pad=REDLINE_GAMEPLAY235.controllerGate();\naddEventListener("blur",()=>REDLINE_GAMEPLAY235.disarm(r235Pad));\naddEventListener("gamepaddisconnected",()=>REDLINE_GAMEPLAY235.disarm(r235Pad));\ndocument.addEventListener("visibilitychange",()=>{if(document.hidden)REDLINE_GAMEPLAY235.disarm(r235Pad);});\nlet r229ThreatEl=null');
 s=edit(s,'raceT-R188.lastPlayerLock<R188.playerGap','raceT-R188.lastPlayerLock<REDLINE_GAMEPLAY235.gap(b.ai154?.level)');
 s=edit(s,'(target===st?.75:1)*(target===b.r220LastTarget?1.24:1)','(target===st&&(b.ai154?.level==="elite")?.75:1)*(target===b.r220LastTarget?1.24:1)');
 s=edit(s,'b.telegraphT=(target===st?.66:.48)+(1-attack)*.16;','b.telegraphT=target===st?REDLINE_GAMEPLAY235.warning(b.ai154?.level,attack):.48+(1-attack)*.16;');
 s=edit(s,'target===st&&(r214Settling||REDLINE_PLAYER_CRASH.active)','target===st&&(r214Settling||REDLINE_PLAYER_CRASH.active||st.ic>0)');
 s=edit(s,'r229ThreatEl.hidden=false;const name="INCOMING / "+b.label;','r229ThreatEl.hidden=false;r229ThreatEl.querySelector("small").textContent=b.lockCommitted?"COMMITTED / EVADE":"TRACKING / DODGE OR SHIELD";const name="INCOMING / "+b.label;');
 s=edit(s,'if(!navigator.getGamepads||document.hidden||!document.hasFocus())return null;','if(!navigator.getGamepads||document.hidden||!document.hasFocus()){REDLINE_GAMEPLAY235.disarm(r235Pad);return null;}');
 s=edit(s,'catch(_){return null;}if(!gp||!gp.axes||!gp.buttons)return null;r231Gamepad(gp);','catch(_){REDLINE_GAMEPLAY235.disarm(r235Pad);return null;}const padDeadzone=Number(redlineUI?.config?.gamepadDeadzone??13);if(!REDLINE_GAMEPLAY235.controller(r235Pad,gp,cl(Number.isFinite(padDeadzone)?padDeadzone:13,0,35)/100))return null;r231Gamepad(gp);');
 // V235: final pack metrics appear only when all finish; no claims from incomplete races.
 s=edit(s,'function r231ResultHTML(){','function r235PackHTML(){const f=r214Finish;if(!f||!f.done||f.expired)return "";const q=REDLINE_GAMEPLAY235.stats(f.playerTime,CLASH.bots.filter(b=>b.index<redlineUI.config.bots&&!b.s4Eliminated).map(b=>b.finishSec),Number(redlineUI.config.bots));if(!q)return "";const fmt=n=>Math.abs(n).toFixed(2)+" s";return "<div class=\\"r235-pack\\"><div><small>NEAREST RIVAL</small><b>"+fmt(q.nearest)+"</b></div><div><small>PACK MEDIAN</small><b>"+fmt(q.medianGap)+(q.medianGap>0?" AHEAD":q.medianGap<0?" BEHIND":" EVEN")+"</b></div><div><small>RIVAL SPREAD</small><b>"+fmt(q.spread)+"</b></div></div>";}\nfunction r231ResultHTML(){');
 s=edit(s,'<p class="v112-standings-foot">',d+'r235PackHTML()}<p class="v112-standings-foot">');
 s=edit(s,'function r229StatusText(){if(rivalLevel154()!=="adaptive")return "";','function r229StatusText(){if(rivalLevel154()!=="adaptive")return "";const study=r231Read();if(study?.enabled&&study.rows.length<REDLINE_STUDY231.MAX)return "PLAYTEST · "+r231Stage(study).toUpperCase();');
 h=edit(h,'</head>','<style>.r235-pack{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:12px 0;padding:10px 0;border-top:1px solid #49525d}.r235-pack small{display:block;font:9px/1.3 system-ui,sans-serif;color:#c5cbd3;letter-spacing:.05em}.r235-pack b{display:block;font:700 13px/1.4 system-ui,sans-serif;color:#fff;margin-top:4px;overflow-wrap:anywhere}@media(max-width:600px){.r235-pack{gap:4px}.r235-pack b{font-size:11px}}</style></head>');
 new vm.Script(r);write('rivals154.js',r);new vm.Script(s);
 const next='assets/engine163/'+crypto.createHash('sha256').update(s).digest('hex').slice(0,24)+'.js';write(next,s);fs.unlinkSync(path.join(out,old));write('game.html',h.replace(old,next));console.log('V235_GAMEPLAY_CANDIDATE_PASS');
};
