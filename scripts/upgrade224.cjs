'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=function(out){
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
 const edit=(s,a,b)=>{assert.equal(s.split(a).length-1,1,'v224 anchor '+a.slice(0,100));return s.replace(a,()=>b)};
 let h=read('game.html'),old=h.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0],s=read(old);
 const prog=fs.readFileSync(path.join(__dirname,'runtime224-progression.js'),'utf8');new vm.Script(prog);
 const pairs=[
  [
    "const nav=guest?[['solo','Hangar',['solo'],'hangar'],['mp','Online',['multiplayer','lobby','spectate'],'people']]:[['home','Home',['landing'],'flag'],['track-menu','Play',['course','s4modes','daily','academy','loading','results'],'flag'],['solo','Hangar',['solo'],'hangar'],['mp','Online',['multiplayer','lobby','spectate'],'people'],['career','Career',['career','passport','records','statistics'],'trophy']];",
    "const onlineViews=['multiplayer','lobby','spectate'],rankPage=current==='multiplayer'?u172OnlineTab==='ranked':REDLINE_ONLINE.isRanked(),casual=['casual224','Casual',rankPage?[]:onlineViews,'people'],play=['track-menu','Play',['course','s4modes','daily','academy','loading','results',...(guest?['solo']:[])],'flag'];const nav=guest?[play,casual]:[['home','Home',['landing'],'flag'],play,['solo','Hangar',['solo'],'hangar'],['ranked224','Ranked',rankPage?onlineViews:[],'trophy'],casual,['career','Career',['career','passport','records','statistics'],'trophy']];"
  ],
  [
    "data-op=\"${guest?'mp':'home'}\"",
    "data-op=\"${guest?'track-menu':'home'}\""
  ],
  [
    "function show(screen){if(window.REDLINE_SESSION159?.snapshot().guest&&!['solo','multiplayer','lobby','spectate','settings','controls','results','loading'].includes(screen)&&!(screen==='race'&&REDLINE_ONLINE.isRacing))screen='multiplayer';",
    "function show(screen){if(screen==='ranked'||screen==='casual'){u172OnlineTab=screen;screen='multiplayer';}if(window.REDLINE_SESSION159?.snapshot().guest){if(u172OnlineTab==='ranked')u172OnlineTab='casual';if(!['solo','course','multiplayer','lobby','spectate','settings','controls','results','loading','race'].includes(screen))screen='course';}if(screen==='multiplayer'&&!u172OnlineTab)u172OnlineTab='casual';"
  ],
  [
    "if(window.REDLINE_SESSION159?.snapshot().guest&&!REDLINE_ONLINE.isRacing){go('multiplayer');return;}",
    "if(window.REDLINE_SESSION159?.snapshot().guest&&(REDLINE_S4.selection()?.kind==='event'||REDLINE_S4.selection()?.event)){REDLINE_S4.clear();go('course');return;}"
  ],
  [
    "show(window.REDLINE_SESSION159.snapshot().guest?'multiplayer':(['landing','solo','course','daily','academy','settings','records','career','passport','multiplayer'].includes(target159)?target159:'landing'));",
    "show((['landing','solo','course','daily','academy','settings','records','career','passport','multiplayer','ranked','casual'].includes(target159)?target159:window.REDLINE_SESSION159.snapshot().guest?'course':'landing'));"
  ],
  [
    "if(el.dataset.u172Mode){",
    "if(el.dataset.op==='ranked224'||el.dataset.op==='casual224'){const ranked=el.dataset.op==='ranked224';if(ranked&&!window.REDLINE_SESSION159.snapshot().authenticated)return;if(!ranked&&document.querySelector('#rank170Panel.u174-searching'))return;u172OnlineTab=ranked?'ranked':'casual';go(REDLINE_ONLINE.active?'lobby':'multiplayer');return;}if(el.dataset.r224Craft){const id=el.dataset.r224Craft,allowed=r224CareerAllowed();if(!allowed.includes(id))return;localStorage.setItem(r224CareerKey(),id);show('career');return;}if(el.dataset.u172Mode){"
  ],
  [
    "if(rankBusy||partyBusy||rank170Busy)return;if(!window.REDLINE_SESSION159?.snapshot().authenticated)",
    "if(rankBusy||partyBusy||rank170Busy||document.body.dataset.r224Online!=='ranked')return;if(!window.REDLINE_SESSION159?.snapshot().authenticated)"
  ],
  [
    "while(attempt===rank170Epoch&&redlineUI.current==='multiplayer')",
    "while(attempt===rank170Epoch&&redlineUI.current==='multiplayer'&&document.body.dataset.r224Online==='ranked')"
  ],
  [
    "initRankMenu(){getRankProfile(false).then(()=>{const el=document.querySelector('.rl5-rank-panel');if(el)el.outerHTML=rankPanel();}).catch(e=>showError(e.message));refreshRankBoard();refreshPublic();refreshSocial();}",
    "initRankMenu(){if(document.body.dataset.r224Online==='casual')refreshPublic();}"
  ],
  [
    "if(screen==='multiplayer'){REDLINE_ONLINE.initRankMenu();REDLINE_ONLINE.refreshRank170();}",
    "if(screen==='multiplayer'){REDLINE_ONLINE.initRankMenu();if(document.body.dataset.r224Online==='ranked')REDLINE_ONLINE.refreshRank170();}if(screen==='career')REDLINE_ONLINE.refreshRank170();"
  ],
  [
    "function paintRank170(){const el=document.getElementById('rank170Panel');if(el)el.outerHTML=rankPanel();}",
    "function paintRank170(){const el=document.getElementById('rank170Panel');if(el){el.outerHTML=rankPanel();const fleet=document.querySelector('.r224-online .r224-fleet');if(fleet)fleet.outerHTML=REDLINE_PROGRESSION224.render('ranked',REDLINE_PROGRESSION224.ranked(rank170Profile?.profile),'kestrel');}document.dispatchEvent(new Event('redline-rank-profile224'));}"
  ],
  [
    "refreshRank170,",
    "refreshRank170,rankProfile224:()=>rank170Profile?.profile||null,"
  ],
  [
    "function v123Career(){return REDLINE_S4.careerHTML(REDLINE_PRODUCT.snapshot());}",
    "function r224CareerAllowed(){const ids=['rookie-sprint','rookie-clash','pro-gorge','pro-speed','elite-gorge','elite-endurance','apex-sprint','apex-gorge','legend-cup'];return REDLINE_PROGRESSION224.career(REDLINE_S4.status(),ids,REDLINE_ONLINE.rankProfile224());}function r224CareerKey(){return 'redline224.career.aircraft.'+(window.REDLINE_SESSION159.snapshot().user||'local');}function r224CareerModel(){return REDLINE_PROGRESSION224.selected(r224CareerKey(),r224CareerAllowed(),localStorage);}function r224RankRewards(){const profile=REDLINE_ONLINE.rankProfile224();return REDLINE_PROGRESSION224.render('ranked',REDLINE_PROGRESSION224.ranked(profile),'kestrel');}function v123Career(){const allowed=r224CareerAllowed(),fleet=REDLINE_PROGRESSION224.render('career',allowed,r224CareerModel());return REDLINE_S4.careerHTML(REDLINE_PRODUCT.snapshot()).replace('<div class=\"r223-section-heading\">',fleet+'<div class=\"r223-section-heading\">');}\n document.addEventListener('redline-rank-profile224',()=>{const career=document.querySelector('.r223-career .r224-fleet');if(career)career.outerHTML=REDLINE_PROGRESSION224.render('career',r224CareerAllowed(),r224CareerModel());});"
  ],
  [
    "if(el.dataset.s4Event||el.dataset.s4Lesson||el.dataset.s4Mode){const kind=",
    "if(el.dataset.s4Event||el.dataset.s4Lesson||el.dataset.s4Mode){if(window.REDLINE_SESSION159.snapshot().guest&&(el.dataset.s4Event||el.dataset.s4Lesson))return;const kind="
  ],
  [
    "config.model=spec.model||config.model;config.handlingMode=spec.difficulty||config.handlingMode;",
    "config.model=(kind==='event'?r224CareerModel():spec.model)||config.model;config.handlingMode=spec.difficulty||config.handlingMode;"
  ],
  [
    "if(!ready){notify('ENVIRONMENT STILL LOADING'",
    "if(!REDLINE_ONLINE.isRacing&&(REDLINE_S4.selection()?.kind==='event'||REDLINE_S4.selection()?.event))config.model=r224CareerModel();if(!ready){notify('ENVIRONMENT STILL LOADING'"
  ],
  [
    "<p class=\"u172-note\">Choose any of the nine aircraft for casual and private races.</p><button class=\"v111-cta\" data-op=\"mp\"><b>Online race setup</b>",
    "<p class=\"u172-note\">All nine aircraft are available in Play and Casual.</p><button class=\"v111-cta\" data-op=\"course-next\"><b>Race setup</b>"
  ],
  [
    "window.REDLINE_RELEASE='v223-career-preview'",
    "window.REDLINE_RELEASE='v224-progression-preview'"
  ],
  [
    "root.REDLINE_S4=api.create(store)",
    "root.REDLINE_S4_FACTORY224=api.create;root.REDLINE_S4=api.create(store)"
  ],
  [
    "ready=true;if(location.hash.includes('access_token='))",
    "r224ScopeCareer();ready=true;if(location.hash.includes('access_token='))"
  ],
  [
    "function r224CareerAllowed(){",
    "function r224ScopeCareer(){const account=window.REDLINE_SESSION159.snapshot(),owner=account.authenticated?account.user:null;if(window.REDLINE_CAREER_OWNER224===owner)return;window.REDLINE_CAREER_OWNER224=owner;const factory=window.REDLINE_S4_FACTORY224;if(!factory)return;if(!owner){const mem=new Map();window.REDLINE_S4=factory({getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v)});return;}const legacy='redline_stage4_v1',key=legacy+':'+owner,ownerKey='redline224.legacyOwner';try{if(!localStorage.getItem(ownerKey)){localStorage.setItem(ownerKey,owner);const prev=localStorage.getItem(legacy);if(prev&&!localStorage.getItem(key))localStorage.setItem(key,prev);}}catch{}window.REDLINE_S4=factory({getItem:k=>localStorage.getItem(k===legacy?key:k),setItem:(k,v)=>localStorage.setItem(k===legacy?key:k,v)});}function r224CareerAllowed(){"
  ]
];
 for(const [a,b] of pairs)s=edit(s,a,b);
 const a=s.indexOf(" if(screen==='multiplayer'){\n  const guest=window.REDLINE_SESSION159.snapshot().guest;"),b=s.indexOf("\n if(screen==='solo'){",a);assert(a>0&&b>a);
 s=s.slice(0,a)+" if(screen==='multiplayer'){\n  const guest=window.REDLINE_SESSION159.snapshot().guest,ranked=!guest&&u172OnlineTab==='ranked';\n  document.body.dataset.r224Online=ranked?'ranked':'casual';\n  const grid=main.querySelector('.rl5-menu-grid'),rank=grid?.querySelector('#rank170Panel'),party=grid?.querySelector('.rl5-private'),pub=main.querySelector('.rl5-public-list');\n  main.classList.add('r224-online',ranked?'ranked':'casual');main.querySelector('.rl-back')?.remove();\n  const title=main.querySelector('h1');if(title)title.textContent=ranked?'Ranked':'Casual';\n  if(grid&&rank&&party&&pub){grid.replaceChildren(...(ranked?[rank]:[pub,party]));if(ranked){pub.remove();grid.after(document.createRange().createContextualFragment(r224RankRewards()));}}\n  for(const e of [...main.children])if(e.matches('.rl5-rank-board:not(.rl5-public-list),.rl128-social,.rl128-account')&&!e.querySelector('[data-op^=\"net-ghost-play-\"]'))e.remove();\n  if(ranked)main.querySelector('[data-op=\"net-resume\"]')?.remove();\n }else delete document.body.dataset.r224Online;"+s.slice(b);
 new vm.Script(s);const next='assets/engine163/'+crypto.createHash('sha256').update(s).digest('hex').slice(0,24)+'.js';
 write(next,s);fs.unlinkSync(path.join(out,old));
 const css=fs.readFileSync(path.join(__dirname,'runtime224-progression.css'),'utf8');h=h.replace(old,next);
 write('game.html',edit(h,'</head>','<script>'+prog+'</script><style id="r224-css">'+css+'</style></head>'));
 console.log('V224_PROGRESSION_NAV_PASS');
};