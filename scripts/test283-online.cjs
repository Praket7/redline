'use strict';
// Only fixture responses are used. No real room, rank queue, or account is touched.
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const {chromium}=require('playwright');
const overlay=process.env.REDLINE_ONLINE_OVERLAY?fs.realpathSync(process.env.REDLINE_ONLINE_OVERLAY):null;
const dist=fs.realpathSync(process.env.REDLINE_DIST||'dist159');
const shots=process.env.REDLINE_SCREENSHOTS;
if(shots)fs.mkdirSync(shots,{recursive:true});
const mime={'.js':'text/javascript','.json':'application/json','.css':'text/css','.html':'text/html','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.webm':'video/webm','.mp4':'video/mp4'};
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost'),rel='.'+(url.pathname==='/'?'/index.html':path.extname(url.pathname)?url.pathname:url.pathname+'.html');
 const file=[overlay,dist].filter(Boolean).map(r=>({r,f:path.resolve(r,rel)})).find(({r,f})=>f.startsWith(r+path.sep)&&fs.existsSync(f)&&fs.statSync(f).isFile())?.f;
 if(!file)return res.writeHead(404).end();
 res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader']}:{channel:'chrome'});
 try{
  const context=await browser.newContext({viewport:{width:1280,height:760},reducedMotion:'reduce'});
  let rankEnabled=false,rankGets=0,queued=false,profile={rating:1220,matches:6,wins:4};
  let lobbyFixture=false;
  const lobbyRoom={code:'A1B2C3D4E5',course:'grand',route_revision:37,stage:'lobby',host_id:'fixture',max_players:6,server_at:new Date().toISOString(),players:[{id:'fixture',name:'Fixture Ace',online:true,ready:false}]};
  const calls=[],headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,OPTIONS'};
  await context.addInitScript(()=>localStorage.setItem('redline159.auth',JSON.stringify({access_token:'fixture',refresh_token:'fixture',expires_at:Date.now()/1000+3600})));
  await context.route('**/*',r=>{
   const url=new URL(r.request().url());
   if(url.origin===origin)return r.continue();
   if(!url.hostname.endsWith('.supabase.co'))return r.abort();
   const endpoint=url.pathname.split('/').at(-1),data=r.request().postDataJSON();
   if(endpoint==='user')return r.fulfill({json:{id:'fixture',email_confirmed_at:'2026-01-01'},headers});
   if(endpoint==='redline_account_status_v128')return r.fulfill({json:{linked:false},headers});
   if(endpoint==='redline_rank170_status')return r.fulfill({json:{enabled:rankEnabled,profile,fleet_enabled:false,queue:queued?{model:'kestrel'}:null,history:[{outcome:'win',rating_before:1208,rating_after:1220}]},headers});
   if(endpoint==='redline_rank170_cancel'){queued=false;return r.fulfill({json:{},headers});}
   if(endpoint==='redline_public_rooms_v137'){rankGets++;return r.fulfill({json:[{code:'A1B2C3D4E5',host:'Fixture Pilot',course:'iron',pilots:2,max_players:6}],headers});}
   if(lobbyFixture&&endpoint==='redline_create_room_v150')return r.fulfill({json:{id:'fixture',secret:'synthetic-room-fixture',room:lobbyRoom},headers});
   if(lobbyFixture&&endpoint==='redline_sync_room_v130')return r.fulfill({json:{room:lobbyRoom,ranked:false,models:[],snapshots:[],pending_hits:[]},headers});
   if(lobbyFixture&&endpoint==='redline_rank_status_v127')return r.fulfill({json:{ranked:false},headers});
   if(/redline_(?:rank170_queue|create_room_v150|join_room_v150)$/.test(endpoint)){
    calls.push([endpoint,data]);return r.fulfill({status:400,json:{message:'Fixture stopped before server mutation'},headers});
   }
   return r.fulfill({json:{},headers});
  });
  if(typeof context.routeWebSocket==='function')await context.routeWebSocket('**/*',r=>r.close());
  const p=await context.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto(origin,{waitUntil:'domcontentloaded'});
  await p.getByRole('button',{name:'Play',exact:true}).click();
  await p.waitForFunction(()=>window.REDLINE_SESSION159?.snapshot().authenticated&&window.REDLINE_BOOT_PHASE==='menu-ready',{},{timeout:45000});
  await p.evaluate(()=>{REDLINE_SHARED_WORLD.ensureAuthority=async()=>{window.REDLINE_RANK170_AUTHORITY=true;return true;};});
  const nav=p.locator('.r280-shell nav');
  for(const tab of ['Ranked','Casual']){
   await nav.getByRole('button',{name:tab,exact:true}).click();
   const main=p.locator('.r283-'+tab.toLowerCase());
   await main.getByRole('heading',{name:tab,exact:true}).waitFor();
   assert.equal(await main.getAttribute('data-r283-art'),tab==='Ranked'?'grand':'iron');
   for(const [w,h] of [[1280,760],[390,844],[320,568],[568,320]]){
    await p.setViewportSize({width:w,height:h});
    const action=main.getByRole('button',{name:tab==='Ranked'?'Find match':'Create room',exact:false}).first();
    await action.scrollIntoViewIfNeeded();
    const bb=await action.boundingBox();
    assert(bb&&bb.x>=0&&bb.x+bb.width<=w+1&&bb.y>=0&&bb.y+bb.height<=h+1,JSON.stringify({tab,w,h,bb}));
    if(shots)await p.screenshot({path:path.join(shots,tab.toLowerCase()+w+'.png')});
   }
   await p.setViewportSize({width:1280,height:760});
   if(tab==='Ranked'){
    await p.getByText('Ranked is awaiting release verification.').waitFor();
    assert(await main.getByRole('button',{name:'Find match',exact:false}).isDisabled());
    const opponent=main.locator('.r285-opponent'),rank=main.locator('.r285-current-rank');
    const [op,right]=await Promise.all([opponent.boundingBox(),rank.boundingBox()]);
    assert(op&&right&&op.width>=240&&right.width>=260&&Math.abs(op.x+op.width/2-640)<3&&right.x>op.x+op.width&&Math.abs(op.y+op.height/2-right.y-right.height/2)<3,'opponent must be centered and rank aligned on the right');
    await rank.getByRole('heading',{name:'Silver',exact:false}).waitFor();
    await rank.getByText('180 RP to next rank').waitFor();
    const prog=async(label,value,max)=>assert.deepEqual(await rank.getByRole('progressbar',{name:label}).evaluate(x=>[x.value,x.max]),[value,max]);
    await prog('Progress to GOLD',70,250);
    profile={rating:1220,matches:4,wins:3};
    await p.evaluate(()=>REDLINE_ONLINE.refreshRank170());
    await rank.getByText('1 race left to place').waitFor();
    await prog('Placement progress',4,5);
    profile={rating:2500,matches:50,wins:42};
    await p.evaluate(()=>REDLINE_ONLINE.refreshRank170());
    await rank.getByText('Top rank reached').waitFor();
    await prog('Highest rank',1,1);
    profile=null;
    await p.evaluate(()=>REDLINE_ONLINE.refreshRank170());
    await rank.getByText('No verified rating available yet.').waitFor();
    assert.equal(await rank.getByRole('progressbar').count(),0);
    profile={rating:1220,matches:6,wins:4};
    await p.evaluate(()=>REDLINE_ONLINE.refreshRank170());
    assert.equal(await main.locator('details').count(),0,'Ranked hides important information');
    assert.equal(await main.locator('.r224-craft:visible').count(),9);
    assert(Math.abs((await main.locator('.r283-ranked-lower').boundingBox()).width-(await main.locator('#rank170Panel').boundingBox()).width)<2,'ranked info capped at a fraction of the screen');
    assert(await main.getByLabel('Pilot callsign').isVisible());
    await main.getByText('1,220 RP · 6 matches · 4 wins').waitFor();
    rankEnabled=true;
    await p.evaluate(()=>REDLINE_ONLINE.refreshRank170());
    assert(await main.locator('.r283-rank-ladder').isVisible());
    assert(await main.getByRole('button',{name:'Find match',exact:false}).isEnabled());
    await main.getByRole('button',{name:'Find match',exact:false}).click();
    await main.locator('#rank170Status').getByText('Fixture stopped before server mutation').waitFor();
    assert.equal(calls[0][0],'redline_rank170_queue');
    queued=true;
    await p.evaluate(()=>REDLINE_ONLINE.refreshRank170());
    const cancel=main.getByRole('button',{name:'Cancel queue',exact:true});
    await cancel.focus();
    await p.keyboard.press('Enter');
    await main.locator('#rank170Status').getByText('Queue cancelled.').waitFor();
    const focus=await p.evaluate(()=>document.activeElement?.dataset.op);
    assert.equal(focus,'net-ranked','cancel must restore focus to Find match');
   }else{
    assert.equal(await main.locator('details').count(),0,'Casual hides important information');
    await main.getByText('Fixture Pilot',{exact:true}).waitFor();
    const before=rankGets;
    await main.getByRole('button',{name:/^refresh$/i}).click();
    await p.waitForFunction(()=>document.querySelector('.rl5-public-list')?.textContent.includes('Fixture Pilot'));
    await new Promise(r=>setTimeout(r,150));assert(rankGets>before);
    const host=main.locator('[data-r283-room-form=host]');
    assert.equal(await host.getByRole('button',{name:'Create room',exact:true}).getAttribute('data-op'),'net-create-public');
    await host.getByRole('radio',{name:'Private'}).check();
    assert.equal(await host.getByRole('button',{name:'Create room',exact:true}).getAttribute('data-op'),'net-create');
    await main.getByLabel('Pilot callsign').fill('Fixture Ace');
    await main.getByLabel('Race circuit').selectOption('iron');
    await host.getByRole('button',{name:'Create room',exact:true}).click();
    await main.locator('#rlNetError').getByText('Fixture stopped before server mutation').waitFor();
    assert.equal(calls[1][0],'redline_create_room_v150');
    assert.deepEqual([calls[1][1].p_name,calls[1][1].p_course],['Fixture Ace','iron']);
    const input=main.getByRole('textbox',{name:'Room code'});
    await input.fill('ABCD-123456');
    await Promise.all([p.waitForRequest(r=>r.url().endsWith('redline_join_room_v150'),{timeout:6000}),input.press('Enter')]);
    assert.equal(calls[2]?.[0],'redline_join_room_v150');assert.equal(calls[2]?.[1].p_code,'ABCD123456');
   }
  }
  // Render the real lobby and exercise Leave room against local service fixtures.
  lobbyFixture=true;
  await p.evaluate(()=>{window.REDLINE_MENU166=false;REDLINE_SHARED_WORLD.connect=async()=>true;});
  const casual=p.locator('.r283-casual');
  await casual.getByLabel('Race circuit').selectOption('grand');
  await casual.getByRole('radio',{name:'Private'}).check();
  await casual.getByRole('button',{name:'Create room',exact:true}).click();
  const leave=p.getByRole('button',{name:'Leave room',exact:true});
  await leave.waitFor({timeout:12000});
  for(const [width,height] of [[1280,760],[390,844],[320,568],[568,320]]){
   await p.setViewportSize({width,height});await leave.scrollIntoViewIfNeeded();
   const fit=await leave.evaluate(b=>{
    const rect=b.getBoundingClientRect(),text=b.lastElementChild.getBoundingClientRect(),svg=b.firstElementChild.getBoundingClientRect(),hit=document.elementFromPoint((rect.left+rect.right)/2,(rect.top+rect.bottom)/2);
    return rect.left>=0&&rect.right<=innerWidth&&rect.height>=43&&b.contains(hit)&&svg.left>=rect.left+5&&text.right<=rect.right-5&&text.left>=svg.right+4;
   });
   assert(fit,'Leave room clips at '+width+'×'+height);
   const wraps=await p.locator('.rl5-share').evaluate(row=>{const b=row.getBoundingClientRect();return [...row.querySelectorAll('button')].every(x=>{const r=x.getBoundingClientRect();return r.left>=b.left-1&&r.right<=b.right+1&&r.right<=innerWidth+1;});});
   assert(wraps,'Lobby sharing controls overflow at '+width+'×'+height);
  }
  if(shots)await p.screenshot({path:path.join(shots,'lobby568.png')});
  const left=p.waitForRequest(r=>r.url().endsWith('redline_leave_room'));
  await leave.click();await left;
  await casual.waitFor();
  assert.deepEqual(errors,[]); console.log('REDLINE_283_ONLINE_PASS',JSON.stringify(calls.map(([name])=>name)));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
