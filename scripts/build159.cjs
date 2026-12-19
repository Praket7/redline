'use strict';
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),assert=require('node:assert/strict'),crypto=require('node:crypto'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),base=path.join(root,'dist158'),out=path.join(root,'dist159');
cp.execFileSync(process.execPath,[path.join(__dirname,'build158.cjs')],{stdio:'inherit'});
fs.rmSync(out,{recursive:true,force:true});fs.cpSync(base,out,{recursive:true});
const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
let html=read('index.html');
function replace(s,a,b,n=1){assert.equal(s.split(a).length-1,n,'Patch anchor: '+a.slice(0,90));return s.split(a).join(b);}
const h=(a,b,n=1)=>html=replace(html,a,b,n);
function section(a,b,newValue){let x=html.indexOf(a),y=html.indexOf(b,x);assert(x>=0&&y>x,'Section '+a);html=html.slice(0,x)+newValue+html.slice(y);}
section(' function redlineModelScroll(e){',' function redlineCenterSelectedModel(', " function redlineModelScroll(e){if(current!=='solo')return false;const track=e.target.closest?.('#rl45ModelTrack');if(!track)return false;clearTimeout(redlineScrollSettleTimer);redlineScrollSource='manual';redlineScrollGuardUntil=0;if(Math.abs(e.deltaX)>Math.abs(e.deltaY)){e.preventDefault();track.scrollTop+=e.deltaX;}return true;}\n");
h('const top=target.offsetTop-track.offsetTop-(track.clientHeight-target.clientHeight)/2;','const top=track.scrollTop+target.getBoundingClientRect().top-track.getBoundingClientRect().top-(track.clientHeight-target.clientHeight)/2;');
section("screens.addEventListener('pointerdown',e=>{","show('landing');}","screens.addEventListener('pointerdown',e=>{if(e.target.closest?.('#rl45ModelTrack')){clearTimeout(redlineScrollSettleTimer);redlineScrollSource='manual';redlineScrollGuardUntil=0;}},true);\n");
h("const v115ThumbKey='redline_v116_transparent_aircraft_v2';","const v115ThumbKey='redline_v159_preview_source_v1';");
h('SCROLL OR USE ↑ ↓ TO BROWSE','Scroll to browse · select with click or arrow keys');
h("const nav=[['home','Play',['landing','course','s4modes','loading','results']],['daily-menu','Daily',['daily']],['mp','Multiplayer',['multiplayer','lobby','spectate']],['career','Career',['career','passport']],['solo','Hangar',['solo']],['records','Records',['records','statistics']]];","const nav=[['home','Play',['landing','course','s4modes','loading','results','daily','multiplayer','lobby','spectate']],['career','Career',['career','passport']],['solo','Hangar',['solo']],['records','Records',['records','statistics']]];");
h('<div class="v111-boot-symbol">///</div>','');h('<div class="rl-boot-rule"></div>','');h('FLIGHT SYSTEMS / INITIALIZING','Preparing flight systems');
h('V157 · RACECRAFT EDITION','V159 · release candidate');
h('function show(screen){if(stage3HUD)',"let rl159LoadGeneration=0;\n function show(screen){if(current==='loading'&&screen!=='loading')rl159LoadGeneration++;if(stage3HUD)");
h("save();show('loading');v115Paint().then(()=>window.location.reload());return;","save();show('loading');const generation=++rl159LoadGeneration;v115Paint().then(()=>{if(current==='loading'&&generation===rl159LoadGeneration)window.location.reload();});return;");
let a=html.indexOf(' function launch(){'),b=html.indexOf(' function notify(',a);assert(a>=0&&b>a);let launch=html.slice(a,b);launch=replace(launch,"show('loading');\n  (async()=>","show('loading');const generation=++rl159LoadGeneration;const valid=()=>current==='loading'&&generation===rl159LoadGeneration;\n  (async()=>");launch=replace(launch,"if(current!=='loading')return;","if(!valid())return;",3);launch=replace(launch,"if(current==='loading')show('course');","if(valid())show('course');");html=html.slice(0,a)+launch+html.slice(b);
h('<div class="v111-load-mark"><span>///</span><span>REDLINE / FLIGHT SYSTEMS</span></div>','<div class="v111-load-mark"><span>REDLINE</span></div>');
h('LOADING CIRCUIT ASSETS · PLEASE KEEP THIS TAB OPEN','Preparing selected circuit and airframe');
h("'CAREER XP',REDLINE_S4.skillXP(),'Skill progression'","'CAREER XP',REDLINE_S4.skillXP(),'Local skill progression'");
h("'PASSPORT XP',REDLINE_PRODUCT.snapshot().xp,'Local profile'","'PASSPORT XP',REDLINE_PRODUCT.snapshot().xp,'Local profile (not ranked)'");
h("window.REDLINE_RELEASE='v158-flight';","window.REDLINE_RELEASE='v159-interface-candidate';",2);
h("window.REDLINE_UI_RELEASE=\"v136-iron-tide-flow\";","window.REDLINE_UI_RELEASE=\"v159-interface-candidate\";");
h('<script src="./performance.js"></script>','<script src="./performance.js"></script><script src="./metrics159.js"></script>');
h("current=screen;\n  if(screen!==","current=screen;window.REDLINE_METRICS159?.transition(screen,config.course,config.model);\n  if(screen!==");
h('<script src="./metrics159.js"></script>','<script src="./metrics159.js"></script><link rel="stylesheet" href="./intro159.css"><script src="./intro159.js" defer></script>');
h('deloreanGameRig.anchor.getWorldQuaternion(cam.quaternion);cam.updateMatrixWorld(true);','deloreanGameRig.anchor.getWorldQuaternion(cam.quaternion);cam.updateMatrixWorld(true);window.REDLINE_CABIN_RENDER159=Object.freeze({distance:cam.position.distanceTo(deloreanGameRig.anchor.getWorldPosition(new THREE.Vector3())),quaternionError:cam.quaternion.angleTo(deloreanGameRig.anchor.getWorldQuaternion(new THREE.Quaternion())),eye:deloreanGameRig.anchor.position.toArray(),near:cam.near,frame:performance.now()});');


// Faster solo-only Expert flight; retain Sport and Easy equations verbatim.
h("mode==='expert'?173+t*43:153+t*43","mode==='expert'?198+t*49:153+t*43");
h("mode==='expert'?82:72","mode==='expert'?94:72");
h("mode==='expert'?139+t*32:115+t*32","mode==='expert'?166+t*38:115+t*32");
h("turnAccelerationExpert:440","turnAccelerationExpert:575");
h("(mode==='easy'?318:mode==='sport'?362:440)","(mode==='easy'?318:mode==='sport'?362:575)");
h("(easy?180:sport?246:285)*dt","(easy?180:sport?246:340)*dt");
h("(easy?420:sport?365:420)*profile.brake","(easy?420:sport?365:485)*profile.brake");
h("const maxLateral=C.lateralAccel*(.72+agility*.28)*profile.lateral*dt;","const maxLateral=C.lateralAccel*(sport||easy?1:1.30)*(.72+agility*.28)*profile.lateral*dt;");
h("const grip=C.lateralGrip*(.80+stability*.40)","const grip=C.lateralGrip*(sport||easy?1:1.16)*(.80+stability*.40)");
h("const mechanicalRate=(easy?2.82:sport?3.08:3.34)","const mechanicalRate=(easy?2.82:sport?3.08:3.64)");
h("const mechanicalRate=(mode==='easy'?2.82:mode==='sport'?3.08:3.34)","const mechanicalRate=(mode==='easy'?2.82:mode==='sport'?3.08:3.64)");
// Limit expensive ultra refraction to an explicit paced update, with stable shader fallback.

h("const cap=Math.min(devicePixelRatio,qualityTier==='ultra'?1.4:qualityTier==='performance'?.68:.94);","const cap=Math.min(devicePixelRatio,qualityTier==='ultra'?1.15:qualityTier==='performance'?.68:.88);");
h("window.REDLINE_RELEASE='v159-interface-candidate';","window.REDLINE_RELEASE='v160-speed-performance-candidate';",2);
h("window.REDLINE_UI_RELEASE=\"v159-interface-candidate\";","window.REDLINE_UI_RELEASE=\"v160-speed-performance-candidate\";");

// v159 shell is independent of the maps; the exact v158 engine is kept in game.html.
h('<head><script src="./authority-config.js">','<head><script src="./session159.js"></script><script src="./authority-config.js">');
h("function readyUp(){ready=true;","function readyUp(){if(!window.REDLINE_SESSION159?.snapshot().authenticated&&!window.REDLINE_SESSION159?.snapshot().guest){if(!window.rl159ReadyPending){window.rl159ReadyPending=true;window.REDLINE_SESSION159.ready.then(s=>{if(s.authenticated||s.guest)readyUp();else location.replace('./'+location.search);});}return;}ready=true;");
h("document.body.classList.add('rl-menu');show('landing');REDLINE_ONLINE.resume()","document.body.classList.add('rl-menu');const target159=sessionStorage.getItem('redline159.target');sessionStorage.removeItem('redline159.target');show(window.REDLINE_SESSION159.snapshot().guest?'multiplayer':(['solo','course','daily','academy','settings','records','multiplayer'].includes(target159)?target159:'landing'));REDLINE_ONLINE.resume()");
h("function show(screen){if(current===","function show(screen){if(window.REDLINE_SESSION159?.snapshot().guest&&!['multiplayer','lobby','spectate','settings','controls','results','loading'].includes(screen)&&!(screen==='race'&&REDLINE_ONLINE.isRacing))screen='multiplayer';if(current===");
h("function launch(){if(!ready)","function launch(){if(window.REDLINE_SESSION159?.snapshot().guest&&!REDLINE_ONLINE.isRacing){go('multiplayer');return;}if(!ready)");
h("id:credentials.id,secret:credentials.secret,model,name,token,physicsRevision:153,release:156","id:credentials.id,secret:credentials.secret,model,name,token,physicsRevision:153,release:156,...(window.REDLINE_SESSION159?.token()?{accessToken:window.REDLINE_SESSION159.token()}:{})");
h("{...options,body:JSON.stringify(args),signal:ctl.signal}","{...options,headers:{...options.headers,...(window.REDLINE_SESSION159?.token()?{Authorization:'Bearer '+window.REDLINE_SESSION159.token()}:{})},body:JSON.stringify(args),signal:ctl.signal}");
h("const nav=[['home','Play'","const nav=window.REDLINE_SESSION159?.snapshot().guest?[['mp','Multiplayer',['multiplayer','lobby','spectate']]]:[['home','Play'");
h('<script src="./intro159.js" defer></script>','');
h('</nav><button class="r157-pilot"','</nav><a href="./" onclick="sessionStorage.setItem(\'redline159.internal\',\'1\')" class="v111-icon-btn" aria-label="Account and flight deck">↗</a><button class="r157-pilot"');
h('<head><script src="./session159.js"></script>','<head><script src="./session159.js"></script><script>window.REDLINE_SESSION159.subscribe(s=>{if(s.status===\'signedout\'&&window.rl159ReadyPending)location.replace(\'./\'+location.search);});</script>');
// Verify unchanged Sport simulation and quantify Expert handling against v158.
function physics160(h){const m=[...h.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].find(m=>m[2].includes('function rawEnvelope(')&&m[2].includes('function integrateStep('));assert(m);const ctx={};vm.createContext(ctx);vm.runInContext(m[2],ctx);return {F:ctx.REDLINE_FLIGHT,A:ctx.REDLINE_AIRFRAMES};}
const before160=physics160(fs.readFileSync(path.join(base,'index.html'),'utf8')),after160=physics160(html);
for(const id of Object.keys(after160.A.all)){const a=before160.A.stats(id,'expert',80,75),b=after160.A.stats(id,'expert',80,75);assert(b.cruise>a.cruise&&b.boostSpeed>a.boostSpeed&&b.acceleration>a.acceleration);const sport=after160.F.raceSettings('grand',id),p=before160.F.createFlight(),q=after160.F.createFlight();for(let i=0;i<900;i++){const inp={throttle:i<720?1:0,boost:i>=180&&i<350,steer:i>=400&&i<500?.3:0,brake:i>=720,lift:0,pitch:0};before160.F.stepFlight(p,inp,sport,1/60);after160.F.stepFlight(q,inp,sport,1/60);assert.equal(JSON.stringify(p),JSON.stringify(q),'Sport changed');}console.log('V160_SPEED',id,JSON.stringify({old:a,new:b}));}
write('game.html',html);
for(const n of ['session159.js','shell159.css','shell159.js','kestrel159.js'])write(n,fs.readFileSync(path.join(__dirname,n),'utf8'));
write('index.html',fs.readFileSync(path.join(__dirname,'shell159.html'),'utf8'));
// Ensure exact deferred aircraft assets are packaged, rather than failing at runtime.
for(const p of ['scripts/19c_copper_wraith_glb.js','scripts/19e_spirit_nocturne_glb.js']){assert(fs.existsSync(path.join(root,p)),p);fs.mkdirSync(path.dirname(path.join(out,p)),{recursive:true});fs.copyFileSync(path.join(root,p),path.join(out,p));}
// Extract original model and renderer from exact source, no replacement asset.
const three=html.match(/<script data-redline-three="r187">([\s\S]*?)<\/script>/);
assert(three,'Three renderer missing');write('three159.js',three[1]);
const decStart=html.indexOf('/* V124: lossless binary transport'),decEnd=html.indexOf('})(globalThis);',decStart);
assert(decStart>=0&&decEnd>decStart);const ctx={};vm.runInNewContext(html.slice(decStart,decEnd+'})(globalThis);'.length),ctx);
const packed=html.match(/const GLB_B64=("[^"]+");/);assert(packed,'Kestrel source missing');
let glb=Buffer.from(ctx.REDLINE_V124_ASSETS.decode(JSON.parse(packed[1])));if(glb.readUInt16LE(0)===0x8b1f)glb=require('node:zlib').gunzipSync(glb);assert.equal(glb.readUInt32LE(0),0x46546c67);assert.equal(glb.readUInt32LE(8),glb.length);
fs.mkdirSync(path.join(out,'assets/vehicles'),{recursive:true});fs.writeFileSync(path.join(out,'assets/vehicles/kestrel159.glb'),glb);
const parseStart=html.indexOf('async function parseGLB(T, url) {'),parseEnd=html.indexOf('\n}',parseStart);assert(parseStart>=0&&parseEnd>parseStart);write('glb159.js',html.slice(parseStart,parseEnd+2)+'\nwindow.parseGLB159=parseGLB;');
for(const n of ['session159.js','shell159.js','kestrel159.js','glb159.js'])new vm.Script(read(n),{filename:n});

for(const n of ['intro159.js','intro159.css'])write(n,fs.readFileSync(path.join(__dirname,n),'utf8'));
let d=read('delorean_runtime.js');
d=replace(d,"anchor.name='DMC12_DRIVER_EYE';anchor.position.set(-.43,1.34,.32)","anchor.name='DMC12_CENTER_EYE';anchor.position.set(0,1.38,.32)");
d=replace(d,"anchor.rotation.x=-.14","anchor.rotation.x=0");
d=replace(d,"-.43,1.265,-.367","0,1.25,-.305");
write('delorean_runtime.js',d);
let c=read('flight158.css');c=c.slice(0,c.indexOf('/* Higher specificity'));
c=c.replaceAll('body.rl-play:not(.rl-cockpit)','body.rl-play.rl-play').replaceAll('top-right','bottom-left').replace('left:auto!important;right:clamp(12px,2vw,32px)!important;top:clamp(58px,8vh,80px)!important;bottom:auto!important','left:clamp(12px,2vw,32px)!important;right:auto!important;top:auto!important;bottom:clamp(12px,2vh,24px)!important').replace('top:56px!important;right:10px!important','top:auto!important;bottom:10px!important;left:10px!important;right:auto!important').replace('#rl68Telemetry,#rlSpeedBox','#rl68Telemetry').replace('background:#08090bdc;padding:3px 13px;','background:transparent;padding:3px 13px;').replace('background:#0c0d10ad;','background:transparent;');
c+='\n'+fs.readFileSync(path.join(__dirname,'race159.css'),'utf8');write('flight158.css',c);
let perf=read('performance.js');perf=replace(perf,'p95Ms:count?a[Math.floor((count-1)*.95)]:null,slowFrames','p95Ms:count?a[Math.floor((count-1)*.95)]:null,p99Ms:count?a[Math.floor((count-1)*.99)]:null,slowFrames');// Faster downward quality response; gradual recovery avoids render-target thrashing.
perf=replace(perf,'if(bad>=12&&now-lastChange>=850)','if(bad>=5&&now-lastChange>=450)');
perf=replace(perf,'ratio=Math.max(.50,ratio*.84)','ratio=Math.max(.50,ratio*.82)');
perf=replace(perf,'good>=180&&now-lastChange>=3500','good>=240&&now-lastChange>=5000');
perf=replace(perf,"shadowMs:110,mirrorMs:165,radarMs:66","shadowMs:150,mirrorMs:200,radarMs:66");
perf=replace(perf,"shadowMs:220,mirrorMs:250,radarMs:100","shadowMs:300,mirrorMs:330,radarMs:100");
write('performance.js',perf);
write('metrics159.js',fs.readFileSync(path.join(__dirname,'metrics159.js'),'utf8'));
write('FROST_VEIN_RELEASE.txt','REDLINE v160 speed and performance candidate. Network release 156, physics revision 153. Not approved for production until HANDOFF acceptance gates pass.\n');
for(const [i,m] of [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].entries()){if(!m[1].includes('src=')&&!m[1].includes('application/json')&&!m[1].includes('type="module"')&&m[2].trim())new vm.Script(m[2],{filename:'inline-'+i});}
for(const n of ['delorean_runtime.js','performance.js','metrics159.js'])new vm.Script(read(n),{filename:n});
require('./upgrade161.cjs')(out);
require('./upgrade162.cjs')(out);
require('./upgrade163.cjs')(out);
require('./upgrade164.cjs')(out);
require('./upgrade165.cjs')(out);
require('./upgrade166.cjs')(out);
require('./upgrade167.cjs')(out);
require('./upgrade168.cjs')(out);
require('./upgrade169.cjs')(out);
require('./upgrade170.cjs')(out);
require('./upgrade172.cjs')(out);
require('./upgrade176.cjs')(out);
require('./upgrade179.cjs')(out);
require('./upgrade180.cjs')(out);
require('./upgrade181.cjs')(out);
require('./upgrade182.cjs')(out);
require('./upgrade183.cjs')(out);
require('./upgrade184.cjs')(out);
require('./upgrade185.cjs')(out);
require('./upgrade186.cjs')(out);
require('./upgrade187.cjs')(out);
require('./upgrade188.cjs')(out);
require('./upgrade189.cjs')(out);
require('./upgrade190.cjs')(out);
require('./upgrade191.cjs')(out);
require('./upgrade192.cjs')(out);
require('./upgrade193.cjs')(out);
require('./upgrade194.cjs')(out);
require('./upgrade195.cjs')(out);
require('./upgrade196.cjs')(out);
require('./upgrade197.cjs')(out);
require('./upgrade198.cjs')(out);
require('./upgrade199.cjs')(out);
require('./upgrade200.cjs')(out);
require('./upgrade201.cjs')(out);
require('./upgrade202.cjs')(out);
require('./upgrade203.cjs')(out);
require('./upgrade204.cjs')(out);
require('./upgrade205.cjs')(out);
require('./upgrade206.cjs')(out);
require('./upgrade207.cjs')(out);
require('./upgrade208.cjs')(out);
require('./upgrade209.cjs')(out);
require('./upgrade210.cjs')(out);
require('./upgrade211.cjs')(out);
require('./upgrade214.cjs')(out);
require('./upgrade215.cjs')(out);
require('./upgrade217.cjs')(out);
require('./upgrade218.cjs')(out);
require('./upgrade219.cjs')(out);
require('./upgrade220.cjs')(out);
require('./upgrade221.cjs')(out);
require('./upgrade222.cjs')(out);
require('./upgrade223.cjs')(out);
require('./upgrade224.cjs')(out);
require('./upgrade225.cjs')(out);
require('./upgrade226.cjs')(out);
require('./upgrade227.cjs')(out);
require('./upgrade228.cjs')(out);
require('./upgrade229.cjs')(out);
require('./upgrade230.cjs')(out);
require('./upgrade231.cjs')(out);
require('./upgrade235.cjs')(out);
require('./upgrade242.cjs')(out);
require('./upgrade248.cjs')(out);
require('./upgrade249.cjs')(out);
require('./upgrade255.cjs')(out);
require('./upgrade260.cjs')(out);
require('./upgrade261.cjs')(out);
require('./upgrade262.cjs')(out);
require('./upgrade263.cjs')(out);
require('./upgrade264.cjs')(out);
require('./upgrade266-mobile.cjs')(out);
require('./upgrade267-mobile.cjs')(out);
require('./upgrade268-mobile.cjs')(out);
require('./test268-touch.cjs');
require('./upgrade269.cjs')(out);
require('./upgrade270.cjs')(out);
require('./upgrade271-ui.cjs')(out);
require('./upgrade272-ui.cjs')(out);
require('./upgrade273-ui.cjs')(out);
require('./upgrade274-ui.cjs')(out);
require('./upgrade277.cjs')(out);
require('./upgrade278.cjs')(out);
require('./upgrade279.cjs')(out);
require('./upgrade280-terrain.cjs')(out);
require('./upgrade280-transitions.cjs')(out);
require('./upgrade280-menus.cjs')(out);
require('./upgrade280-hud.cjs')(out);
require('./upgrade280-payload.cjs')(out);
require('./upgrade281-handoff.cjs')(out);
require('./upgrade281-hud.cjs')(out);
require('./upgrade281-glass.cjs')(out);
require('./upgrade283-solo.cjs')(out);
require('./upgrade283-online.cjs')(out);
require('./upgrade283-deck.cjs')(out);
require('./upgrade287-continuity.cjs')(out);
require('./upgrade288-minimal.cjs')(out);
require('./upgrade289-frame-pacing.cjs')(out);
require('./upgrade290-entry.cjs')(out);
require("./upgrade290-lasers.cjs")(out);
require("./upgrade291-arrival.cjs")(out);
require("./upgrade293-entry.cjs")(out);
require("./upgrade293-leave-race.cjs")(out);
require("./upgrade294-flight-motion.cjs")(out);
require("./upgrade294-boost-motion.cjs")(out);

const release281='v295-frost-frame-budget';
{
 const game280=read('game.html'), engine280=game280.match(/assets\/engine163\/[0-9a-f]{24}\.js/)?.[0];
 assert(engine280,'V280 generated engine');const prior280=read(engine280);
 const tag280="window.REDLINE_RELEASE='v279-mastery-performance';";
 const next280=replace(prior280,tag280,"window.REDLINE_RELEASE='"+release281+"';");
 new vm.Script(next280);const file280='assets/engine163/'+crypto.createHash('sha256').update(next280).digest('hex').slice(0,24)+'.js';
 write(file280,next280);write('game.html',replace(game280,engine280,file280));fs.unlinkSync(path.join(out,engine280));
}
write('FROST_VEIN_RELEASE.txt','REDLINE v295 flight motion: faster rival collision probes, afterburner and checkpoint echo, and a Frost Vein frame budget. Network release 156, physics revision 153. Not approved until acceptance checks pass.\n');
const manifest={release:release281,networkRelease:156,physicsRevision:153,files:{}};
function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory())walk(p);else if(e.name!=='FROST_VEIN_MANIFEST.json'){const bytes=fs.readFileSync(p);manifest.files[path.relative(out,p).split(path.sep).join('/')]={bytes:bytes.length,sha256:crypto.createHash('sha256').update(bytes).digest('hex')};}}}walk(out);
write('FROST_VEIN_MANIFEST.json',JSON.stringify(manifest,null,2));
console.log('REDLINE_V159_CANDIDATE_BUILD_PASS files='+Object.keys(manifest.files).length);

console.log('V265_INTEGRITY_PASS',JSON.stringify(require('./qualify265.cjs')(out)));
