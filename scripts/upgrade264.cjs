'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=out=>{
const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s),edit=(s,a,b)=>{assert.equal(s.split(a).length-1,1,'v264 anchor '+a.slice(0,100));return s.replace(a,()=>b)};
let h=read('game.html'),old=h.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0],s=read(old);
const css='#r263Recovery{box-sizing:border-box;padding:max(16px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) max(16px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left))}#r263Recovery section{max-height:calc(100dvh - 40px);overflow:auto;overscroll-behavior:contain}#r263Recovery textarea{max-height:32dvh}@media(max-height:430px){#r263Recovery{align-items:start}#r263Recovery section{padding:15px;max-height:calc(100dvh - 32px)}#r263Recovery h2{font-size:21px;margin:10px 0 8px}#r263Recovery .r263-actions{margin-top:12px}#r263Recovery .r263-copy{margin-top:6px}}';
h=edit(h,'</head>','<style id="r264-css">'+css+'</style></head>');
h=edit(h,'const RELEASE=263,LOAD_LIMIT=45000','const RELEASE=265,LOAD_LIMIT=45000');h=edit(h,'<small>V263</small>','<small>V265</small>');
// Use the actual authority object rather than a nonexistent window property.
s=edit(s,'let v132ContextLost=false,r263WasRunning=false,r263PriorMode="run";','let v132ContextLost=false,r263WasRunning=false,r263PriorMode="run";function r264Online(){try{return !!REDLINE_SHARED_WORLD.racing||!!REDLINE_ONLINE.isRacing}catch{return false}}function r264Blocked(){return v132ContextLost||!!document.querySelector("#r263Recovery:not([hidden])")}');
assert.equal(s.split('!!window.REDLINE_SHARED_WORLD?.racing').length-1,3);s=s.replaceAll('!!window.REDLINE_SHARED_WORLD?.racing','r264Online()');
s=edit(s,"e.preventDefault();v132ContextLost=true;try{redlineClearHeldInput();","e.preventDefault();if(v132ContextLost)return;v132ContextLost=true;try{redlineClearHeldInput();");
s=edit(s,"r263PriorMode=mode;r263WasRunning=mode==='run'||mode==='count';","try{r263PriorMode=mode;r263WasRunning=mode==='run'||mode==='count';}catch{r263WasRunning=false;}");
s=edit(s,"if(r263WasRunning&&!online)mode='pause';","if(r263WasRunning&&!online)mode='pause';");
s=edit(s,"window.REDLINE_BOOT_PHASE='context-restored';v132ContextLost=false;","if(!v132ContextLost)return;window.REDLINE_BOOT_PHASE='context-restored';v132ContextLost=false;");
s=edit(s,"if(held||mode!=='run'||document.hidden||!document.hasFocus())Object.assign(cmd,","if(held||r264Blocked()||mode!=='run'||document.hidden||!document.hasFocus())Object.assign(cmd,");
s=edit(s,"function queueAbility(kind){if(['fire'","function queueAbility(kind){if(r264Blocked())return;if(['fire'");
s=edit(s,"function fire(){if(REDLINE_SHARED_WORLD.racing)","function fire(){if(r264Blocked())return;if(REDLINE_SHARED_WORLD.racing)");
s=edit(s,"if(REDLINE_BINDINGS.isCapturing())return;\n if(window.REDLINE_GUIDE","if(r264Blocked()||REDLINE_BINDINGS.isCapturing())return;\n if(window.REDLINE_GUIDE");
s=edit(s,"function redlineClearHeldInput(){for(const key of Object.keys(K))K[key]=false;REDLINE_MOVE.clear();REDLINE_MOUSE_ALT.reset();}","function redlineClearHeldInput(){for(const key of Object.keys(K))K[key]=false;REDLINE_MOVE.clear();REDLINE_MOUSE_ALT.reset();window.REDLINE_MOBILE_CONTROLS?.reset?.();}");
s=edit(s,"addEventListener('blur',redlineClearHeldInput);","addEventListener('blur',redlineClearHeldInput);addEventListener('pagehide',redlineClearHeldInput);document.addEventListener('pointercancel',redlineClearHeldInput,true);");
s=edit(s,"window.REDLINE_RECOVERY_STATUS263=()=>r263Recovery.snapshot();","window.REDLINE_RECOVERY_STATUS263=()=>r263Recovery.snapshot();window.REDLINE_COMPAT264=()=>({blocked:r264Blocked(),online:r264Online(),contextLost:v132ContextLost,viewport:[innerWidth,innerHeight]});");
// Cancel a pending launch when graphics are unavailable at its final transition.
s=edit(s,"const valid=()=>current==='loading'&&generation===rl159LoadGeneration;","const valid=()=>current==='loading'&&generation===rl159LoadGeneration;");
s=edit(s,"await v115Paint();if(!valid())return;\n   startEngineAudio();mode='count';","await v115Paint();if(!valid())return;if(v132ContextLost){show('course');r263Recovery.open('graphics');return;}\n   startEngineAudio();mode='count';");
new vm.Script(s);const next='assets/engine163/'+crypto.createHash('sha256').update(s).digest('hex').slice(0,24)+'.js';write(next,s);fs.unlinkSync(path.join(out,old));write('game.html',h.replace(old,next));console.log('V264_COMPATIBILITY_BUILD_PASS');
};
