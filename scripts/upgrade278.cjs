'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
const sum=x=>crypto.createHash('sha256').update(x).digest('hex');
module.exports=out=>{
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,x)=>fs.writeFileSync(path.join(out,n),x),src=n=>fs.readFileSync(path.join(__dirname,n),'utf8');
 function rep(s,a,b){assert.equal(s.split(a).length-1,1,'V278 anchor: '+a.slice(0,120));return s.replace(a,()=>b);}
 // The checked-in Iron pack predates modern Three's update range API. Preserve
 // its meshes and collision data; adapt only the instance upload bookkeeping.
 const z=require('node:zlib'),pack=path.join(out,'iron-tide.pack');
 let iron=z.gunzipSync(fs.readFileSync(pack)).toString('utf8');
 iron=rep(iron,'mesh.instanceMatrix.updateRange.offset=0;mesh.instanceMatrix.updateRange.count=at;if(at)mesh.instanceMatrix.needsUpdate=true;', 'if(at){const a=mesh.instanceMatrix;if(typeof a.addUpdateRange==="function"){a.clearUpdateRanges();a.addUpdateRange(0,at);}else if(a.updateRange){a.updateRange.offset=0;a.updateRange.count=at;}a.needsUpdate=true;}');
 new vm.Script(iron);const ironBytes=z.gzipSync(iron,{level:6});fs.writeFileSync(pack,ironBytes);
 const modules=['mastery278.js','ready278.js','weekly278-entry.js','cadet278.js'];
 for(const n of modules){const code=src(n);new vm.Script(code);write(n,code);}
 const script=(n,extra='')=>'<script '+extra+'src="./'+n+'?v='+sum(read(n)).slice(0,12)+'"></script>';
 let landing=read('landing274.js');
 landing=rep(landing,'async function go(target){','async function go(target,localHref){');
 landing=rep(landing,"location.assign(target==='quick'?window.REDLINE_QUICK277.route:'./game.html?menu=1');","location.assign(target==='weekly'&&localHref?localHref:target==='quick'?window.REDLINE_QUICK277.route:'./game.html?menu=1');");
 new vm.Script(landing);write('landing274.js',landing);
 let idx=read('index.html');
 idx=idx.replace(/landing274\.js\?v=[a-f0-9]+/,'landing274.js?v='+sum(landing).slice(0,12));
 idx=rep(idx,'</head>',script('mastery278.js','defer ')+script('weekly278-entry.js','defer ')+'<style>.attract-footer .r278-weekly{min-height:44px;padding:8px 10px;color:#fff;background:#080a0cdd;border:1px solid #ac7380;font:700 11px system-ui,sans-serif;white-space:nowrap}.attract-footer .r278-weekly:focus-visible{outline:2px solid #ffc75a}.r278-week-wrap{display:flex;align-items:center;gap:8px}.r278-week-wrap span{font:600 10px system-ui,sans-serif}@media(max-width:600px){.r278-week-wrap span{max-width:105px}}</style></head>');
 idx=idx.replace(/<footer class="attract-footer"><div><span class="live-mark"><\/span> GRAND GORGE <small> \/ BROKEN SPILLWAY<\/small><\/div>/,'<footer class="attract-footer"><div class="r278-week-wrap"><button type="button" class="r278-weekly" data-r278-weekly>Weekly Flight</button><span id="r278-weekly-info" hidden></span></div>');
 assert(idx.includes('data-r278-weekly'));write('index.html',idx);

 let html=read('game.html'),old=html.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0],e=read(old);
 const edit=(a,b)=>{e=rep(e,a,b)};
 edit("await fetch('./iron-tide.pack')","await fetch('./iron-tide.pack?v="+sum(ironBytes).slice(0,12)+"')");
 html=rep(html,'</head>',script('mastery278.js')+script('ready278.js')+script('cadet278.js')+'<style>'+src('mastery278.css')+'</style></head>');
 const panel='<div id="r278-ready" hidden role="dialog" aria-modal="true" aria-labelledby="r278-ready-title"><section><small>Starting grid</small><strong id="r278-ready-title"></strong><p></p><button type="button" data-r278-start>Start flight</button> <button type="button" data-r278-back>Race Setup</button></section></div><div id="r278-line" hidden aria-hidden="true"><b></b><span></span></div>';
 html=rep(html,'<script src="./'+old+'"></script>',panel+'<script src="./'+old+'"></script>');
 edit("window.REDLINE_RELEASE='v277-first-race';","window.REDLINE_RELEASE='v278-mastery';");
 edit("const r277BootQuick=r277Quick.requested(location.search);","const r278M=window.REDLINE_MASTERY278,r278Ready=window.REDLINE_READY278;const r278Route=r278M.match(location.search),r278GuestPace=r278Route?.kind==='weekly'?r278M.compare(new URLSearchParams(location.search).get('pace')):null;const r277BootQuick=r277Quick.requested(location.search)||!!r278Route;");
 edit("if(r277BootQuick)return r277Quick.preset.course;","if(r277BootQuick)return r278Route?.course||r277Quick.preset.course;");
 edit("return {begin,currentRecord,courseHTML,studySnapshot:", "return {begin,currentRecord,courseHTML,review278:()=>{const r=getReplay(REDLINE_WORLD,true);return r?{clean:r.clean,time:r.time,splits:r.splits,reference:r.reference}:null;},studySnapshot:");
 edit("function ghostMode(){const x=read(prefix+'ghost');", "function ghostMode(){if(r278PreferPB&&r277SoloQuick&&!r278Route)return 'best';const x=read(prefix+'ghost');");
 edit("let r277SoloQuick=false;", "let r277SoloQuick=false,r278PreferPB=false;");
 edit("if(m==='best')return session?.reference?.ghost||r.bestLap?.ghost||[];", "if(m==='best')return session?.reference?.ghost||r.bestLap?.ghost||(r277SoloQuick&&!r278Route&&REDLINE_WORLD==='raven'?window.REDLINE_CADET278?.frames:[])||[];");

 edit("function setHandlingMode(value){if(REDLINE_SHARED_WORLD.racing)return;", "function setHandlingMode(value){if(REDLINE_SHARED_WORLD.racing||(r277SoloQuick&&r278Route?.kind==='weekly'))return;");
 edit("function applySettings(){document.body.classList.toggle", "function applySettings(){if(r277SoloQuick&&r278Route?.kind==='weekly'){Object.assign(config,{course:r278Route.course,model:'kestrel',bots:0,handlingMode:'sport',beginnerAssist:false,aimAssist:false});}document.body.classList.toggle");
 edit("function variantChoice153(course){","function variantChoice153(course){if(r277SoloQuick&&course===REDLINE_WORLD)return r278Route?.variant||'full';");
 edit("return 'redline_sector_'+C153.identity(REDLINE_WORLD,v.id,redlineUI.config);","return 'redline_sector_'+(r277SoloQuick&&r278Route?.kind==='weekly'?'weekly-v1:'+r278Route.week+':':'')+C153.identity(REDLINE_WORLD,v.id,redlineUI.config);");
 edit("r277Prior=r277Quick.start(config);r277SoloQuick=true;REDLINE_S4.clear();","r277Prior=r277Quick.start(config);Object.assign(config,r278M.rules(r278Route,r277Quick.preset));r277SoloQuick=true;REDLINE_S4.clear();");
 edit("url.searchParams.delete('quick');historyReplace277(url);","['quick','weekly','drill','pace'].forEach(k=>url.searchParams.delete(k));historyReplace277(url);");
 edit("function show(screen){\n  if(screen!=='race'&&r277Start.active)","function show(screen){\n  if(screen!=='race'){r278Ready.close();const tip=document.getElementById('r278-line');tip.hidden=true;delete tip.dataset.gate;}\n  if(screen!=='race'&&r277Start.active)");
 edit("if(mode=='count'){const onlineCountdown=", "if(mode=='count'&&!r278Ready.armed){const onlineCountdown=");
 const until="if(mode==='count'&&!window.REDLINE_COUNT162.active){window.REDLINE_COUNT162.active=true;window.REDLINE_COUNT162.until=performance.now()+Math.max(0,cd)*1000;}";
 edit(until,"if(r278Ready.armed){window.REDLINE_COUNT162.active=true;window.REDLINE_COUNT162.until=performance.now()+3200;}else "+until);
 edit("r277Start.begin(persistent);show('race');if(config.autoPointerLock&&!r277SoloQuick)requestPointer();",
 "r277Start.begin(persistent);show('race');const revealGeneration=rl159LoadGeneration;setTimeout(()=>{if(rl159LoadGeneration===revealGeneration&&current==='race'&&r277Start.active){mode='ready';show('course');r263Recovery.open('graphics',{primary:()=>location.reload(),secondary:()=>show('course')});}},12000);if(r277SoloQuick&&r278ReadyOnce!==true){r278Ready.open(r278Route?.name||(r278Route?.gate?'Raven Sprint / Gate '+r278Route.gate:'Raven Sprint'),{touch:!!window.REDLINE_MOBILE_CONTROLS?.available,start:()=>{r278ReadyOnce=true;r278StorePace();cd=3.2;window.REDLINE_COUNT162.active=false;window.REDLINE_COUNT162.until=performance.now()+3200;last=performance.now();startEngineAudio();requestPointer();},back:()=>{mode='ready';go('course');}});}else if(config.autoPointerLock&&!r277SoloQuick)requestPointer();");
 edit("let r277Prior=null;","let r277Prior=null,r278ReadyOnce=false;");
 edit("r277Prior=null;r277SoloQuick=false;","r277Prior=null;r277SoloQuick=false;r278ReadyOnce=false;r278PreferPB=false;");
 edit("const el=e.target.closest('button');if(!el||!root.contains(el)||el.disabled)return;",
 "const el=e.target.closest('button');if(!el||!root.contains(el)||el.disabled)return;if(el.dataset.op==='r278-retry'){if(REDLINE_ONLINE.isRacing)return;r278PreferPB=true;restartSprint();return;}if(el.dataset.op==='r278-copy'){const a=el.parentElement.querySelector('a[href]');if(a){navigator.clipboard?.writeText(a.href).then(()=>{el.textContent='Link copied';}).catch(()=>{el.textContent='Copy the challenge link';});}return;}");
 e=e.replace("function redlineNavigationFrame(now) {rl138Guide();","function redlineNavigationFrame(now) {rl138Guide();r278Coach();");
 // Reuse verified gate progression. In a drill the physical gate index is preserved.
 edit(" function renderResults(){",
  " function r278Review(){if(!r277SoloQuick||r278Route||config.course!=='raven')return '';const r=REDLINE_S2.review278();if(!r)return '';const f=r278M.feedback({splits:r.splits,reference:r.reference||[],time:r.time,clean:r.clean,medals:MEDALS});const gate=f.gateLoss?.gate??2;const head=f.next?f.next.gap.toFixed(2)+' s to '+f.next.name:r.clean?'Fly against your best':'Make the next run clean';const desc=f.gateLoss?'Gate '+gate+' cost '+f.gateLoss.loss.toFixed(2)+' s. '+r278M.hints[gate-1][1]:r.clean?'Your next run can show your personal ghost.':'Recovery runs are useful practice, but do not replace your clean record.';return '<section class=\"r278-next\"><small>Next flight</small><h2>'+esc(head)+'</h2><p>'+esc(desc)+'</p><button data-op=\"r278-retry\">'+(r.clean?'Retry with best ghost':'Retry run')+'</button><a href=\"./game.html?drill='+gate+'\">Practice gate '+gate+'</a></section>';}\n function renderResults(){");
 edit("</header><div class=\"v111-result-columns\"><section class=\"v112-personal-result\">","</header>\${r278Review()}<div class=\"v111-result-columns\"><section class=\"v112-personal-result\">");
 edit("function sectorResultHTML153(){const r=sectorResult153;if(!r)return '';const fmt=REDLINE_S2_CORE.fmt;",
 "function r278Paces(){try{return r278M.sharedTimes(JSON.parse(localStorage.getItem('redline-weekly-v1:friends:'+r278Route?.week)||'[]'),r278GuestPace);}catch{return r278M.sharedTimes([],r278GuestPace);}} function r278StorePace(){if(r278Route?.kind==='weekly'&&r278GuestPace!==null)try{localStorage.setItem('redline-weekly-v1:friends:'+r278Route.week,JSON.stringify(r278Paces()));}catch{}} function r278WeeklyResult(r){if(!r277SoloQuick||r278Route?.kind!=='weekly')return '';const v=r278GuestPace;const pace=r.clean&&r278M.seconds(r.best)&&r.best>=.1?'&amp;pace='+Math.round(r.best*1000):'';const entries=r278Paces().map(t=>({t,own:false}));if(r278M.seconds(r.best)&&r.best>=.1)entries.push({t:r.best,own:true});entries.sort((a,b)=>a.t-b.t);const board=entries.length?'<ol class=\\\"r278-board\\\" aria-label=\\\"Local challenge times\\\">'+entries.map((x,i)=>'<li><span>'+(x.own?'Your best':'Shared time (unverified)')+'</span><b>'+x.t.toFixed(3)+' s</b></li>').join('')+'</ol>':'';let text=v===null?'Share the same course and rules with a friend.':(r.clean?'Your gap: '+(r.time-v>=0?'+':'')+(r.time-v).toFixed(3)+' s. ':'')+'Shared friend time: '+v.toFixed(3)+' s (unverified).';return '<section class=\"r278-next\"><small>Weekly Flight / fixed rules</small><h2>'+r278Route.name+'</h2><p>'+text+'</p>'+board+'<div class=\"r278-compare\"><button data-op=\"r278-copy\">Copy challenge link</button><a href=\"./?weekly='+r278Route.token+pace+'\">Open challenge link</a></div></section>';}\n function sectorResultHTML153(){const r=sectorResult153;if(!r)return '';const fmt=REDLINE_S2_CORE.fmt;");
 edit("</span></header><section class=\"v112-personal-result\"><h3>FINISH TIME</h3>","</span></header>\${r278WeeklyResult(r)}<section class=\"v112-personal-result\"><h3>FINISH TIME</h3>");
 // Inject before the render loop with no per-frame allocations or writes on unchanged text.
 edit(" function redlineNavigationFrame(now)"," function r278Coach(){const el=document.getElementById('r278-line'),valid=r277SoloQuick&&REDLINE_WORLD==='raven'&&r278Route?.kind!=='weekly'&&(r278Route?.kind==='drill'||!Number.isFinite(PB))&&mode==='run'&&!r278Ready.armed&&redlineUI.current==='race'&&gate>=0&&gate<4&&!REDLINE_GUIDE?.active;if(el.hidden===valid)el.hidden=!valid;if(!valid||el.dataset.gate===String(gate))return;el.dataset.gate=String(gate);el.firstElementChild.textContent=(gate===0&&!r278Route&&REDLINE_S2.status().ghostFrames?'Cadet pace ghost · ':'')+r278M.hints[gate][0];el.lastElementChild.textContent=r278M.hints[gate][1];}\n function redlineNavigationFrame(now)");
 // Distinct single-gate practice plans reuse the existing checked spawn/crossing logic.
 let course=read('course153.js');
 course=rep(course,'"raven":[{"id":"breakwater"','"raven":['+[1,2,3,4].map((g)=>JSON.stringify({id:'drill'+g,name:'RAVEN GATE '+g,indices:[g-1],type:'Practice',reverse:false})).join(',')+',{"id":"breakwater"');
 new vm.Script(course);write('course153.js',course);
 new vm.Script(e);const next='assets/engine163/'+sum(e).slice(0,24)+'.js';
 write(next,e);fs.unlinkSync(path.join(out,old));write('game.html',rep(html,old,next));
 console.log('V278_MASTERY_BUILD_PASS');
};
