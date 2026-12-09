'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=out=>{
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s),src=n=>fs.readFileSync(path.join(__dirname,n),'utf8');
 const edit=(s,a,b)=>{assert.equal(s.split(a).length-1,1,'UI274 anchor '+a.slice(0,130));return s.replace(a,()=>b)};
 let idx=read('index.html'),shell=read('shell159.js'),h=read('game.html'),old=h.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0],engine=read(old);
 // Explicit account route, preserve callbacks and legacy deep links; successful login opens the intended dashboard.
 shell=edit(shell,'const s=S.snapshot();serial++;if(!s.authenticated)','const s=S.snapshot();serial++;if(s.authenticated&&location.pathname.includes("/account")){let target=q.get("target");try{const pending=JSON.parse(sessionStorage.getItem("redline274.authTarget")||"null");if(!target&&pending&&Date.now()-pending.at<1800000)target=pending.target;sessionStorage.removeItem("redline274.authTarget");}catch{}if(["ranked","career","passport","course","solo","casual","multiplayer"].includes(target)){sessionStorage.setItem("redline159.target",target);sessionStorage.setItem("redline159.internal","1");location.replace("./game.html?menu=1");return;}if(!q.has("room")&&!q.has("rankings")&&!q.has("ghost")&&!q.has("tab")){sessionStorage.setItem("redline276.homeReturn","1");location.replace("./");return;}}if(!s.authenticated)');
 idx=edit(idx,'<script defer src="./session159.js"></script>','<script>try{sessionStorage.removeItem(\'redline159.guest\')}catch{}</script><script defer src="./session159.js"></script>');
 idx=edit(idx,'<script defer src="./shell159.js"></script>','<script defer src="./shell159.js?v=276"></script>');
 idx=edit(idx,'<main id="shell">','<a href="./" class="r274-back" style="position:fixed;top:14px;left:18px;z-index:1000;padding:10px 14px;background:#0a0b0ddd;color:white;border:1px solid #555;text-decoration:none;font:700 12px system-ui">← Main menu</a><main id="shell">');
 idx=idx.replace('class="r274-back"','class="r274-back" onclick="try{sessionStorage.setItem(&quot;redline276.homeReturn&quot;,&quot;1&quot;)}catch{}"');write('account.html',idx);write('shell159.js',shell);
 // Home remains the entry page; game dashboard stays unchanged; guests retain their permitted routes.
 const landing=src('ui274-landing.html'),css=src('landing274.css'),js=src('landing274.js');new vm.Script(js);write('index.html',landing.replace('./landing274.css','./landing274.css?v='+crypto.createHash('sha256').update(css).digest('hex').slice(0,12)).replace('./landing274.js','./landing274.js?v='+crypto.createHash('sha256').update(js).digest('hex').slice(0,12)));write('landing274.css',css);write('landing274.js',js);
 engine=edit(engine,"window.REDLINE_RELEASE='v273-unified-menu';","window.REDLINE_RELEASE='v276-combat-cinematic';");
 // Clicking the dashboard Home tab returns to the cinematic menu, not another auth screen.
 const hook="function go(target){";
 engine=edit(engine,hook,hook+"if(target==='landing'){sessionStorage.setItem('redline276.homeReturn','1');sessionStorage.setItem('redline159.internal','1');location.assign('./');return;}");
 engine=edit(engine,",...(guest?['solo']:[])","");
 engine=edit(engine,"const nav=guest?[play,casual]:","const nav=guest?[['home','Home',['landing'],'flag'],play,['solo','Hangar',['solo'],'hangar'],casual]:");
 engine=edit(engine,'data-op="${guest?\'track-menu\':\'home\'}" aria-label="REDLINE home"','data-op="home" aria-label="REDLINE home"');
 engine=edit(engine,"if(el.dataset.op==='signout166'){if(el.disabled)return;el.disabled=true;","if(el.dataset.op==='signout166'){if(el.disabled)return;if(window.REDLINE_SESSION159.snapshot().guest){el.disabled=true;Promise.resolve(REDLINE_ONLINE.active?REDLINE_ONLINE.leave(true):null).catch(()=>{}).finally(()=>{sessionStorage.setItem('redline159.internal','1');location.assign('./account.html');});return;}el.disabled=true;");
 new vm.Script(engine);const next='assets/engine163/'+crypto.createHash('sha256').update(engine).digest('hex').slice(0,24)+'.js';write(next,engine);fs.unlinkSync(path.join(out,old));h=h.replace(old,next);write('game.html',h);
 // Existing intro media uses the real fighter animation with the black star-field grade.
 let intro=read('intro168.js');intro=intro.split('assets/cinematic164/fighter.').join('assets/ui274/fighter-stars.');write('intro168.js',intro);write('account.html',read('account.html').split('./intro168.js').join('./intro168.js?v=274'));write('game.html',read('game.html').split('./intro168.js').join('./intro168.js?v=274'));
 const art=path.resolve(__dirname,'../assets/ui274'),dst=path.join(out,'assets/ui274');fs.mkdirSync(dst,{recursive:true});for(const name of ['dam-loop.mp4','dam-loop.webm','dam-poster.jpg','fighter-stars.mp4','fighter-stars.webm','fighter-stars.jpg','provenance.json']){const f=path.join(art,name);assert(fs.statSync(f).size>100,name);fs.copyFileSync(f,path.join(dst,name));}
 const media=path.join(out,'assets/ui276');fs.mkdirSync(media,{recursive:true});for(const n of ['dam-loop.mp4','dam-loop.webm','dam-poster.jpg'])fs.renameSync(path.join(dst,n),path.join(media,n));
 for(const n of ['index.html','landing274.css','landing274.js']){let v=read(n);v=v.replace(/assets\/ui274\/dam-/g,'assets/ui276/dam-');write(n,v);}
 // Rehash the final entry resources after updating media URLs.
 let entry=read('index.html');for(const n of ['landing274.css','landing274.js'])entry=entry.replace(new RegExp(n.replace('.','\\.')+'\\?v=[a-f0-9]+'),n+'?v='+crypto.createHash('sha256').update(read(n)).digest('hex').slice(0,12));write('index.html',entry);
 const hangar=src('ui276-hangar.css');write('game.html',edit(read('game.html'),'</head>','<style id="r276-hangar">'+hangar+'</style></head>'));
 console.log('UI276_BUILD_PASS');
};
