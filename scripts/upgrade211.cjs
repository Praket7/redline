'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=function(out){
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
 const edit=(s,a,b)=>{assert.equal(s.split(a).length-1,1,'v211 anchor '+a.slice(0,100));return s.replace(a,()=>b)};
 const code=fs.readFileSync(path.resolve(__dirname,'rush211-runtime.js'),'utf8'),rules=fs.readFileSync(path.resolve(__dirname,'../rush211.js'),'utf8');new vm.Script(rules);write('rush211.js',rules);
 let h=read('game.html'),old=h.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0],s=read(old);
 function menu(v){return v.replaceAll("Math.min(3,config.bots||3)","Math.min(7,config.bots||7)").replaceAll("config.bots??3","config.bots??7").replaceAll("||config.bots||3):0","||config.bots||7):0");}
 s=menu(s);let home=menu(read('home169.js'));home=edit(home,'config=readConfig();restoreDaily172(true);','config=readConfig();if(config.bots==null||config.bots===3&&!config.v211PackDefault)config.bots=7;config.v211PackDefault=true;restoreDaily172(true);');new vm.Script(home);write('home169.js',home);
 s=edit(s,"const config={course:'grand',bots:3,","const config={course:'grand',bots:7,");
 s=edit(s,"config.bots=Math.max(0,Math.min(3,Math.round(Number(config.bots)||0)));","if(saved.bots===3&&!saved.v211PackDefault)config.bots=7;config.v211PackDefault=true;config.bots=Math.max(0,Math.min(7,Math.round(Number(config.bots)||0)));");
 s=edit(s,"[1,2,3].map(n=>`<button data-bots=","[1,3,5,7].map(n=>`<button data-bots=");
 s=edit(s,"CLASH.bots.push(clashCreateRival(0xd889ff,'VIPER',-.065,47.3,2));","CLASH.bots.push(clashCreateRival(0xd889ff,'VIPER',-.065,47.3,2));\n for(const [i,c] of [[3,0x77acd5],[4,0xe5ca7b],[5,0x9bdd83],[6,0xf293a8]])CLASH.bots.push(clashCreateRival(c,'RIVAL '+(i+1),0,45,i));");
 s=edit(s,"b.label=b.ai154.profile.name;","b.label=b.index<3?b.ai154.profile.name:['ATLAS','ECHO','ROOK','ORION'][b.index-3]||b.ai154.profile.name;");
 s=edit(s,"if(!IRON)for(const t of[.12,.26,.44,.58,.73,.93])CLASH.pickups.push(clashSpawnPickup(t,t>.75?16:0));","// Legacy collectibles replaced by validated Race Rush cells.");
 s=edit(s,"function resetClash(){r157Reset();s4EliminationPlace=0;",""+code+"\nfunction resetClash(){r157Reset();s4EliminationPlace=0;");
 s=edit(s,"b.mesh.position.copy(spawn);b.mesh.rotation.y=","b.mesh.position.copy(spawn);b.r211Prev=spawn.clone();if(IRON&&Number.isFinite(grid.railDistance))b.ironDistance=grid.railDistance;b.mesh.rotation.y=");
 s=edit(s,"CLASH.pickups.forEach(o=>{o.delay=0;o.mesh.visible=false});","CLASH.pickups.forEach(o=>{o.delay=0;o.mesh.visible=false});rushReset211();");
 // Keep existing online grid unchanged. Wider offline grid uses staggered rows.
 s=edit(s,"const players=Math.max(1,Math.min(6,Math.round(count||1)));","const players=Math.max(1,Math.min(REDLINE_ONLINE.isRacing?6:8,Math.round(count||1)));\n if(players>4&&!REDLINE_ONLINE.isRacing){const cols=IRON?2:4,row=Math.floor(slot/cols),col=slot%cols,railDistance=-row*(IRON?19:23),width=IRON?7:Math.min(17,Math.max(12,FW[0]*.17)),lane=(col-(cols-1)*.5)*width,point=IRON?ironRail.at(railDistance).p:new THREE.Vector3(PX[0]+TX[0]*railDistance,0,PZ[0]+TZ[0]*railDistance);const tangent=IRON?ironRail.at(railDistance).t:new THREE.Vector3(TX[0],0,TZ[0]);point.x-=tangent.z*lane;point.z+=tangent.x*lane;if(!IRON)point.y=Math.max(86,gh(point.x,point.z)+28);return {x:point.x,y:point.y,z:point.z,lane,slot,players,spacing:width,railDistance};}");
 s=edit(s,"const beforeRival=b.mesh.position.clone();","const beforeRival=b.mesh.position.clone();b.r211Prev.copy(beforeRival);");
 s=edit(s,"CLASH.lastPlace=1+ahead;flowSample152();","CLASH.lastPlace=1+ahead;flowSample152();rushStep211(dt,oldP);");
 // Movement and traffic are still collision-tested. Reduce pointless tail-following in narrow lanes.
 s=edit(s,"const elite210=b.ai154.level==='elite';p.y+=","const elite210=b.ai154.level==='elite';p.y+="); // anchor verification
 s=edit(s,"const lane=gateInfo.dam?(b.index-1)*4:elite210?cl((b.index-1)*3,-radius*.12,radius*.12)","const lane=gateInfo.dam?((b.index%3)-1)*4:elite210?cl(((b.index%3)-1)*3,-radius*.12,radius*.12)");
 s=edit(s,"b.baseLane=(b.index-1)*3;","b.baseLane=((b.index%3)-1)*3;");
 // New offline hazards are synchronized by a single race-relative phase seed; daily/time trials/online unchanged.
 s=edit(s,"(!REDLINE_S4.selection()&&!window.REDLINE_GUIDE?.active)","((!REDLINE_S4.selection()||REDLINE_S4.selection()?.mode==='combat')&&!window.REDLINE_GUIDE?.active)");
 s=edit(s,"function rawHazards156(){return REDLINE_WORLD==='raven'?stage3RavenHazards:C153.hazards(REDLINE_WORLD);}","function rawHazards156(){const list=REDLINE_WORLD==='raven'?stage3RavenHazards:C153.hazards(REDLINE_WORLD);return rushHazards211(list);}");
 s=edit(s,"C153.pose(n.h,tick)","C153.pose(rushHazard211(n.h),tick)");
 // The visual obstacle and collision model must share exactly one phase offset.
 s=edit(s,"for(const h of rawHazards156()){const group=new THREE.Group()","for(const h of (REDLINE_WORLD==='raven'?stage3RavenHazards:C153.hazards(REDLINE_WORLD))){const group=new THREE.Group()");
 // Ordinary arcade racing has readable non-destructive scrapes; combat retains destructive hits.
 s=edit(s,"b.fireT=.85+(1-attack)*.75;","b.fireT=(rushArcade211()?3.2:.85)+(1-attack)*.75;");
 s=edit(s,"else if(intercepted&&player&&redlineLaserBreakup(b.label)){","else if(intercepted&&player&&rushArcade211()&&st.ic<=0&&!REDLINE_PLAYER_CRASH.active){FL.speed*=.86;FL.vx*=.86;FL.vz*=.86;st.ic=.7;flowImpact152(.35);st.shake=Math.max(st.shake,.23);hitFx(true);diag.hits++;diag.lastResult='arcade-hit';}\n else if(intercepted&&player&&redlineLaserBreakup(b.label)){");
 s=edit(s,"else if(intercepted&&!player&&target.shieldT<=0&&!target.respawnT){","else if(intercepted&&!player&&target.shieldT<=0&&!target.respawnT&&rushArcade211()){target.velocity*=.86;target.aiFlight154.speed=target.velocity;target.stunT=Math.max(target.stunT,.30);REDLINE_FLOW.impact(target.aiFlow154,Math.round(raceT*60),.35);clashBotSparks(target);diag.rivalHits++;diag.lastResult='arcade-rival-hit';}\n else if(intercepted&&!player&&target.shieldT<=0&&!target.respawnT){");
 s=edit(s,"const b=hit.rival;b.stunT=Math.max(b.stunT,1.65);","const b=hit.rival;if(rushArcade211()){b.velocity*=.86;b.aiFlight154.speed=b.velocity;b.stunT=Math.max(b.stunT,.30);REDLINE_FLOW.impact(b.aiFlow154,Math.round(raceT*60),.35);clashBotSparks(b);clashHitMark();return hit;}b.stunT=Math.max(b.stunT,1.65);");
 s=edit(s,"target:!!targetRival&&!REDLINE_V84_POLICY.protectedRace(raceT)","target:!!targetRival&&!rushArcade211()&&!REDLINE_V84_POLICY.protectedRace(raceT)");
 s=edit(s,"if(tactical.emp){b.empWindup=.9;","if(tactical.emp){b.empWindup=.9;");
 // Keep traffic-aware braking, but do not brake behind a craft already safely alongside.
 s=edit(s,"const ctx={id:'rival-'+b.index","const ctx={pack:rushEnabled211()&&redlineUI.config.bots>=5,id:'rival-'+b.index");
 let rivals=read('rivals154.js');rivals=edit(rivals,"if(along>0&&(!lead||along<lead.along))lead={...q,along,off,ttc};","const laneConflict=!ctx.pack||off<Math.max(6,ctx.radius*1.6);if(along>0&&laneConflict&&(!lead||along<lead.along))lead={...q,along,off,ttc};");rivals=edit(rivals,"if(along>0)threat=Math.max(threat","if(along>0&&laneConflict)threat=Math.max(threat");new vm.Script(rivals);write('rivals154.js',rivals);
 // Real wake reward and AI choices to use energy stations.
 s=edit(s,"REDLINE_FLOW.draft(flow152,t,self,rivals,visible);flowNotice152","REDLINE_FLOW.draft(flow152,t,self,rivals,visible);rushDraft211(flow152,FL,t);flowNotice152");
 s=edit(s,"REDLINE_FLOW.draft(flow,tick,me,others,rivalVisible154);REDLINE_FLOW.overtakes","REDLINE_FLOW.draft(flow,tick,me,others,rivalVisible154);rushDraft211(flow,f,tick);REDLINE_FLOW.overtakes");
 s=edit(s,"const beforeRival=b.mesh.position.clone();b.r211Prev.copy(beforeRival);","const pickupNav=rushBotTarget211(b,dt,aheadP.clone().sub(b.mesh.position).normalize());if(pickupNav&&!detour154)nav=pickupNav;const beforeRival=b.mesh.position.clone();b.r211Prev.copy(beforeRival);");
 s=edit(s,"b.r211Prev=spawn.clone();","b.r211Prev=spawn.clone();b.r211Seek=null;b.r211SeekAt=0;");
 // Replay carries all seven rivals; old 30-value frames remain readable.
 s=edit(s,"f.length===30&&f.every(finite)","[30,58].includes(f.length)&&f.every(finite)");
 s=edit(s,"[8,15,22,29].every(i=>f[i]===0||f[i]===1)","[8,15,22,29,36,43,50,57].filter(i=>i<f.length).every(i=>f[i]===0||f[i]===1)");
 s=edit(s,"validFrame(f)&&(!i||f[0]>frames[i-1][0])","validFrame(f)&&f.length===frames[0].length&&(!i||f[0]>frames[i-1][0])");
 s=edit(s,"[12,13,14,19,20,21,26,27,28].includes(i),discrete=[8,15,22,29].includes(i)","(i>=9&&[3,4,5].includes((i-9)%7)),discrete=i===8||(i>=9&&(i-9)%7===6)");
 s=edit(s,"for(let i=0;i<3;i++){const b=CLASH.bots[i],m=b?.mesh;","for(let i=0;i<7;i++){const b=CLASH.bots[i],m=b?.mesh;");
 s=edit(s,"const nodes=[dr,...CLASH.bots.slice(0,3).map(b=>b.mesh)];","const nodes=[dr,...CLASH.bots.map(b=>b.mesh)];");
 s=edit(s,"const j=9+(i-1)*7;nodes[i].position.set","const j=9+(i-1)*7;if(j+6>=f.length){nodes[i].visible=false;continue;}nodes[i].position.set");
 // Shared geometry: eight material groups per craft, no extra textures or external model loads.
 const bodyStart=s.indexOf(' const obj=new THREE.Group(),main=',s.indexOf('function clashCreateRival(')),bodyEnd=s.indexOf(' const sight=new THREE.Mesh(',bodyStart);assert(bodyStart>0&&bodyEnd>bodyStart);
 s=s.slice(0,bodyStart)+' const obj=r212Craft(color,index),rotors=[];S.add(obj);\n'+s.slice(bodyEnd);
 // Use a two-column staggered grid, not a four-wide clump. Preserve online coordinates.
 const gridStart=s.indexOf(' if(players>4&&!REDLINE_ONLINE.isRacing){'),gridEnd=s.indexOf(' const laneWidth=',gridStart);assert(gridStart>0&&gridEnd>gridStart);
 s=s.slice(0,gridStart)+` if(players>1&&!REDLINE_ONLINE.isRacing){
 const row=Math.floor(slot/2),col=slot%2,railDistance=IRON?-slot*24:-(row*32+col*8),width=IRON?8:Math.min(25,Math.max(20,FW[0]*.23)),lane=(col-.5)*width;
 const point=IRON?ironRail.at(railDistance).p:new THREE.Vector3(PX[0]+TX[0]*railDistance,0,PZ[0]+TZ[0]*railDistance);
 const tangent=IRON?ironRail.at(railDistance).t:new THREE.Vector3(TX[0],0,TZ[0]);point.x-=tangent.z*lane;point.z+=tangent.x*lane;
 if(!IRON){point.y=Math.max(86,gh(point.x,point.z)+28);if(!free153(point.toArray(),7.5)){point.x=PX[0]+TX[0]*railDistance;point.z=PZ[0]+TZ[0]*railDistance;point.y=Math.max(86,gh(point.x,point.z)+34);}}
 return {x:point.x,y:point.y,z:point.z,lane,slot,players,spacing:width,railDistance};}
`+s.slice(gridEnd);
 s=edit(s,"if(window.REDLINE_GRID_QA)window.REDLINE_GRID_QA.opponents.push","if(window.REDLINE_GRID_QA&&i<redlineUI.config.bots)window.REDLINE_GRID_QA.opponents.push");
 s=edit(s,"CLASH.bots.forEach((b,i)=>{b.s4Eliminated=false;","if(window.REDLINE_GRID_QA)window.REDLINE_GRID_QA.opponents=[];CLASH.bots.forEach((b,i)=>{b.s4Eliminated=false;");
 // Start in midfield so the opening camera reveals real opponents ahead, not an empty track.
 s=edit(s,"const slot=onlineGrid?Math.max(0,REDLINE_ONLINE.startSlot-1):0;","const slot=onlineGrid?Math.max(0,REDLINE_ONLINE.startSlot-1):(redlineUI.config.bots>=5?Math.floor((redlineUI.config.bots+1)*.65):0);");
 s=edit(s,"const grid=redlineGridPosition(i+1,Math.max(1,redlineUI.config.bots+1));","const count=Math.max(1,redlineUI.config.bots+1),playerSlot=count>=6?Math.floor(count*.65):0,slot=i<playerSlot?i:i+1;const grid=redlineGridPosition(slot,count);");
 s=edit(s,"opponents.push({slot:i+1,position:","opponents.push({slot,position:");
 // Full 8-pilot standings on desktops; stay compact on phones.
 s=edit(s,"const visibleCount=4;const start=","const visibleCount=innerHeight>=650&&innerWidth>=700?Math.min(8,list.length):4;const start=");
 // Track actual progress stagnation, even when a bad controller is oscillating without contacts.
 s=edit(s,"b.r211Seek=null;b.r211SeekAt=0;","b.r211Seek=null;b.r211SeekAt=0;b.r212Stall=0;b.r212Best=0;b.r212Gate=-1;b.r212Recovery=null;b.r213Retreat=null;b.r213Cursor=null;b.r213LastTarget=null;");
 s=edit(s,"nav=rivalRecovery154(b,nav,dt);","nav=rivalRecovery154(b,nav,dt);nav=r212Recovery(b,nav,dt);");
 s=edit(s,"r191TacticalPursuit(b,d,command,forward,dt);","r191TacticalPursuit(b,d,command,forward,dt);if(!IRON&&b.r212Stall>1.2&&b.velocity<85){command.throttle=1;command.brake=false;command.boost=false;}");
 // Prevent a crowded pack from selecting the cliff-side line near Raven's third gate.
 s=edit(s,"if(progress-b.progress>(elite210?.027:.021)&&rel.length()>(elite210?185:145))return null;","if(progress-b.progress>(REDLINE_WORLD==='raven'&&b.s2Gate===2?.09:elite210?.027:.021)&&rel.length()>(REDLINE_WORLD==='raven'&&b.s2Gate===2?430:elite210?185:145))return null;");
 s=edit(s,"const pickupNav=rushBotTarget211(b,dt,aheadP.clone().sub(b.mesh.position).normalize());","const pickupNav=REDLINE_WORLD==='raven'&&b.s2Gate===2?null:rushBotTarget211(b,dt,aheadP.clone().sub(b.mesh.position).normalize());");
 // Subtle shields: no enormous wireframe spheres obscuring the map or cockpit.
 s=edit(s,"color:0x69f0fd,wireframe:true,transparent:true,opacity:.31","color:0x69f0fd,wireframe:false,transparent:true,opacity:.075");
 // Raven uses the captured, collision-verified line when the normal controller would otherwise trap a pack.
 s=edit(s,"nav=rivalRecovery154(b,nav,dt);nav=r212Recovery(b,nav,dt);","const ravenNav=r213RavenPlan(b,dt);if(ravenNav)nav=ravenNav;else{nav=rivalRecovery154(b,nav,dt);nav=r212Recovery(b,nav,dt);}");
 // Score every lane, then sweep only until the best clear candidate is found. Identical ranking and clearance.
 rivals=edit(rivals,"let best=null;for(const lane of candidates){const target=add(ahead,side,lane);if(!ctx.clear(target))continue;let score=","const ranked=[];for(const lane of candidates){const target=add(ahead,side,lane);let score=");
 rivals=edit(rivals,"if(!best||score<best.score)best={lane,target,score};}return best;}","ranked.push({lane,target,score});}ranked.sort((a,b)=>a.score-b.score);return ranked.find(q=>ctx.clear(q.target))||null;}");
 new vm.Script(rivals);write('rivals154.js',rivals);
 // A disabled tactical EMP target does not need an expensive visibility cast.
 s=edit(s,"const targetRival=others.filter(q=>!q.shield","const targetRival=rushArcade211()?null:others.filter(q=>!q.shield");
 // Spread the same 10 Hz FLOW work across ticks instead of doing seven sets of ray casts at once.
 s=edit(s,"if(tick%6===0&&tick!==b.aiLastTime154)","if((tick+(rushEnabled211()?b.index:0))%6===0&&tick!==b.aiLastTime154)");
 s=edit(s,"REDLINE_FLOW.draft(flow,tick,me,others,rivalVisible154);rushDraft211(flow,f,tick);REDLINE_FLOW.overtakes(flow,tick,me,others,rivalVisible154);","const seen=new Map(),visible=(a,z)=>{if(!seen.has(z))seen.set(z,rivalVisible154(a,z));return seen.get(z);};REDLINE_FLOW.draft(flow,tick,me,others,visible);rushDraft211(flow,f,tick);REDLINE_FLOW.overtakes(flow,tick,me,others,visible);");
 // Overtake samples that cannot open or close an encounter need no line-of-sight query.
 let flowJs=read('flow.js');flowJs=edit(flowJs,"if(Math.abs(a)>100||off>24||!visible(self.p,q.p))","if(Math.abs(a)>100||off>24||((prev&&!prev.paid||!prev&&a>10)&&!visible(self.p,q.p)))");new vm.Script(flowJs);write('flow.js',flowJs);
 // Compact HUD: seven rivals remain within the existing standings scroll area.
 s=edit(s,"standingsNode.dataset.count=String(list.length);if(standingsNode._redlineMarkup!==standingsMarkup){standingsNode.innerHTML=standingsMarkup;standingsNode._redlineMarkup=standingsMarkup;}","standingsNode.dataset.count=String(list.length);const fullPack213=list.length===8&&innerWidth>=700&&innerHeight>=650;if(standingsNode._redlineMarkup!==standingsMarkup||standingsNode._r213FullPack!==fullPack213){standingsNode.innerHTML=standingsMarkup;standingsNode._redlineMarkup=standingsMarkup;standingsNode._r213FullPack=fullPack213;for(const [k,v] of [['max-height','none'],['height','auto'],['overflow','visible']]){if(fullPack213)standingsNode.style.setProperty(k,v,'important');else standingsNode.style.removeProperty(k);}if(fullPack213)for(const row of standingsNode.querySelectorAll('.rl-pos-row'))for(const [k,v] of [['min-height','19px'],['height','22px'],['box-sizing','border-box'],['padding','1px 5px'],['margin','0'],['line-height','18px']])row.style.setProperty(k,v,'important');}");
 const css='\n@media (min-width:700px) and (min-height:650px){html body.rl-play:is(.rl-hud-race,.rl-hud-tactical,.rl-hud-cinematic) #rlPositions[data-count="8"]{max-height:none!important;height:auto!important;overflow:visible!important}html body.rl-play:is(.rl-hud-race,.rl-hud-tactical,.rl-hud-cinematic) #rlPositions[data-count="8"] .rl-pos-row{min-height:19px!important;height:22px!important;box-sizing:border-box!important;padding:1px 5px!important;margin:0!important;line-height:18px!important}html body.rl-play.rl-cockpit:is(.rl-hud-race,.rl-hud-tactical,.rl-hud-cinematic) #rlPositions[data-count="8"]{max-height:none!important;height:auto!important;overflow:visible!important}}\n';
 h=edit(h,'</head>','<script src="./rush211.js"></script><style id="r211-pack">'+css+'</style></head>');
 // Source order: the rules script must execute before the hashed engine. 
 s=s.replaceAll("window.REDLINE_RELEASE='v210-elite-rivals-preview'","window.REDLINE_RELEASE='v213-race-rush-preview'");
 new vm.Script(s);const next='assets/engine163/'+crypto.createHash('sha256').update(s).digest('hex').slice(0,24)+'.js';write(next,s);fs.unlinkSync(path.join(out,old));write('game.html',h.replace(old,next));
 console.log('V211_RACE_RUSH_PATCH_PASS');
};
