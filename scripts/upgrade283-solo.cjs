'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
const digest=s=>crypto.createHash('sha256').update(s).digest('hex');
const once=(s,a,b)=>{assert.equal(s.split(a).length,2,'V283 solo anchor: '+a.slice(0,120));return s.replace(a,()=>b);};
const section=(s,a,b,fn)=>{const i=s.indexOf(a),j=s.indexOf(b,i+1);assert(i>=0&&j>i,'V283 solo section: '+a);return s.slice(0,i)+fn+'\n'+s.slice(j);};

module.exports=out=>{
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
 let html=read('game.html'),old=html.match(/assets\/engine163\/[a-f0-9]{24}\.js/)?.[0];
 assert(old,'V283 missing game engine');
 let e=read(old);
 e=section(e,'function v111CourseOverview(){',' function rivalDifficulty154()',r283Sentence.toString()+'\n'+v111CourseOverview.toString()+'\n'+r283CircuitNotes.toString());
 e=section(e,'function renderCourses(){',' function settingRow(',renderCourses.toString());
 e=section(e,'function careerHTML(passport){','function academyHTML(){',careerHTML.toString());
 e=once(e,"const overview=$('v111CourseOverview');if(overview)overview.innerHTML=v111CourseOverview();const routePanel=", "const overview=$('v111CourseOverview');if(overview){overview.innerHTML=v111CourseOverview();const vista=overview.closest('.r283-play');if(vista){vista.dataset.r283Art=v111Course().id;const notes=vista.querySelector('.r283-circuit-notes');if(notes)notes.innerHTML=r283CircuitNotes();}}const routePanel=");
 e=once(e,".forEach(b=>b.addEventListener('click',()=>main.querySelector('#r223-division-'+b.dataset.r223Jump)?.scrollIntoView({block:'start',behavior:config.reducedMotion?'auto':'smooth'})));",
  ".forEach(b=>b.addEventListener('click',()=>{const target=main.querySelector('#r223-division-'+b.dataset.r223Jump);if(target){target.querySelector('h3')?.focus({preventScroll:true});target.scrollIntoView({block:'start',behavior:config.reducedMotion||matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});}}));");
 e=once(e,"if(screen==='career')main.querySelector('.r280-career-schedule')?.after(n);else main.prepend(n);",
  "if(screen==='career')main.querySelector('.r286-career-account')?.append(n);else main.prepend(n);");
 e=once(e,`.replace('<div class="r223-bottom">',REDLINE_PILOT260.panel()+'<div class="r223-bottom">')`,`.replace('<!--r286-pilot-log-->',REDLINE_PILOT260.panel())`);
 e=once(e,`.replace('<div class="r223-bottom">',fleet+'<div class="r223-bottom">')`,`.replace('<!--r286-fleet-->',fleet)`);
 e=once(e,"document.addEventListener('redline-rank-profile224',()=>{const career=document.querySelector('.r223-career .r224-fleet');if(career)career.outerHTML=REDLINE_PROGRESSION224.render('career',r224CareerAllowed(),r224CareerModel());});",
  r286Film.toString()+"\n"+r286UpdateFleet.toString()+"\ndocument.addEventListener('redline-rank-profile224',r286UpdateFleet);");
 e=once(e,"localStorage.setItem(r224CareerKey(),id);show('career');return;",
  "localStorage.setItem(r224CareerKey(),id);r286UpdateFleet();return;");
 e=once(e,"ui172Decorate(screen);window.REDLINE_WARM173?.paint();",
  "ui172Decorate(screen);if(screen==='career')r286Film(screens.querySelector('main.r283-career'),config.reducedMotion);window.REDLINE_WARM173?.paint();");
 e=once(e," function show(screen){", " function show(screen){\n  if(screen!=='career')screens.querySelector('.r286-career video')?.pause();");
 const css=fs.readFileSync(path.join(__dirname,'ui283-solo.css'),'utf8'),next='assets/engine163/'+digest(e).slice(0,24)+'.js';
 const link='<link rel="stylesheet" href="./ui283-solo.css?v='+digest(css).slice(0,12)+'">';
 // Declare this narrowly scoped layer before legacy control themes.
 html=once(html,'<head>','<head>'+link);
 html=once(html,old,next);
 new vm.Script(e,{filename:next});write('game.html',html);write(next,e);write('ui283-solo.css',css);
 if(old!==next)fs.unlinkSync(path.join(out,old));
 console.log('V283_SOLO_BUILD_PASS');
};

function r283Sentence(value){
 const s=String(value||'').toLowerCase();
 return s.charAt(0).toUpperCase()+s.slice(1);
}
function v111CourseOverview(){
 const c=v111Course(),length=String(c.length||'').replace(/gates?/i,'checkpoints'),brief=REDLINE_COURSE270.briefs[c.id];
 const display=s=>r283Sentence(s).replace(/\b\w/g,x=>x.toUpperCase());
 return '<div class="r285-brief-head"><div><p class="r283-kicker">Selected circuit</p><h2>'+esc(display(c.name))+'</h2></div><span class="r285-circuit-number" aria-hidden="true">'+String(REDLINE_PRODUCT.COURSES.findIndex(x=>x.id===c.id)+1).padStart(2,'0')+'</span></div>'
  +'<p class="r283-meta">'+esc(r283Sentence(c.format))+' <span aria-hidden="true">·</span> '+esc(length.toLowerCase())+'</p>'
  +'<figure class="r285-course-chart"><img class="r157-route-map" src="assets/ui/route-'+esc(c.id)+'.svg" alt="'+esc(c.name)+' checkpoint and optional-line schematic" decoding="async"><figcaption>'+esc(brief?.name||'Racing line')+'</figcaption></figure>';
}
function r283CircuitNotes(){
 const c=v111Course(),brief=REDLINE_COURSE270.briefs[c.id];
 return '<div><b>'+esc(brief?.name||'Racing lines')+'</b><p>'+esc(brief?.text||c.summary||'')+'</p><p>Altitude cap: '+(c.id==='frost'?'1560 m':'310 m')+'. Cyan lines mark optional routes in local AI races.</p></div>';
}
function renderCourses(){
 const c=v111Course(),saved=localStorage.getItem('redline172.mode')||(config.bots===0?'trial':'race'),mode=['race','trial','combat','free'].includes(saved)?saved:'race';
 const modes=[
  ['race','AI race','Race the field','flag'],
  ['trial','Time trial','Beat your best','stats'],
  ['combat','Combat race','Race with weapons and shields','trophy'],
  ['free','Free flight','Explore at your pace','hangar']
 ],rivals=['race','combat'].includes(mode);
 const title=name=>r283Sentence(name).replace(/\b\w/g,x=>x.toUpperCase());
 const craft=esc(redlineAirframeLabel(config.model)),launch=mode==='free'?'Start flight':'Enter race';
 return `<main class="r280-race r283-view r283-play r285-play" data-r283-art="${esc(c.id)}">
 <header class="r285-play-mast">
  <p class="r283-kicker">Race setup</p><h1 class="r283-title" id="r283-play-title">Play</h1>
 </header>
 <div class="r285-play-grid">
 <section class="r283-card r285-scenario" aria-labelledby="r285-mode-title">
 <h2 id="r285-mode-title">Race mode</h2>
 <div class="r280-mode-picker r283-play-modes" role="group" aria-label="Race mode">${modes.map(([id,name,desc,icon])=>`<button type="button" data-u172-mode="${id}" aria-label="${name}" aria-pressed="${id===mode}"><span class="r285-mode-icon" aria-hidden="true">${v111Icon(icon)}</span><span class="r285-mode-copy"><strong>${name}</strong><small>${desc}</small></span></button>`).join('')}</div>
 <div class="r285-play-launch">
 <button type="button" class="r280-primary r283-primary" data-op="launch">${launch}</button>
 <span class="r283-format-detail" id="u172RaceSummary">${esc(title(c.name))} · ${craft}</span>
 </div>
 <section class="r283-setup" aria-labelledby="r286-play-setup"><h3 id="r286-play-setup">Race settings</h3><div class="r283-options">
 <div class="r283-configuration"><label for="u172Aircraft">Aircraft</label><select id="u172Aircraft">${Object.keys(REDLINE_AIRFRAMES.all).map(id=>`<option value="${esc(id)}" ${id===config.model?'selected':''}>${esc(redlineAirframeLabel(id))}</option>`).join('')}</select></div>
 ${rivals?`<div class="r283-configuration"><span id="r283-ai-label">AI rivals</span><div class="r283-ai" role="group" aria-labelledby="r283-ai-label">${[1,3,5,7].map(n=>`<button type="button" data-bots="${n}" aria-pressed="${config.bots===n}">${n}</button>`).join('')}</div></div>${rivalDifficultyHTML154()}`:mode==='trial'?`<div class="r283-configuration"><label for="rlS2Ghost">Personal best ghost</label><select id="rlS2Ghost"><option value="off" ${REDLINE_S2.ghostMode()==='off'?'selected':''}>Off</option><option value="best" ${REDLINE_S2.ghostMode()==='best'?'selected':''}>On</option></select></div>`:'<p>No timer or rivals.</p>'}
 ${rivals&&(r231Read()?.enabled||new URLSearchParams(location.search).get('playtest')==='1')?r231SetupHTML():''}
 <div id="rl153RoutePanel">${variantHTML153(config.course)}</div>
 <button type="button" data-op="academy">Flight school</button>
 </div></section></section>
 <section class="r283-card r285-flightbrief" aria-label="Circuit briefing">
 <div id="v111CourseOverview" aria-label="Selected circuit" aria-live="polite">${v111CourseOverview()}</div>
 <section class="r283-notes"><h3>Circuit notes</h3><div class="r280-map-content r283-circuit-notes">${r283CircuitNotes()}</div></section>
 </section></div>
 <section class="r285-circuit-picker" aria-labelledby="r285-circuit-title">
 <h2 id="r285-circuit-title">Choose a circuit</h2>
 <div class="r283-lower r283-course-film" role="group" aria-label="Circuit">${REDLINE_PRODUCT.COURSES.map((t,i)=>`<button type="button" data-course="${RL133_INDEX(t.id)}" data-r283-track="${esc(t.id)}" aria-label="${esc(title(t.name))}" aria-pressed="${t.id===c.id}"><small aria-hidden="true">${String(i+1).padStart(2,'0')}</small><strong>${esc(title(t.name))}</strong></button>`).join('')}</div>
 </section></main>`;
}

function careerHTML(passport){
 const d=division(),total=events.length*3,medalPoints=medals(),cleared=events.filter(e=>num(data.medals[e[0]])>=1).length;
 const group=i=>events.filter(e=>e[1]===i),done=i=>group(i).filter(e=>num(data.medals[e[0]])>=1).length;
 const allClear=cleared===events.length;
 const next=group(d).find(e=>num(data.medals[e[0]])<1)||events.find(e=>e[1]<=d&&num(data.medals[e[0]])<1)||group(d)[0];
 const title=s=>s.charAt(0)+s.slice(1).toLowerCase();
 const location=course=>course==='raven'?'Raven Sprint':'Grand Gorge';
 const time=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
 const target=e=>e[4]==='cup'?'Bronze target: top 3 on points after 3 rounds':'Bronze target: '+time(e[7])+' or faster'+(e[6]?' · Top 3 finish':'');
 const modeLabel={race:'AI race',combat:'Combat race',trial:'Time trial',speed:'Speed trial',endurance:'Endurance',cup:'Grand Prix'};
 const cupRound=next[4]==='cup'&&data.cup?.event===next[0]&&data.cup.round>0&&data.cup.round<3?data.cup.round:0;
 const course=cupRound===1?'grand':next[3];
 const objective=e=>e[4]==='speed'?'Sustain at least 75 units per second for 40% of the run.':'';
 const rank=title(ranks[d]);
 const progress=i=>done(i)===group(i).length?'Cleared':i===d?'Current division':'Locked';
 const rail=ranks.map((r,i)=>`<li class="${i===d?'current':progress(i)==='Cleared'?'complete':'locked'}"><button type="button" data-r223-jump="${i}" ${i===d?'aria-current="step"':''} aria-label="${esc(title(r))}, ${progress(i)}"><i aria-hidden="true"></i>${esc(title(r))}</button></li>`).join('');
 const stageCaption=['Earn your first race medals.','Build speed and racecraft.','Prove your consistency.','Master expert handling.','Win the three-round championship.'];
 const schedule=ranks.map((rank,i)=>`<section class="r283-stage" id="r223-division-${i}" aria-labelledby="r223-heading-${i}"><div class="r283-stage-heading"><div><h3 id="r223-heading-${i}" tabindex="-1">${esc(title(rank))}</h3><p>${stageCaption[i]}</p></div><span>${i>d?'Locked':done(i)+' of '+group(i).length+' cleared'}</span></div><ul class="r283-event-list">${group(i).map(e=>{const m=clamp(num(data.medals[e[0]]),0,3);return `<li><div><strong>${esc(e[2])}</strong><small>${esc(location(e[3]))} · ${esc(modeLabel[e[4]]||title(modes[e[4]][0]))}</small><small>${esc(target(e))}</small></div><button type="button" data-s4-event="${esc(e[0])}" aria-label="${i>d?'Locked':m?'Replay':'Start'} ${esc(e[2])}" ${i>d?'disabled':''}>${i>d?'Locked':m?esc(title(badge(m))):'Start'}</button></li>`;}).join('')}</ul></section>`).join('');
 return `<main class="r280-career r283-view r283-career r286-career" data-r283-art="${esc(course)}">
 <div class="r286-career-scene" aria-hidden="true"><video muted playsinline loop preload="none" poster="./assets/ui286/career-course.webp"></video></div>
 <div class="r286-career-inner">
 <header class="r286-career-mast">
 <div><p class="r283-kicker">Season progression</p><h1 id="r283-career-title" class="r283-title">Career</h1></div>
 <button class="r286-film-control" type="button">Play background</button>
 </header>
 <div class="r286-career-board">
 <div class="r283-card r284-career-event">
 <p class="r283-kicker">${allClear?'Championship complete':cupRound?'Resume round '+(cupRound+1):'Next event'}</p>
 <h2>${esc(location(course))}</h2>
 <p class="r283-meta">${esc(next[2])}</p>
 <div class="r285-event-actions">
 <button type="button" class="r283-primary" data-s4-event="${esc(next[0])}">${allClear?'Replay event':cupRound?'Resume event':'Start event'} <span aria-hidden="true">›</span></button>
 <div class="r285-target"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M8 4h8v5a4 4 0 0 1-8 0zm0 1H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4m-4 2v5m-4 2h8"/></svg><div><span>Target</span><strong>Bronze</strong></div></div></div>
 <p class="r283-meta r283-bronze">${esc(target(next).replace(/^Bronze target: /,''))}</p>
 ${objective(next)?'<p class="r283-meta">'+objective(next)+'</p>':''}
 </div>
 <aside class="r283-card r280-career-progress" aria-labelledby="r284-progress-heading"><div class="r283-career-panel">
 <header class="r284-license">
 <span class="r284-license-mark" aria-hidden="true"><svg viewBox="0 0 32 32" width="30" height="30" fill="currentColor"><path d="M13 5h8l-3 7h-8zm8 7h8l-3 7h-8zm-16 0h8l-3 7H2zm5 7h8l-3 7H7z"/></svg></span>
 <div><h2 id="r284-progress-heading">Career progress</h2><strong>${esc(rank)} Division</strong></div></header>
 <div class="r284-meter"><label for="r284-event-meter"><b>${cleared} of ${events.length}</b> events cleared</label><progress id="r284-event-meter" value="${cleared}" max="${events.length}"></progress></div>
 <nav aria-label="Career divisions"><ol class="r283-chapters">${rail}</ol></nav>
 <div class="r283-progress-stats"><div><small>Medal points</small><strong>${medalPoints} of ${total}</strong></div><div><small>Career XP</small><strong>${skillXP().toLocaleString('en-US')}</strong></div><div><small>Pilot XP</small><strong>${num(passport?.xp).toLocaleString('en-US')}</strong></div></div>
 </div></aside></div>
 <!--r286-fleet-->
 <section class="r283-card r286-schedule r280-career-schedule" aria-labelledby="r286-calendar">
 <header><h2 id="r286-calendar">Event schedule</h2><p>Earn bronze or better in each event to unlock the next division.</p></header>
 <div class="r286-schedule-grid">${schedule}</div></section>
 <div class="r286-career-extras"><section class="r283-card"><h2>Cosmetic rewards</h2><p>Earn medal points to unlock paint finishes.</p><ul class="r283-rewards">${[[3,'Gold'],[6,'Violet'],[9,'Carbon']].map(([n,label])=>'<li><strong>'+label+'</strong><span>'+(medalPoints>=n?'Unlocked':n+' medal points')+'</span></li>').join('')}</ul></section>
 <section class="r283-card r286-career-account"><h2>Online career</h2><p id="career166" aria-live="polite">Loading verified progress…</p><p>Online race XP is separate from local Career progress.</p><button type="button" class="r223-online" data-op="mp">Find an online race</button></section></div>
 <!--r286-pilot-log-->
 </div></main>`;
}

function r286UpdateFleet(){
 const old=document.querySelector('.r286-career .r224-fleet');
 if(!old)return;
 const active=document.activeElement,focused=old.contains(active)?active.dataset.r224Craft:null;
 const template=document.createElement('template');
 template.innerHTML=REDLINE_PROGRESSION224.render('career',r224CareerAllowed(),r224CareerModel());
 if(old.isEqualNode(template.content.firstElementChild))return;
 const next=template.content.firstElementChild;
 old.replaceWith(next);
 if(focused)(next.querySelector('[data-r224-craft='+CSS.escape(focused)+']:not(:disabled)')||next.querySelector('[aria-pressed=true]'))?.focus({preventScroll:true});
}

function r286Film(main,reduced){
 const film=main.querySelector('video'),control=main.querySelector('.r286-film-control');
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let preference=null;
 try{preference=sessionStorage.getItem('redline286.careerMotion');}catch{}
 function play(){
  if(!film.getAttribute('src'))film.src='./assets/ui286/career-course.mp4';
  film.play().catch(()=>{control.textContent='Play background';});
 }
 film.addEventListener('play',()=>{control.textContent='Pause background';});
 film.addEventListener('pause',()=>{control.textContent='Play background';});
 film.addEventListener('error',()=>{control.textContent='Background unavailable';control.disabled=true;});
 control.addEventListener('click',()=>{
  const want=film.paused;
  try{sessionStorage.setItem('redline286.careerMotion',want?'on':'off');}catch{}
  if(want)play();else film.pause();
 });
 if(preference==='on'||(preference!=='off'&&!reduced&&!motion.matches&&!navigator.connection?.saveData))play();
}
