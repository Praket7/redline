(function(root){'use strict';
const courses=['raven','grand','iron','frost'],names={raven:'Raven Sprint',grand:'Grand Gorge',iron:'Iron Tide',frost:'Frost Vein'},DAY=86400000,KEY='redline260.pilot.',MAX=512;
const date=t=>new Date(t).toISOString().slice(0,10),week=t=>{const d=new Date(t);return date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()-((d.getUTCDay()+6)%7)));};
const int=(v,max=100000000)=>Number.isSafeInteger(v)&&v>=0?Math.min(v,max):0;
const fresh=()=>({version:1,total:0,clean:0,xp:0,courseCounts:{},best:{},daily:{},weekly:{},recent:[]});
const validDay=k=>/^\d{4}-\d{2}-\d{2}$/.test(k)&&Number.isFinite(Date.parse(k+'T00:00:00Z'));
const safeTime=v=>typeof v==='number'&&Number.isFinite(v)&&v>0&&v<=7200;
const scope=o=>typeof o==='string'&&o.length>0&&o.length<=128?KEY+encodeURIComponent(o):null;
function sanitize(v){const s=fresh();if(!v||v.version!==1)return s;for(const k of ['total','clean','xp'])s[k]=int(v[k]);s.clean=Math.min(s.total,s.clean);for(const c of courses){s.courseCounts[c]=int(v.courseCounts?.[c]);if(safeTime(v.best?.[c]))s.best[c]=v.best[c];}for(const [k,x] of Object.entries(v.daily||{}).filter(([k])=>validDay(k)).sort(([a],[b])=>a.localeCompare(b)).slice(-35)){s.daily[k]={count:int(x?.count),challenge:x?.challenge===true};}for(const [k,x] of Object.entries(v.weekly||{}).filter(([k])=>validDay(k)).sort(([a],[b])=>a.localeCompare(b)).slice(-12)){s.weekly[k]={count:int(x?.count),courses:courses.filter(c=>Array.isArray(x?.courses)&&x.courses.includes(c))};}s.recent=Array.isArray(v.recent)?[...new Set(v.recent.filter(x=>typeof x==='string'&&/^[a-zA-Z0-9-]{8,80}$/.test(x)))].slice(-MAX):[];return s;}
const achievements=[['first','First finish',s=>s.total>=1],['clean','Clean line',s=>s.clean>=1],['tour','World tour',s=>courses.every(c=>s.courseCounts[c]>0)],['ten','Tenacious',s=>s.clean>=10],['twentyfive','Veteran pilot',s=>s.clean>=25],['fifty','Flight master',s=>s.clean>=50]];
const levels=[['Cadet',0],['Pilot',500],['Ace',1500],['Vanguard',3500],['Legend',7500]];
function create({storage,owner,now=Date.now,id=()=>globalThis.crypto.randomUUID()}={}){
 let key=null,run=null,last=null,available=false;
 function read(){if(!key)return fresh();try{return sanitize(JSON.parse(storage.getItem(key)||'null'));}catch{return fresh();}}
 function persist(s){if(!key)return false;try{storage.setItem(key,JSON.stringify(s));available=true;return true;}catch{available=false;return false;}}
 function setOwner(){const k=scope(owner());if(k!==key){key=k;run=null;last=null;available=!!k;}}
 function begin(cfg,online,spec){setOwner();last=null;run=key&&!online&&courses.includes(cfg.course)&&!['free','academy'].includes(spec?.mode)?{id:id(),key,course:cfg.course,day:date(now()),week:week(now()),daily:spec?.kind==='daily'&&spec.day===date(now()),standard:!spec,done:false}:null;}
 function finish(r){setOwner();if(!run||run.done||run.key!==key)return null;run.done=true;if(r?.completed!==true||!safeTime(r.time)||r.online===true||r.course!==run.course)return null;
 const s=read();if(s.recent.includes(run.id))return null;const before=achievements.filter(a=>a[2](s)).map(a=>a[0]);const clean=r.clean===true;let xp=20,personalBest=false,dailyReward=false,weeklyReward=false;s.total++;
 if(clean){s.clean++;s.courseCounts[run.course]=(s.courseCounts[run.course]||0)+1;xp+=30;const prev=s.best[run.course];if(run.standard&&(!prev||r.time<prev)){s.best[run.course]=r.time;xp+=15;personalBest=true;}
 const d=s.daily[run.day]||{count:0,challenge:false};d.count++;if(run.daily&&!d.challenge){d.challenge=true;xp+=75;dailyReward=true;}s.daily[run.day]=d;
 const w=s.weekly[run.week]||{count:0,courses:[]};const was=w.count>=5&&w.courses.length>=3;w.count++;if(!w.courses.includes(run.course))w.courses.push(run.course);if(!was&&w.count>=5&&w.courses.length>=3){xp+=150;weeklyReward=true;}s.weekly[run.week]=w;
 }
 const unlocked=achievements.filter(a=>a[2](s)&&!before.includes(a[0])).map(a=>({id:a[0],label:a[1]}));xp+=unlocked.length*50;s.xp+=xp;s.recent.push(run.id);
 if(!persist(sanitize(s)))return last={saved:false,xp:0,unlocked:[]};return last={saved:true,xp,personalBest,dailyReward,weeklyReward,unlocked,clean,course:run.course};}
 function snapshot(){setOwner();const s=read(),t=now(),d=s.daily[date(t)]||{count:0,challenge:false},w=s.weekly[week(t)]||{count:0,courses:[]},lv=levels.findLastIndex(x=>s.xp>=x[1]);return {enabled:!!key,available,total:s.total,clean:s.clean,xp:s.xp,level:levels[lv][0],next:levels[lv+1]?.[1]??null,daily:d,weekly:w,day:date(t),week:week(t),achievements:achievements.map(a=>({id:a[0],label:a[1],unlocked:a[2](s)})),nextCourse:courses.find(c=>!w.courses.includes(c))||courses.reduce((a,b)=>(s.courseCounts[a]||0)<=(s.courseCounts[b]||0)?a:b),last:last?JSON.parse(JSON.stringify(last)):null};}
 function panel(){
  const s=snapshot();if(!s.enabled)return '';
  const count=Math.min(5,s.weekly.count),distinct=s.weekly.courses.length;
  return '<section class="r260-pilot r287-pilot-log" aria-labelledby="r287-pilot-title"><header><div><small>Local progression</small><h2 id="r287-pilot-title">Pilot Log</h2><p>Daily and weekly challenges, plus achievements earned on this device.</p></div><div class="r287-pilot-xp"><span>'+s.level+'</span><strong>'+s.xp.toLocaleString('en-US')+' <small>XP</small></strong></div></header>'
   +'<div class="r260-grid"><article><small>Daily challenge · <time datetime="'+s.day+'">'+s.day+'</time></small><h3>'+(s.daily.challenge?'Challenge complete':'Daily time trial')+'</h3><p>Finish a valid daily run to earn 75 XP. Resets at midnight UTC.</p><button type="button" data-s4-mode="daily">Race daily challenge</button></article>'
   +'<article><small>Week of <time datetime="'+s.week+'">'+s.week+'</time></small><h3>Clean flying</h3><div class="r287-pilot-progress"><label for="r287-week-progress">'+count+' of 5 clean finishes <span>·</span> '+Math.min(3,distinct)+' of 3 circuits</label><progress id="r287-week-progress" max="5" value="'+count+'"></progress></div><p>Complete both goals to earn 150 XP.</p><button type="button" data-r260-course="'+s.nextCourse+'">Try '+names[s.nextCourse]+'</button></article></div>'
   +'<ul class="r260-badges" aria-label="Pilot achievements">'+s.achievements.map(a=>'<li class="'+(a.unlocked?'earned':'locked')+'"><span aria-hidden="true">'+(a.unlocked?'✓':'○')+'</span> '+a.label+'<span class="r287-visually-hidden"> '+(a.unlocked?'earned':'locked')+'</span></li>').join('')+'</ul>'
   +'<p class="r260-note">'+s.clean+' clean finishes · '+s.total+' completed races'+(s.next?' · '+Math.max(0,s.next-s.xp)+' XP to next pilot level':' · maximum pilot level')+' · Ranked wins and aircraft unlocks are separate.</p></section>';
 }
 function result(){const s=snapshot(),r=s.last;if(!r)return '';if(!r.saved)return '<section class="r260-pilot"><p>Device storage unavailable. No progression reward saved.</p></section>';return '<section class="r260-pilot r260-result"><header><div><small>PILOT PROGRESS</small><h2>+'+r.xp+' XP</h2><p>'+s.level+' · '+s.xp+' total XP</p></div></header><p>'+[r.personalBest?'Personal best improved':null,r.dailyReward?'Daily challenge completed':null,r.weeklyReward?'Weekly challenge completed':null,...r.unlocked.map(a=>a.label+' unlocked')].filter(Boolean).join(' · ')+'</p><button data-r260-course="'+s.nextCourse+'">Next challenge: '+names[s.nextCourse]+'</button><button data-op="career">View pilot log</button></section>';}
 return {begin,finish,snapshot,panel,result};
}
const api={create,date,week,sanitize,courses};if(typeof module==='object'&&module.exports)module.exports=api;root.REDLINE_RETENTION260=api;
})(globalThis);
