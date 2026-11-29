'use strict';
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{spawnSync}=require('child_process'),{chromium}=require('playwright');
const out=path.resolve('dist159'),media=path.resolve('assets/cinematic164'),frames=path.resolve('/tmp/redline164-frames');
fs.mkdirSync(media,{recursive:true});fs.mkdirSync(frames,{recursive:true});
function patch(file,a,b){const p=path.join(out,file),s=fs.readFileSync(p,'utf8');assert.equal(s.split(a).length-1,1,a);fs.writeFileSync(p,s.replace(a,b));}
function cmd(command,args){const r=spawnSync(command,args,{stdio:'inherit'});assert.equal(r.status,0,command);}
async function capture(p,dir,count,draw){fs.mkdirSync(dir,{recursive:true});for(let i=0;i<count;i++){await draw(i);await p.screenshot({path:path.join(dir,String(i).padStart(4,'0')+'.png'),animations:'disabled',timeout:90000});if(i%24===0)console.log('BAKE_FRAME',dir,i,count);}}
function webm(){const crypto=require('crypto'),m=JSON.parse(fs.readFileSync(path.join(media,'manifest.json'),'utf8'));for(const name of ['fighter','kestrel']){cmd('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',path.join(media,name+'.mp4'),'-an','-c:v','libvpx-vp9','-b:v','0','-crf','31','-deadline','good','-cpu-used','3','-row-mt','1',path.join(media,name+'.webm')]);const bytes=fs.readFileSync(path.join(media,name+'.webm'));m.files[name+'.webm']={bytes:bytes.length,sha256:crypto.createHash('sha256').update(bytes).digest('hex')};}fs.writeFileSync(path.join(media,'manifest.json'),JSON.stringify(m,null,2));console.log('V164_WEBM_PASS',JSON.stringify(m.files));}
(async()=>{
 if(fs.existsSync(path.join(media,'manifest.json'))){webm();return;}
 // This offline-only hook invokes the exact game-art model and existing intro choreography.
 patch('intro159.js',"buffer('kestrel').catch(()=>{});sceneStart=performance.now();raf=requestAnimationFrame(animate);","clearTimeout(watchdog);renderer.setPixelRatio(1);resize();window.REDLINE_BAKE164={model:status.model,draw(t){if(t<1.6){pose(Math.min(1,t/.76),Math.max(0,(t-.76)/.84));g.clearRect(0,0,w,h);}else if(t<2.08){pose(1,1);drawLaser(t);}else{veil.style.opacity='1';g.clearRect(0,0,w,h);} }};");
 // Disable text overlays in the baked video; UI buttons and branding remain real HTML in production.
 fs.appendFileSync(path.join(out,'intro159.css'),'\n#rl159Intro :is(.intro-brand,.intro-caption,button){display:none!important}');
 const b=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:768,height:432},deviceScaleFactor:1,reducedMotion:'no-preference'});
 await p.goto('http://127.0.0.1:8765/',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.REDLINE_BAKE164?.model,{},{timeout:90000});
 const model=await p.evaluate(()=>window.REDLINE_BAKE164.model);assert.equal(model.id,'copper');assert(model.triangles>50000);
 await capture(p,path.join(frames,'fighter'),54,i=>p.evaluate(t=>window.REDLINE_BAKE164.draw(t),i/24));await p.close();
 const q=await b.newPage({viewport:{width:768,height:432},deviceScaleFactor:1,reducedMotion:'reduce'});
 await q.goto('http://127.0.0.1:8765/',{waitUntil:'domcontentloaded'});await q.waitForFunction(()=>window.REDLINE_AUTH_HANGAR161?.().settled,{},{timeout:90000});
 // Full-width hero: exact existing Kestrel in the actual game hangar.
 await q.addStyleTag({content:'#shell{display:block!important;height:100vh;overflow:hidden}.hero{width:100vw;height:100vh;min-height:0}.panel,.hero .brand,.hero .copy{display:none!important}.hero canvas{inset:0!important;width:100%!important;height:100%!important}'});
 await q.waitForTimeout(500);const hangar=await q.evaluate(()=>window.REDLINE_AUTH_HANGAR161());assert.equal(hangar.mesh,'Exact Kestrel flight mesh');
 const count=144;await capture(q,path.join(frames,'kestrel'),count,i=>q.evaluate(delta=>{if(delta)window.REDLINE_HANGAR162.rotate(delta);},i?2*Math.PI/count:0));await q.close();
 for(const [key,name] of [['fighter','fighter'],['kestrel','kestrel']]){
 const dir=path.join(frames,key);
 cmd('ffmpeg',['-hide_banner','-loglevel','error','-y','-framerate','24','-i',path.join(dir,'%04d.png'),'-an','-c:v','libx264','-preset','slow','-crf','23','-maxrate','1100k','-bufsize','2200k','-pix_fmt','yuv420p','-movflags','+faststart',path.join(media,name+'.mp4')]);
 cmd('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',path.join(dir,key==='fighter'?'0025.png':'0000.png'),'-frames:v','1','-q:v','4',path.join(media,name+'.jpg')]);
 }
 const crypto=require('crypto'),files={};for(const file of ['fighter.mp4','kestrel.mp4','fighter.jpg','kestrel.jpg']){const bytes=fs.readFileSync(path.join(media,file));files[file]={bytes:bytes.length,sha256:crypto.createHash('sha256').update(bytes).digest('hex')};}
 const report={fps:24,width:768,height:432,fighterFrames:54,kestrelFrames:144,model,hangar,files};fs.writeFileSync(path.join(media,'manifest.json'),JSON.stringify(report,null,2));assert(files['fighter.mp4'].bytes<600000);assert(files['kestrel.mp4'].bytes<1100000);console.log('V164_MEDIA_BAKE_PASS',JSON.stringify(report));webm();
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});