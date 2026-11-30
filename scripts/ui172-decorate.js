let u172OnlineTab=null,u172SettingsTab='FLIGHT';
function ui172Settings(key){u172SettingsTab=key;screens.querySelectorAll('[data-p123-section]').forEach(b=>{const yes=b.dataset.p123Section===key;b.classList.toggle('active',yes);b.setAttribute('aria-pressed',String(yes));});screens.querySelectorAll('.p123-settings-main > section[id^="p123-"]').forEach(e=>e.hidden=e.id!=='p123-'+key);}
function ui172Decorate(screen){
 const main=screens.querySelector('main,.rl-layout');if(!main)return;
 if(['career','records','statistics','passport'].includes(screen)){const n=document.createElement('nav');n.className='u172-subnav';n.setAttribute('aria-label','Career sections');n.innerHTML=[['career','Overview'],['passport','Pilot profile'],['records','Records'],['statistics','Statistics']].map(([op,label])=>'<button data-op="'+op+'" '+(op===screen?'aria-current="page"':'')+'>'+label+'</button>').join('');main.prepend(n);}
 if(screen==='settings')ui172Settings(u172SettingsTab);
 if(screen==='multiplayer'){
  const guest=window.REDLINE_SESSION159.snapshot().guest;
  if(!u172OnlineTab)u172OnlineTab=new URLSearchParams(location.search).has('room')?'private':guest?'casual':'ranked';
  const grid=main.querySelector('.rl5-menu-grid'),rank=grid?.querySelector('#rank170Panel'),party=grid?.querySelector('.rl5-private'),pub=main.querySelector('.rl5-public-list');
  if(grid&&rank&&party&&pub){
   const nav=document.createElement('nav');nav.className='u172-online-nav';nav.setAttribute('aria-label','Online race modes');
   for(const [id,label,desc] of [['ranked','Ranked','Competitive 1v1'],['casual','Casual','Open rooms'],['private','Private room','Invite friends']]){const b=document.createElement('button');b.type='button';b.innerHTML='<b>'+label+'</b><small>'+desc+'</small>';b.dataset.tab=id;b.onclick=()=>{if(wrapRank.querySelector('#rank170Panel .u172-match-state')?.textContent.includes('Searching')&&id!=='ranked'){wrapRank.querySelector('#rank170Status').focus();return;}u172OnlineTab=id;switchTab();};nav.append(b);}
   const wrapRank=document.createElement('div'),wrapParty=document.createElement('div'),wrapPub=document.createElement('div');wrapRank.append(rank);if(guest){const sign=document.createElement('button');sign.className='r157-btn primary';sign.dataset.op='signout166';sign.textContent='Sign in to race ranked';wrapRank.append(sign);}wrapParty.append(party);wrapPub.append(pub);
   grid.replaceChildren(wrapRank,wrapPub,wrapParty);grid.before(nav);grid.classList.add('u172-online-grid');
   const intro=document.createElement('p');intro.className='u172-note';intro.textContent=guest?'Guest access: join casual or private races. Sign in to earn competitive rating and verified progress.':'Choose a race type. Your callsign is shared with other pilots.';nav.before(intro);
   function switchTab(){nav.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===u172OnlineTab)));wrapRank.hidden=u172OnlineTab!=='ranked';wrapPub.hidden=u172OnlineTab!=='casual';wrapParty.hidden=u172OnlineTab!=='private';}switchTab();
   const extras=[...main.children].filter(e=>e.matches('.rl5-rank-board:not(.rl5-public-list),.rl128-social,.rl128-account')&&!e.querySelector('[data-op^="net-ghost-play-"]'));
   if(extras.length){const d=document.createElement('details');d.className='u172-advanced u172-online-extras';d.innerHTML='<summary>Pilot network, account and advanced online tools</summary>';for(const e of extras)d.append(e);main.append(d);}
  }
 }
 if(screen==='solo'){
  const deck=main.querySelector('#rl45ModelTrack');if(deck)deck.setAttribute('aria-label','Select an aircraft; swipe horizontally or use arrow keys');
 }
 if(screen==='lobby'){const ready=main.querySelector('[data-op="net-ready"]');if(ready)ready.classList.add('u172-ready');}
}