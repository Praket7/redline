// Injected into the existing multiplayer closure. No legacy ranking writes.
let rank170Profile=null,rank170State='Checking competitive availability…',rank170Epoch=0,rank170Busy=false,rank170Flight=null;
const ranked170=()=>cred?.ranked170===true;
function rankPanel(){
 const signed=window.REDLINE_SESSION159?.snapshot().authenticated,p=rank170Profile?.profile||{rating:1000,matches:0,wins:0};
 const history=(rank170Profile?.history||[]).slice(0,5).map(x=>'<li>'+safeText(x.outcome.toUpperCase())+' · '+Number(x.rating_before)+' → '+Number(x.rating_after)+' RP</li>').join('');
 return '<section class="rl5-rank-panel" id="rank170Panel"><div><div><small>COMPETITIVE / SEASON ONE</small><h2>'+rankName(p)+'</h2><b>'+Number(p.rating)+' RP · '+Number(p.matches)+' MATCHES · '+Number(p.wins)+' WINS</b></div></div><p>Verified 1v1 · Grand Gorge · 3 laps · Identical Kestrels · No AI.</p><p role="status" id="rank170Status">'+safeText(signed?rank170State:'Verify your email and sign in to compete.')+'</p><button class="rl-action primary" data-op="net-ranked" '+(!signed||rank170Busy||rank170Profile?.enabled!==true?'disabled':'')+'><b>FIND RANKED MATCH</b><span>→</span></button><button class="rl5-small" data-op="net-rank-cancel170" '+(!signed?'disabled':'')+'>Cancel queue</button><button class="rl5-small" data-op="net-rank-rejoin" '+(!signed?'disabled':'')+'>Resume queue / match</button><p>Both pilots must finish for rating to change. Incomplete matches are not rated.</p>'+(history?'<h3>Recent verified results</h3><ul>'+history+'</ul>':'')+'</section>';
}
function paintRank170(){const el=document.getElementById('rank170Panel');if(el)el.outerHTML=rankPanel();}
async function refreshRank170(){
 if(!window.REDLINE_SESSION159?.snapshot().authenticated)return;
 try{rank170Profile=await rpc('redline_rank170_status',{});if(!rank170Busy)rank170State=rank170Profile.enabled?'Ready for competitive matchmaking.':'Ranked is awaiting release verification.';}
 catch(e){rank170Profile=null;rank170State='Ranked service unavailable. Retry from this page.';}paintRank170();
}
function rank170Secret(){let k=sessionStorage.getItem('redline170.queue');if(!/^[a-f0-9]{48}$/.test(k||'')){k=Array.from(crypto.getRandomValues(new Uint8Array(24)),x=>x.toString(16).padStart(2,'0')).join('');sessionStorage.setItem('redline170.queue',k);}return k;}
async function cancelRank170(){const epoch=++rank170Epoch;rank170Busy=rankBusy=true;try{await rank170Flight?.catch(()=>{});await rpc('redline_rank170_cancel',{});sessionStorage.removeItem('redline170.queue');rank170State='Queue cancelled.';}catch(e){rank170State=e.message;}finally{if(epoch===rank170Epoch){rank170Busy=rankBusy=false;paintRank170();}}}
async function rankQueue(){
 if(rankBusy||partyBusy||rank170Busy)return;if(!window.REDLINE_SESSION159?.snapshot().authenticated){showError('Verify your email and sign in to compete.');return;}
 rank170Busy=rankBusy=true;const attempt=++rank170Epoch;const name=(document.getElementById('rlOnlineName')?.value||'PILOT').trim().slice(0,18)||'PILOT';
 try{
  const stat=await rpc('redline_rank170_status',{});if(!stat.enabled)throw Error('Ranked matchmaking is awaiting release verification.');
  rank170State='Connecting to ranked race server…';paintRank170();if(!await SHARED.ensureAuthority('grand')||!window.REDLINE_RANK170_AUTHORITY)throw Error('Ranked authority is not ready. Try again shortly.');
  if(attempt!==rank170Epoch)return;
  if(cred){if(ranked170()&&room?.stage==='lobby'){redlineUI.go('lobby');return;}if(ranked170()&&SHARED.racing)throw Error('Complete the active race before queuing again.');await leave(true);}
  if(attempt!==rank170Epoch)return;
  const key=rank170Secret();rank170State='Searching for a pilot near your rating…';paintRank170();
  while(attempt===rank170Epoch&&redlineUI.current==='multiplayer'){
   const pending=rpc('redline_rank170_queue',{p_name:name,p_secret:key});rank170Flight=pending;let d;try{d=await pending;}finally{if(rank170Flight===pending)rank170Flight=null;}if(attempt!==rank170Epoch)return;
   if(d.state==='matched'){
    if(d.ranked170!==true||d.room?.course!=='grand'||!d.id)throw Error('Invalid ranked room metadata');
    remember({...d,secret:key});redlineUI.config.model='kestrel';redlineUI.config.course='grand';redlineUI.config.handlingMode='sport';localStorage.setItem('redline_v16_options',JSON.stringify(redlineUI.config));redlineSyncAirframe();
    rankKnown=true;rankInfo={ranked:false};started=false;racing=false;finishing=false;rank170State='Opponent found.';paintRank170();
    if(!ensureRoomWorld(d.room))return;await SHARED.connect(cred,room,name,'kestrel');redlineUI.go('lobby');setStatus('RANKED LOBBY');startPolling();await poll();return;
   }
   if(d.state!=='waiting')throw Error('Invalid matchmaking response');await new Promise(r=>setTimeout(r,2000));
  }
 }catch(e){if(attempt===rank170Epoch){rank170State=e.message;showError(e.message);}}finally{if(attempt===rank170Epoch){rank170Busy=rankBusy=false;paintRank170();}}
}
async function reclaimRank(){if(!sessionStorage.getItem('redline170.queue')){showError('No queue key saved in this tab. Cancel any existing queue and start a new match.');return;}return rankQueue();}
