'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=function(out){
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
 const edit=(s,a,b)=>{assert.equal(s.split(a).length-1,1,'v217 anchor '+a.slice(0,120));return s.replace(a,()=>b)};
 let h=read('game.html');
 // Start from v215, not the v217 tuning. Preserve existing physical bounds and keyboard inputs.
 h=edit(h,"const scale=clamp(sensitivity,.25,2.5)*.94; // v113: 12% calmer horizontal pointer response","const scale=clamp(sensitivity,.25,2.5)*.76; // v217: calmer horizontal response");
 h=edit(h,"this.pitch=clamp(this.pitch-dy*.00345*.92*clamp(pitchSensitivity,.35,2.5),-.31,.31);","this.pitch=clamp(this.pitch-dy*.00345*1.15*clamp(pitchSensitivity,.35,2.5),-.31,.31);");
 h=edit(h,"const y=clamp(-dy*clamp(sensitivity,.25,2.5)*.92/(Math.max(.5,dt*60)*19),-1,1);","const y=clamp(-dy*clamp(sensitivity,.25,2.5)*1.15/(Math.max(.5,dt*60)*19),-1,1);");
 // Same network physics, keyboard/joystick inputs and camera. Update the release marker.
 const old=h.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0];let s=read(old);
 s=s.replaceAll("window.REDLINE_RELEASE='v215-fluid-rivals-preview'","window.REDLINE_RELEASE='v217-vertical-priority-preview'");
 new vm.Script(s);
 const next='assets/engine163/'+crypto.createHash('sha256').update(s).digest('hex').slice(0,24)+'.js';
 if(next!==old){write(next,s);fs.unlinkSync(path.join(out,old));h=h.replace(old,next);}
 write('game.html',h);
 console.log('V217_VERTICAL_PRIORITY_CONTROL_PASS');
};
