'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),vm=require('node:vm');
module.exports=out=>{
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
 const source=n=>fs.readFileSync(path.join(__dirname,n),'utf8');
 const patch=(s,a,b)=>{assert.equal(s.split(a).length,2,'V290 entry anchor: '+a.slice(0,100));return s.replace(a,()=>b);};
 let html=read('game.html'),old=html.match(/assets\/engine163\/[a-f0-9]{24}\.js/)?.[0],e=read(old);
 const edit=(a,b)=>{e=patch(e,a,b);};
 const media=path.join(__dirname,'../assets/entry291'),poster={};
 for(const course of ['iron','raven','frost','grand']){
  const b=fs.readFileSync(path.join(media,course+'.webp'));assert(b.length<8500,course+' poster exceeds inline budget');
  poster[course]='data:image/webp;base64,'+b.toString('base64');
 }
 const js='window.REDLINE_POSTERS291='+JSON.stringify(poster)+';\n'+source('entry290-runtime.js'),css=source('ui290-entry.css');
 new vm.Script(js);
 html=patch(html,'</head>','<style id="r290-entry-style">'+css+'</style></head>');
 html=patch(html,'<div class="rl-boot-inner"><div class="rl-boot-title">','<div id="r291-frame" aria-hidden="true"><img id="r290-world" alt=""><video id="r291-film" muted playsinline loop preload="none"></video><i class="r290-grade"></i></div><div class="rl-boot-inner"><div class="r290-deck"><span class="r290-label">Race entry</span><strong id="r290-title"></strong></div><div class="rl-boot-title">');
 html=patch(html,'Checking account and selected world…</p><a class="rl161Cancel"','Checking account and selected world…</p><div class="r290-deck"><span class="r291-slider" role="progressbar" aria-label="Loading race"><i></i></span></div><a class="rl161Cancel"');
 html=patch(html,'>Cancel and return</a></div></div>','>Cancel and return</a></div></div><div id="r290-reveal" aria-hidden="true"></div><script>'+js+'</script>');
 edit("  if(progress)progress.textContent='Preparing selected race and aircraft…';","  if(progress&&!curtain?.dataset.r290Flight)progress.textContent='Preparing selected race and aircraft…';");
 edit("if(progress)progress.textContent='Preparing selected race and aircraft…';}window.REDLINE_METRICS159", "if(progress&&!document.getElementById('rlBootCurtain')?.dataset.r290Flight)progress.textContent='Preparing selected race and aircraft…';}window.REDLINE_METRICS159");
 edit(" function finish(focusReady=false){\n  if(!active)return;", " function finish(focusReady=false){\n  window.REDLINE_ENTRY290?.end(focusReady);\n  if(!active)return;");
 edit("catch{}save();r280Handoff.begin();screens.inert=true;REDLINE_NAV166('course');","catch{}save();window.REDLINE_ENTRY290?.begin(config.course);r280Handoff.begin();screens.inert=true;REDLINE_NAV166('course');");
 edit("   save();show('loading');const generation=++rl159LoadGeneration;", "   save();window.REDLINE_ENTRY290?.begin(config.course);show('loading');const generation=++rl159LoadGeneration;");
 edit("if(config.autoPointerLock)requestPointer();show('loading');const generation=++rl159LoadGeneration;","if(config.autoPointerLock)requestPointer();window.REDLINE_ENTRY290?.begin(config.course);show('loading');window.REDLINE_ENTRY290?.stage('aircraft');const generation=++rl159LoadGeneration;");
 edit("reset();stage3WarningAt=-Infinity;stage3Build153();applySettings();","reset();stage3WarningAt=-Infinity;stage3Build153();applySettings();window.REDLINE_ENTRY290?.stage('grid');");
 edit("beginSharedRacePresentation:()=>{r280Handoff.begin();","beginSharedRacePresentation:()=>{window.REDLINE_ENTRY290?.begin(config.course);window.REDLINE_ENTRY290?.stage('grid');r280Handoff.begin();");
 const folder=path.join(out,'assets','entry291');
 fs.mkdirSync(folder,{recursive:true});
 for(const course of ['iron','raven','frost','grand']){
  const n=course+'.mp4',b=fs.readFileSync(path.join(media,n));assert(b.length<330000,n+' exceeded race-entry media budget');fs.writeFileSync(path.join(folder,n),b);
  // The posters are already inline and must not add another fetch.
  fs.rmSync(path.join(folder,course+'.webp'),{force:true});
 }
 new vm.Script(e);const n='assets/engine163/'+crypto.createHash('sha256').update(e).digest('hex').slice(0,24)+'.js';
 write(n,e);write('game.html',html.replace(old,n));fs.unlinkSync(path.join(out,old));
};
