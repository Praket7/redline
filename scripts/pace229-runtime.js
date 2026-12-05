let r229Frozen=null,r229Saved=null;
 function r229Key(course=REDLINE_WORLD){try{const c=redlineUI.config;return REDLINE_PACE229.identity({course,model:redlineActiveAirframe(),handling:c.handlingMode||"sport",bots:Number(c.bots),assist:c.beginnerAssist!==false,aim:!!c.aimAssist,thrust:Number(P.t),agility:Number(P.a),stability:Number(P.s??70)});}catch(_){return null;}}
 function r229Offline(){return !REDLINE_ONLINE.isRacing&&!REDLINE_SHARED_WORLD.racing&&!REDLINE_S4.selection()&&!sector153&&!window.REDLINE_GUIDE?.active&&CLASH.gameMode==="clash";}
 function r229Begin(){r229Saved=null;const k=r229Key();r229Frozen={key:k,level:rivalLevel154(),eligible:!!k&&r229Offline(),pace:0,samples:0};if(r229Frozen.eligible&&r229Frozen.level==="adaptive"){try{Object.assign(r229Frozen,REDLINE_PACE229.read(localStorage,k));}catch(_){}}}
 function r229Settle(f,bots){if(!f||f.r229Recorded||!f.done||f.expired||!r229Frozen?.eligible||r229Frozen.level!=="adaptive")return;
 f.r229Recorded=true;const summary=REDLINE_S2.summary(),status=REDLINE_S2.status();
 if(!r229Offline()||r229Key()!==r229Frozen.key||rivalLevel154()!==r229Frozen.level||!summary.clean||status.session?.splits!==sprintGateCount()*sprintMaxLaps()||bots.some(b=>b.aiLastGate154!==sprintGateCount()*sprintMaxLaps()||b.ai154?.level!=="adaptive"))return;
 try{r229Saved=REDLINE_PACE229.record(localStorage,r229Frozen.key,{clean:true,eligible:true,player:f.playerTime,rivals:bots.map(b=>b.finishSec),expected:Number(redlineUI.config.bots)});}catch(_){}
 }
 function r229StatusText(){if(rivalLevel154()!=="adaptive")return "";let a;try{a=REDLINE_PACE229.read(localStorage,r229Key(redlineUI.config.course));}catch(_){a=REDLINE_PACE229.empty();}return a.samples?"ADAPTIVE PACE · "+a.samples+" COMPLETED "+(a.samples===1?"RACE":"RACES")+" · "+(a.pace>=0?"+":"")+Math.round(a.pace*100)+"% PACE ADJUSTMENT":"ADAPTIVE PACE · BASELINE UNTIL FIRST CLEAN FULL RACE";}
 window.REDLINE_PACE_STATUS229=()=>({frozen:r229Frozen?{...r229Frozen}:null,saved:r229Saved?{...r229Saved}:null,localOnly:true});
