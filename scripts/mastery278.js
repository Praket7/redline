/* Local race mastery and shareable fixed challenge rules. No network or storage side effects. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.REDLINE_MASTERY278=api;
})(typeof window==='undefined'?globalThis:window,function(){
 'use strict';
 const DAY=86400000,WEEK=7*DAY,MONDAY=Date.UTC(2024,0,1);
 const events=Object.freeze([
  Object.freeze({course:'raven',variant:'stormline',name:'Stormline Final',world:'Raven Sprint'}),
  Object.freeze({course:'grand',variant:'lowline',name:'Low Line Attack',world:'Grand Gorge'}),
  Object.freeze({course:'iron',variant:'cranes',name:'Crane Run',world:'Iron Tide'}),
  Object.freeze({course:'frost',variant:'descent',name:'Glacier Descent',world:'Frost Vein'})
 ]);
 const hints=Object.freeze([
  ['Find the river line','Aim through the opening before adding throttle.'],
  ['Look through the bend','Turn before the gate, then level out for the exit.'],
  ['Take height only when it helps','A wider, higher approach can give you a straighter exit.'],
  ['Keep the exit clean','Line up the last gate before you spend your boost.']
 ]);
 function currentWeek(now=Date.now()){return Math.max(0,Math.floor((now-MONDAY)/WEEK));}
 function eventFor(raw,now=Date.now()){
  const n=raw==null?currentWeek(now):(/^(0|[1-9]\d{0,3})$/.test(String(raw))?Number(raw):-1);
  if(!Number.isSafeInteger(n)||n<0||n>currentWeek(now))return null;
  return Object.freeze({...events[n%events.length],week:n,token:String(n),starts:MONDAY+n*WEEK,ends:MONDAY+(n+1)*WEEK});
 }
 function match(search){
  const q=new URLSearchParams(search);
  if(['room','rankings','ghost','menu','code','token_hash'].some(k=>q.has(k)))return null;
  if(q.has('weekly')){const e=eventFor(q.get('weekly'));return e?{kind:'weekly',...e}:null;}
  const gate=q.get('drill');
  if(/^[1-4]$/.test(gate??''))return {kind:'drill',course:'raven',variant:'drill'+gate,gate:+gate};
  return null;
 }
 function rules(setup,base){
  if(!setup)return base;
  return {...base,course:setup.course,bots:0,handlingMode:setup.kind==='weekly'?'sport':'easy',beginnerAssist:setup.kind!=='weekly'};
 }
 const seconds=v=>Number.isFinite(v)&&v>=0&&v<=7200;
 function feedback({splits=[],reference=[],time,clean=false,medals={}}={}){
  const gateLoss=splits.map(s=>({gate:s.gate,loss:s.split-reference[s.gate-1]}))
   .filter(s=>Number.isInteger(s.gate)&&s.gate>=1&&s.gate<=4&&Number.isFinite(s.loss)&&s.loss>.025)
   .sort((a,b)=>b.loss-a.loss||a.gate-b.gate)[0]??null;
  const next=clean&&seconds(time)?
   ['gold','silver','bronze'].filter(k=>seconds(medals[k])&&time>medals[k]).pop():null;
  return {gateLoss,next:next?{name:next,target:medals[next],gap:time-medals[next]}:null};
 }
 function compare(raw){
  if(!/^[1-9]\d{2,6}$/.test(String(raw??'')))return null;
  const t=Number(raw)/1000;
  return t>=.1&&t<=7200?t:null;
 }
 function sharedTimes(input,added){
  const values=(Array.isArray(input)?input.slice(0,20):[]).concat(added);
  return [...new Set(values.filter(x=>seconds(x)&&x>=.1).map(x=>Math.round(x*1000)/1000))]
   .sort((a,b)=>a-b).slice(0,5);
 }
 return Object.freeze({events,hints,currentWeek,eventFor,match,rules,feedback,compare,seconds,sharedTimes});
});
