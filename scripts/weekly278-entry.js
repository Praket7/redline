(function(){
 'use strict';
 const M=window.REDLINE_MASTERY278,q=new URLSearchParams(location.search),btn=document.querySelector('[data-r278-weekly]');
 if(!btn)return;
 const event=M.eventFor(q.get('weekly'))||M.eventFor();
 const raw=q.get('pace'),pace=M.compare(raw),explicit=M.eventFor(q.get('weekly'))&&q.has('weekly');
 btn.textContent=explicit?'Shared Weekly Flight':'Weekly Flight';
 const label=document.querySelector('#r278-weekly-info');
 if(explicit){label.hidden=false;label.textContent=event.world+' / '+event.name+(pace!==null?' · Friend’s time '+pace.toFixed(3)+' s':'');}
 btn.addEventListener('click',()=>{
  const target='./game.html?weekly='+event.token+(pace!==null&&explicit?'&pace='+encodeURIComponent(raw):'');
  window.REDLINE_LANDING274.go('weekly',target);
 });
})();
