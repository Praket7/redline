'use strict';
// Last presentation pass for generated game/account. Change authored labels
// and classes explicitly, never rewrite every slash in code, names, or URLs.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const once=(s,a,b)=>{assert.equal(s.split(a).length,2,'Glass281 anchor '+a.slice(0,120));return s.replace(a,()=>b);};
module.exports=out=>{
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
 let h=read('game.html'),a=read('account.html'),old=h.match(/assets\/engine163\/[a-f0-9]{24}\.js/)?.[0];
 assert(old,'Glass281 game engine');let e=read(old);
 const edit=(before,after)=>{e=once(e,before,after);};
 edit(",['career','Career',['career','passport','records','statistics'],'trophy']", "");
 edit('<i>///</i> RED<span>LINE</span>','RED<span>LINE</span>');
 edit('<p>01 <span></span> Event select</p>','');
 edit('<button type="button" data-op="s4-modes">Special events</button>','');
 edit("${r157Button('career','Championship',false,'trophy')}${r157Button('track-menu','Choose event',false,'arrow')}","${r157Button('track-menu','Race setup',false,'arrow')}");
 const homeStart=e.indexOf('<div class="r272-home-deck">'),homeEnd=e.indexOf('<div class="r272-home-links">',homeStart);
 assert(homeStart>=0&&homeEnd>homeStart,'Glass281 signed-in home promo');
 e=e.slice(0,homeStart)+e.slice(homeEnd);
 edit(",daily=r157DailyCourse(),count=config.bots??7",",count=config.bots??7");
 edit(",division=REDLINE_S4.division(),points=REDLINE_S4.medals(),license=['Rookie','Professional','Elite','Apex','Legend'][division]||'Rookie'","");
 edit('<button data-op="career">CAREER →</button>','');
 edit('<button data-op="career">CAREER / CHAMPIONSHIPS →</button>','');
 edit("['MEDAL POINTS',medals,'Career progression','trophy'],","");
 edit("['CAREER XP',REDLINE_S4.skillXP()],","");
 e=e.replaceAll('/// &nbsp; ','').replaceAll('/// REDLINE','REDLINE');
 for(const [from,to] of [
 ['<span class="rl5-unranked-mark">///</span>','<span class="rl5-unranked-mark">—</span>'],
 ['REDLINE / PROFILE','Pilot profile'],['REDLINE / LIVE SPECTATOR','Live spectator'],
 ['OFFICIAL COMPETITIVE EVENT','Head-to-head racing'],['REDLINE / REPLAY','Race replay'],['REDLINE / ONE SHARED WORLD','Online race'],
 ['REDLINE / ${k}','${k}'],['CASUAL / UP TO SIX PILOTS','Casual rooms for up to six pilots'],
 ['CIRCUIT / 01','Circuit 01'],['Resume queue / match','Rejoin ranked'],[' / 5 MATCHES',' of 5 matches'],
 ['VEHICLE / FINISH','LIVERY'],['03 / 03','03 of 03'],['01 / 01 MODEL','01 of 01'],
 [' / 04',' of 04'],[' / ENGINE DATA',' engine data'],
 ['STEALTH / FLYING WING','Stealth flying wing'],['INTERCEPTOR / TWIN ION','Twin-ion interceptor'],
 ['VECTOR / FOUR-ROTOR','Four-rotor vector craft'],['STEALTH / SIX-JET','Six-jet stealth craft'],['TIME DRIVE / FOUR WHEEL JETS','Time drive with four wheel jets'],['TWIN ENGINE / POD','Twin-engine pod'],
 ['COPPER / GRAPHITE','Copper and graphite'],['VECTOR ROTOR / FOUR LIFTS','Four vector rotors'],
 [' / RACE RESULT',' · Race result'],['SECTOR CHALLENGE / ','Sector challenge · '],
 ['RECOVERY / UNRANKED','Unranked recovery'],['Weekly Flight / fixed rules','Weekly Flight · Fixed rules'],
 ['HUD / H','Toggle HUD'],['W / S','W and S'],['A / D','A and D'],
 ['Forward / reverse','Forward and reverse'],['Strafe left / right','Strafe left or right'],
 ['Throttle / reverse','Throttle and reverse'],['Climb / descend','Climb and descend'],
 ['Free steer / pitch','Free steering and pitch'],['Release pointer / close panel','Release pointer or close panel'],
 ['CONTROLLER / STANDARD GAMEPAD','Standard gamepad'],['SUPPORT / DIAGNOSTICS','Diagnostics'],
 ['>← &nbsp; BACK<','>Back<'],['>RETURN →<','>‹ Back<'],['>SAVE & RETURN →<','>Done<'],
 ['Wins / completed standard runs','Share of completed standard runs won'],
 ['Original race / standard rules','Original race rules'],['SOLO / LOCAL','Local solo'],['SOLO / CAREER','Solo career'],
 ['FLIGHT TELEMETRY ${r.spec?\' / ','FLIGHT TELEMETRY ${r.spec?\' · '],
 ['RIVAL HITS / SHOTS','Rival hits and shots'],['CHAMPIONSHIP / ROUND','Championship round'],
 ['Raven Sprint / Gate ','Raven Sprint · Gate '],['FINISH / ENTRY','Finish and entry'],
 [' / REDLINE EXPEDITION',' · Redline Expedition'],['SPILLWAY CLEARED  /  RACE LINE VALID','Spillway cleared'],
 ['MAINTENANCE BYPASS  /  RACE LINE VALID','Maintenance bypass cleared'],['MISSED THE DAM GATE  /  FLY THROUGH THE OPEN PORTAL','Missed the dam gate. Fly through the open portal.'],
 ['AUTO DISLODGE  /  FLY CLEAR','Dislodged. Fly clear.'],['WATER CONTACT  /  CURRENT DRAG','Water contact · Current drag'],
 ['  /  Y TO CHANGE',' · Y to change'],['  /  FLIGHT COMPUTER',' · Flight computer'],['REDLINE / RACE SYSTEMS','Redline race systems'],
 ['SPECTRE / TECH','Spectre · Tech'],['APEX / BALANCED','Apex · Balanced'],['VIPER / ATTACK','Viper · Attack'],
 ['AIRFRAME TEST FACILITY  /  BAY 04','Airframe test facility · Bay 04'],['WATER CONTROL  /  RESTRICTED','Water control · Restricted']
 ])e=e.replaceAll(from,to);
 e=e.replaceAll('${item.name} / ${item.subtitle}','${item.name} · ${item.subtitle}')
  .replaceAll("item.name}${!courseWheel?' / '+item.subtitle","item.name}${!courseWheel?' · '+item.subtitle")
  .replaceAll("${select.no} / ${String(crafts.length)","${select.no} of ${String(crafts.length)")
  .replaceAll(".padStart(2,'0')+' / '+String(REDLINE_GARAGE_ORDER.length)",".padStart(2,'0')+' of '+String(REDLINE_GARAGE_ORDER.length)")
  .replaceAll("KESTREL X4 / '","KESTREL X4 · '")
  .replaceAll("finishNames[config.skin]+' / LIVERY '","finishNames[config.skin]+' · Livery '")
  .replaceAll("x.lap} / S${x.gate}","x.lap} · S${x.gate}")
  .replaceAll("sector153.cursor+' / '+sector153.plan.indices.length","sector153.cursor+' of '+sector153.plan.indices.length")
  .replaceAll("<small>LESSON ${String(i+1).padStart(2,'0')} / ","<small>LESSON ${String(i+1).padStart(2,'0')} · ")
  .replaceAll("model.name+'  /  '+model.role","model.name+' · '+model.role");
 for(const [from,to] of [
 ['AFTERBURNER / SHIFT','Afterburner · Shift'],['BOOST / SHIFT','Boost · Shift'],
 ['FLIGHT SYSTEMS / LIVE','Flight systems'],['PILOT TRAINING / RACE PAUSED','Flight controls'],
 ['Accelerate / reverse','Accelerate or reverse'],['Steer / pitch (nose)','Steer and pitch'],
 ['Strafe left / right','Strafe left or right'],['W / S','W and S'],['A / D','A and D'],['E / Q','E and Q'],
 ['Optional climb / descend','Climb or descend'],['DOUBLE-CLICK / F','Double-click or F'],
 ['Release pointer / close panel','Release pointer or close panel'],['Level nose / center reticle','Level nose and center reticle'],
 ['X / TAB','X or Tab'],['FLIGHT SYSTEMS / RACE PAUSED','Flight settings'],
 ['Toggle chase / FPV','Switch between chase and FPV'],['Easy / Sport','Cycle flight handling'],
 ['Cycle HUD: Cinematic / Race / Tactical','Cycle cinematic, race, and tactical HUDs'],
 [".filter(Boolean).map(label).join(' / ')",".filter(Boolean).map(label).join(' or ')"]
 ])h=h.replaceAll(from,to);
 const css=fs.readFileSync(path.join(__dirname,'ui281-glass.css'),'utf8');
 const link='<link rel="stylesheet" href="./ui281-glass.css?v='+hash(css).slice(0,12)+'">';
 const next='assets/engine163/'+hash(e).slice(0,24)+'.js';
 new vm.Script(e,{filename:'redline-glass-flight.js'});
 write(next,e);write('ui281-glass.css',css);
 write('game.html',once(once(h,old,next),'</head>',link+'</head>'));
 write('account.html',once(a,'</head>',link+'</head>'));fs.unlinkSync(path.join(out,old));
};
