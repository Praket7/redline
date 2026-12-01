'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
module.exports=function(out){
const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
const ids=['podracer','apex','batmobile','skycar'],labels={podracer:'TWIN-ENGINE PODRACER',apex:'APEX',batmobile:'BEYOND BATMOBILE',skycar:'M400 SKYCAR'},roles={podracer:'TWIN ENGINE / POD',apex:'PRECISION RACER',batmobile:'HIGH-SPEED INTERCEPTOR',skycar:'VECTOR VTOL'};
const list="'kestrel','blade','copper','spirit','delorean'",ext=ids.map(x=>"'"+x+"'").join(','),all=list+','+ext;
let html=read('game.html'),engine=html.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0],s=read(engine);
const replace=(a,b)=>{assert(s.includes(a),'v192 '+a.slice(0,120));s=s.replace(a,()=>b);};
const fleet=Object.fromEntries(ids.map(id=>[id,{name:labels[id],role:roles[id]}]));
const cards=ids.map((id,i)=>',{id:'+JSON.stringify(id)+',no:'+JSON.stringify(String(i+6).padStart(2,'0'))+',name:'+JSON.stringify(labels[id])+',type:'+JSON.stringify(roles[id])+'}').join('');
const thumbs=ids.map(id=>','+JSON.stringify(id)+':"assets/fleet165/'+id+'.webp"').join('');
const profiles=[
['podracer',1.16,1.1,1.14,.82,.9,.87,'#40bfff'],
['apex',1.08,1.05,1.08,1.14,1.12,1.12,'#40e4d4'],
['batmobile',1.10,1.08,1.03,1.08,1.08,1.05,'#ff3025'],
['skycar',.94,.96,1.02,1.22,1.18,1.16,'#61df91']
].map(([id,cruise,boost,accel,turn,grip,yawResponse,accent])=>id+':Object.freeze('+JSON.stringify({id,name:labels[id],role:roles[id],description:roles[id]+' / authored V04 cockpit and articulated flight assemblies.',cruise,boost,accel,turn,turnG:turn,yawResponse,grip,lateral:grip,strafe:id==='skycar'?1.15:.92,strafeTau:.16,vertical:id==='skycar'?1.13:1,bank:.76,brake:1.04,coast:1.02,boostDrain:.23,boostRegen:.30,accent})+'),').join('\n');
const profileAnchor='delorean:Object.freeze({id:';
assert(html.includes(profileAnchor));html=html.replace(profileAnchor,profiles+'\n'+profileAnchor);
const runtime=[
"const R192_FLEET="+JSON.stringify(fleet)+",R192_RIGS=new Map(),R192_LOADING=new Map();",
"const r192Is=id=>Object.hasOwn(R192_FLEET,id);",
"async function r192Load(id){if(!r192Is(id))throw Error('Unknown V04 vehicle');if(R192_RIGS.has(id))return R192_RIGS.get(id);if(R192_LOADING.has(id))return R192_LOADING.get(id);",
"const p=(async()=>{const mod=await import(location.origin+'/assets/vehicles/fleet192/redline_vehicles.mjs');const base=location.origin+'/assets/vehicles/fleet192';",
"const loader={loadAsync:async url=>{const r=await fetch(url);if(!r.ok)throw Error('V04 '+id+' HTTP '+r.status);const g=await parseGLB(THREE,await r.arrayBuffer());const renames=new Map();for(let i=0;i<g.document.nodes.length;i++){const n=g.document.nodes[i],o=g.scene.getObjectByName('gltf_node_'+i);if(!o)continue;const original=o.name;o.userData={...o.userData,...n.extras};if(n.camera!==undefined){const spec=g.document.cameras[n.camera].perspective;const c=new THREE.PerspectiveCamera(spec.yfov*180/Math.PI,innerWidth/innerHeight,spec.znear,spec.zfar);c.name=n.name;o.name=n.name+'_anchor';o.add(c);}else if(n.name)o.name=n.name;renames.set(original,o.name);}",
"for(const clip of g.animations)for(const track of clip.tracks){const pos=track.name.indexOf('.'),n=track.name.slice(0,pos);if(renames.has(n))track.name=renames.get(n)+track.name.slice(pos);}return g;}};",
"const rig=await mod.loadVehicle({THREE,loader,id,baseUrl:base,lod:false,scale:1,telemetryHz:20,maxSpeedKmh:1200,maxAltitudeM:310});",
"const bounds=new THREE.Box3().setFromObject(rig.root),size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3()),scale=12/Math.max(size.x,size.z);rig.root.scale.setScalar(scale);rig.root.position.copy(center).multiplyScalar(-scale);const wrapper=new THREE.Group();wrapper.name='V04_'+id;wrapper.add(rig.root);rig.wrapper=wrapper;rig.setFPV(false);R192_RIGS.set(id,rig);redlineSyncAirframe();window.dispatchEvent(new Event('redline-v04-loaded'));return rig;})().finally(()=>R192_LOADING.delete(id));R192_LOADING.set(id,p);return p;}",
"let r192Cabin=false;function r192Update(dt){const id=redlineActiveAirframe(),rig=R192_RIGS.get(id),active=!!rig&&redlineUI.current==='race',fpv=active&&redlineUI.config.view===1&&['run','count','pause'].includes(mode)&&!REDLINE_PLAYER_CRASH.active;",
"document.body.classList.toggle('rl192-fleet-cabin',fpv);if(r192Cabin&&!fpv&&id!=='delorean'){cam.near=.5;cam.updateProjectionMatrix();}r192Cabin=fpv;if(!active)return;",
"rig.setFPV(fpv);const command=lastVectorCommand||{};rig.update(mode==='pause'?0:dt,{speedMps:Math.abs(st.spd),altitudeM:redlineRiverAltitude(st.p.y),boost01:cl(st.boost/100,0,1),throttle01:cl(command.drive??command.throttle??0,0,1),steer:command.steer||0,hover01:cl(1-Math.abs(st.spd)/120,0,1),canopy01:0});",
"if(fpv){dr.visible=true;REDLINE_COCKPIT3D.group.visible=false;dr.updateMatrixWorld(true);rig.syncCamera(cam);cam.near=Math.max(.035,rig.fpv.near*rig.root.scale.x);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);window.REDLINE_FLEET192_STATUS={id,fpv:true,anchorDistance:cam.position.distanceTo(rig.fpv.getWorldPosition(new THREE.Vector3())),panel:rig.panel.visible,boost:st.boost,speed:st.spd,altitude:redlineRiverAltitude(st.p.y)};}else window.REDLINE_FLEET192_STATUS={id,fpv:false};}",
"window.REDLINE_FLEET192=()=>({loaded:[...R192_RIGS.keys()],selection:redlineActiveAirframe(),status:window.REDLINE_FLEET192_STATUS});"
].join('\n');
replace('function redlineActiveAirframe(){',runtime+'\nfunction redlineActiveAirframe(){');
s=s.replaceAll(list,all).replaceAll("'spirit','copper','kestrel','blade','delorean'","'spirit','copper','kestrel','blade','delorean',"+ext).replaceAll("'blade','copper','spirit','delorean'].includes(m)","'blade','copper','spirit','delorean',"+ext+"].includes(m)");
replace("function redlineAirframeLabel(model=redlineActiveAirframe()){\n return", "function redlineAirframeLabel(model=redlineActiveAirframe()){\n if(r192Is(model))return R192_FLEET[model].name;\n return");
replace("if(deloreanGameArt)deloreanGameArt.visible=selected==='delorean';","if(deloreanGameArt)deloreanGameArt.visible=selected==='delorean';if(r192Is(selected)&&kestrelGameArt)kestrelGameArt.visible=!R192_RIGS.has(selected);for(const [id,rig] of R192_RIGS){const active=id===selected;rig.wrapper.visible=active;if(active&&rig.wrapper.parent!==dr)dr.add(rig.wrapper);else if(!active&&rig.wrapper.parent===dr)dr.remove(rig.wrapper);}");
replace("const root=craft==='delorean'?deloreanGameArt:","const root=r192Is(craft)?R192_RIGS.get(craft)?.wrapper:craft==='delorean'?deloreanGameArt:");
replace("updateDeLoreanRace(dt);\n if(IRON","updateDeLoreanRace(dt);r192Update(dt);\n if(IRON");
replace("if(model==='delorean')await loadDeLoreanFlightArt();\n   if(!valid())return;","if(model==='delorean')await loadDeLoreanFlightArt();if(r192Is(model))await r192Load(model);\n   if(!valid())return;");
replace("if(screen==='solo'&&config.model==='delorean')loadDeLoreanFlightArt()", "if(screen==='solo'&&r192Is(config.model))r192Load(config.model).catch(e=>notify('VEHICLE LOAD FAILED',e.message,'warning'));if(screen==='solo'&&config.model==='delorean')loadDeLoreanFlightArt()");
replace("config.model=modelChoice;save();","config.model=modelChoice;save();if(r192Is(modelChoice))r192Load(modelChoice).catch(e=>notify('VEHICLE LOAD FAILED',e.message,'warning'));");
replace("const crafts=[{id:'spirit'", "const crafts=[{id:'spirit'");replace("type:'TIME DRIVE / FOUR WHEEL JETS'}];const select=crafts.find", "type:'TIME DRIVE / FOUR WHEEL JETS'}"+cards+"];const select=crafts.find");

const thumbAnchor='\"delorean\":\"assets/fleet165/delorean-a379bc019001.webp\"}';replace(thumbAnchor,thumbAnchor.slice(0,-1)+thumbs+'}');
replace("const selected=info[config.model]||info.kestrel;","const selected=info[config.model]||(r192Is(config.model)?{title:R192_FLEET[config.model].name,tag:R192_FLEET[config.model].role}:info.kestrel);");
replace("const rl46ModelChoices=()=>({kestrel:kestrelShowroom,blade:bladeShowroom,copper:copperShowroom,spirit:spiritShowroom,delorean:deloreanShowroom});","const r192Showrooms={};function r192AttachShowroom(){const id=window.redlineUI?.config.model;if(!r192Is(id))return;const rig=R192_RIGS.get(id);if(!rig){r192Load(id).catch(()=>{});return;}if(r192Showrooms[id])return;const w=rig.wrapper.clone(true);w.name='V04_SHOWROOM_'+id;w.scale.setScalar(1.93);v114CaptureSolidBounds(w);w.visible=false;r192Showrooms[id]=w;}const rl46ModelChoices=()=>({kestrel:kestrelShowroom,blade:bladeShowroom,copper:copperShowroom,spirit:spiritShowroom,delorean:deloreanShowroom,...r192Showrooms});");
replace("attachDeLoreanShowroom();applyRefinedShowroomScale","attachDeLoreanShowroom();r192AttachShowroom();applyRefinedShowroomScale");
replace("const REFINED_SELECTION_SCALE=Object.freeze({kestrel:2.70,blade:2.18,copper:2.86,spirit:2.44,delorean:1.98})","const REFINED_SELECTION_SCALE=Object.freeze({kestrel:2.70,blade:2.18,copper:2.86,spirit:2.44,delorean:1.98,podracer:1.98,apex:2.15,batmobile:2.15,skycar:2.15})");
// Keep factory exterior and original cockpit materials; custom liveries for these new assets are not yet supported.
s=s.replaceAll("config.model==='delorean'?'':REDLINE_S4.liveryHTML(config.model)","(config.model==='delorean'||r192Is(config.model))?'':REDLINE_S4.liveryHTML(config.model)").replaceAll("else if(config.model!=='delorean'){const personal","else if(config.model!=='delorean'&&!r192Is(config.model)){const personal");
// The authority still only supports the existing five models; preserve its validation instead of silently sending a different aircraft.
s=s.replaceAll("window.REDLINE_RELEASE='v191-stage2-preview'","window.REDLINE_RELEASE='v192-fleet-preview'");
new vm.Script(s);const next='assets/engine163/'+crypto.createHash('sha256').update(s).digest('hex').slice(0,24)+'.js';write(next,s);fs.unlinkSync(path.join(out,engine));html=html.replace(engine,next);
html=html.replace('</head>', '<style>body.rl192-fleet-cabin #rlCockpitVis,body.rl192-fleet-cabin .rl-cockpit-art,body.rl192-fleet-cabin .rl-cockpit-frame{display:none!important}</style></head>');write('game.html',html);
// Shell retains saved new vehicles instead of sanitizing them back to Kestrel.
s=read('home169.js');s=s.replaceAll(list,all);s=s.replace("function redlineAirframeLabel(model=redlineActiveAirframe()){\n return","function redlineAirframeLabel(model=redlineActiveAirframe()){\n const names="+JSON.stringify(labels)+";if(names[model])return names[model];\n return");new vm.Script(s);write('home169.js',s);
console.log('V192_FLEET_INTEGRATION_PASS');
};