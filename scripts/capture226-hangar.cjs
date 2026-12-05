const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const root=path.resolve('dist159'),server=http.createServer((req,res)=>{let n=new URL(req.url,'http://localhost').pathname;if(n==='/')n='/index.html';const f=path.resolve(root,'.'+n);if(!f.startsWith(root+path.sep))return res.writeHead(403).end();try{const ext=path.extname(f),type={'.js':'text/javascript','.mjs':'text/javascript','.html':'text/html','.json':'application/json','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.mp4':'video/mp4','.webm':'video/webm','.wasm':'application/wasm'}[ext]||'application/octet-stream';res.setHeader('Content-Type',type);res.setHeader('Content-Length',fs.statSync(f).size);fs.createReadStream(f).pipe(res);}catch{res.writeHead(404).end();}});server.listen(8817,'127.0.0.1');
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});try{const p=await b.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'}),errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE',e.message)});p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log('CONSOLE',m.type(),m.text().slice(0,350));if(/shader error|WebGLProgram|GL_INVALID|Feedback loop formed/i.test(m.text()))errors.push(m.text());});await p.addInitScript(()=>{if(!sessionStorage.getItem('v184hangar')){sessionStorage.setItem('v184hangar','1');localStorage.setItem('redline159.auth',JSON.stringify({access_token:'fixture-access',refresh_token:'fixture-refresh',expires_at:Date.now()/1000+3600,user:{id:'fixture'}}));localStorage.setItem('redline_v16_options',JSON.stringify({course:'grand',model:'kestrel',bots:0,view:0,autoPointerLock:false,reducedMotion:true,handlingMode:'expert',v158HandlingDefault:true}));}});
await p.route('https://redline-shared-authority.onrender.com/**',r=>r.fulfill({status:200,json:{ok:true}}));await p.route('https://gudzbisvhrvmduvbtcrh.supabase.co/**',r=>{const n=new URL(r.request().url()).pathname.split('/').at(-1);return r.fulfill({status:200,json:n==='user'?{id:'fixture',email_confirmed_at:'2026-01-01',is_anonymous:false}:n==='redline_account_status_v128'?{linked:false}:[]});});

await p.goto('http://127.0.0.1:8817/game.html?redlineTest=1',{waitUntil:'domcontentloaded'});
await p.waitForFunction(()=>['game-ready','hangar-ready'].includes(window.REDLINE_BOOT_PHASE),{},{timeout:90000});
await p.evaluate(()=>{redlineUI.config.reducedMotion=true;redlineUI.show('solo');});
const dst=path.resolve('assets/hangar226');fs.mkdirSync(dst,{recursive:true});
const report=[];
for(const id of ['kestrel','copper','blade','spirit','apex','podracer','batmobile','delorean','skycar']){
 await p.locator('#rl45ModelTrack [data-model="'+id+'"]').click();
 await p.waitForFunction(id=>window.REDLINE_HANGAR_POSE_STATUS?.().airframe===id&&window.REDLINE_HANGAR_POSE_STATUS?.().switchPhase==='settled'&&window.REDLINE_SHOWROOM?.selectedReady,id,{timeout:22000});
 await p.waitForTimeout(150);
 const v=await p.evaluate(id=>window.REDLINE_HANGAR_RENDER226(id),id);
 const data=Buffer.from(v.data.split(',')[1],'base64');assert(data.length>20000,id+' too small');fs.writeFileSync(path.join(dst,id+'.webp'),data);
 const {data:_,...row}=v;report.push({id,bytes:data.length,...row});console.log('RENDER',JSON.stringify(report.at(-1)));
}
fs.writeFileSync('../evidence/v227/hangar-renders.json',JSON.stringify({report,errors},null,2));assert.deepEqual(errors,[]);
}finally{await b.close();server.close();}})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
