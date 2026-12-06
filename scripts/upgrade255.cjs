'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=function(out){
const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
const edit=(s,a,b)=>{assert.equal(s.split(a).length-1,1,'v255 anchor '+a.slice(0,90));return s.replace(a,()=>b)};
let h=read('game.html'),old=h.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0],s=read(old);
// V250: one-time material treatment, preserving textures, transparencies and authored paint.
h=edit(h,'m.roughness=clamp(m.roughness,.19,.94);m.envMapIntensity=clamp((m.envMapIntensity||1)*1.12,.4,1.65);stats.materials++;','const name=(m.name||o.name||"").toLowerCase();if(/rubber|tire|fabric|leather|seat|carbon/.test(name)){m.roughness=clamp(m.roughness,.48,.96);m.envMapIntensity=clamp(m.envMapIntensity??1,.35,.85);}else if(/paint|armor|body|hull|panel|alloy|steel|chrome|metal/.test(name)){m.roughness=clamp(m.roughness,.22,.72);m.envMapIntensity=clamp((m.envMapIntensity??1)*1.15,.6,1.55);}else{m.roughness=clamp(m.roughness,.19,.94);m.envMapIntensity=clamp(m.envMapIntensity??1,.4,1.5);}stats.materials++;');
// Apply the one-time treatment when late-loaded craft arrive, not merely at initial boot.
s=edit(s,'rig.wrapper=wrapper;rig.setFPV(false);R192_RIGS.set(id,rig);','rig.wrapper=wrapper;rig.setFPV(false);REDLINE_V103_VISUALS.polishMaterials(THREE,rig.root);R192_RIGS.set(id,rig);');
s=edit(s,'deloreanGameArt=deloreanGameRig.root;dr.add(deloreanGameArt);','deloreanGameArt=deloreanGameRig.root;REDLINE_V103_VISUALS.polishMaterials(THREE,deloreanGameArt);dr.add(deloreanGameArt);');
// V251: adjust existing instrumentation, no extra central overlays or new HUD content.
const css='body.rl-play #v111TimingStack #rlGameTop{background:rgba(10,13,17,.89)!important;border:1px solid #ffffff26!important;border-left:3px solid #e83b43!important;border-radius:3px!important;box-shadow:none!important}body.rl-play #rlPosition,body.rl-play #rlRaceTime,body.rl-play #rlSpeedValue{font-variant-numeric:tabular-nums!important}body.rl-play #rlSpeedBox{background:rgba(10,13,17,.90)!important;border:1px solid #ffffff26!important;border-left:3px solid #e83b43!important;box-shadow:none!important;border-radius:3px!important}body.rl-play #rlBoostLinear .rl-linear-rail{background:#ffffff26!important;height:7px!important;border-radius:1px!important}body.rl-play #rlBoostLinearFill{background:#ef4444!important}body.rl-play #rlFpBoostFill{background:#ef4444!important}body.rl-play #r229Threat{border-radius:2px!important;box-shadow:none!important}body.rl-play #rlPositions{font-variant-numeric:tabular-nums!important}body.rl-play #rl61CockpitReadout{font-variant-numeric:tabular-nums!important}@media(max-height:480px){body.rl-play #r229Threat{top:27%!important;right:10px!important;max-width:35vw!important;font-size:10px!important}}';
h=edit(h,'</head>','<style id="redline251-hud">'+css+'</style></head>');
// V252: remove stochastic per-frame boost shimmer, use bounded time-continuous motion and reduced-motion settings.
s=edit(s,'m.material.opacity=.22+.34*hash(i,970)+Math.random()*.12;\n   m.scale.z=m.userData.trailLength*(.86+Math.random()*.65);m.position.z=11+(i%4)*4+Math.random()*4;','const strength=cl((redlineUI.config.effectIntensity??70)/100,0,1),phase=time*19+i*2.399963;const motion=redlineUI.config.reducedMotion?.15:1; m.material.opacity=(.16+.29*hash(i,970)+.06*Math.sin(phase)*motion)*strength;\n   m.scale.z=m.userData.trailLength*(1.02+.18*Math.sin(phase)*motion);m.position.z=11+(i%4)*4+1.2*Math.sin(phase*.65)*motion;');
s=edit(s,'BOOST_PULSE.material.opacity=.76*(1-pulseAge/.34);','BOOST_PULSE.material.opacity=(redlineUI.config.reducedMotion?.16:.48)*cl((redlineUI.config.effectIntensity??70)/100,0,1)*(1-pulseAge/.34);');
s=edit(s,'f.om.opacity=boost?.76:.48;f.cm.opacity=boost?.96:.65;','f.om.opacity=boost?.65:.42;f.cm.opacity=boost?.90:.62;');
// V253: all nine airframes get unique RPM and harmonic characteristics, plus a smooth power response.
h=edit(h,'const PROFILES={kestrel:[88,2.04,.52,850],blade:[62,1.49,.74,640],copper:[115,2.72,.42,1300],spirit:[48,1.83,.85,510],delorean:[74,2.31,.62,740]};','const PROFILES={kestrel:[88,2.04,.52,850],blade:[62,1.49,.74,640],copper:[115,2.72,.42,1300],spirit:[48,1.83,.85,510],delorean:[74,2.31,.62,740],podracer:[54,2.92,.64,980],apex:[146,1.51,.34,1700],batmobile:[42,2.16,.84,680],skycar:[102,2.43,.47,1160]};');
h=edit(h,'const lastFX=new Map();','const lastFX=new Map();let power=0,activeModel="kestrel",lastPan=0;');
h=edit(h,'const rpm=base*(1+v*.84+b*.29+turn*.06);','activeModel=PROFILES[s.model]?s.model:"kestrel";power+=(clamp(Number(s.power)||0,0,1)-power)*.22;const rpm=base*(1+v*.74+b*.27+turn*.05+power*.18);');
h=edit(h,'set(turbine.g.gain,on*(.010+v*.017+b*.033));','set(turbine.g.gain,on*(.009+v*.015+b*.028+power*.008));');
s=edit(s,'model:redlineUI?.config?.model,turn:st.roll,rivalNear:','model:redlineUI?.config?.model,power:cl(lastVectorCommand?.drive??lastVectorCommand?.throttle??0,0,1),turn:st.roll,rivalNear:');
// V254: smooth spatial cueing, distance attenuation and cockpit acoustics without new audio buffers.
h=edit(h,'const proximity=clamp(Number(s.rivalNear)||0,0,1);set(rival.g.gain,on*proximity*.026,.1);','const proximity=clamp(Number(s.rivalNear)||0,0,1);set(rival.g.gain,on*proximity*proximity*.034,.12);');
h=edit(h,'if(rival.p)set(rival.p.pan,clamp(Number(s.rivalPan)||0,-1,1),.1);','lastPan=clamp(Number(s.rivalPan)||0,-1,1);if(rival.p)set(rival.p.pan,lastPan,.12);');
h=edit(h,'profiles:Object.keys(PROFILES)','profiles:Object.keys(PROFILES),activeModel,power,lastPan');
let score=read('score.js');
score=edit(score,'let current=null,desired=','let intensitySmooth=0,lastIntensityTime=null;let current=null,desired=');
score=edit(score,'const layer=current?.sources.find(x=>x.type===\'layer\');if(layer)param(layer.gain.gain,race?intensity*.82:0,.40);','const delta=lastIntensityTime===null?0:clamp(now-lastIntensityTime,0,.25);lastIntensityTime=now;intensitySmooth+=(intensity-intensitySmooth)*(1-Math.exp(-delta/(intensity>intensitySmooth?.30:1.25)));const layer=current?.sources.find(x=>x.type===\'layer\');if(layer)param(layer.gain.gain,race?intensitySmooth*.78:0,.25);');
score=edit(score,'adaptive:true,original:true','adaptive:true,original:true,intensity:intensitySmooth');
new vm.Script(score);write('score.js',score);
// Expose release diagnostics without changing the protocol or physics.
s=edit(s,'window.REDLINE_LIGHTING249=()=>','window.REDLINE_REMMASTER255={release:255,materials:true,hud:true,boost:true,audio:true,spatial:true};window.REDLINE_LIGHTING249=()=>');
new vm.Script(s);const next='assets/engine163/'+crypto.createHash('sha256').update(s).digest('hex').slice(0,24)+'.js';write(next,s);fs.unlinkSync(path.join(out,old));write('game.html',h.replace(old,next));
console.log('V255_VISUAL_AUDIO_BUILD_PASS');
};
