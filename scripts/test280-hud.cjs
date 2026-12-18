'use strict';
const fs=require('node:fs');
const path=require('node:path');
const test=require('node:test');
const a=require('node:assert/strict');
const vm=require('node:vm');

const out=path.resolve(process.argv[2]||path.join(__dirname,'../dist159'));
const html=fs.readFileSync(path.join(out,'game.html'),'utf8');
const engine=html.match(/assets\/engine163\/[0-9a-f]{24}\.js/)[0];
const code=fs.readFileSync(path.join(out,engine),'utf8');

test('flight HUD exposes no empty solo table and keeps tactical/online data',()=>{
 a(/standingsNode\.toggleAttribute\('data-r280-solo',list\.length===1&&!REDLINE_ONLINE\.isRacing&&!REDLINE_SHARED_WORLD\.racing&&!REDLINE_V131_PACERS\.active\(\)\)/.test(code),'missing singleton standings guard');
 const file=html.match(/\.\/(ui280-hud\.css)\?v=[0-9a-f]{12}/);
 a(file,'viewport styling must ship');
 const css=fs.readFileSync(path.join(out,file[1]),'utf8');
 a.match(css,/\[data-r280-solo\]\{display:none!important}/);
 a.match(css,/prefers-reduced-motion:reduce/);
});

test('placed review shows only measured gate coaching and leaves a single retry action',()=>{
 const start=code.indexOf('function renderRavenReview280('),end=code.indexOf('function r280ReviewState(');
 a(start>=0&&end>start,'missing installed review renderer');
 const draw=vm.runInNewContext(code.slice(start,end)+';renderRavenReview280',{});
 const escape=s=>String(s).replace(/</g,'&lt;');
 let panel=draw({r:{clean:true},f:{gateLoss:null,next:{gap:.5,name:'gold'}}},[],escape);
 a.match(panel,/0.50 s to gold/i);
 a.doesNotMatch(panel,/drill=|Practice gate|data-op=/i);
 panel=draw({r:{clean:false},f:{gateLoss:{gate:3,loss:.41},next:null}},[[],[],['','Measured hint']],escape);
 a.match(panel,/Gate 3 cost 0.41 s\. Measured hint/);
 a.match(panel,/href="\.\/game\?drill=3"/);
 a.doesNotMatch(panel,/data-op=/);
 const local=code.slice(code.indexOf('function renderResults()'),code.indexOf('function setHandlingMode('));
 a.equal((local.match(/data-op="\$\{review280\?\x27r278-retry\x27:\x27replay\x27\}"/g)||[]).length,1);
 a.match(local,/REDLINE_ONLINE\.resultHTML\(\)/);
 a.match(local,/sectorResultHTML153\(\)/);
 for(const op of ['watchReplay','v111-stats','track-menu','solo','home'])a(local.includes('data-op="'+op+'"'),'lost action: '+op);
});

test('cancelled/unfinished races cannot coach from a stored replay',()=>{
 const start=code.indexOf('function r280ReviewState('),end=code.indexOf('function renderResults()',start);
 a(start>=0&&end>start);
 const saved={time:40,splits:[],clean:true};
 let current=null;
 let lookups=0;
 const state=vm.runInNewContext(code.slice(start,end)+';r280ReviewState',{
  r277SoloQuick:true,r278Route:null,config:{course:'raven'},raceT:40,MEDALS:{},
  REDLINE_S2:{studySnapshot:()=>current,review278:()=>{lookups++;return saved;}},
  r278M:{feedback:()=>({gateLoss:null})}
 });
 a.equal(state(),null);
 a.equal(lookups,0,'cancelled run should not consult the saved replay');
 current={time:40.01};
 a.equal(state(),null,'a different result should not coach from the saved replay');
 current={time:40};
 a.equal(state().r,saved);
});
