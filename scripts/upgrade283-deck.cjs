'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const once=(s,a,b)=>{assert.equal(s.split(a).length,2,'Flight deck anchor '+a.slice(0,95));return s.replace(a,()=>b);};
function head(){
 const guest=window.REDLINE_SESSION159.snapshot().guest,p=REDLINE_PRODUCT.snapshot();
 const onlineViews=['multiplayer','lobby','spectate'],rankPage=current==='multiplayer'?u172OnlineTab==='ranked':REDLINE_ONLINE.isRanked();
 const nav=[
  ['track-menu','Play',['course','s4modes','daily','academy','loading','results']],
  ['ranked224','Ranked',rankPage?onlineViews:[]],
  ['casual224','Casual',rankPage?[]:onlineViews],
  ['career','Career',['career']],
  ['solo','Hangar',['solo']]
 ];
 return `<header class="v111-header u172-header r273-shell r280-shell r283-shell" data-ui-release="283">
 <button type="button" class="v111-brand" data-op="home" aria-label="REDLINE home"><img src="./assets/ui282/wordmark.svg" width="115" height="13" alt=""></button>
 <nav aria-label="Main navigation">${nav.map(([op,name,views])=>`<button type="button" data-op="${op}" ${views.includes(current)?'aria-current="page"':''}><span>${name}</span></button>`).join('')}</nav>
 <div class="u172-tools"><button type="button" data-op="settings" class="v111-icon-btn" aria-label="Settings" title="Settings" ${current==='settings'?'aria-current="page"':''}>${v111Icon('settings')}</button><details class="u172-account"><summary aria-label="Pilot menu">${guest?'Guest':esc(String(p.callsign||'Pilot').slice(0,18))}</summary><div>${guest?'':'<button data-op="passport">Pilot profile</button>'}<button data-op="controls">Controls</button><button data-op="signout166" aria-label="${guest?'Sign in':'Sign out'}">${guest?'Sign in':'Sign out'}</button></div></details></div></header>`;
}
function r283ProtectedEntry(event){
 const el=event.target?.closest?.('.r283-shell nav button[data-op]');
 if(!el||el.disabled||!window.REDLINE_SESSION159.snapshot().guest)return false;
 const route=el.dataset.op==='career'?'career':el.dataset.op==='ranked224'?'ranked':null;
 if(!route)return false;
 const next=new URL('./account.html',location.href);next.searchParams.set('target',route);
 try{sessionStorage.setItem('redline274.authTarget',JSON.stringify({target:route,at:Date.now()}));sessionStorage.setItem('redline159.internal','1');}catch{}
 location.assign(next.href);return true;
}
module.exports=out=>{
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
 let h=read('game.html'),old=h.match(/assets\/engine163\/[a-f0-9]{24}\.js/)?.[0];
 assert(old,'missing flight deck game bundle');
 let e=read(old);
 const start=e.indexOf(' const head=()=>'),end=e.indexOf('\n const title=',start);
 assert(start>=0&&end>start,'previous flight deck header');
 e=e.slice(0,start)+' const head='+head.toString()+';\n'+r283ProtectedEntry.toString()+e.slice(end);
 e=once(e,' function r280MenuClick(event){',' function r280MenuClick(event){\n if(r283ProtectedEntry(event))return;');
 // Preserve focus for each navigation tab and the Settings utility.
 e=once(e,"['track-menu','solo','career','ranked224','casual224'].includes(button.dataset.op)","['track-menu','solo','career','ranked224','casual224','settings'].includes(button.dataset.op)");
 e=once(e,"button.closest('.r280-shell nav')","button.closest('.r280-shell')");
 e=once(e,"'.r280-shell nav button[data-op]'","'.r280-shell button[data-op]'");
 e=once(e,"['course','solo','career','multiplayer','lobby','spectate'].includes(document.body.dataset.redlineScreen)","['course','solo','career','multiplayer','lobby','spectate','settings'].includes(document.body.dataset.redlineScreen)");
 new vm.Script(e,{filename:'flight-deck-283.js'});
 const next='assets/engine163/'+hash(e).slice(0,24)+'.js';write(next,e);if(next!==old)fs.unlinkSync(path.join(out,old));
 const css=fs.readFileSync(path.join(__dirname,'ui283-deck.css'),'utf8');
 h=once(h,old,next);
 // Put the decorative layer first so it beats legacy important rules only where scoped.
 h=once(h,'<head>','<head><style>@layer r283-flight-deck;</style>');
 h=once(h,'</head>','<link rel="stylesheet" href="./ui283-deck.css?v='+hash(css).slice(0,12)+'"></head>');
 fs.rmSync(path.join(out,'assets/ui285'),{recursive:true,force:true});
 const art='assets/ui286';fs.mkdirSync(path.join(out,art),{recursive:true});
 for(const name of ['career-course.webp','career-course.mp4'])fs.copyFileSync(path.join(__dirname,'..',art,name),path.join(out,art,name));
 const open=fs.readFileSync(path.join(__dirname,'ui286-open.css'),'utf8');
 h=once(h,'</head>','<link rel="stylesheet" href="./ui286-open.css?v='+hash(open).slice(0,12)+'"></head>');
 write('ui283-deck.css',css);write('ui286-open.css',open);write('game.html',h);
};
