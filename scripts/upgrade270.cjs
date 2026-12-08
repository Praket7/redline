'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=out=>{
const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s),edit=(s,a,b)=>{assert.equal(s.split(a).length-1,1,'v270 anchor '+a.slice(0,120));return s.replace(a,()=>b)};
let h=read('game.html'),old=h.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0],s=read(old);
const api=fs.readFileSync(path.join(__dirname,'course270.js'),'utf8');
h=edit(h,'</head>','<script>'+api+'</script><style id="r270-brief">#rlScreens .u172-setup .r157-route-map{display:block!important;width:100%!important;max-height:150px!important;object-fit:contain;object-position:left center}.r270-brief{margin:10px 0;padding:12px 0;border-top:1px solid #ffffff24;color:#cdd4dc;font-size:12px;line-height:1.45}.r270-brief b{display:block;color:#f0f3f5;font-size:12px;margin-bottom:5px}.r270-route-result{margin:8px 0;color:#cdd4dc;font-size:12px}</style></head>');
// Local course physics and rendering use the same hazard list. Authoritative multiplayer is unchanged.
s=edit(s,"function rawHazards156(){const list=","const R270_NO_FLOATING=Object.freeze([]);\nfunction rawHazards156(){if(!REDLINE_SHARED_WORLD.racing)return R270_NO_FLOATING;const list=");
s=edit(s,"const active=stage3Active153()&&redlineUI?.current==='race';","const active=REDLINE_SHARED_WORLD.racing&&stage3Active153()&&redlineUI?.current==='race';");
// Geometry checks use actual world colliders and river rocks, not a visual assumption.
const helpers=String.raw`
function r270GateRows(){return GP.slice(0,sprintGateCount()).map((p,i)=>({center:p.toArray(),normal:GT[i].clone().normalize().toArray(),radius:GATES[i][2]}));}
function r270Clear(a,b){const x=new THREE.Vector3(...a),z=new THREE.Vector3(...b),radius=IRON?3.4:9.5;if(!clashBotSweptClear(x,z,radius)||!free153(a,radius)||!free153(b,radius))return false;const n=Math.max(1,Math.ceil(x.distanceTo(z)/2)),p=new THREE.Vector3();for(let i=0;i<=n;i++){p.copy(x).lerp(z,i/n);if(p.y<gh(p.x,p.z)+radius+2)return false;for(const r of RIVER_ROCKS)if(p.y<r.top+radius&&Math.hypot(p.x-r.x,p.z-r.z)<r.r+radius+1)return false;}return true;}
function r270Bounds(g){const n=sprintGateCount(),get=i=>IRON?ironRail.gateDistances[i]/ironRail.total:(GATES[i][0]||1);return {lo:g?get(g-1):0,hi:get(g),next:g+1<n?get(g+1):null};}
function r270BuildCuts(prior=[]){
 const api=REDLINE_COURSE270,gates=r270GateRows(),candidates=[];
 for(let g=0;g<gates.length;g++){
  if(REDLINE_WORLD==='grand'&&g===4)continue;
  const {lo,hi,next}=r270Bounds(g);if(hi-lo<.004)continue;
  const pairs=[[.05,.95],[.12,.88],[.20,.72],[.32,.90],[.08,.55],[.45,.95],[.12,.65],[.35,.88]];
  function collect(a,b,crossGate){if(b<=a)return;const points=Array.from({length:33},(_,i)=>rushPoint211(a+(b-a)*i/32).toArray()),m=api.measure(points);if(!m||m.length<35||m.length>850||m.saving<(FROST?5:8)||m.saving/m.baseline<.012||m.entryAngle>1.05||m.exitAngle>1.05)return;const c={g,crossGate,entry:points[0],exit:points.at(-1),...m,lo:a,hi:b};c.score=m.saving/(1+.8*(m.entryAngle+m.exitAngle));candidates.push(c);}
  for(const [a,b] of pairs)collect(lo+(hi-lo)*a,lo+(hi-lo)*b,null);
  if(next!=null&&!(REDLINE_WORLD==='grand'&&g===3))for(const f of [.12,.22,.34])for(const k of [.12,.22,.34])collect(hi-(hi-lo)*f,hi+(next-hi)*k,g);
 }
 // Retain meaningful legacy gate cuts after rechecking actual colliders. Each has its own measured baseline.
 for(const r of prior){const entry=r.points[0],exit=r.points[1],{lo,hi,next}=r270Bounds(r.g);if(next==null)continue;const c={...r,entry,exit,lo:hi-(hi-lo)*.34,hi:hi+(next-hi)*.34,score:r.saving*.8};candidates.push(c);}
 candidates.sort((a,b)=>b.score-a.score);const accepted=[],sectors=new Set(),limit=FROST?8:6;
 for(const c of candidates){if(accepted.length>=limit)break;if(sectors.has(c.g)||accepted.some(r=>c.lo<r.hi&&c.hi>r.lo))continue;if(!api.validate(c,gates,r270Clear,IRON?2:4))continue;accepted.push(c);sectors.add(c.g);}
 for(const c of accepted)rushAddRoute213({...c,points:[new THREE.Vector3(...c.entry),new THREE.Vector3(...c.exit)]});
}
`;
s=edit(s,'function rushAddRoute213(c){',helpers+'\nfunction rushAddRoute213(c){');
const start=s.indexOf(' const mat=new THREE.MeshBasicMaterial({color:0x8fe8ed'),end=s.indexOf(' root.visible=false;S.add(root);rush211.routes.push',start);assert(start>=0&&end>start);s=s.slice(0,start)+s.slice(end);
s=edit(s,'color:0xb9e0e8,opacity:.78','color:0xa9dce4,opacity:.58');
s=edit(s,"saving:c.saving,length:c.length,line:root","saving:c.saving,length:c.length,baseline:c.baseline??c.length+c.saving,width:IRON?6:12,line:root");
const a=s.indexOf(' // Discover real corner cuts entirely between consecutive mandatory gates.'),b=s.indexOf('function rushReset211(){',a);assert(a>=0&&b>a);
const frost=s.slice(a,b).match(/if\(FROST\)\{const cuts=(\[.*?\]);for\(const cut of cuts\)/s);assert(frost);
s=s.slice(0,a)+` r270BuildCuts(FROST?${frost[1]}:[]);
}
`+s.slice(b);
// Accurate one-way corridor tracking, no artificial clock or checkpoint credit.
const u=s.indexOf(' // Confirm full physical traversal of a marked chord;'),v=s.indexOf(' // A fixed boost reserve',u);assert(u>=0&&v>u);
s=s.slice(0,u)+String.raw`
 // Optional navigation cues are not world obstacles. Track actual forward passage.
 for(const r of rush211.routes){const a=new THREE.Vector3(...r.entry),active=r.sector===gate||(r.crossGate!==null&&gate===r.crossGate+1),key=lap+':'+r.id;r.line.visible=active&&REDLINE_RUSH211.segment(r.entry,r.exit,player.to).distance<300&&!REDLINE_PLAYER_CRASH.active;
 if(!active||REDLINE_PLAYER_CRASH.active){rush211.routeEntered.delete(key);continue;}if(rush211.routePaid.has(key))continue;
 const q=REDLINE_COURSE270.advance(r,rush211.routeEntered.get(key),player.from,player.to,t,player.speed,gate,lap);if(q.state)rush211.routeEntered.set(key,q.state);else rush211.routeEntered.delete(key);if(q.done){rush211.routePaid.add(key);rush211.routeUses++;r270Splits.push({id:r.id,lap,seconds:q.ticks/60,saving:r.saving});}}
`+s.slice(v);
s=edit(s,'function rushReset211(){','let r270Splits=[];\nfunction rushReset211(){r270Splits=[];');
s=edit(s,'saving:r.saving,length:r.length})),claims:rush211.claims','saving:r.saving,length:r.length,baseline:r.baseline,width:r.width})),claims:rush211.claims');
s=edit(s,'function rushArcade211(){','window.REDLINE_CIRCUIT270=()=>({course:REDLINE_WORLD,localHazards:rawHazards156().length,shortcuts:REDLINE_RUSH_STATUS().routes,completed:r270Splits.map(x=>({...x})),physicalMarkers:rush211.routes.reduce((n,r)=>n+r.line.children.filter(o=>o.isMesh).length,0)});\nfunction rushArcade211(){');
s=edit(s,'rgx.clearRect(0,0,w,h);rgx.drawImage(route.canvas,0,0);','rgx.clearRect(0,0,w,h);rgx.drawImage(route.canvas,0,0);if(rushEnabled211()){rgx.save();rgx.strokeStyle="#9edbe2";rgx.globalAlpha=.85;rgx.lineWidth=2.3;rgx.setLineDash([6,5]);for(const r of rush211.routes){if(r.sector!==gate&&!(r.crossGate!==null&&gate===r.crossGate+1))continue;const a=cvt(r.entry[0],r.entry[2]),b=cvt(r.exit[0],r.exit[2]);rgx.beginPath();rgx.moveTo(...a);rgx.lineTo(...b);rgx.stroke();}rgx.restore();}');
s=edit(s,"'Standard solo or AI race. Timed hazards and alternative racing lines.'","'Standard solo or AI race. Terrain-based racing lines; all checkpoints remain mandatory.'");
// Place a short course-specific briefing outside Advanced so route choices are discoverable.
s=edit(s,'<img class="r157-route-map" src="assets/ui/route-${c.id}.svg" alt="${esc(c.name)} checkpoint schematic">','<img class="r157-route-map" src="assets/ui/route-${c.id}.svg" alt="${esc(c.name)} checkpoint and optional-line schematic"><div class="r270-brief"><b>${REDLINE_COURSE270.briefs[c.id]?.name||"Racing lines"}</b>${REDLINE_COURSE270.briefs[c.id]?.text||""} <span>Optional cyan lines are marked in local AI races.</span></div>');
s=edit(s,'${r235PackHTML()}<p class="v112-standings-foot">','${r235PackHTML()}${!REDLINE_ONLINE.isRacing&&!REDLINE_SHARED_WORLD.racing&&r270Splits.length?\'<p class="r270-route-result">OPTIONAL LINES CLEARED · \'+r270Splits.length+\'</p>\':""}<p class="v112-standings-foot">');
s=edit(s,"window.REDLINE_RELEASE='v269-race-balance';","window.REDLINE_RELEASE='v270-circuit-lines';");
new vm.Script(s);const next='assets/engine163/'+crypto.createHash('sha256').update(s).digest('hex').slice(0,24)+'.js';write(next,s);fs.unlinkSync(path.join(out,old));write('game.html',h.replace(old,next));console.log('V270_CIRCUIT_BUILD_PASS');
};
