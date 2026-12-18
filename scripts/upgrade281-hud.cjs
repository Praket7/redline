'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const patch=(s,a,b)=>{assert.equal(s.split(a).length-1,1,'V281 HUD anchor: '+a.slice(0,120));return s.replace(a,()=>b);};
const section=(s,a,b,value)=>{const i=s.indexOf(a),j=s.indexOf(b,i+1);assert(i>=0&&j>i,'V281 HUD section: '+a);return s.slice(0,i)+value+s.slice(j);};

// A single small marker beside the sight replaces two overlapping text callouts.
// This only reads the existing combat state; targeting, sound and physics are unchanged.
function r229ThreatDraw(active){
 let threat=null;
 if(active&&!REDLINE_ONLINE.isRacing&&!REDLINE_SHARED_WORLD.racing&&!REDLINE_PLAYER_CRASH.active){
  for(const b of CLASH.bots){
   if(b.telegraphT>0&&!b.targetBot&&b.mesh.visible&&(!threat||b.telegraphT<threat.telegraphT))threat=b;
  }
 }
 const indicator=document.getElementById('r281-threat-cue');
 if(!threat){if(!indicator.hidden)indicator.hidden=true;return;}
 const dx=threat.mesh.position.x-st.p.x,dz=threat.mesh.position.z-st.p.z;
 const front=-Math.sin(st.yaw)*dx-Math.cos(st.yaw)*dz,right=Math.cos(st.yaw)*dx-Math.sin(st.yaw)*dz;
 const side=Math.abs(right)>Math.abs(front)?(right>0?'right':'left'):(front>0?'ahead':'behind');
 if(indicator.dataset.side!==side)indicator.dataset.side=side;
 indicator.toggleAttribute('data-committed',!!threat.lockCommitted);
 if(indicator.hidden)indicator.hidden=false;
}

module.exports=out=>{
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
 let html=read('game.html');
 const old=html.match(/assets\/engine163\/[0-9a-f]{24}\.js/)?.[0];assert(old,'V281 HUD missing engine');
 let js=read(old);
 const edit=(a,b)=>{js=patch(js,a,b);};
 const markup=(a,b)=>{html=patch(html,a,b);};
 js=section(js,'let r229ThreatEl=null','function r188Velocity(',r229ThreatDraw.toString()+'\n\n');
 js=section(js,'function r188ThreatHUD(){','window.REDLINE_COMBAT188=','');
 edit("if(!window.REDLINE_188_LAST_HUD||performance.now()-window.REDLINE_188_LAST_HUD>90){window.REDLINE_188_LAST_HUD=performance.now();r188ThreatHUD();}",'');
 js=section(js,' let s4Hud=null',' let rl159LoadGeneration=0;',
  " function r281FreeFlightExit(){const end=$('r281-end-flight');const hidden=current!=='race'||mode!=='run'||REDLINE_S4.selection()?.mode!=='free';if(end.hidden!==hidden)end.hidden=hidden;}\n");
 edit('function frame(dt){r208ConnectionHUD();s4UpdateHud();','function frame(dt){r208ConnectionHUD();r281FreeFlightExit();');
 // Keep End Flight reachable on both control schemes. The mobile toolbar is
 // separate, so it invokes the same in-race end-flight command as desktop.
 markup("?.closest?.('#rlGameButtons button[data-op]');","?.closest?.('#rlGameButtons button[data-op],#r281-end-flight');");
 markup("'camera','tutorial','restartRun'].includes(target.dataset.op)","'camera','tutorial','restartRun','s4-end'].includes(target.dataset.op)");
 for(const a of ['(sector153.cursor+1)','sector153.cursor'])edit(a+"+' / '+sector153.plan.indices.length",a+"+' of '+sector153.plan.indices.length");
 edit("const gateLabel = 'GATE ' + Math.min(gate + 1, gates) + ' / ' + gates;","const gateLabel = 'GATE ' + Math.min(gate + 1, gates) + ' of ' + gates;");
 edit("laps: '/ ' + two(sectorLaps ?? laps),","laps: 'of ' + two(sectorLaps ?? laps),");
 edit("textContent=(me+1)+' / '+list.length;","textContent=(me+1)+' of '+list.length;");
 edit("verifiedGates()+'/'+REDLINE_ONLINE.totalGates()","verifiedGates()+' of '+REDLINE_ONLINE.totalGates()");
 edit('${me+1}<small> / ${list.length}</small>','${me+1}<small> of ${list.length}</small>');
 for(const a of ["+' · '+REDLINE_S2_CORE.fmt(split)","+'  ·  SPLIT '+fmt(sectorSplits.at(-1))"])edit("msg('GATE '+gate+'/'+sprintGateCount()"+a,"msg('GATE '+gate+' of '+sprintGateCount()"+a);
 edit('${st.las} / 2 · next cell','${st.las} of 2 · next cell');
 edit("status.elapsed.toFixed(1)+'/1.2'","''");
 edit("set(unlock,{bottom:'auto',height:'auto'", "set(unlock,{height:'auto'");
 for(const label of [
  'SPILLWAY CLEARED  /  RACE LINE VALID','MAINTENANCE BYPASS  /  RACE LINE VALID','MISSED THE DAM GATE  /  FLY THROUGH THE OPEN PORTAL',
  'AUTO DISLODGE  /  FLY CLEAR','  /  Y TO CHANGE','COMBO LOST  //  PROPULSION DISRUPTED','KESTREL LIVERY  //  ',
  'EMBER GATE OPENING  //  SHORTCUT ACTIVE','  // PROPULSION INTERRUPTED',' // SHIELD OR EVADE',
  'EMBER GATE CLOSING  //  TAKE MAIN ROUTE','IRONWALL MOVING  //  CLIMB OR DIVE',' // THRUST DISRUPTED','WATER CONTACT  /  CURRENT DRAG'
 ]){if(js.includes(label))edit(label,label.replace(/ +\/+ +/,' · '));}
 edit("CLASH.lastPlace+' <small>/ '","CLASH.lastPlace+' <small>of '");
 edit("'REDLINE // START'","'REDLINE START'");
 edit(".toFixed(0)+'°/S'",".toFixed(0)+'° per s'");
 const visible='const visibleCount=innerHeight>=650&&innerWidth>=700?Math.min(8,list.length):4;';
 edit(visible,'const visibleCount=Math.min(innerWidth>=900&&innerHeight>=620?5:3,list.length);');
 edit('Math.max(0,me-1),Math.max(0,list.length-visibleCount)','Math.max(0,me-Math.floor((visibleCount-1)/2)),Math.max(0,list.length-visibleCount)');
 js=section(js,'const fullPack213=list.length===8','\nconst tactical=flowEnabled152()',
  'if(standingsNode._redlineMarkup!==standingsMarkup){standingsNode.innerHTML=standingsMarkup;standingsNode._redlineMarkup=standingsMarkup;}');

 markup('<div id="rlReticle"><i></i></div>','<div id="rlReticle"><i></i><span id="r281-threat-cue" hidden aria-hidden="true"></span></div>');
 markup('>4 / 4</b> <small>PLACE','>4 of 4</b> <small>PLACE');
 markup('id="rlLapTotal">/ 03','id="rlLapTotal">of 03');
 markup('COURSE NAV / <span id="gateName">','COURSE NAV · <span id="gateName">');
 markup('U / S</span>','UNITS PER SEC</span>');
 markup('id="rl48MobileSpeed">0</strong><small>U/S</small>','id="rl48MobileSpeed">0</strong><small>U PER S</small>');
 markup('class="r70unit">u/s','class="r70unit">units per sec');
 markup('class="rl-flow-name">TACTICAL <em>FLOW</em>','class="rl-flow-name">FLOW');
 markup('id="rlFlowModule"','id="rlFlowModule" tabindex="0" aria-label="Tactical Flow controls"');
 markup('<small>/100</small>','<small>%</small>');
 markup('AFTERBURNER / SHIFT','AFTERBURNER · SHIFT');
 markup('BOOST / SHIFT','BOOST · SHIFT');
 markup('FLIGHT SYSTEMS / LIVE','FLIGHT SYSTEMS · LIVE');
 markup('<em>U/S</em>','<em>UNITS PER SEC</em>');
 markup('>0°/S</strong>','>0° per sec</strong>');
 markup('>Double-click or double-tap to capture flight · Esc releases</div>','>Double-click to steer</div>');
 markup('>? CONTROLS</button>','>Controls</button>');
 markup('>P VIEW <span','>View <span');
 markup('>↻ RESTART</button>','>Restart</button>');
 markup('>? FLIGHT SCHOOL</button>','>Flight school</button>');
 markup('>⚙ SETTINGS</button></div>','>Settings</button></div><button id="r281-end-flight" type="button" data-op="s4-end" hidden>End flight</button>');

 const css=fs.readFileSync(path.join(__dirname,'ui281-hud.css'),'utf8');
 markup('</head>','<link rel="stylesheet" href="./ui281-hud.css?v='+hash(css).slice(0,12)+'"></head>');
 new vm.Script(js,{filename:'redline-hud-281.js'});
 const next='assets/engine163/'+hash(js).slice(0,24)+'.js';
 write('ui281-hud.css',css);write(next,js);write('game.html',patch(html,old,next));
 if(next!==old)fs.unlinkSync(path.join(out,old));
 console.log('V281_HUD_BUILD_PASS');
};
