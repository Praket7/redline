/* Route intent must be known before the engine constructs a circuit. */
(function(w){
 'use strict';
 const q=new URLSearchParams(w.location.search),h=new URLSearchParams(w.location.hash.slice(1));
 const auth=['access_token','error','refresh_token'].some(k=>h.has(k))||['code','token_hash','type'].some(k=>q.has(k));
 const route=['room','rankings','ghost','entry','weekly','drill','quick','target','run','redlineTest','reason','pace'].some(k=>q.has(k));
 const transfers=['redline_v27_launch_after_world_swap','redline_v27_online_after_swap','redline_v128_online_after_swap','redline_stage2_open_replay'];
 let transfer=false;
 try{transfer=transfers.some(k=>w.sessionStorage.getItem(k)==='1');}catch{}
 const direct=!auth&&!route&&!transfer&&!q.has('menu')&&!q.has('tab');
 const publicPlay=direct||(!auth&&!route&&q.get('menu')==='1'&&q.get('tab')==='play');
 if(publicPlay&&!direct&&transfer)try{for(const k of [...transfers,'redline_s4_pending'])w.sessionStorage.removeItem(k);}catch{}
 const play='/game?menu=1&tab=play';
 function cancel(event){
  event.preventDefault();
  // Escape from a failed Play-setup document to the real title, not to
  // another engine bootstrap. Aborting a race goes straight to Play.
  const handoff=w.document.body?.dataset?.r280FlightHandoff==='true';
  const toTitle=!handoff&&(publicPlay||q.get('menu')==='1'&&!transfer);
  const host=w.location;
  try{
   for(const k of [...transfers,'redline_s4_pending','redline159.target','redline168.portal'])w.sessionStorage.removeItem(k);
   w.sessionStorage.setItem('redline159.internal','1');
   if(toTitle)w.sessionStorage.setItem('redline276.homeReturn','1');
  }catch{}
  host.replace(toTitle?'/':play);
 }
 w.REDLINE_ENTRY293=Object.freeze({direct,publicPlay,cancel});
})(window);
