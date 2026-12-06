(function(root){'use strict';
const RELEASE=263,LOAD_LIMIT=45000,RESTORE_LIMIT=12000;
const descriptions={
 load:{title:'Race could not start',body:'The selected course or aircraft could not finish loading. Your settings and pilot progress are unchanged.',primary:'Retry race',secondary:'Course selection'},
 timeout:{title:'Race preparation timed out',body:'The game stopped waiting for the selected assets. Retry when your connection is stable, or choose another course.',primary:'Retry race',secondary:'Course selection'},
 graphics:{title:'Graphics connection interrupted',body:'The browser lost access to its graphics context. The game is attempting to recover.',primary:'Reload game',secondary:'Return to home'},
 restored:{title:'Graphics restored',body:'Rendering is available again. Resume when you are ready.',primary:'Resume race',secondary:'Return to course'},
 online:{title:'Graphics connection interrupted',body:'The online race may continue on the server while your display recovers. Reloading may interrupt your race.',primary:'Reload game',secondary:null},
 onlineRestored:{title:'Graphics restored',body:'Your online race may have advanced while the display was unavailable.',primary:'Return to race',secondary:null},
 graphicsTimeout:{title:'Graphics recovery unavailable',body:'Reload the game to rebuild graphics resources. An unfinished race may be lost.',primary:'Reload game',secondary:'Return to home'},
 support:{title:'Support & diagnostics',body:'Copy a technical report for troubleshooting. It includes the game version, course, aircraft and viewport only; no account details or tokens.',primary:'Close',secondary:null},
 startup:{title:'REDLINE could not initialize',body:'A required graphics or game component failed to load. Reload to try again.',primary:'Reload game',secondary:'Return to home'}
};
function classify(error){return error?.name==='RaceLoadTimeout'?'timeout':'load';}
function withDeadline(work,ms=LOAD_LIMIT,timers={set:setTimeout,clear:clearTimeout}){let timer;return Promise.race([Promise.resolve().then(work),new Promise((_,reject)=>{timer=timers.set(()=>reject(Object.assign(Error('Race preparation timed out'),{name:'RaceLoadTimeout'})),ms);})]).finally(()=>timers.clear(timer));}
function diagnostics(env={}){const allow=(s,values)=>values.includes(s)?s:'unknown';return {release:RELEASE,issue:allow(env.issue,Object.keys(descriptions)),course:allow(env.course,['raven','grand','iron','frost']),airframe:allow(env.airframe,['kestrel','blade','copper','spirit','delorean','podracer','apex','batmobile','skycar']),screen:allow(env.screen,['race','loading','course','solo','settings','landing','multiplayer','lobby','results']),graphics:env.software?'software':'hardware-or-unknown',online:env.online===true,viewport:[Math.max(0,Math.min(10000,Math.round(Number(env.width)||0))),Math.max(0,Math.min(10000,Math.round(Number(env.height)||0)))]};}
function create({doc=root.document,env=()=>({}),reload=()=>root.location.reload(),home=()=>root.location.assign('./')}={}){
 let el=null,state=null,actions={},timer=null,previousFocus=null,serial=0;
 function clearTimer(){if(timer!==null){clearTimeout(timer);timer=null;}}
 function close(){clearTimer();serial++;state=null;actions={};if(el){el.hidden=true;el.querySelector('[data-r263-copy]').textContent='Copy diagnostics';}try{if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true});}catch{}previousFocus=null;}
 function report(){return diagnostics({...env(),issue:state});}
 function ensure(){if(el)return el;el=doc.createElement('aside');el.id='r263Recovery';el.hidden=true;el.setAttribute('role','alertdialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','r263Title');el.setAttribute('aria-describedby','r263Body');el.innerHTML='<section><header><span>REDLINE / RECOVERY</span><small>V263</small></header><h2 id="r263Title"></h2><p id="r263Body"></p><p class="r263-status" aria-live="polite"></p><div class="r263-actions"><button data-r263-primary></button><button data-r263-secondary></button></div><button class="r263-copy" data-r263-copy>Copy diagnostics</button><textarea aria-label="Diagnostic report" readonly hidden></textarea></section>';doc.body.append(el);
 el.addEventListener('keydown',e=>{if(e.key==='Tab'){const controls=[...el.querySelectorAll('button:not([hidden]),textarea:not([hidden])')];if(!controls.length)return;if(e.shiftKey&&doc.activeElement===controls[0]){e.preventDefault();controls.at(-1).focus();}else if(!e.shiftKey&&doc.activeElement===controls.at(-1)){e.preventDefault();controls[0].focus();}}});
 for(const k of ['primary','secondary'])el.querySelector('[data-r263-'+k+']').addEventListener('click',()=>{const action=actions[k];if(typeof action!=='function')return;close();action();});
 el.querySelector('[data-r263-copy]').addEventListener('click',async()=>{const btn=el.querySelector('[data-r263-copy]'),ta=el.querySelector('textarea'),text=JSON.stringify(report(),null,2);try{if(!root.navigator?.clipboard?.writeText)throw Error('Clipboard unavailable');await root.navigator.clipboard.writeText(text);btn.textContent='Diagnostics copied';}catch{ta.value=text;ta.hidden=false;ta.focus();ta.select();btn.textContent='Select and copy report';}});return el;}
 function open(kind,handlers={}){const d=descriptions[kind];if(!d)return;const e=ensure();clearTimer();if(e.hidden)previousFocus=doc.activeElement;serial++;state=kind;actions={primary:handlers.primary||reload,secondary:handlers.secondary||home};e.dataset.issue=kind;e.querySelector('h2').textContent=d.title;e.querySelector('#r263Body').textContent=d.body;e.querySelector('.r263-status').textContent=kind==='graphics'?'Attempting recovery…':kind==='online'?'Online race in progress':'';
 for(const k of ['primary','secondary']){const b=e.querySelector('[data-r263-'+k+']');b.hidden=!d[k];b.textContent=d[k]||'';}
 e.querySelector('textarea').hidden=true;e.querySelector('[data-r263-copy]').textContent='Copy diagnostics';e.hidden=false;e.querySelector('[data-r263-primary]').focus({preventScroll:true});
 if(kind==='graphics'){const token=serial;timer=setTimeout(()=>{if(token===serial&&state==='graphics')open('graphicsTimeout',handlers);},RESTORE_LIMIT);}
 }
 return {open,close,snapshot:()=>({issue:state,visible:!!el&&!el.hidden,report:report()}),report};
}
const api={RELEASE,LOAD_LIMIT,RESTORE_LIMIT,descriptions,classify,withDeadline,diagnostics,create};if(typeof module==='object'&&module.exports)module.exports=api;root.REDLINE_RECOVERY263=api;
})(globalThis);
