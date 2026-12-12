/* One user gesture arms solo Quickplay, drill and weekly countdowns. No input trap. */
(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory;
 else root.REDLINE_READY278=factory(document);
})(typeof window==='undefined'?globalThis:window,function(doc){
 'use strict';
 let armed=false,action=null,leave=null,background=null,wasInert=false;
 const panel=()=>doc.getElementById('r278-ready');
 function close(){if(!armed)return;armed=false;action=leave=null;panel().hidden=true;delete doc.body.dataset.r278Waiting;if(background)background.inert=wasInert;background=null;}
 function open(label,{start,back,touch=false}){
  close();armed=true;action=start;leave=back;
  const p=panel();background=doc.getElementById('rlShell');if(background){wasInert=background.inert;background.inert=true;}p.querySelector('strong').textContent=label;
  p.querySelector('[data-r278-start]').textContent=touch?'Tap to fly':'Start flight';
  p.querySelector('p').textContent=touch?'Use the flight sticks to steer and set your pace.':'Use the mouse to steer and W to accelerate. Esc releases the mouse.';
  doc.body.dataset.r278Waiting='true';p.hidden=false;
  function onStart(){if(!armed)return;const fn=action;close();fn();}
  function onBack(){if(!armed)return;const fn=leave;close();fn();}
  p.querySelector('[data-r278-start]').onclick=onStart;
  p.querySelector('[data-r278-back]').onclick=onBack;
  p.onkeydown=e=>{
   if(!armed)return;
   e.stopPropagation();
   if(e.key==='Escape'){e.preventDefault();onBack();}
   if(e.key==='Tab'){
    e.preventDefault();
    const buttons=[...p.querySelectorAll('button')];
    buttons[doc.activeElement===buttons[0]?1:0].focus();
   }
  };
  p.querySelector('[data-r278-start]').focus({preventScroll:true});
 }
 return Object.freeze({open,close,get armed(){return armed}});
});
