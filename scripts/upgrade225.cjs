'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=function(out){
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
 let h=read('game.html'),old=h.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0],s=read(old);
 const pairs=[
  [
    "window.REDLINE_RANK170_AUTHORITY=h.rankedPolicy170===true;",
    "window.REDLINE_RANK170_AUTHORITY=h.rankedPolicy170===true;window.REDLINE_RANK225_AUTHORITY=h.rankedFleet225===true;"
  ],
  [
    "if(credentials.ranked170&&(!window.REDLINE_RANK170_AUTHORITY||model!=='kestrel'))",
    "if(credentials.ranked170&&(!window.REDLINE_RANK170_AUTHORITY||model!==(credentials.model||'kestrel')||(model!=='kestrel'&&!window.REDLINE_RANK225_AUTHORITY)))"
  ],
  [
    "function rankPanel(){",
    "function rank225Allowed(){const p=rank170Profile;return p?.fleet_enabled===true&&Array.isArray(p.unlocked_models)?p.unlocked_models.filter(m=>Object.hasOwn(airframes,m)):['kestrel'];}function rank225Model(){const a=rank225Allowed(),q=rank170Profile?.queue?.model,v=q||sessionStorage.getItem('redline225.selected');return a.includes(v)?v:'kestrel';}function rank225Fleet(){return REDLINE_PROGRESSION224.render('ranked',rank225Allowed(),rank225Model(),!rank170Busy&&!rank170Profile?.queue&&rank170Profile?.fleet_enabled===true);}function selectRank225(m){if(rank170Busy||rank170Profile?.queue||!rank225Allowed().includes(m))return;sessionStorage.setItem('redline225.selected',m);paintRank170();}function rankPanel(){"
  ],
  [
    "<p>1v1 \u00b7 Grand Gorge \u00b7 Kestrel \u00b7 3 laps</p>",
    "<p>1v1 \u00b7 Grand Gorge \u00b7 '+safeText(airframes[rank225Model()])+' \u00b7 3 laps</p>"
  ],
  [
    "<img src=\"assets/fleet165/kestrel.webp\" alt=\"\"></div><p class=\"u172-match-state\"",
    "<img src=\"'+redlineUI.rankThumb(rank225Model())+'\" alt=\"\"></div><p class=\"u172-match-state\""
  ],
  [
    "REDLINE_PROGRESSION224.render('ranked',REDLINE_PROGRESSION224.ranked(rank170Profile?.profile),'kestrel')",
    "rank225Fleet()"
  ],
  [
    "rankProfile224:()=>rank170Profile?.profile||null,",
    "rankProfile224:()=>rank170Profile?.profile||null,rankFleet225:rank225Fleet,rankSelect225:selectRank225,"
  ],
  [
    "function r224RankRewards(){const profile=REDLINE_ONLINE.rankProfile224();return REDLINE_PROGRESSION224.render('ranked',REDLINE_PROGRESSION224.ranked(profile),'kestrel');}",
    "function r224RankRewards(){return REDLINE_ONLINE.rankFleet225();}"
  ],
  [
    "if(el.dataset.r224Craft){",
    "if(el.dataset.r225Ranked){if(window.REDLINE_SESSION159.snapshot().authenticated)REDLINE_ONLINE.rankSelect225(el.dataset.r225Ranked);return;}if(el.dataset.r224Craft){"
  ],
  [
    "const stat=await rpc('redline_rank170_status',{});if(!stat.enabled)throw Error('Ranked matchmaking is awaiting release verification.');",
    "const stat=await rpc('redline_rank170_status',{});rank170Profile=stat;if(!stat.enabled)throw Error('Ranked matchmaking is awaiting release verification.');const model=rank225Model();if(!rank225Allowed().includes(model))throw Error('Aircraft locked');"
  ],
  [
    "if(!await SHARED.ensureAuthority('grand')||!window.REDLINE_RANK170_AUTHORITY)",
    "if(!await SHARED.ensureAuthority('grand')||!window.REDLINE_RANK170_AUTHORITY||(stat.fleet_enabled&&!window.REDLINE_RANK225_AUTHORITY))"
  ],
  [
    "rpc('redline_rank170_queue',{p_name:name,p_secret:key})",
    "(stat.fleet_enabled?rpc('redline_rank225_queue',{p_name:name,p_secret:key,p_model:model}):rpc('redline_rank170_queue',{p_name:name,p_secret:key}))"
  ],
  [
    "if(d.ranked170!==true||d.room?.course!=='grand'||!d.id)",
    "if(d.ranked170!==true||d.room?.course!=='grand'||!d.id||(d.model||'kestrel')!==model)"
  ],
  [
    "remember({...d,secret:key});redlineUI.config.model='kestrel';",
    "remember({...d,secret:key,model});redlineUI.config.model=model;"
  ],
  [
    "await SHARED.connect(cred,room,name,'kestrel');",
    "await SHARED.connect(cred,room,name,model);"
  ],
  [
    "...(value.ranked170?{ranked170:true}:{})",
    "...(value.ranked170?{ranked170:true,model:value.model||'kestrel'}:{})"
  ],
  [
    "if(ranked170()){redlineUI.config.model='kestrel';redlineUI.config.handlingMode='sport';",
    "if(ranked170()){const policy=await rpc('redline_rank170_policy',secrets());if(policy?.ranked!==true||!Object.hasOwn(airframes,policy.model))throw Error('Ranked room aircraft verification failed');cred.model=policy.model;persist();redlineUI.config.model=policy.model;redlineUI.config.handlingMode='sport';"
  ],
  [
    "ranked170()?'kestrel':redlineActiveAirframe()",
    "ranked170()?(cred.model||'kestrel'):redlineActiveAirframe()"
  ],
  [
    "const modelFor=p=>ranked170()?'kestrel':",
    "const modelFor=p=>ranked170()?(cred.model||'kestrel'):"
  ],
  [
    "if(ranked170()){if(model!=='kestrel')showError('Ranked aircraft is locked to Kestrel.');return;}",
    "if(ranked170()){if(model!==(cred.model||'kestrel'))showError('Ranked aircraft is locked to your matchmaking assignment.');return;}"
  ],
  [
    "sessionStorage.removeItem('redline170.queue');rank170State='Queue cancelled.';",
    "sessionStorage.removeItem('redline170.queue');if(rank170Profile)rank170Profile.queue=null;rank170State='Queue cancelled.';"
  ]
];
 for(const [a,b] of pairs){const count=s.split(a).length-1;assert.equal(count,a==="ranked170()?'kestrel':redlineActiveAirframe()"?2:1,'v225 anchor '+a.slice(0,100));s=s.split(a).join(b);}
 new vm.Script(s);const next='assets/engine163/'+crypto.createHash('sha256').update(s).digest('hex').slice(0,24)+'.js';
 write(next,s);fs.unlinkSync(path.join(out,old));write('game.html',h.replace(old,next));
 console.log('V225_MULTI_AIRFRAME_RANKED_PASS');
};
