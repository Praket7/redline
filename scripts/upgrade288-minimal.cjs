'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const edit=(s,a,b)=>{assert.equal(s.split(a).length,2,'V288 menu anchor: '+a.slice(0,105));return s.replace(a,()=>b);};

function r288PilotProfile(){
 const p=REDLINE_PRODUCT.snapshot(),level=REDLINE_PRODUCT.levelProgress(),time=REDLINE_PRODUCT.formatTime;
 const milestones=[...new Set(['FIRST FLIGHT','FLIGHT SCHOOL','CANYON WINNER','RAVEN GOLD','GORGE GOLD',...p.badges])];
 const title=s=>String(s).toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());
 return `<main class="r288-profile">
 <h1>Pilot profile</h1>
 <section class="r288-surface r288-pilot-card" aria-label="Local pilot progression">
  <div class="r288-pilot-identity"><h2>${esc(p.callsign)}</h2><p>Level ${level.level} · ${p.xp.toLocaleString('en-US')} XP</p>
   <progress max="100" value="${level.percent}" aria-label="Progress to next level"></progress>
   <small>${level.next.toLocaleString('en-US')} XP to next level</small></div>
  <dl class="r288-pilot-stats"><div><dt>Races</dt><dd>${p.races}</dd></div><div><dt>Wins</dt><dd>${p.wins}</dd></div><div><dt>Flight Marks</dt><dd>${p.credits}</dd></div></dl>
 </section>
 <section class="r288-surface" aria-labelledby="r288-circuits">
  <header class="r288-sectionhead"><h2 id="r288-circuits">Circuit records</h2><small>On this device</small></header>
  <div class="r288-circuit-grid">${REDLINE_PRODUCT.COURSES.map(c=>{const r=p.records[c.id];return `<article class="r288-circuit-record"><h3>${esc(title(c.name))}</h3><div class="r288-record-time"><strong>${time(r.best)}</strong><small>${r.plays||0} runs · ${r.medal?esc(title(r.medal)):'No medal'}</small></div>
  <dl aria-label="Medal targets"><div><dt>Gold</dt><dd>${time(c.gold)}</dd></div><div><dt>Silver</dt><dd>${time(c.silver)}</dd></div><div><dt>Bronze</dt><dd>${time(c.bronze)}</dd></div></dl></article>`;}).join('')}</div>
 </section>
 <section class="r288-surface r288-milestones" aria-labelledby="r288-milestone-title">
  <h2 id="r288-milestone-title">Milestones</h2>
  <ul>${milestones.map(v=>`<li class="${p.badges.includes(v)?'earned':'locked'}"><span aria-hidden="true">${p.badges.includes(v)?'✓':'○'}</span> ${esc(title(v))}<span class="r287-visually-hidden"> ${p.badges.includes(v)?'earned':'locked'}</span></li>`).join('')}</ul>
 </section>
 <footer class="r288-menu-actions"><button type="button" data-op="track-menu">Play</button><button type="button" data-op="academy">Flight school</button></footer></main>`;
}

function v123Controls(){
 const isPad=v123ControlTab==='controller';
 const from=group=>REDLINE_BINDINGS.DEFINITIONS.filter(d=>d.group===group).map(d=>[REDLINE_BINDINGS.display(d.id),d.label]);
 const keyboard=[
  ['Flight',[['W, S','Forward and reverse'],['A, D','Strafe'],['Mouse','Steer and pitch'],...from('FLIGHT')]],
  ['Combat and systems',from('COMBAT')],
  ['Camera and race',from('CAMERA & RACE')],
  ['Interface',[['Esc','Release pointer or close panel'],...from('PREFERENCES')]]
 ];
 const pad=[['Standard gamepad',[['Left stick X','Steer'],['Left stick Y','Throttle and reverse'],['Right stick Y','Climb and descend'],['Right bumper','Afterburner'],['Left bumper','Full stop'],['South button','Fire lasers']]]];
 const groups=isPad?pad:keyboard;
 return `<main class="r288-controls">
 <header class="r288-sectionhead"><h1>Controls</h1><button type="button" data-op="back">Back</button></header>
 <div class="r288-control-tabs" role="group" aria-label="Input device">
 ${[['keyboard','Keyboard &amp; mouse'],['controller','Controller']].map(([key,label])=>`<button type="button" data-p123-control="${key}" aria-pressed="${v123ControlTab===key}">${label}</button>`).join('')}
 </div>
 <div class="r288-control-grid" data-controller="${isPad}">${groups.map(([name,rows])=>`<section class="r288-surface"><h2>${name}</h2><dl>${rows.map(([key,label])=>`<div><dt>${esc(label)}</dt><dd><kbd>${esc(key)}</kbd></dd></div>`).join('')}</dl></section>`).join('')}</div>
 <footer class="r288-menu-actions"><button type="button" data-op="settings" data-r288-keybinds>Edit keybinds</button>${isPad?'':'<small>WASD is fixed.</small>'}</footer>
 </main>`;
}

function r288AccountPopup(){
 const popup=()=>document.querySelector('#rlScreens .r288-pilot-menu[open]');
 document.addEventListener('pointerdown',event=>{
  const d=popup();if(d&&!d.contains(event.target))d.open=false;
 });
 document.addEventListener('keydown',event=>{
  const d=popup();if(event.key!=='Escape'||!d||!d.contains(document.activeElement))return;
  event.preventDefault();event.stopPropagation();d.open=false;d.querySelector('summary')?.focus();
 },true);
}

module.exports=out=>{
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
 let h=read('game.html'),old=h.match(/assets\/engine163\/[a-f0-9]{24}\.js/)?.[0];assert(old);
 let s=read(old);
 const start=s.indexOf(' function v123Controls(){'),end=s.indexOf(' function v123Settings(){',start);
 assert(start>=0&&end>start,'V288 Controls template');
 s=s.slice(0,start)+' '+r288PilotProfile.toString()+'\n '+v123Controls.toString()+'\n'+r288AccountPopup.toString()+'\n'+s.slice(end);
 s=edit(s,"'passport':()=>REDLINE_PRODUCT.careerScreen().replace('<div class=\"v25-career-hero\">','<div class=\"p123-tabs\"><button data-op=\"records\">RECORDS →</button><button data-op=\"statistics\">STATISTICS →</button></div><div class=\"v25-career-hero\">')","'passport':r288PilotProfile");
 s=edit(s,"if(el.dataset.p123Control){v123ControlTab=el.dataset.p123Control;show('controls');return;}",
  "if(el.dataset.p123Control){v123ControlTab=el.dataset.p123Control;const restore=el===document.activeElement;show('controls');if(restore)screens.querySelector('[data-p123-control='+CSS.escape(v123ControlTab)+']')?.focus({preventScroll:true});return;}");
 s=edit(s,"if(el.dataset.p123Section){ui172Settings(el.dataset.p123Section);return;}",
  "if(el.hasAttribute('data-r288-keybinds'))u172SettingsTab='KEYBINDINGS';if(el.dataset.p123Section){ui172Settings(el.dataset.p123Section);return;}");
 s=edit(s," function init(){$('rlRaceShade')"," function init(){r288AccountPopup();$('rlRaceShade')");
 s=edit(s,"<details class=\"u172-account\">","<details class=\"u172-account r288-pilot-menu\">");
 s=edit(s,"'<button data-op=\"passport\">Pilot profile</button>'","'<button type=\"button\" data-op=\"passport\">Pilot profile</button>'");
 s=edit(s,"<button data-op=\"controls\">Controls</button><button data-op=\"signout166\"","<button type=\"button\" data-op=\"controls\">Controls</button><button type=\"button\" data-op=\"signout166\"");
 s=edit(s,"'No public rooms available. Create one and invite other pilots to race.'","'No public rooms.'");
 s=edit(s,"if(el)el.outerHTML=publicHTML();","if(el){const restore=el.querySelector('[data-op=net-public-refresh]')===document.activeElement;el.outerHTML=publicHTML();if(restore)document.querySelector('.rl5-public-list [data-op=net-public-refresh]')?.focus({preventScroll:true});}");
 s=edit(s,'data-op="net-public-refresh">REFRESH</button></header><p>${safeText(publicState)}</p>',
  'data-op="net-public-refresh">Refresh</button></header><p role="status">${safeText(publicState)}</p>');
 s=edit(s,"'Verified online career unavailable. Local career remains available.'","'Online progress unavailable.'");
 // Keep the important distinctions in the dedicated data tabs, not repeated
 // in the profile hero or under every value.
 s=edit(s,"Recorded from this version onward. Latest 300 completed offline sessions.","Last 300 offline races");
 s=edit(s,"Global rankings will appear when verified online records are available.","Ranked results are separate.");
 const next='assets/engine163/'+hash(s).slice(0,24)+'.js';
 new vm.Script(s,{filename:next});write(next,s);fs.unlinkSync(path.join(out,old));h=edit(h,old,next);
 const css=readFile('ui288-minimal.css');
 h=edit(h,'</head>',`<link rel="stylesheet" href="./ui288-minimal.css?v=${hash(css).slice(0,12)}"></head>`);
 const hangar=readFile('ui288-hangar.css');
 h=edit(h,'</head>',`<link rel="stylesheet" href="./ui288-hangar.css?v=${hash(hangar).slice(0,12)}"></head>`);
 write('ui288-hangar.css',hangar);write('ui288-minimal.css',css);write('game.html',h);
};
function readFile(name){return fs.readFileSync(path.join(__dirname,name),'utf8');}
