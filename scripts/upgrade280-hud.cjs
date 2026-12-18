'use strict';
// Final, deliberately small view layer. The generated engine remains the sole
// owner of session/replay, timing, ranking, and persistence.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
const hash=v=>crypto.createHash('sha256').update(v).digest('hex');
function renderRavenReview280(review,hints,escape){
 if(!review)return '';
 const {r,f}=review;
 const loss=f.gateLoss;
 const gate=loss&&Number.isInteger(loss.gate)&&loss.gate>=1&&loss.gate<=4&&Number.isFinite(loss.loss)&&loss.loss>.025?loss.gate:null;
 const head=f.next?f.next.gap.toFixed(2)+' s to '+f.next.name:r.clean?'Fly against your best':'Make the next run clean';
 const desc=gate!==null?'Gate '+gate+' cost '+loss.loss.toFixed(2)+' s. '+(hints[gate-1]?.[1]||''):r.clean?'Your next run can show your personal ghost.':'Recovery runs are useful practice, but do not replace your clean record.';
 const practice=gate!==null?'<a href="./game?drill='+gate+'">Practice gate '+gate+'</a>':'';
 return '<section class="r278-next r280-review"><div><small>Next flight</small><h2>'+escape(head)+'</h2><p>'+escape(desc)+'</p></div>'+practice+'</section>';
}
function r280ReviewState(){
 if(!r277SoloQuick||r278Route||config.course!=='raven')return null;
 // review278() can fall back to a persisted replay. Only use splits from
 // this finish, never coach from an older trace on a cancelled/invalid run.
 const current=REDLINE_S2.studySnapshot();
 if(!current||!Number.isFinite(raceT)||!Number.isFinite(current.time)||Math.abs(raceT-current.time)>.02)return null;
 const r=REDLINE_S2.review278();
 return r&&r.time===current.time?{r,f:r278M.feedback({splits:r.splits,reference:r.reference||[],time:r.time,clean:r.clean,medals:MEDALS})}:null;
}
module.exports=out=>{
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,x)=>fs.writeFileSync(path.join(out,n),x);
 const one=(s,a,b)=>{assert.equal(s.split(a).length-1,1,'V280 HUD anchor: '+a.slice(0,105));return s.replace(a,()=>b);};
 let html=read('game.html');
 const old=html.match(/assets\/engine163\/[0-9a-f]{24}\.js/)?.[0];assert(old,'missing hashed game engine');
 let js=read(old);
 const start=js.indexOf(' function r278Review(){'),end=js.indexOf('\n function renderResults(){',start);
 assert(start>=0&&end>start,'V280 missing review insertion point');
 js=js.slice(0,start)+' '+renderRavenReview280.toString()+'\n '+r280ReviewState.toString()+js.slice(end);
 js=one(js,"const validLabel=summary.clean?'VALID RUN':'UNRANKED RUN';","const validLabel=summary.clean?'VALID RUN':'UNRANKED RUN';const review280=r280ReviewState();");
 js=one(js,'class="v111-page v111-results v112-results" style="--art:', 'class="v111-page v111-results v112-results r280-result" style="--art:');
 js=one(js,'${r278Review()}<div class="v111-result-columns">','<div class="r280-result-next">${renderRavenReview280(review280,r278M.hints,esc)}<div class="r280-action-rail"><button class="r280-retry" data-op="${review280?\'r278-retry\':\'replay\'}">${review280?(review280.r.clean?\'Retry with best ghost\':\'Retry run\'):REDLINE_S4.selection()?.mode===\'daily\'?\'Retry challenge\':\'Race again\'}<span aria-hidden="true">↻</span></button><button class="r280-quiet" data-op="track-menu">Change setup</button></div></div><div class="v111-result-columns">');
 // Replay and statistics stay available, but no longer compete with retry.
 const as=js.indexOf('<div class="v111-result-actions"><button class="v111-cta" data-op="replay">',js.indexOf('function renderResults()'));
 const ae=js.indexOf('<div class="v111-results-analysis" id="v111ResultAnalysis"',as);
 assert(as>=0&&ae>as,'V280 missing local result action rail');
 js=js.slice(0,as)+'<details class="r280-extra"><summary>Replay and more</summary><div><button class="r280-quiet" data-op="watchReplay" ${REDLINE_S2.resultsHTML()?\'\':\'disabled\'}>Watch replay</button><button class="r280-quiet" data-op="v111-stats" aria-expanded="false" aria-controls="v111ResultAnalysis" ${replayHTML?\'\':\'disabled\'}>View stats</button><button class="r280-quiet" data-op="solo">Change airframe</button><button class="r280-quiet" data-op="home">Main menu</button></div></details>'+js.slice(ae);
 js=one(js,"standingsNode.dataset.count=String(list.length);","standingsNode.dataset.count=String(list.length);standingsNode.toggleAttribute('data-r280-solo',list.length===1&&!REDLINE_ONLINE.isRacing&&!REDLINE_SHARED_WORLD.racing&&!REDLINE_V131_PACERS.active());");
 const css=fs.readFileSync(path.join(__dirname,'ui280-hud.css'),'utf8');
 html=one(html,'</head>','<link rel="stylesheet" href="./ui280-hud.css?v='+hash(css).slice(0,12)+'"></head>');
 new vm.Script(js,{filename:'redline-race-view-280.js'});
 const next='assets/engine163/'+hash(js).slice(0,24)+'.js';
 write('ui280-hud.css',css);write(next,js);write('game.html',one(html,old,next));
 if(next!==old)fs.unlinkSync(path.join(out,old));
 console.log('V280_HUD_BUILD_PASS');
};
