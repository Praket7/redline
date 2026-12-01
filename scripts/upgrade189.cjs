'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto'),zlib=require('node:zlib');
module.exports=function(out){
const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);let html=read('game.html'),engine=html.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0],s=read(engine);
const rep=(a,b)=>{assert.equal(s.split(a).length-1,1,'v189 '+a.slice(0,100));s=s.replace(a,()=>b);};
rep("const R188={range:390,commit:.19,minRange:22,scan:.12,playerGap:.42,lastPlayerLock:-Infinity};","const R188={range:410,commit:.19,minRange:22,scan:.12,playerGap:.42,lastPlayerLock:-Infinity};");
rep("function r188Cancel(b){","function r188Cancel(b,reason='arc'){");
rep("d.cancelledLocks++;d.outsideArc++;d.lastResult='lock-cancelled';","d.cancelledLocks++;if(reason==='arc')d.outsideArc++;if(reason==='occluded')d.occludedLocks=(d.occludedLocks||0)+1;d.lastResult='lock-cancelled';");

rep("const p=target===st?st.p:target.mesh.position,d=b.mesh.position.distanceTo(p);if(d>=distance)continue;\n if(!rivalVisible154(b.mesh.position.toArray(),p.toArray()))continue;best=target;distance=d;","const p=target===st?st.p:target.mesh.position,d=b.mesh.position.distanceTo(p),combat=REDLINE_S4.selection()?.mode==='combat',score=d*(target===st&&combat?.58:1);if(score>=distance)continue;\n if(!rivalVisible154(b.mesh.position.toArray(),p.toArray())){if(target===st)window.REDLINE_BOT_COMBAT_STATUS.playerOccluded++;continue;}if(target===st)window.REDLINE_BOT_COMBAT_STATUS.playerOpportunities++;best=target;distance=score;");
rep("b.ammo--;b.fireT=1.05+(1-attack)*.85;b.telegraphT=.48+(1-attack)*.16;","b.ammo--;b.fireT=.85+(1-attack)*.75;b.telegraphT=.48+(1-attack)*.16;b.lockLosAt=raceT+.12;");
rep("if(!r188Eligible(b,target)){r188Cancel(b);}else{\n  b.telegraphT", "if(!b.lockCommitted&&!r188Eligible(b,target)){r188Cancel(b);}else if(!b.lockCommitted&&raceT>=(b.lockLosAt||0)&&!rivalVisible154(b.mesh.position.toArray(),r188Position(target).toArray())){r188Cancel(b,'occluded');}else{\n  if(raceT>=(b.lockLosAt||0))b.lockLosAt=raceT+.12;\n  b.telegraphT");
s=s.replaceAll("commits:0,scans:0,rivalHits:0,","commits:0,scans:0,rivalHits:0,playerOpportunities:0,playerOccluded:0,occludedLocks:0,");
// Stable individual plant color variation, no extra geometry or random route changes.
rep("trunks.setMatrixAt(count,matrix);foliage.setMatrixAt(count,matrix);","trunks.setMatrixAt(count,matrix);foliage.setMatrixAt(count,matrix);const dry=hash(k,522),shade=.87+hash(k,523)*.23;foliage.setColorAt(count,new THREE.Color().setRGB(shade*(1+.10*dry),shade*(1-.10*dry),shade*(1-.22*dry)));");
rep("trunks.instanceMatrix.needsUpdate=true;foliage.instanceMatrix.needsUpdate=true;","trunks.instanceMatrix.needsUpdate=true;foliage.instanceMatrix.needsUpdate=true;if(foliage.instanceColor)foliage.instanceColor.needsUpdate=true;");
// Physical stencil plates follow the curved solid dam face; no collider or portal changes.
rep(" // One draw call per material for medium-scale repeating elements."," // Localized wayfinding / maintenance plaques on verified solid faces.\n const plaque=document.createElement('canvas');plaque.width=768;plaque.height=320;const pc=plaque.getContext('2d');pc.fillStyle='#3b403e';pc.fillRect(0,0,768,320);pc.strokeStyle='#c2aa78';pc.lineWidth=8;pc.strokeRect(12,12,744,296);pc.fillStyle='#cdbd99';pc.font='bold 92px sans-serif';pc.fillText('SPILLWAY 04',40,125);pc.font='bold 42px sans-serif';pc.fillText('AUTHORIZED SERVICE ONLY',42,190);pc.fillStyle='#b78341';pc.fillRect(40,220,688,12);pc.font='32px sans-serif';pc.fillText('WATER CONTROL  /  RESTRICTED',42,279);for(let k=0;k<1300;k++){pc.fillStyle='rgba(57,55,50,'+(.10+hash(k,555)*.28)+')';pc.fillRect(hash(k,551)*768,hash(k,552)*320,1+hash(k,553)*8,1+hash(k,554)*4);}const pt=new THREE.CanvasTexture(plaque);if('colorSpace' in pt)pt.colorSpace=THREE.SRGBColorSpace;else pt.encoding=THREE.sRGBEncoding;const pm=new THREE.MeshStandardMaterial({map:pt,roughness:.91,metalness:.06}),pg=new THREE.PlaneGeometry(25,10.4);let plaqueCount=0;for(const x of [-148,164]){const y=91;if(!solidFace(x,y,15))continue;const plate=new THREE.Mesh(pg,pm);plate.name='Weathered spillway identification';plate.position.set(x,y,front(x,y)-.6);plate.rotation.y=Math.PI-Math.atan(34*x/48400);root.add(plate);plaqueCount++;}window.REDLINE_DAM_PLAQUES189=plaqueCount;\n // One draw call per material for medium-scale repeating elements.");
rep("const stain=Math.pow(rs(x/20,1,5),4)*(.08+.31*(y/size));","const stain=Math.pow(rs(x/20,1,5),3)*(.08+.40*(y/size));");
rep("const white=.80+macro*.31-stain*.48-pour-crack;","const white=.80+macro*.31-stain*.62-pour-crack;");
// One GPU point batch for depth-tested, wind-advected snow. No new assets or per-frame particle allocations.
const snow=`let r189Snow=null;
function r189SnowUpdate(budget){
 if(!FROST||mode!=='run'){if(r189Snow)r189Snow.visible=false;return;}
 if(!r189Snow){const count=240,arr=new Float32Array(count*3);for(let i=0;i<count;i++){arr[i*3]=hash(i,1881);arr[i*3+1]=hash(i,1882);arr[i*3+2]=hash(i,1883);}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(arr,3));
 const mat=new THREE.ShaderMaterial({uniforms:{uEye:{value:new THREE.Vector3()},uTime:{value:0},uScale:{value:1}},vertexShader:'uniform vec3 uEye;uniform float uTime,uScale;varying float vAlpha;void main(){vec3 box=vec3(190.,75.,190.);vec3 drift=vec3(4.5,-1.8,2.4)*uTime;vec3 p=uEye+mod(position*box+drift-uEye+box*.5,box)-box*.5;vec4 mv=viewMatrix*vec4(p,1.);float d=length(p-uEye);vAlpha=smoothstep(4.,18.,d)*(1.-smoothstep(55.,90.,d))*.52;gl_Position=projectionMatrix*mv;gl_PointSize=clamp(110.*uScale/max(8.,-mv.z),1.,4.);}',fragmentShader:'varying float vAlpha;void main(){vec2 p=gl_PointCoord-.5;float a=1.-smoothstep(.08,.49,length(p));gl_FragColor=vec4(.85,.91,.98,a*vAlpha);}',transparent:true,depthWrite:false,depthTest:true,toneMapped:false});
 r189Snow=new THREE.Points(geo,mat);r189Snow.name='Frost windborne snow';r189Snow.frustumCulled=false;S.add(r189Snow);}
 r189Snow.visible=true;r189Snow.geometry.setDrawRange(0,budget.fx==='full'?240:budget.fx==='reduced'?160:80);r189Snow.material.uniforms.uEye.value.copy(cam.position);r189Snow.material.uniforms.uTime.value=time;r189Snow.material.uniforms.uScale.value=Rn.getPixelRatio();
}
`;
rep("function drawRedlineScene(dt=1/60){",snow+"function drawRedlineScene(dt=1/60){");
rep("const now=performance.now(),budget=window.REDLINE_QUALITY_BUDGET();\n if(Rn.shadowMap.enabled)","const now=performance.now(),budget=window.REDLINE_QUALITY_BUDGET();r189SnowUpdate(budget);\n if(Rn.shadowMap.enabled)");
s=s.replaceAll("window.REDLINE_RELEASE='v188-stage2-candidate'","window.REDLINE_RELEASE='v189-stage2-candidate'");new vm.Script(s);const next='assets/engine163/'+crypto.createHash('sha256').update(s).digest('hex').slice(0,24)+'.js';write(next,s);fs.unlinkSync(path.join(out,engine));write('game.html',html.replace(engine,next));
// Frost variation comes from existing world-space noise and texture, never a fallback material.
s=read('assets/frost/shaders.js');
rep("rough=.88;}else if(M==0)","float canopy=.90+.18*no(P*.048);base*=canopy;rough=.88;}else if(M==0)");
rep("lit+=base*vec3(.07,.20,.28)*(1.-rough)*(.45+.55*ice)*(1.-nd);","lit+=base*vec3(.07,.20,.28)*(1.-rough)*(.45+.55*ice)*(1.-nd);float portalGlow=1.-smoothstep(14.,110.,portalDist2);lit+=base*vec3(.16,.30,.42)*portalGlow*(1.-nd)*(1.-rough*.5);");
new vm.Script(s);write('assets/frost/shaders.js',s);
// Port: consistent high/low-LOD instance color, mixed-height stack paint, stronger salt and pooling.
const pack=path.join(out,'iron-tide.pack');s=zlib.gunzipSync(fs.readFileSync(pack)).toString('utf8');
rep("for(let j=0;j<tiers;j++)place('container-'+col,x,5.25+j*2.94,z);","for(let j=0;j<tiers;j++){const colors=['rust','blue','green','white'],v=Math.abs(Math.sin(x*3.41+z*7.17+j*91.3));const finish=j>0&&v>.72?colors[Math.floor(v*17)%4]:col;place('container-'+finish,x,5.25+j*2.94,z);}");
rep("for(let i=0;i<matrices.length;i++)mesh.setMatrixAt(i,matrices[i]);mesh.instanceMatrix.needsUpdate=true;\n mesh.castShadow=lod==='low';","for(let i=0;i<matrices.length;i++){mesh.setMatrixAt(i,matrices[i]);if([m.rust,m.blue,m.green,m.white].includes(model.material)){const e=matrices[i].elements,seed=Math.abs(Math.sin(e[12]*.173+e[13]*.831+e[14]*.117)),tone=.82+.24*seed;mesh.setColorAt(i,new T.Color().setRGB(tone,tone*(.96+.05*seed),tone*(.92+.09*seed)));}}mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;\n mesh.castShadow=lod==='low';");
rep("float puddle=smoothstep(.45,.63,wet*.78+wetNoise(vPavement.xz*.57)*.22);roughnessFactor=mix(roughnessFactor,.095,puddle*.91);","float puddle=smoothstep(.43,.62,wet*.83+wetNoise(vPavement.xz*.57)*.17);roughnessFactor=mix(roughnessFactor,.075,puddle*.94);");
rep("[m.roof,.16,'roof']","[m.roof,.21,'roof'],[m.steel,.19,'bare-steel']");
new vm.Script(s);fs.writeFileSync(pack,zlib.gzipSync(s,{level:6}));console.log('V189_ENVIRONMENT_AND_COMBAT_PASS');
};