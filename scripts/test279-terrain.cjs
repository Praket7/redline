'use strict';
const {chromium}=require('playwright'),fs=require('node:fs'),http=require('node:http'),path=require('node:path'),a=require('node:assert/strict');
const root=path.resolve('dist159'),mime={'.js':'text/javascript','.html':'text/html','.css':'text/css'};
const srv=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost'),f=path.resolve(root,'.'+u.pathname);if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream','Content-Length':fs.statSync(f).size});fs.createReadStream(f).pipe(res);});
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const b=await chromium.launch({channel:'chrome'});const data=[];try{
for(const fallback of [false,true]){
 const c=await b.newContext({reducedMotion:'reduce',viewport:{width:1440,height:900}});const p=await c.newPage();const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>sessionStorage.setItem('redline159.guest','1'));
 await p.route('https://redline-shared-authority.onrender.com/**',r=>r.fulfill({json:{ok:true}}));await p.route('https://gudzbisvhrvmduvbtcrh.supabase.co/**',r=>r.fulfill({json:{}}));
 if(fallback)await p.route('**/assets/raven-terrain279-*.pack',r=>r.abort());
 await p.goto('http://127.0.0.1:'+srv.address().port+'/game.html?quick=1');
 await p.waitForFunction(()=>window.redlineUI?.current==='race'&&window.REDLINE_RACE_START277?.active===false,{},{timeout:25000});
 const proof=await p.evaluate(async()=>{
  const hex=async arr=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',arr))).map(x=>x.toString(16).padStart(2,'0')).join('');
  const g=S.children.find(m=>m.geometry?.attributes?.position?.count===H.length)?.geometry;
  return {baked:!!r279Baked,heightSha:await hex(H),colorSha:await hex(g.attributes.color.array),normalSha:await hex(g.attributes.normal.array),bankSha:await hex(g.attributes.bankFactor.array),geometry:REDLINE_TERRAIN279,scenery:REDLINE_SCENERY279};
 });
 a.deepEqual(errors,[]);a.equal(proof.baked,!fallback);a.equal(proof.geometry.indices,proof.geometry.original);a(proof.scenery.instances>500);data.push(proof);await c.close();
}
for(const k of ['heightSha','colorSha','normalSha','bankSha'])a.equal(data[0][k],data[1][k],'bake differs in '+k);
console.log('RAVEN279_EXACT',JSON.stringify(data));
if(process.env.REDLINE_TERRAIN_EVIDENCE)fs.writeFileSync(process.env.REDLINE_TERRAIN_EVIDENCE,JSON.stringify(data,null,2));
}finally{await b.close();srv.close();}})().catch(e=>{srv.close();console.error(e);process.exitCode=1});
