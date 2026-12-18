'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
const replace=(s,a,b)=>{assert.equal(s.split(a).length-1,1,'Menu280 anchor '+a.slice(0,140));return s.replace(a,()=>b)};
const section=(s,a,b,code)=>{const left=s.indexOf(a),right=s.indexOf(b,left+1);assert(left>=0&&right>left,'Menu280 section '+a);return s.slice(0,left)+code+'\n'+s.slice(right)};
module.exports=out=>{
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
 let h=read('game.html'),old=h.match(/assets\/engine163\/[0-9a-f]{24}\.js/)?.[0];assert(old,'Menu280 engine key');
 let e=read(old);
 e=section(e,'function v111CourseOverview(){',' function rivalDifficulty154()',v111CourseOverview.toString());
 e=section(e,'function renderCourses(){',' function settingRow(',renderCourses.toString());
 e=replace(e,'class="v111-header u172-header r273-shell" data-ui-release="273"','class="v111-header u172-header r273-shell r280-shell" data-ui-release="280"');
 e=replace(e,'<main class="r223-career">','<main class="r223-career r280-career">');
 e=replace(e,'ROAD TO THE <em>CHAMPIONSHIP.</em>','Career <em>championship</em>');
 e=replace(e,"'+feature+'<section class=\"r223-overview\" aria-label=\"Career progress\">","'+feature+'</div><details class=\"r280-disclosure r280-career-progress\"><summary>Career progress</summary><section class=\"r223-overview\" aria-label=\"Career progress\">");
 e=replace(e,"+'</section></div><nav class=\"r223-track\"","+'</section></details><details class=\"r280-disclosure r280-career-schedule\"><summary>Event schedule</summary><nav class=\"r223-track\"");
 e=replace(e,"'+stages+'</div></div><div class=\"r223-bottom\">","'+stages+'</div></div></details><div class=\"r223-bottom\">");
 e=replace(e,"main.prepend(n);if(screen==='career')","if(screen==='career')main.querySelector('.r280-career-schedule')?.after(n);else main.prepend(n);if(screen==='career')");
 e=replace(e,' function onClick(e){',' '+r280MenuClick.toString()+'\n function onClick(e){');
 e=replace(e,"root.addEventListener('click',onClick)","root.addEventListener('click',r280MenuClick)");
 const css=fs.readFileSync(path.join(__dirname,'ui280-menus.css'),'utf8');
 // Retire only the superseded game-shell rules. Keep the Ranked styling and the protected landing build.
 const previous=/<style id="r273-ui">([\s\S]*?)<\/style>/;
 assert(previous.test(h),'Menu280 prior shell styles');
 h=h.replace(previous,(_,style)=>'<style id="r273-ui">'+style.split('\n').filter(line=>!line.includes('.r273-shell.r273-shell')).join('\n')+'</style>');
 // Career, Ranked and signed-in home also bring V272's false "global" bottom nav.
 // Drop only the old header declarations; a higher-specificity Career selector
 // otherwise beats the one rail the new shell owns, even when loaded earlier.
 const previous272=/<style id="r272-ui">([\s\S]*?)<\/style>/;
 assert(previous272.test(h),'Menu280 V272 Career styling');
 h=h.replace(previous272,(_,style)=>'<style id="r272-ui">'+style.replace(/([^{}]+)\{([^{}]*)\}/g,(rule,selector)=>/\.u172-(?:header|tools|account)\b/.test(selector)?'':rule)+'</style>');
 h=replace(h,'</head>','<style id="r280-game-menus">'+css+'</style></head>');
 new vm.Script(e,{filename:'game-engine-r280.js'});
 const next='assets/engine163/'+crypto.createHash('sha256').update(e).digest('hex').slice(0,24)+'.js';
 write(next,e);write('game.html',replace(h,old,next));if(old!==next)fs.unlinkSync(path.join(out,old));
 console.log('REDLINE_V280_MENU_BUILD_PASS',next);
};

function v111CourseOverview(){
 const c=v111Course(),brief=REDLINE_COURSE270.briefs[c.id];
 return `<div class="r280-course-art" data-circuit="${esc(c.id)}" style="--r280-scene:url(assets/ui272/${c.id}.webp)">
 <div class="r280-course-copy"><span class="r280-eyebrow">Selected circuit</span><h2>${esc(c.name)}</h2><p>${esc(c.summary)}</p>
 <dl class="r280-course-data"><div><dt>Checkpoints</dt><dd>${esc(c.length)}</dd></div><div><dt>Format</dt><dd>${esc(c.format)}</dd></div><div><dt>Difficulty</dt><dd>${esc(c.difficulty)}</dd></div></dl></div></div>
 <details class="r280-disclosure r280-route"><summary>Circuit map &amp; notes</summary><div class="r280-map-content"><img class="r157-route-map" src="assets/ui/route-${c.id}.svg" alt="${esc(c.name)} checkpoint and optional-line schematic" loading="lazy" decoding="async"><div><b>${esc(brief?.name||'Racing lines')}</b><p>${esc(brief?.text||'')}</p><p>Altitude cap: ${c.id==='frost'?'1560 m':'310 m'}. Cyan lines mark optional routes in local AI races.</p></div></div></details>`;
}
function renderCourses(){
 const c=v111Course(),m=localStorage.getItem('redline172.mode')||(config.bots===0?'trial':'race'),mode=['race','trial','combat','free'].includes(m)?m:'race';
 const modes=[['race','AI race','flag'],['trial','Time trial','stats'],['combat','Combat race','arrow'],['free','Free flight','hangar']],hasRivals=mode==='race'||mode==='combat';
 const craft=esc(redlineAirframeLabel(config.model)),launch=mode==='free'?'Start flight':'Enter race';
 return `<main class="v111-page u172-play r280-race">
 <header class="r280-play-heading"><div><span class="r280-eyebrow">Flight deck</span><h1>Choose your race.</h1></div><p>01 <span></span> Event select</p></header>
 <div class="r280-mode-picker" role="group" aria-label="Race mode">${modes.map(([id,name,icon])=>`<button type="button" data-u172-mode="${id}" aria-pressed="${mode===id}">${v111Icon(icon)}<span>${name}</span></button>`).join('')}</div>
 <div class="r280-grid">
 <section id="v111CourseOverview" aria-label="Selected circuit">${v111CourseOverview()}</section>
 <aside class="r280-setup" aria-label="Race setup">
 <span class="r280-eyebrow">${modes.find(([id])=>id===mode)[1]}</span>
 <h2>Race setup</h2>
 <div class="r280-airframe"><span>Airframe</span><b id="r193-play-label">${craft}</b></div>
 <div class="r280-launch"><span id="u172RaceSummary">${esc(c.name)} · ${craft}</span><button type="button" class="v111-cta r280-primary" data-op="launch"><b>${launch}</b>${v111Icon('arrow')}</button></div>
 <details class="r280-disclosure r280-change"><summary>Change setup</summary><div class="r280-options">
 <label for="u172Aircraft">Aircraft <select id="u172Aircraft">${Object.keys(REDLINE_AIRFRAMES.all).map(id=>`<option value="${id}" ${id===config.model?'selected':''}>${esc(redlineAirframeLabel(id))}</option>`).join('')}</select></label>
 ${hasRivals?`<div class="v111-setting-row"><span>AI rivals</span><div class="v111-segment">${[1,3,5,7].map(n=>`<button type="button" data-bots="${n}" aria-pressed="${config.bots===n}">${n}</button>`).join('')}</div></div>${rivalDifficultyHTML154()}`:mode==='trial'?`<label for="rlS2Ghost">Personal best ghost <select id="rlS2Ghost"><option value="off" ${REDLINE_S2.ghostMode()==='off'?'selected':''}>Off</option><option value="best" ${REDLINE_S2.ghostMode()==='best'?'selected':''}>On</option></select></label>`:'<p>No timer or rivals.</p>'}
 ${hasRivals&&(r231Read()?.enabled||new URLSearchParams(location.search).get('playtest')==='1')?r231SetupHTML():''}
 <div id="rl153RoutePanel">${variantHTML153(config.course)}</div>
 <div class="r280-secondary-links"><button type="button" data-op="s4-modes">Special events</button><button type="button" data-op="academy">Flight school</button></div>
 </div></details></aside></div>
 <div class="r280-circuits" role="group" aria-label="Circuit">${REDLINE_PRODUCT.COURSES.map((t,i)=>`<button type="button" data-course="${RL133_INDEX(t.id)}" aria-pressed="${t.id===config.course}"><span>${String(i+1).padStart(2,'0')}</span><span><strong>${esc(t.name)}</strong><small>${esc(t.format)} · ${esc(t.difficulty)}</small></span></button>`).join('')}</div>
 </main>`;
}

function r280MenuClick(event){
 const button=event.detail===0?event.target?.closest?.('button'):null;
 let key=null,value=null;
 if(button&&document.activeElement===button){
  if(button.closest('.r280-mode-picker')&&button.dataset.u172Mode){key='u172Mode';value=button.dataset.u172Mode;}
  else if(button.closest('.r280-shell nav')&&['track-menu','solo','career','ranked224','casual224'].includes(button.dataset.op)){key='op';value=button.dataset.op;}
 }
 onClick(event);
 if(!key||button.isConnected||!['course','solo','career','multiplayer','lobby','spectate'].includes(document.body.dataset.redlineScreen))return;
 const active=document.activeElement;
 if(active&&active!==document.body&&active!==document.documentElement&&active.isConnected)return;
 // Do not leave tab order at the document if a keyboard action replaced its focused control.
 const selector=key==='u172Mode'?'.r280-mode-picker button[data-u172-mode]':'.r280-shell nav button[data-op]';
 Array.from(screens.querySelectorAll(selector)).find(next=>next.dataset[key]===value&&!next.disabled)?.focus({preventScroll:true});
}
