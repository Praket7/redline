'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=function(out){
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
 const edit=(s,a,b)=>{assert.equal(s.split(a).length-1,1,'v214 anchor '+a.slice(0,100));return s.replace(a,()=>b)};
 let h=read('game.html'),old=h.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0],s=read(old);
 const code=`
 // Fixed difficulty envelopes, never dependent on player position or lap lead.
 function r214Pace(b){const level=b.ai154?.level||rivalLevel154();const base={cadet:1.19,club:1.43,adaptive:1.50,elite:1.66}[level]||1.43;return rushEnabled211()?base*(1+[.015,.035,0,-.015,.008,-.025,-.006][b.index%7]):1;}
 let r214Finish=null,r214Settling=false;
 function r214FinishBegin(completed){
  const spec=REDLINE_S4.selection();
  if(!completed||REDLINE_ONLINE.isRacing||REDLINE_SHARED_WORLD.racing||CLASH.gameMode!=='clash'||redlineUI.config.bots<1||sector153||spec&&spec.mode!=='combat'||window.REDLINE_GUIDE?.active)return;
  const bots=CLASH.bots.filter(b=>b.index<redlineUI.config.bots&&!b.s4Eliminated);
  r214Finish={playerTime:raceT,clock:raceT,acc:0,rank:CLASH.lastPlace,expired:false,last: -1,done:bots.every(b=>Number.isFinite(b.finishSec)),limit:Math.max(180,raceT*.8)};
  // A retired player is neither traffic, a target nor a pickup claimant.
  for(const b of bots)if(b.telegraphT>0&&!b.targetBot)r188Cancel(b,'player-finished');
 }
 function r214FinishFrame(dt){
  const f=r214Finish;if(!f||f.done||redlineUI.current!=='results'||mode!=='done')return;
  const bots=CLASH.bots.filter(b=>b.index<redlineUI.config.bots&&!b.s4Eliminated);
  f.acc=Math.min(.12,f.acc+Math.max(0,dt));const savedT=raceT,savedMode=mode,savedRank=CLASH.lastPlace;
  try{r214Settling=true;mode='run';
   while(f.acc>=1/60&&!f.done){raceT=f.clock;clashStep(1/60,true,st.p);f.clock+=1/60;f.acc-=1/60;f.done=bots.every(b=>Number.isFinite(b.finishSec));if(f.clock-f.playerTime>=f.limit){f.expired=true;f.done=true;}}
  }finally{r214Settling=false;raceT=savedT;mode=savedMode;CLASH.lastPlace=savedRank;}
  const count=bots.filter(b=>Number.isFinite(b.finishSec)).length;
  if(count!==f.last||f.done){f.last=count;redlineUI.refresh214();}
 }
 window.REDLINE_FINISH214=()=>r214Finish?{...r214Finish,rows:CLASH.bots.filter(b=>b.index<redlineUI.config.bots).map(b=>({name:b.label,finish:b.finishSec,gates:b.aiLastGate154,progress:b.progress}))}:null;
 `;
 s=edit(s,'function resetClash(){r157Reset();',code+'\nfunction resetClash(){r214Finish=null;r214Settling=false;r157Reset();');
 // A normalized flight state uses shared acceleration, energy and braking; the race-tuned engine has a higher speed envelope.
 s=edit(s,'const rivalPlan154=rivalDecision154(b,dt,pilotEnvelope);','const rivalPlan154=rivalDecision154(b,dt,pilotEnvelope);');
 s=edit(s,'const lateral=(handlingMode===\'easy\'?318:handlingMode===\'expert\'?440:362)*(.88+P.a/100*.22)*profile.turnG,brake=360*profile.brake;','const pace214=r214Pace(b),lateral=(handlingMode===\'easy\'?318:handlingMode===\'expert\'?440:362)*(.88+P.a/100*.22)*profile.turnG*Math.sqrt(pace214),brake=360*profile.brake*pace214;');
 s=edit(s,'cruise:pilotEnvelope.cruise,boost:pilotEnvelope.boostSpeed,lateral,brake','cruise:pilotEnvelope.cruise*pace214,boost:pilotEnvelope.boostSpeed*pace214,lateral,brake');
 s=edit(s,'f.speed=Math.max(0,b.velocity);const command={throttle:d.throttle,boost:d.boost&&d.desired>=pilotEnvelope.boostSpeed*.97,brake:d.brake}','f.speed=Math.max(0,b.velocity/pace214);const command={throttle:d.throttle,boost:d.boost&&d.desired>=pilotEnvelope.boostSpeed*pace214*.92,brake:d.brake}');
 s=edit(s,'b.velocity=Math.max(0,Math.min(pilotEnvelope.boostSpeed,f.speed));','b.velocity=Math.max(0,Math.min(pilotEnvelope.boostSpeed,f.speed))*pace214;');
 s=edit(s,'b.aiFlight154.speed=b.velocity;}','b.aiFlight154.speed=b.velocity/r214Pace(b);}');
 s=edit(s,'const pace=Math.min(here.cap,ahead.cap);','const pace=Math.min(here.cap,ahead.cap)*Math.sqrt(r214Pace(b));');
 // Higher visibility: physically larger render shell, bright high-contrast paint and illuminated rear strips.
 s=edit(s,'root.scale.setScalar(IRON?.72:1.0);root.userData.r212=true;','root.scale.setScalar(IRON?.91:1.32);root.userData.r212=true;');
 s=edit(s,'paint:mk(color,.53,.37)','paint:mk(color,.38,.29,{emissive:color,emissiveIntensity:.19})');
 s=edit(s,'emissiveIntensity:2.0}),nav:mk(0xd9f4ff,.1,.33,{emissive:0x9edfff,emissiveIntensity:1.6})','emissiveIntensity:2.7}),nav:mk(0xd9f4ff,.1,.33,{emissive:0x9edfff,emissiveIntensity:2.2})');
 // Prevent player-side effects after the finish; opponents continue the same swept collision and checkpoint code.
 s=edit(s,'if(!REDLINE_PLAYER_CRASH.active)rows.push({id:\'player\'','if(!r214Settling&&!REDLINE_PLAYER_CRASH.active)rows.push({id:\'player\'');
 s=edit(s,'if(!REDLINE_PLAYER_CRASH.active)pilots.push(player);','if(!r214Settling&&!REDLINE_PLAYER_CRASH.active)pilots.push(player);');
 s=edit(s,'// Confirm full physical traversal of a marked chord; no skipped checkpoints or artificial timer credit.','if(r214Settling)return;\n // Confirm full physical traversal of a marked chord; no skipped checkpoints or artificial timer credit.');
 s=edit(s,'if(run&&clashEmberContact(e,st.p,7.5))','if(run&&!r214Settling&&clashEmberContact(e,st.p,7.5))');
 s=edit(s,'if(run&&active){const local=e.root.worldToLocal(st.p.clone());','if(run&&!r214Settling&&active){const local=e.root.worldToLocal(st.p.clone());');
 s=edit(s,'if(!REDLINE_V84_POLICY.protectedRace(raceT)&&separation<(IRON?6:14)','if(!r214Settling&&!REDLINE_V84_POLICY.protectedRace(raceT)&&separation<(IRON?6:14)');
 s=edit(s,'if(!REDLINE_V84_POLICY.protectedRace(raceT)&&b.mesh.position.distanceTo(st.p)<90','if(!r214Settling&&!REDLINE_V84_POLICY.protectedRace(raceT)&&b.mesh.position.distanceTo(st.p)<90');
 s=edit(s,'function r188Eligible(b,target){if(target===st){if(REDLINE_PLAYER_CRASH.active||st.ic>0)','function r188Eligible(b,target){if(target===st){if(r214Settling||REDLINE_PLAYER_CRASH.active||st.ic>0)');
 s=edit(s,'(target===st&&REDLINE_PLAYER_CRASH.active)){r188Cancel(b,\'invalid\');}','(target===st&&(r214Settling||REDLINE_PLAYER_CRASH.active))){r188Cancel(b,\'invalid\');}');
 s=edit(s,'CLASH.lastPlace=1+ahead;flowSample152();rushStep211(dt,oldP);','if(!r214Settling){CLASH.lastPlace=1+ahead;flowSample152();}rushStep211(dt,oldP);');
 s=edit(s,'if(inMenu){\n   REDLINE_AUDIO_ENGINE.update({active:false});','if(inMenu){\n   if(redlineUI.current===\'results\')r214FinishFrame(dt);\n   REDLINE_AUDIO_ENGINE.update({active:false});');
 s=edit(s,'function results(completed=true){REDLINE_AUDIO_ENGINE.musicFinish();','function results(completed=true){r214FinishBegin(completed);REDLINE_AUDIO_ENGINE.musicFinish();');
 // Refresh only the leaderboard; do not rerun results, replay, stats or progression.
 s=edit(s,'<h3>RACE LEADERBOARD</h3><div class="v111-standing-head">','<h3>RACE LEADERBOARD</h3>${r214Finish?\`<p class="r214-result-status" aria-live="polite">${r214Finish.done?(r214Finish.expired?\'FINAL RESULTS · TIME LIMIT\':\'FINAL RESULTS\'):\`RIVALS STILL RACING · ${bots.filter(b=>Number.isFinite(b.finish)).length+1}/${bots.length+1} FINISHED\`}</p>\`: \'\'}<div class="v111-standing-head">');
 s=edit(s,"Number.isFinite(r.finish)?v111Clock(r.finish):'UNFINISHED'","Number.isFinite(r.finish)?v111Clock(r.finish):r214Finish?(r214Finish.expired?'DNF':'RACING'):'UNFINISHED'");
 s=edit(s,'get current(){return current},get ready()','refresh214(){if(current!==\'results\')return;const old=screens.querySelector(\'.v111-standings\');if(!old)return;const template=document.createElement(\'template\');template.innerHTML=renderResults();const fresh=template.content.querySelector(\'.v111-standings\');if(fresh)old.replaceWith(fresh);},get current(){return current},get ready()');
 h=edit(h,'</head>','<style id="r214-results">.r214-result-status{font:700 10px/1.5 Arial,sans-serif;letter-spacing:.10em;color:#aab6c1;margin:0 0 10px}.v111-standings .v111-standing b{font-variant-numeric:tabular-nums}</style></head>');
 s=s.replaceAll("window.REDLINE_RELEASE='v213-race-rush-preview'","window.REDLINE_RELEASE='v214-competitive-pack-preview'");
 new vm.Script(s);const next='assets/engine163/'+crypto.createHash('sha256').update(s).digest('hex').slice(0,24)+'.js';write(next,s);fs.unlinkSync(path.join(out,old));write('game.html',h.replace(old,next));console.log('V214_COMPETITIVE_PACK_AND_FINISH_PASS');
};
