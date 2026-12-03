'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=function(out){
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
 const edit=(s,a,b)=>{assert.equal(s.split(a).length-1,1,'v210 anchor '+a.slice(0,110));return s.replace(a,()=>b)};
 let r=read('rivals154.js');
 r=edit(r,"elite:{pace:1,grip:1,delay:5,error:.4},adaptive:{pace:.78,grip:.78,delay:8,error:1}","elite:{pace:1,grip:1,delay:5,error:.10},adaptive:{pace:.88,grip:.90,delay:6,error:.65}");
 r=edit(r,"club:['atlas','viper','rook'],elite:['phantom','viper','nova'],adaptive:['rook','atlas','nova']","club:['atlas','viper','nova'],elite:['phantom','viper','nova'],adaptive:['atlas','viper','nova']");
 r=edit(r,"const q=s.plan,skill=clamp(L.grip*P.grip+s.adapt*.5,.25,1),pace=clamp(L.pace*P.pace+s.adapt,.42,1);","const q=s.plan,elite=s.level==='elite',skill=clamp(L.grip*(elite?Math.max(.96,P.grip):P.grip)+s.adapt*.5,.25,1),pace=clamp(L.pace*(elite?Math.max(.99,P.pace):P.pace)+s.adapt,.42,1);");
 r=edit(r,"if(tr.lead&&tr.lead.along<60&&q.mode!=='OVERTAKE')desired=Math.min(desired,Math.max(18,tr.lead.speed+(tr.lead.along-18)*.8));if(q.blocked||tr.threat>.82)desired=Math.min(desired,Math.max(q.blocked?24:12,ctx.speed*.6));","const passing=elite&&q.mode==='OVERTAKE'&&Math.abs(q.lane)>Math.max(5,ctx.radius*1.2);const danger=passing&&tr.lead?.along>ctx.radius*3?tr.threat*.40:tr.threat;if(tr.lead&&tr.lead.along<60&&!passing&&q.mode!=='OVERTAKE')desired=Math.min(desired,Math.max(18,tr.lead.speed+(tr.lead.along-18)*.8));if(q.blocked||danger>.82)desired=Math.min(desired,Math.max(q.blocked?24:12,ctx.speed*.6));");
 r=edit(r,"if(t<s.missUntil)desired*=.78;","if(t<s.missUntil)desired*=elite?.94:.78;");
 r=edit(r,"tr.threat<.25&&!q.hazard","danger<(elite?.42:.25)&&!q.hazard");
 r=edit(r,"if(s.boost){if(!canBoost||ctx.energy<P.reserve*.45)s.boost=false;}else if(canBoost&&ctx.energy>Math.max(.52,P.reserve+.18)&&t>120)s.boost=true;","if(s.boost){if(!canBoost||ctx.energy<(elite?.08:P.reserve*.45))s.boost=false;}else if(canBoost&&ctx.energy>(elite?.26:Math.max(.52,P.reserve+.18))&&t>(elite?60:120))s.boost=true;");
 new vm.Script(r);write('rivals154.js',r);
 let h=read('game.html'),old=h.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0],s=read(old);
 // Migrate the old implicit club default once; preserve explicit cadet/adaptive/elite and future selections.
 const oldKey="localStorage.getItem('redline_rival_difficulty154')";
 const newKey="(localStorage.getItem('redline_rival_difficulty210')||((localStorage.getItem('redline_rival_difficulty154')||'club')==='club'?'elite':localStorage.getItem('redline_rival_difficulty154')))";
 function ui(v){v=v.replaceAll(oldKey,newKey).replaceAll("window.REDLINE_RIVAL_LEVEL154||'club'","window.REDLINE_RIVAL_LEVEL154||'elite'").replaceAll("localStorage.setItem('redline_rival_difficulty154',e.target.value)","localStorage.setItem('redline_rival_difficulty154',e.target.value);localStorage.setItem('redline_rival_difficulty210',e.target.value)");return v}
 s=ui(s);
 let home=ui(read('home169.js'));new vm.Script(home);write('home169.js',home);
 // Elite uses consistent low-deviation lines, rather than random vertical excursions and wide lateral routes.
 s=edit(s,"if(initial)b.baseLane=(b.index-1)*9+b.laneBias*.25;","if(initial)b.baseLane=(b.index-1)*9+b.laneBias*.25;\n if(rivalLevel154()==='elite'){b.lineStyle=[.70,.85,.95][b.index%3];b.laneAmp=2;b.laneBias=0;b.routeChoices=[0,0,0,0,0,0];b.ironwallRoute='low';b.rimRoute='low';b.baseLane=(b.index-1)*3;}");
 s=edit(s,"p.y+=rim*(b.rimRoute==='high'?26:-11);","const elite210=b.ai154.level==='elite';p.y+=rim*(elite210?0:b.rimRoute==='high'?26:-11);");
 s=edit(s,"p.y+=low*(b.index===0?-13:(b.index===2?18:5));","p.y+=low*(elite210?0:b.index===0?-13:(b.index===2?18:5));");
 s=edit(s,"p.y+=iron*(b.ironwallRoute==='high'?62:-29);","p.y+=iron*(elite210?0:b.ironwallRoute==='high'?62:-29);");
 s=edit(s,"p.y=Math.max(p.y+3.5*Math.sin(t*Math.PI*4+b.index+b.lanePhase*.25),gh(p.x,p.z)+23);","p.y=Math.max(p.y+(elite210?0:3.5*Math.sin(t*Math.PI*4+b.index+b.lanePhase*.25)),gh(p.x,p.z)+23);");
 // Approach checkpoint planes early and target a small central lane. Do not reverse merely because current lateral error is large.
 s=edit(s,"if(progress-b.progress>.021&&rel.length()>145)return null;","const elite210=b.ai154?.level==='elite';if(progress-b.progress>(elite210?.027:.021)&&rel.length()>(elite210?185:145))return null;");
 s=edit(s,"const lane=gateInfo.dam?(b.index-1)*4:cl((b.aiDecision154?.lane||0)+(b.index-1)*3,-radius*.26,radius*.26),transverse=rel.clone().addScaledVector(normal,-signed).length();","const lane=gateInfo.dam?(b.index-1)*4:elite210?cl((b.index-1)*3,-radius*.12,radius*.12):cl((b.aiDecision154?.lane||0)+(b.index-1)*3,-radius*.26,radius*.26),transverse=rel.clone().addScaledVector(normal,-signed).length();");
 s=edit(s,"if(signed>=0||transverse>radius*.70&&signed> -18)b.s2Returning=true;","if(signed>=0||(!elite210&&transverse>radius*.70&&signed> -18))b.s2Returning=true;");
 s=edit(s,"const depth=b.s2Returning?(gateInfo.dam?-52:-36):34,travel=b.velocity*dt;","const depth=b.s2Returning?(gateInfo.dam?-52:-36):(elite210?18:34),travel=b.velocity*dt;");
 s=edit(s,"const lanes=[lane,0,-radius*.20,radius*.20,-radius*.38,radius*.38],alts=gateInfo.dam?[0]:[0,8,-8,14,-14];","const lanes=[lane,0,-radius*.20,radius*.20,-radius*.38,radius*.38],alts=gateInfo.dam?[0]:[0,8,-8,14,-14];");
 // Iron rail is already a verified obstacle-safe line. Do not add a world-space hazard detour to it a second time.
 s=edit(s,"const amplitude=new THREE.Vector3(...detour.point).sub(centre).dot(side);want=amplitude*(1-Math.abs(q)/Math.max(1,half));","const hazardOffset=centre.clone().sub(next.p).dot(side);const hazardClearance=Math.abs(hazardOffset);const required=18;if(hazardClearance>=required){want=cl(want,-3,3);}else{const away=hazardOffset>=0?-1:1;want=away*Math.min(7,Math.max(0,required-hazardClearance))*(1-Math.abs(q)/Math.max(1,half));}");
 s=edit(s,"if(move.blocked&&!detour){for(const alt of [old,0,-Math.min(4,Math.abs(lane)+1),Math.min(4,Math.abs(lane)+1)])","if(move.blocked){for(const alt of [0,old,-Math.min(4,Math.abs(lane)+1),Math.min(4,Math.abs(lane)+1)])");
 s=s.replaceAll("window.REDLINE_RELEASE='v209-scenic-menu-preview'","window.REDLINE_RELEASE='v210-elite-rivals-preview'");
 new vm.Script(s);const next='assets/engine163/'+crypto.createHash('sha256').update(s).digest('hex').slice(0,24)+'.js';write(next,s);fs.unlinkSync(path.join(out,old));write('game.html',h.replace(old,next));
 console.log('V210_ELITE_RIVAL_PATCH_PASS');
};
