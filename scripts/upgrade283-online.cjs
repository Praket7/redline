'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');

// Use the game's existing server-backed bands and five-result placement rule.
function r285RankProgress(p,signed){
 const rp=p?.rating==null?NaN:Number(p.rating),matches=Math.max(0,Math.trunc(Number(p?.matches)||0));
 if(!Number.isFinite(rp))return {name:signed?'Unrated':'Sign in required',message:signed?'No verified rating available yet.':'Sign in to earn a ranked rating.'};
 const tier=rankTier(rp),name=rankNames[tier],lower=rankBounds[tier],upper=rankBounds[tier+1];
 if(matches<5)return {name:'Provisional',rp,tier,band:name,progress:matches,max:5,label:'Placement progress',target:'Placement races',message:`${5-matches} ${matches===4?'race':'races'} left to place`};
 if(tier===rankNames.length-1)return {name,rp,tier,progress:1,max:1,label:'Highest rank',target:'Highest tier',message:'Top rank reached'};
 return {name,rp,tier,progress:Math.max(0,Math.min(upper-lower,rp-lower)),max:upper-lower,label:'Progress to '+rankNames[tier+1],target:rankNames[tier+1],message:`${Math.max(0,upper-rp).toLocaleString('en-US')} RP to next rank`};
}

function rankPanel(){
 const signed=window.REDLINE_SESSION159?.snapshot().authenticated;
 const p=rank170Profile?.profile||null,model=rank225Model(),rank=r285RankProgress(p,signed);
 const queued=!!rank170Profile?.queue,busy=rank170Busy,enabled=signed&&rank170Profile?.enabled===true;
 const matches=p?Math.max(0,Number(p.matches)||0):0;
 const known=Number.isFinite(rank.rp);
 const primary=queued&&!busy?'net-rank-rejoin':'net-ranked';
 const action=busy?'Searching…':queued?'Rejoin ranked':'Find match';
 const ladder=rankNames.map((name,i)=>'<div class="r283-rank-tier" '+(known&&matches>=5&&i===rank.tier?'aria-current="step"':'')+'><img src="'+RL5_BADGES[i]+'" alt="" loading="lazy"><b>'+safeText(name)+'</b><small>'+rankBounds[i].toLocaleString('en-US')+' RP</small></div>').join('');
 const rows=(rank170Profile?.history||[]).slice(0,5).map(x=>{const d=Number(x.rating_after)-Number(x.rating_before);return '<li><b>'+safeText(String(x.outcome||'').toUpperCase())+'</b><span>'+Number(x.rating_before)+' → '+Number(x.rating_after)+'</span><strong>'+(d>0?'+':'')+d+' RP</strong></li>'}).join('');
 return `<section id="rank170Panel" class="r283-rank-panel ${busy?'u174-searching':''}">
  <section class="r283-content r283-duel-copy" aria-labelledby="r283-ranked-title">
   <span class="r285-rank-eyebrow">Redline League</span>
   <h1 id="r283-ranked-title" class="r283-title">Ranked</h1>
   <h2>The Duel</h2>
   <dl class="r285-duel-facts"><div><dt>Circuit</dt><dd>Grand Gorge</dd></div><div><dt>Format</dt><dd>1v1 · 3 laps</dd></div></dl>
   <div class="r283-rank-action">
    <button type="button" class="r283-primary" data-op="${primary}" ${busy||(!queued&&!enabled)||!signed?'disabled':''}>${action}<span aria-hidden="true">→</span></button>
    ${signed&&(busy||queued)?'<button type="button" data-op="net-rank-cancel170">Cancel queue</button>':''}
   </div>
   <p id="rank170Status" class="r283-queue-status" role="status">${safeText(signed?rank170State:'Sign in to compete.')}</p>
  </section>
  <section class="r283-card r285-opponent" aria-labelledby="r285-opponent-title">
   <span class="r285-rank-eyebrow">Starting grid</span>
   <div class="r285-opponent-scan" aria-hidden="true"><span>?</span></div>
   <h3 id="r285-opponent-title">Opponent</h3>
   <p>${busy?'Searching for a pilot':queued?'Queue saved':'Awaiting opponent'}</p>
   <footer><span>Your aircraft</span><strong>${safeText(airframes[model]||'Kestrel X4')}</strong></footer>
  </section>
  <aside class="r283-card r285-current-rank" aria-labelledby="r285-current-title">
   <div class="r285-current-heading">
    ${known?'<img src="'+RL5_BADGES[rank.tier]+'" alt="" width="54" height="54">':''}
    <div><span class="r285-rank-eyebrow">Your rank</span><h3 id="r285-current-title">${safeText(rank.name)}</h3></div>
   </div>
   ${known?`<div class="r285-rating"><strong>${rank.rp.toLocaleString('en-US')}</strong> RP${rank.band?' <small>'+safeText(rank.band)+' band</small>':''}</div>
   <div class="r285-next-heading"><span>${safeText(rank.target)}</span><b>${safeText(rank.message)}</b></div>
   <progress value="${rank.progress}" max="${rank.max}" aria-label="${safeText(rank.label)}"></progress>`:`<p>${safeText(rank.message)}</p>`}
  </aside>
  <div class="r283-lower r283-ranked-lower">
   <section class="r283-card r283-online-details r286-ranked-stats" aria-labelledby="r286-ranked-details">
    <h2 id="r286-ranked-details">Ranked details</h2>
    ${known?`<p>${rank.rp.toLocaleString('en-US')} RP · ${matches} matches · ${Number(p.wins)||0} wins${matches<5?' · Provisional':''}</p>`:'<p>No verified rating available.</p>'}
    <div class="r283-rank-ladder" aria-label="Rating divisions">${ladder}</div>
    <h3>Recent verified results</h3>${rows?'<ul class="r283-rank-history">'+rows+'</ul>':'<p>Your verified results will appear here.</p>'}
   </section>
   <section class="r283-card r283-online-details r286-ranked-rules" aria-labelledby="r286-ranked-rules">
    <h2 id="r286-ranked-rules">Duel rules</h2><p>Grand Gorge, three laps, matched aircraft and official handling settings. Both pilots must finish to earn rating points.</p>
    <div class="r273-circuit-line"><img src="assets/ui/route-grand.svg" alt="Grand Gorge route diagram" loading="lazy"></div>
   </section>
   ${rank225Fleet()}
  </div>
 </section>`;
}

function r283OnlineMenu(ranked){
 let name='PILOT';
 try{name=localStorage.getItem('redline_mp_pilot_name')||'PILOT';}catch{}
 const params=new URLSearchParams(location.search),invite=params.get('room')||'',ghost=params.get('ghost');
 const callsign=`<label for="rlOnlineName">Pilot callsign</label><input id="rlOnlineName" class="rl-net-input" maxlength="18" autocomplete="nickname" value="${safeText(name)}" placeholder="Your racer name">`;
 const status=`<p class="r283-online-status" id="rlNetError" role="status">${safeText(error||'')}</p>`;
 if(ranked)return `<main class="r283-view r283-ranked" data-r283-art="grand">${rankPanel()}
   <section class="r283-card r283-online-details r283-online-pilot"><h2>Pilot setup</h2>${callsign}</section></main>`;
 const course=redlineUI.config.course;
 const reconnect=sessionStorage.getItem(RECONNECT_KEY)?'<button type="button" data-op="net-resume">Reconnect saved room</button>':'';
 return `<main class="r283-view r283-casual" data-r283-art="iron">
  <section class="r283-content r283-casual-copy" aria-labelledby="r283-casual-title">
   <h1 id="r283-casual-title" class="r283-title">Casual</h1>
   <h2>Fly with friends</h2><p class="r283-meta">Up to six pilots</p>
   <div class="r283-room-grid">
    <form class="r283-card r283-room-card" data-r283-room-form="host">
     <h3>Host a room</h3>
     <fieldset class="r283-privacy"><legend>Room visibility</legend>
      <label><input type="radio" name="r283-visibility" value="public" checked><span>Public</span></label>
      <label><input type="radio" name="r283-visibility" value="private"><span>Private</span></label>
     </fieldset>
     <button type="submit" class="r283-primary" data-r283-submit data-op="net-create-public">Create room</button>
    </form>
    <form class="r283-card r283-room-card" data-r283-room-form="join">
     <h3>Join a room</h3><label class="r283-room-code-label" for="rlOnlineCode">Room code</label>
     <input id="rlOnlineCode" class="rl-net-input code" value="${safeText(fmtCode(invite))}" placeholder="Room code" maxlength="11" inputmode="text" autocomplete="off" spellcheck="false" autocapitalize="characters">
     <button type="submit" data-r283-submit data-op="net-join">Join</button>
    </form>
   </div>
   ${status}${reconnect}
  </section>
  <div class="r283-lower r283-casual-lower">
   <section class="r283-card r283-online-details"><h2>Public rooms</h2>${publicHTML()}</section>
   <section class="r283-card r283-online-details r283-room-settings"><h2>Room setup</h2>${callsign}
    <label for="rl137RoomCourse">Race circuit</label><select class="rl-net-input" id="rl137RoomCourse">
    ${[['grand','Grand Gorge'],['iron','Iron Tide'],['frost','Frost Vein']].map(([id,label])=>'<option value="'+id+'" '+((['iron','frost'].includes(course)?course:'grand')===id?'selected':'')+'>'+label+'</option>').join('')}
    </select>
   </section>
   ${isUuid(ghost)?`<section class="r283-card r283-ghost"><b>Shared ghost invitation</b><button type="button" data-op="net-ghost-play-${ghost}">Load ghost</button></section>`:''}
  </div>
 </main>`;
}

function paintRank170(){
 const el=document.getElementById('rank170Panel');
 if(el){
  const active=document.activeElement;
  const selector=el.contains(active)?(active?.dataset.op?'[data-op="'+CSS.escape(active.dataset.op)+'"]':active?.dataset.r225Ranked?'[data-r225-ranked="'+CSS.escape(active.dataset.r225Ranked)+'"]':null):null;
  el.outerHTML=rankPanel();
  const updated=document.getElementById('rank170Panel');
  if(selector){
   const target=updated?.querySelector(selector);
   if(target&&!target.disabled)target.focus({preventScroll:true});
   else (updated?.querySelector('[data-op=net-rank-cancel170]:not([disabled]),.r283-rank-action .r283-primary:not([disabled])')
         ||document.querySelector('.r283-shell [data-op=ranked224]'))?.focus({preventScroll:true});
  }
 }
 document.dispatchEvent(new Event('redline-rank-profile224'));
}

module.exports=out=>{
 const read=n=>fs.readFileSync(path.join(out,n),'utf8');
 const write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
 const edit=(s,a,b)=>{assert.equal(s.split(a).length-1,1,'V283 online anchor '+a.slice(0,95));return s.replace(a,()=>b);};
 const span=(s,a,b,replace)=>{const i=s.indexOf(a),j=s.indexOf(b,i+1);assert(i>=0&&j>i,'V283 online span '+a);return s.slice(0,i)+replace+s.slice(j);};
 let h=read('game.html'),old=h.match(/assets\/engine163\/[a-f0-9]{24}\.js/)?.[0];assert(old);
 let s=read(old);
 s=span(s,'function rankPanel(){','async function refreshRank170(){',r285RankProgress.toString()+'\n'+rankPanel.toString()+'\n'+paintRank170.toString()+'\n');
 s=edit(s,' function menuHTML(){',r283OnlineMenu.toString()+'\n function menuHTML(){');
 s=edit(s,'bind,menuHTML,lobbyHTML,resultHTML','bind,menuHTML,r283OnlineMenu,lobbyHTML,resultHTML');
 s=edit(s,"console.warn('[REDLINE ONLINE]',msg);const el=document.getElementById('rlNetError');","console.warn('[REDLINE ONLINE]',msg);const el=document.getElementById('rank170Status')||document.getElementById('rlNetError');");
 s=span(s,' function renderMP(){',' function renderLobby(){'," function renderMP(){return REDLINE_ONLINE.r283OnlineMenu(!window.REDLINE_SESSION159.snapshot().guest&&u172OnlineTab==='ranked');}\n");
 s=span(s,"  const grid=main.querySelector('.rl5-menu-grid'),rank=grid?", " }else delete document.body.dataset.r224Online;", `  main.addEventListener('change',event=>{
   if(!event.target.matches('input[name="r283-visibility"]'))return;
   const submit=main.querySelector('[data-r283-room-form=host] [data-r283-submit]');
   if(submit)submit.dataset.op=event.target.value==='public'?'net-create-public':'net-create';
  });
  main.addEventListener('submit',event=>{
   if(!event.target.matches('[data-r283-room-form]'))return;
   event.preventDefault();
  });
`);
 s=edit(s,`<button class="rl-back" data-op="net-leave">← LEAVE \${ranked?'QUEUE':'ROOM'}</button>`,
  `<button type="button" class="rl-back r286-leave" data-op="net-leave"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6"/></svg><span>Leave \${ranked?'queue':'room'}</span></button>`);
 s=edit(s,`>COPY CODE</button><button class="rl-net-copy" data-op="net-share">INVITE LINK ↗</button>`,
  `>Copy code</button><button class="rl-net-copy" data-op="net-share">Invite link</button>`);
 const css=fs.readFileSync(path.join(__dirname,'ui283-online.css'),'utf8');
 const hash=t=>crypto.createHash('sha256').update(t).digest('hex');
 write('ui283-online.css',css);
 h=edit(h,'</head>',`<link rel="stylesheet" href="ui283-online.css?v=${hash(css).slice(0,12)}"></head>`);
 new vm.Script(s);
 const next='assets/engine163/'+hash(s).slice(0,24)+'.js';
 write(next,s);fs.unlinkSync(path.join(out,old));write('game.html',edit(h,old,next));
 console.log('V283_ONLINE_BUILD_PASS');
};
