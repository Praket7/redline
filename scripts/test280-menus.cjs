'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const out=path.resolve(process.argv[2]||path.join(__dirname,'../dist159'));
const game=fs.readFileSync(path.join(out,'game.html'),'utf8');
const engine=fs.readFileSync(path.join(out,game.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0]),'utf8');
assert.match(game,/<style id="r280-game-menus">/,'release menu styling attached');

const legacyCareerCSS=game.match(/<style id="r272-ui">([\s\S]*?)<\/style>/)?.[1];
assert(legacyCareerCSS,'legacy Career content styling retained');
assert(legacyCareerCSS.includes('.r223-events'),'legacy event content styling retained');
assert(!/\.u172-(?:header|tools|account)\b/.test(legacyCareerCSS),'retired Career-specific shell positioning instead of fighting it with specificity');
const env={v111Course:()=>({id:'raven',name:'Raven Sprint',summary:'First flight.',length:'4 gates',format:'Point to point',difficulty:'Beginner'}),v111Icon:()=>'',esc:String,config:{model:'kestrel',course:'raven',bots:3},localStorage:{getItem:()=>env.mode},redlineAirframeLabel:()=> 'Kestrel X4',RL133_INDEX:x=>x,REDLINE_AIRFRAMES:{all:{kestrel:{},copper:{}}},REDLINE_COURSE270:{briefs:{raven:{text:'Racing lines'}}},REDLINE_S2:{ghostMode:()=> 'best'},REDLINE_PRODUCT:{COURSES:[{id:'raven',name:'Raven Sprint',length:'4 gates',format:'Point to point',difficulty:'Beginner'},{id:'iron',name:'Iron Tide',length:'22 gates',format:'Circuit',difficulty:'Expert'}]},rivalDifficultyHTML154:()=>'<select id="rl154Difficulty"></select>',location:{search:''},URLSearchParams,r231Read:()=>null,r231SetupHTML:()=>'<span>Human playtest</span>',variantHTML153:()=>'<select id="rl153Route"></select>'};
const fn=(a,z)=>engine.slice(engine.indexOf(a),engine.indexOf(z,engine.indexOf(a)+1));
const script=fn('function v111CourseOverview(){','\n function rivalDifficulty154')+'\n'+fn('function renderCourses(){','\n function settingRow')+'\n renderCourses();';
const vmRun=mode=>vm.runInNewContext(script,{...env,mode,localStorage:{getItem:()=>mode}});
const race=vmRun('race');
assert.match(race,/class="[^"]*r280-race/);
assert.equal((race.match(/data-op="launch"/g)||[]).length,1);
assert.equal((race.match(/assets\/ui272\/raven\.webp/g)||[]).length,1,'course art only once');
assert.doesNotMatch(race,/Human playtest/,'diagnostics hidden for regular players');
assert.match(vm.runInNewContext(script,{...env,location:{search:'?playtest=1'},localStorage:{getItem:()=> 'race'}}),/Human playtest/,'diagnostics opt-in');
assert.match(race,/aria-pressed="true"[^>]*>\s*<span[^>]*>01/);
assert.match(race,/id="u172Aircraft"/);
assert.match(race,/id="rl154Difficulty"/);
assert.match(race,/id="rl153Route"/);
assert.match(vmRun('trial'),/id="rlS2Ghost"/);
assert.doesNotMatch(vmRun('free'),/data-bots/);
assert.match(engine,/class="v111-header u172-header r273-shell r280-shell"/);
assert.match(engine,/class="r223-career r280-career"/);
assert.match(engine,/data-r271-feature/);
assert.match(engine,/Event schedule/);

assert.match(engine,/root\.addEventListener\('click',r280MenuClick\)/);
const focusCode=fn('function r280MenuClick(event){','\n function onClick(e){');
function focusCase({detail=0,mode=false,op='solo',connected=false,destination='solo',ready=false,alreadyFocused=false}={}){
 const root={},doc={body:{dataset:{redlineScreen:destination}},documentElement:{}},keys=mode?{u172Mode:'trial'}:{op};
 const original={dataset:keys,isConnected:true,closest:q=>q===(mode?'.r280-mode-picker':'.r280-shell nav')?{}:null};
 let hits=0,activeAfter;
 const next={dataset:keys,focus:opts=>{assert.equal(opts.preventScroll,true);hits++}};
 doc.activeElement=original;
 const core=()=>{original.isConnected=connected;if(!connected)doc.activeElement=alreadyFocused?{isConnected:true}:doc.body;};
 const input={detail,target:{closest:()=>original}};
 vm.runInNewContext(focusCode+'\nr280MenuClick(event);',{document:doc,onClick:core,event:input,screens:{querySelectorAll:()=>[next]},root});
 return hits;
}
assert.equal(focusCase({mode:true,destination:'course'}),1,'keyboard mode focus returns to replacement');
assert.equal(focusCase(),1,'keyboard navigation focus returns to replacement');
assert.equal(focusCase({detail:1}),0,'pointer activation does not steal focus');
assert.equal(focusCase({connected:true}),0,'no focus jump without rendering replacement');
assert.equal(focusCase({alreadyFocused:true}),0,'do not override an intentional new focus');
assert.equal(focusCase({destination:'race'}),0,'do not steal focus from race Ready');
assert.equal(focusCase({op:'launch'}),0,'launch is not menu navigation');

console.log('REDLINE_V280_MENUS_PASS four modes, selected art, one launch, career disclosure, preserved contract');

