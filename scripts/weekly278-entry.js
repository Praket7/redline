(function(){
 'use strict';
 const M=window.REDLINE_MASTERY278,q=new URLSearchParams(location.search),btn=document.querySelector('[data-r278-weekly]');
 if(!btn)return;
 if(!q.has('weekly'))return;
 const event=M.eventFor(q.get('weekly'));
 if(!event)return;
 const raw=q.get('pace'),pace=M.compare(raw);
 const label=document.querySelector('#r278-weekly-info');
 label.textContent=event.world+' · '+event.name+(pace!==null?' · Friend’s time '+pace.toFixed(3)+' s':'');
 btn.closest('.r278-week-wrap').hidden=false;
 btn.addEventListener('click',()=>{
  const target='./game.html?weekly='+event.token+(pace!==null?'&pace='+encodeURIComponent(raw):'');
  window.REDLINE_LANDING274.go('weekly',target);
 });
})();
