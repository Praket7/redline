// Local, voluntary playtest. No upload, raw keys, account identifier or replay coordinates.
const r231Fixture=location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).get('studyFixture')==='1'&&new URLSearchParams(location.search).has('redlineTest');
const r231Test=new URLSearchParams(location.search).has('redlineTest')&&!r231Fixture;
const r231Store=r231Fixture?{getItem:k=>sessionStorage.getItem(k+'-fixture'),setItem:(k,v)=>sessionStorage.setItem(k+'-fixture',v),removeItem:k=>sessionStorage.removeItem(k+'-fixture')}:{getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v),removeItem:k=>localStorage.removeItem(k)};
let r231Attempt=null,r231Message='',r231StorageError=false;
function r231Read(){try{return REDLINE_STUDY231.read(r231Store);}catch(_){return null;}}
function r231Save(s){try{if(REDLINE_STUDY231.save(r231Store,s))return true;}catch(_){}r231StorageError=true;return false;}
function r231Fail(reason){const a=r231Attempt;if(!a||a.closed)return;a.closed=true;if(a.input.covered<5&&reason==='abandoned')return;const s=r231Read();if(s&&s.id===a.id&&s.rows.length===a.plan.index&&!s.pending){REDLINE_STUDY231.fail(s,a.plan,reason);r231Save(s);}r231Message='Attempt not counted ('+reason+'). Repeat this run.';}
function r231Start(){
 if(r231Attempt&&!r231Attempt.closed)r231Fail(r231Attempt.finished?'unsettled':'abandoned');
 r231Attempt=null;r231Message='';
 if(r231Test||!r229Frozen?.eligible||r229Frozen.level!=='adaptive')return;
 const s=r231Read(),plan=s&&REDLINE_STUDY231.begin(s,r229Frozen.key);if(!plan)return;
 r229Frozen.pace=plan.pace;r229Frozen.samples=s.rows.filter(r=>r.kind==='training').length;
 r231Attempt={id:s.id,plan,input:REDLINE_STUDY231.createInput(),closed:false,finished:false};
}
function r231Capture(t){const a=r231Attempt;if(!a||a.closed||mode!=='run'||r214Settling)return;
 REDLINE_STUDY231.sampleInput(a.input,t,st.spd,lastVectorCommand);}
function r231Interaction(e){if(r231Attempt&&!r231Attempt.closed&&(mode==='run'||mode==='count')&&e.isTrusted&&!e.target?.closest?.('input,select,textarea,button,[contenteditable]'))r231Attempt.input.trusted=Math.min(100,r231Attempt.input.trusted+1);}
addEventListener('keydown',r231Interaction,true);
addEventListener('pointerdown',r231Interaction,true);
addEventListener('pointermove',e=>{if(e.pointerType==='touch'||document.pointerLockElement===Rn.domElement)r231Interaction(e);},true);
addEventListener('pagehide',()=>{if(r231Attempt&&!r231Attempt.closed)r231Fail(r231Attempt.finished?'unsettled':'abandoned');});
function r231Gamepad(gp){if(r231Attempt&&!r231Attempt.closed&&mode==='run'&&Array.from(gp.axes||[]).some(v=>Number.isFinite(v)&&Math.abs(v)>.2))r231Attempt.input.trusted=1;}
function r231Settle(f,bots){
 const a=r231Attempt;if(!a)return false;if(a.closed)return true;if(!f)return true;a.finished=true;if(!f.done)return true;
 if(f.expired){r231Fail('unsettled');return true;}
 const s=r231Read(),r=REDLINE_S2.studySnapshot();
 if(!s||s.id!==a.id||!r229Frozen?.eligible||!r229Offline()||r229Key()!==a.plan.key||rivalLevel154()!=='adaptive'||!r||Math.abs(r.time-f.playerTime)>.01||r.sectors.length!==sprintGateCount()*sprintMaxLaps()||bots.some(b=>b.aiLastGate154!==r.sectors.length||b.ai154?.level!=='adaptive')){r231Fail('invalid');return true;}
 if(a.plan.kind==='training'&&!r.clean){r231Fail('recovery');return true;}
 if(!REDLINE_STUDY231.settle(s,a.plan,{...r,player:f.playerTime,rivals:bots.map(b=>b.finishSec),input:a.input})){r231Fail('invalid');return true;}
 a.closed=true;if(!r231Save(s)){r231Message='Playtest storage unavailable. This race was not saved.';return true;}r231Message='Race saved locally. Rate the experience to advance.';return true;
}
function r231New(){const bytes=new Uint8Array(12);crypto.getRandomValues(bytes);const id=Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('');return REDLINE_STUDY231.create(id,bytes[0]%2);}
function r231Escape(x){return String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function r231Stage(s){if(s.pending)return 'Race recorded · feedback required';if(s.rows.length===REDLINE_STUDY231.MAX)return 'Playtest complete · export results';const p=REDLINE_STUDY231.phase(s);return p?p.kind==='training'?'Calibration '+(p.index+1)+' of 3':'Evaluation '+(p.index-2)+' of 4':'Playtest paused';}
function r231Controls(s){return '<div class="r231-actions"><button type="button" data-study231="export">Export report</button><button type="button" data-study231="toggle">'+(s.enabled?'Pause':'Resume')+'</button><button type="button" data-study231="delete">Delete local report</button></div>';}
function r231Rating(s){if(!s.pending)return '';const questions=[['challenge','Challenge','Too easy','Too hard'],['enjoyment','Enjoyment','Not enjoyable','Very enjoyable'],['fairness','Rival fairness','Unfair','Very fair'],['again','Would race again','Definitely not','Definitely yes']];return '<form class="r231-form" id="r231Rating"><p>Rate the race you just played. Challenge 3 means just right.</p>'+questions.map(([key,label,lo,hi])=>'<label>'+label+'<select name="'+key+'" required><option value="">Select 1–5</option>'+[1,2,3,4,5].map(n=>'<option value="'+n+'">'+n+(n===1?' — '+lo:n===5?' — '+hi:key==='challenge'&&n===3?' — Just right':'')+'</option>').join('')+'</select></label>').join('')+'<button type="submit">Save feedback</button></form>';}
function r231Body(result){if(r231Test)return '';const s=r231Read();if(!s)return result?'':'<p>Help tune REDLINE against actual player races. Seven completed races on one setup: three calibration, four comparison. The report stays on this device until you choose to export it. No account data or raw inputs are collected.</p><button type="button" data-study231="join">Join voluntary playtest</button>';
 const info=REDLINE_STUDY231.summarize(s),match=!s.key||s.key===r229Key(redlineUI.config.course),ready=rivalLevel154()==='adaptive'&&match;
 const status=result&&r231Attempt&&!r231Attempt.closed?'Waiting for all rivals to finish…':r231Stage(s);
 return '<p class="r231-stage">'+r231Escape(status)+'</p><p>'+s.rows.length+'/7 rated races · '+info.failedAttempts+' incomplete attempts'+(info.pairedEvaluations?' · '+info.pairedEvaluations+'/2 comparison pairs':'')+'</p>'+
 (!result&&!ready&&s.enabled&&!s.pending&&s.rows.length<7?'<p>Select Adaptive rival skill and keep the original course, aircraft, handling, assists and rival count.</p>':'')+
 (!result&&!s.key?'<p>Choose your preferred course and aircraft, select Adaptive, then keep the same setup for all seven runs.</p>':'')+
 (result&&r231Message?'<p role="status">'+r231Escape(r231Message)+'</p>':'')+
 (r231StorageError?'<p role="alert">Browser storage is unavailable. Changes may not be saved.</p>':'')+
 r231Rating(s)+r231Controls(s);
}
function r231SetupHTML(){return r231Test?'':'<details class="r231-panel" '+(r231Read()?.enabled?'open':'')+'><summary>Human playtest</summary><div id="r231Setup">'+r231Body(false)+'</div></details>';}
function r231ResultHTML(){return r231Test||REDLINE_ONLINE.isRacing||REDLINE_SHARED_WORLD.racing||!r231Read()?'':'<section class="r231-panel r231-results"><h3>HUMAN PLAYTEST</h3><div id="r231Result">'+r231Body(true)+'</div></section>';}
function r231Refresh(){const a=document.getElementById('r231Setup'),b=document.getElementById('r231Result');if(a)a.innerHTML=r231Body(false);if(b)b.innerHTML=r231Body(true);}
document.addEventListener('click',e=>{
 const b=e.target.closest?.('[data-study231]');if(!b||r231Test)return;e.preventDefault();e.stopPropagation();const op=b.dataset.study231;let s=r231Read();
 if(op==='join'&&!s){if(!confirm('Join a voluntary local playtest? Only export races you actually played. No automatic upload. You can pause or delete this report at any time.'))return;s=r231New();r231Save(s);}
 else if(s&&op==='toggle'){s.enabled=!s.enabled;r231Save(s);if(!s.enabled&&r231Attempt)r231Attempt.closed=true;}
 else if(s&&op==='delete'){if(!confirm('Delete all local playtest data? Normal game progress will be kept.'))return;try{r231Store.removeItem(REDLINE_STUDY231.KEY);}catch(_){}if(r231Attempt)r231Attempt.closed=true;}
 else if(s&&op==='export'){const report={...s,source:r231Fixture?'synthetic-browser-fixture':s.source,summary:REDLINE_STUDY231.summarize(s),provenance:r231Fixture?'Synthetic fixture; NOT HUMAN':'Client-side self-attestation; not independently verified as human. No account or identifying information.'};const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='redline-playtest-'+s.id+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);return;}
 r231Refresh();
},true);
document.addEventListener('submit',e=>{if(e.target.id!=='r231Rating'||r231Test)return;e.preventDefault();e.stopPropagation();const s=r231Read();if(!s)return;const f=new FormData(e.target),x=Object.fromEntries(['challenge','enjoyment','fairness','again'].map(k=>[k,Number(f.get(k))]));if(REDLINE_STUDY231.rate(s,x)){r231Save(s);r231Message='Feedback saved.';r231Refresh();}},true);
