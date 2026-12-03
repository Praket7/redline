'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=function(out){
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
 const edit=(s,a,b)=>{assert.equal(s.split(a).length-1,1,'v216 anchor '+a.slice(0,120));return s.replace(a,()=>b)};
 let h=read('game.html');
 // Tune the client input mapper, not the shared authoritative flight equations.
 // Raw pixels are still accumulated and the user's two sensitivity sliders still work.
 h=edit(h,"steer:0,command:0,pitch:0,headingTarget:0,lastYaw:0,","steer:0,command:0,pitch:0,pitchIntent:0,headingTarget:0,lastYaw:0,");
 h=edit(h,"const scale=clamp(sensitivity,.25,2.5)*.94; // v113: 12% calmer horizontal pointer response","const scale=clamp(sensitivity,.25,2.5)*1.22; // v216: responsive yaw, independently damped pitch");
 h=edit(h,"const maxLead=1.10;","const maxLead=1.10;");
 h=edit(h,"this.pitch=clamp(this.pitch-dy*.00345*.92*clamp(pitchSensitivity,.35,2.5),-.31,.31);","this.pitchIntent=clamp(this.pitchIntent-dy*.00345*.70*clamp(pitchSensitivity,.35,2.5),-.27,.27);\n    this.pitch=damp(this.pitch,this.pitchIntent,.065,dt);");
 h=edit(h,"const y=clamp(-dy*clamp(sensitivity,.25,2.5)*.92/(Math.max(.5,dt*60)*19),-1,1);","const y=clamp(-dy*clamp(pitchSensitivity,.35,2.5)*.80/(Math.max(.5,dt*60)*19),-1,1);");
 h=edit(h,"this.command=damp(this.command,y,Math.abs(y)>.01?.027:.070,dt);\n    this.pitch=0;","this.command=damp(this.command,y,Math.abs(y)>.01?.045:.070,dt);\n    this.pitch=this.pitchIntent=0;");
 h=edit(h,"level(){this.pitch=0;this.pendingY=0;this.command=0;}","level(){this.pitch=this.pitchIntent=0;this.pendingY=0;this.command=0;}");
 h=edit(h,"this.pendingX=this.pendingY=this.steer=this.command=this.pitch=this.headingTarget=this.lastYaw=0;","this.pendingX=this.pendingY=this.steer=this.command=this.pitch=this.pitchIntent=this.headingTarget=this.lastYaw=0;");
 // Same network physics, keyboard/joystick inputs and camera. Update the release marker.
 const old=h.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0];let s=read(old);
 s=s.replaceAll("window.REDLINE_RELEASE='v215-fluid-rivals-preview'","window.REDLINE_RELEASE='v216-balanced-controls-preview'");
 new vm.Script(s);
 const next='assets/engine163/'+crypto.createHash('sha256').update(s).digest('hex').slice(0,24)+'.js';
 if(next!==old){write(next,s);fs.unlinkSync(path.join(out,old));h=h.replace(old,next);}
 write('game.html',h);
 console.log('V216_BALANCED_CONTROL_PASS');
};
