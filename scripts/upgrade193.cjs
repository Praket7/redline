'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=function(out){
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
 let html=read('game.html'),engine=html.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0],s=read(engine);
 const rep=(a,b)=>{assert.equal(s.split(a).length-1,1,a.slice(0,100));s=s.replace(a,()=>b);};
 rep("const airframes={kestrel:'KESTREL X4',blade:'BLADE NOIR',copper:'COPPER WRAITH',spirit:'SPIRIT NOCTURNE',delorean:'DELOREAN DMC-12'};","const airframes={kestrel:'KESTREL X4',blade:'BLADE NOIR',copper:'COPPER WRAITH',spirit:'SPIRIT NOCTURNE',delorean:'DELOREAN DMC-12',podracer:'TWIN-ENGINE PODRACER',apex:'APEX',batmobile:'BEYOND BATMOBILE',skycar:'M400 SKYCAR'};");
 rep("if(model==='delorean')await loadDeLoreanFlightArt();\n   const resuming=","if(model==='delorean')await loadDeLoreanFlightArt();if(r192Is(model))await r192Load(model);\n   const resuming=");
 // LOD peer art is shared and never creates a dashboard texture or loads full-resolution vehicle per opponent.
 rep("function makeRemote(id,airframe='kestrel'){","const r193PeerTemplates=new Map();function r193PeerTemplate(id){if(!r193PeerTemplates.has(id)){const promise=fetch('/assets/vehicles/fleet192/'+id+'/vehicle_lod1.glb').then(r=>{if(!r.ok)throw Error('Peer asset unavailable');return r.arrayBuffer()}).then(b=>parseGLB(THREE,b)).then(g=>{const root=g.scene;for(let i=0;i<g.document.nodes.length;i++){const n=g.document.nodes[i],o=root.getObjectByName('gltf_node_'+i);if(o&&n.name)o.name=n.name;}const box=new THREE.Box3().setFromObject(root),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3()),k=12/Math.max(size.x,size.z);root.scale.setScalar(k);root.position.copy(center).multiplyScalar(-k);root.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}if(o.name==='HYBRID_DASHBOARD')o.visible=false;});const w=new THREE.Group();w.add(root);return w;}).catch(e=>{r193PeerTemplates.delete(id);throw e;});r193PeerTemplates.set(id,promise);}return r193PeerTemplates.get(id);}\n function makeRemote(id,airframe='kestrel'){");
 rep("if(airframe==='delorean'){\n    const pbox=","if(r192Is(airframe)){const b=window.REDLINE_DMC12_PROXY_BOX||(window.REDLINE_DMC12_PROXY_BOX=new THREE.BoxGeometry(1,1,1));const add=(mat,x,y,z,w,h,l)=>mesh(b,mat,x,y,z).scale.set(w,h,l);if(airframe==='podracer'){add(paint,-3,.1,-1.5,2.7,2.6,9);add(paint,3,.1,-1.5,2.7,2.6,9);add(shared.dark,0,0,4,2.4,1.6,3.5);}else{add(paint,0,0,0,5.2,1.8,11);add(shared.glass,0,1.15,-.4,2.7,1.4,3.8);if(airframe==='skycar')for(const x of [-3,3])for(const z of [-3,3])add(shared.dark,x,0,z,2.2,1.8,2.6);else for(const x of [-2.8,2.8])add(shared.dark,x,-.2,2.6,1.1,1.4,4);}}\n   else if(airframe==='delorean'){\n    const pbox=");
 rep("function updateRemoteDetail(r,distance){\n  if(r.airframe==='delorean'){","function updateRemoteDetail(r,distance){\n  if(r192Is(r.airframe)){if(distance<165&&!r.detail&&!r.detailRequested&&performance.now()>(r.retryAfter||0)){r.detailRequested=true;r193PeerTemplate(r.airframe).then(template=>{if(![...remote.values()].includes(r))return;r.detail=template.clone(true);r.model.add(r.detail);}).catch(()=>{r.detailRequested=false;r.retryAfter=performance.now()+5000;});}if(r.detail){const detailed=distance<(r.detail.visible?195:165);r.detail.visible=detailed;for(const o of r.proxy)o.visible=!detailed;}return;}\n  if(r.airframe==='delorean'){");
 // Use explicit selection, not scrolling through cards, for animation. Keep the previous craft while an asset is loading.
 rep("const desired=window.redlineUI?.config.model||'kestrel',choices=rl46ModelChoices(),chosen=choices[desired];","const desired=window.redlineUI?.config.model||'kestrel',choices=rl46ModelChoices(),chosen=choices[desired];");
 rep("if(status)status.hidden=true;if(showroomExit)return;","if(status)status.hidden=true;if(stage)stage.dataset.switchPhase=showroomSwitch?(showroomSwitch.entered?'arrival':'departure'):'settled';if(showroomExit)return;");
 rep("const u=rl46Ease((t-.66)/.98),away=1-u;","const u=rl46Ease((t-.52)/.80),away=1-u;");
 rep("craft.position.set(5+5.2*away,showroomHomeY(craft)+1.2*away,4+39*away);","craft.position.set(5-7.8*away,showroomHomeY(craft)+2.2*away,4+32*away);");
 rep("craft.rotation.set(-.12*away-.035*Math.sin(Math.PI*u),.50*away+displayYaw*u,.18*away+.045*Math.sin(Math.PI*u));","craft.rotation.set(-.09*away-.035*Math.sin(Math.PI*u),displayYaw-.37*away,.14*away+.045*Math.sin(Math.PI*u));");
 rep("craft.scale.copy(baseScale).multiplyScalar(.69+.31*u);","craft.scale.copy(baseScale);");
 rep("const depart=rl46Ease(tx.t/.64);","const depart=rl46Ease(tx.t/.50);");
 rep("tx.from.position.x+=5.8*depart;","tx.from.position.x+=8.4*depart;");
 rep("tx.from.position.y+=.82*depart;","tx.from.position.y+=2.4*depart;");
 rep("tx.from.position.z+=41*depart;","tx.from.position.z+=34*depart;");
 rep("tx.from.scale.copy(tx.fromScale).multiplyScalar(1-.38*depart);","tx.from.scale.copy(tx.fromScale);");
 rep("if(tx.t>=.66&&!tx.entered){","if(tx.t>=.52&&!tx.entered){");
 rep("if(tx.t>=1.64&&tx.entered){","if(tx.t>=1.32&&tx.entered){");
 // Explicit latest selection; if latest model is still loading, finish current animation then take the queued choice.
 rep("const latest=window.redlineUI?.config.model;if(rl46ModelChoices()[latest])tx.toId=latest;","const latest=window.redlineUI?.config.model;if(rl46ModelChoices()[latest]&&latest!==visibleAirframe)tx.toId=latest;");
 rep("THE FLEET <span id=\"rl45Count\">","FLEET <span id=\"rl45Count\">");
 rep("<h1>CHOOSE AIRCRAFT</h1>","<h1>Hangar</h1>");
 rep("<span class=\"v111-micro\">Select aircraft</span>","<span class=\"v111-micro r193-hint\">Scroll to browse · select to fly</span>");
 rep("<span>Drag to rotate your aircraft</span></section>","<span class=\"r193-orbit-hint\">DRAG TO ROTATE</span><div class=\"r193-stage-label\"><i></i> LIVE SHOWROOM</div></section>");
 rep("AIRFRAME / LIVE</div><h2","SELECTED AIRFRAME</div><h2");
 rep("active==='delorean'?'':REDLINE_S4.liveryHTML(active)","(active==='delorean'||r192Is(active))?'':REDLINE_S4.liveryHTML(active)");
 rep("<h2>Setup</h2><label>Aircraft <select id=\"u172Aircraft\">","<h2>Race setup</h2><div class=\"r193-play-vehicle\"><img id=\"r193-play-thumb\" src=\"\${v111Thumbs[config.model]||''}\" alt=\"\"><div><small>YOUR AIRFRAME</small><b id=\"r193-play-label\">\${esc(redlineAirframeLabel(config.model))}</b></div></div><label>Aircraft <select id=\"u172Aircraft\">");
 rep("const summary172=screens.querySelector('#u172RaceSummary');","const playThumb=screens.querySelector('#r193-play-thumb'),playLabel=screens.querySelector('#r193-play-label');if(playThumb)playThumb.src=v111Thumbs[config.model]||'';if(playLabel)playLabel.textContent=redlineAirframeLabel(config.model);const summary172=screens.querySelector('#u172RaceSummary');");
 // Fix profile description: player-facing, not implementation details.
 html=html.replace('TWIN ENGINE / POD / authored V04 cockpit and articulated flight assemblies.','Explosive acceleration and high straight-line speed. Wide turns reward early setup.').replace('PRECISION RACER / authored V04 cockpit and articulated flight assemblies.','Balanced speed and responsive handling for tight racing lines.').replace('HIGH-SPEED INTERCEPTOR / authored V04 cockpit and articulated flight assemblies.','Fast and stable through sweeping turns, with strong boost.').replace('VECTOR VTOL / authored V04 cockpit and articulated flight assemblies.','Agile lift and lateral control for precise obstacle navigation.');
 const css=[
 '#rlScreens .v111-fleet.rl45-vehicle-page{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(255px,310px)!important;grid-template-rows:minmax(280px,1fr) auto!important;gap:14px 24px!important;align-items:stretch!important;padding:14px 28px 20px!important;max-width:1600px!important;margin:auto!important;}',
 '#rlScreens .v111-fleet-list{grid-column:1/-1!important;grid-row:2!important;min-width:0!important;padding:0!important;width:100%!important;max-width:none!important;background:transparent!important}',
 '#rlScreens .v111-fleet-list h1{font-size:20px!important;margin:2px 0 7px!important;letter-spacing:-.02em!important}',
 '#rlScreens .v111-fleet-list .v111-kicker{font-size:10px!important;letter-spacing:.16em!important}',
 '#rlScreens .v111-live-stage.rl-model-stage{grid-column:1!important;grid-row:1!important;min-height:300px!important;height:clamp(300px,48vh,560px)!important;position:relative!important;overflow:hidden!important;align-self:center!important;}',
 '#rlScreens .v111-fleet-detail{grid-column:2!important;grid-row:1!important;align-self:center!important;min-width:0!important;width:100%!important;max-height:100%!important;overflow:auto!important;padding:12px 0 12px 8px!important;background:transparent!important;}',
 '#rlScreens .v111-fleet-detail h2{font-size:clamp(23px,2.1vw,33px)!important;letter-spacing:-.035em!important;line-height:1.06!important;margin:8px 0!important}',
 '#rlScreens .v111-fleet-detail p{font-size:12px!important;line-height:1.5!important;margin:7px 0 14px!important;color:#aeb5c0!important}',
 '#rlScreens .v111-vertical-nav{display:flex!important;gap:8px!important;align-items:stretch!important;width:100%!important;}',
 '#rlScreens #rl45ModelTrack{display:flex!important;flex-direction:row!important;overflow-x:auto!important;overflow-y:hidden!important;max-height:none!important;min-width:0!important;scrollbar-width:thin;scroll-snap-type:x proximity!important;gap:8px!important;padding:4px 2px 9px!important;}',
 '#rlScreens #rl45ModelTrack .v111-model-card{flex:0 0 clamp(126px,12vw,176px)!important;display:flex!important;flex-direction:column!important;align-items:stretch!important;justify-content:space-between!important;gap:6px!important;min-height:112px!important;padding:7px!important;scroll-snap-align:center;position:relative;border:1px solid #31363f!important;border-radius:5px!important;background:linear-gradient(145deg,#1b2027e8,#0d1015e8)!important;transition:border-color .15s,background .15s,transform .15s!important;}',
 '#rlScreens #rl45ModelTrack .v111-model-card.selected{border-color:#ff4258!important;background:linear-gradient(145deg,#3e2029,#16151b)!important;box-shadow:inset 0 -3px #ff4258!important;}',
 '#rlScreens #rl45ModelTrack .v111-model-card:hover{border-color:#b8c0ca!important;transform:translateY(-2px)}',
 '#rlScreens #rl45ModelTrack .v112-model-preview{width:100%!important;height:65px!important;min-height:65px!important;display:block!important;overflow:hidden!important;background:#141820!important;border-radius:3px!important;}',
 '#rlScreens #rl45ModelTrack .v112-model-preview img{width:100%!important;height:100%!important;object-fit:contain!important;display:block!important;}',
 '#rlScreens #rl45ModelTrack .v111-model-card b{font-size:10px!important;line-height:1.15!important;white-space:normal!important;display:block!important;}',
 '#rlScreens #rl45ModelTrack .v111-model-card small{font-size:8px!important;color:#a3aab4!important;line-height:1.1!important;white-space:normal!important;}',
 '#rlScreens .v111-nav-arrow{flex:0 0 28px!important;align-self:center!important;height:42px!important;}',
 '#rlScreens .r193-hint{font-size:9px!important;color:#9aa2af!important;}',
 '#rlScreens .r193-stage-label{position:absolute;left:14px;top:14px;color:#d1d7df;font:600 10px system-ui;letter-spacing:.14em;pointer-events:none;display:flex;align-items:center;gap:7px;}',
 '#rlScreens .r193-stage-label i{width:6px;height:6px;background:#ff475b;border-radius:100%;box-shadow:0 0 12px #ff475b;}',
 '#rlScreens .r193-orbit-hint{position:absolute!important;bottom:14px!important;left:50%!important;transform:translateX(-50%)!important;color:#b3bcc6!important;font-size:9px!important;letter-spacing:.18em!important;pointer-events:none;}',
 '#rlScreens #rl161HangarStatus{position:absolute;left:50%;top:18%;transform:translateX(-50%);background:#161a20e8;border:1px solid #49505b;padding:9px 15px;color:#e6eaf0;font-size:12px;z-index:4;border-radius:4px;}',
 '#rlScreens .r193-play-vehicle{display:flex;align-items:center;gap:12px;padding:10px;border:1px solid #343d48;background:#111820;margin:0 0 14px;border-radius:5px;}',
 '#rlScreens .r193-play-vehicle img{width:100px;height:62px;object-fit:contain;border-radius:3px;background:#202832;}#rlScreens .r193-play-vehicle small{display:block;color:#99a5b3;font-size:9px;letter-spacing:.12em}#rlScreens .r193-play-vehicle b{display:block;font-size:14px;margin-top:5px}',
 '@media(max-width:800px){#rlScreens .v111-fleet.rl45-vehicle-page{grid-template-columns:1fr!important;grid-template-rows:auto auto auto!important;gap:8px!important;padding:6px 14px 18px!important;}#rlScreens .v111-live-stage.rl-model-stage{grid-row:1!important;grid-column:1!important;height:34vh!important;min-height:210px!important;}#rlScreens .v111-fleet-list{grid-row:2!important;grid-column:1!important;}#rlScreens .v111-fleet-detail{grid-row:3!important;grid-column:1!important;padding:10px 0!important;overflow:visible!important;}#rlScreens #rl45ModelTrack .v111-model-card{flex-basis:132px!important;min-height:105px!important;}#rlScreens .v111-fleet-detail h2{font-size:24px!important;}#rlScreens .r193-stage-label{top:8px;left:8px;}}',
 '@media(prefers-reduced-motion:reduce){#rlScreens #rl45ModelTrack .v111-model-card{transition:none!important;transform:none!important}}'
 ].join('\n');
 html=html.replace('</head>','<style id="redline193-fleet-ui">'+css+'</style></head>');
 s=s.replaceAll("window.REDLINE_RELEASE='v192-fleet-preview'","window.REDLINE_RELEASE='v193-fleet-preview'");
 new vm.Script(s);const next='assets/engine163/'+crypto.createHash('sha256').update(s).digest('hex').slice(0,24)+'.js';write(next,s);fs.unlinkSync(path.join(out,engine));write('game.html',html.replace(engine,next));
 console.log('V193_FLEET_UI_PEERS_PASS');
};