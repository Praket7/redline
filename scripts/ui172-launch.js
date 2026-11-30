function restoreDaily172(lightweight){try{const prior=JSON.parse(sessionStorage.getItem('redline172.priorDaily')||'null');if(!prior)return;sessionStorage.removeItem('redline172.priorDaily');Object.assign(config,prior);REDLINE_S4.clear();if(lightweight)localStorage.setItem('redline_v16_options',JSON.stringify(config));else{save();redlineSyncAirframe();}}catch(e){console.warn('Could not restore normal race setup',e);}}
function prepare172(kind,lightweight=false){
 const chosen=localStorage.getItem('redline172.mode')||(config.bots===0?'trial':'race');
 REDLINE_S4.clear();let spec=null;
 if(kind==='daily'){
  if(!sessionStorage.getItem('redline172.priorDaily'))sessionStorage.setItem('redline172.priorDaily',JSON.stringify({course:config.course,model:config.model,bots:config.bots??3,handlingMode:config.handlingMode||'expert',beginnerAssist:!!config.beginnerAssist,aimAssist:!!config.aimAssist}));
  spec=REDLINE_S4.choose('daily','daily');
  config.course=spec.course;config.model=spec.model;config.bots=0;config.handlingMode=spec.difficulty;config.beginnerAssist=false;config.aimAssist=false;
 }else if(chosen==='free'||chosen==='combat'){
  spec={kind:'mode',mode:chosen,course:config.course,bots:chosen==='free'?0:Math.max(1,Math.min(3,config.bots||3))};
  REDLINE_S4.restore(spec);config.bots=spec.bots;
 }else config.bots=chosen==='trial'?0:Math.max(1,Math.min(3,config.bots||3));
 if(lightweight){localStorage.setItem('redline_v16_options',JSON.stringify(config));}else{if(chosen!=='trial'||kind==='daily')REDLINE_S2.setGhost('off');save();}
 return spec;
}