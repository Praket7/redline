let r229ThreatEl=null,r229ThreatName="",r229ThreatProgress=-1;
 function r229ThreatDraw(active){const b=active&&!REDLINE_ONLINE.isRacing&&!REDLINE_SHARED_WORLD.racing&&!REDLINE_PLAYER_CRASH.active?CLASH.bots.find(q=>q.telegraphT>0&&!q.targetBot&&q.mesh.visible):null;
 if(!b){if(r229ThreatEl)r229ThreatEl.hidden=true;r229ThreatName="";r229ThreatProgress=-1;return;}
 if(!r229ThreatEl){r229ThreatEl=document.createElement("aside");r229ThreatEl.id="r229Threat";r229ThreatEl.setAttribute("aria-live","polite");r229ThreatEl.innerHTML="<strong></strong><small>DODGE / SHIELD</small><i></i>";document.body.append(r229ThreatEl);}
 r229ThreatEl.hidden=false;const name="INCOMING / "+b.label;if(name!==r229ThreatName){r229ThreatEl.querySelector("strong").textContent=name;r229ThreatName=name;}
 const progress=Math.round(100*cl(1-b.telegraphT/(b.lockTotal||.8),0,1));if(progress!==r229ThreatProgress){r229ThreatEl.querySelector("i").style.transform="scaleX("+progress/100+")";r229ThreatProgress=progress;}
 }
