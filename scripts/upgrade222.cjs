'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=function(out){
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
 const edit=(s,a,b)=>{assert.equal(s.split(a).length-1,1,'v222 anchor '+a.slice(0,100));return s.replace(a,()=>b)};
 let h=read('game.html'),old=h.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0],s=read(old);
 s=edit(s,"b.label=b.index<3?b.ai154.profile.name:['ATLAS','ECHO','ROOK','ORION'][b.index-3]||b.ai154.profile.name;","b.label=['PHANTOM','VIPER','NOVA','ATLAS','ECHO','ROOK','ORION'][b.index]||('RIVAL '+(b.index+1));");
 // Resume with a fresh sampling window so menu/pause idle time cannot degrade the race.
 s=edit(s,"if(mode!=='run'&&mode!=='count'){if(wasRace152&&mode!=='pause'){perf152.reset();wasRace152=false;}return;}","if(mode!=='run'&&mode!=='count'){if(wasRace152&&mode!=='pause'){perf152.reset();wasRace152=false;}else if(wasRace152&&mode==='pause')perf152.suspend();return;}");
 s=edit(s,"if(q.change&&Math.abs(Rn.getPixelRatio()-q.ratio)>.035)","if(q.change&&Math.abs(Rn.getPixelRatio()-q.ratio)>.005)");
 // Reset the budget only at true race resets; freeze the measurement window on pause/background.
 s=edit(s,"function reset(){localEnvironment156=null;","function reset(){window.REDLINE_PERF_RESET222?.();localEnvironment156=null;");
 s=edit(s,"window.REDLINE_QUALITY_BUDGET=()=>REDLINE_PERF152.budgets(perf152.level);","window.REDLINE_QUALITY_BUDGET=()=>REDLINE_PERF152.budgets(perf152.level);window.REDLINE_PERF_RESET222=()=>{perf152.reset();wasRace152=false;lastPerf152=-Infinity;};");
 s=edit(s,"if(document.hidden&&!REDLINE_SHARED_WORLD.racing){REDLINE_SIM_CLOCK.reset();requestAnimationFrame(loop);return;}","if(document.hidden&&!REDLINE_SHARED_WORLD.racing){REDLINE_SIM_CLOCK.reset();if(wasRace152)perf152.suspend();requestAnimationFrame(loop);return;}");
 s=edit(s,"if(inMenu){\n   if(redlineUI.current==='results')r214FinishFrame(dt);","if(inMenu){\n   if(wasRace152){if(mode==='pause')perf152.suspend();else window.REDLINE_PERF_RESET222();}\n   if(redlineUI.current==='results')r214FinishFrame(dt);");
 const next='assets/engine163/'+crypto.createHash('sha256').update(s).digest('hex').slice(0,24)+'.js';
 new vm.Script(s);write(next,s);fs.unlinkSync(path.join(out,old));write('game.html',h.replace(old,next));
 const perf=fs.readFileSync(path.join(__dirname,'runtime222-performance.js'),'utf8');new vm.Script(perf);write('performance.js',perf);
 console.log('V222_TAIL_LATENCY_AND_RIVAL_IDENTITY_PASS');
};
