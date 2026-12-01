'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=function(out){
const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
let html=read('game.html'),engine=html.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0],s=read(engine);
const rep=(a,b)=>{assert.equal(s.split(a).length-1,1,a.slice(0,100));s=s.replace(a,()=>b);};
rep("const nav=guest?[['mp','Online',['multiplayer','lobby','spectate'],'people']]:","const nav=guest?[['solo','Hangar',['solo'],'hangar'],['mp','Online',['multiplayer','lobby','spectate'],'people']]:");
rep("snapshot().guest&&!['multiplayer','lobby','spectate','settings','controls','results','loading'].includes(screen)","snapshot().guest&&!['solo','multiplayer','lobby','spectate','settings','controls','results','loading'].includes(screen)");
rep("<button class=\"r157-btn\" data-op=\"test-flight172\">Test flight</button><button class=\"v111-cta\" data-op=\"course-next\"><b>Race setup</b>${v111Icon('arrow')}</button>","${window.REDLINE_SESSION159?.snapshot().guest?`<p class=\"u172-note\">Choose any of the nine aircraft for casual and private races.</p><button class=\"v111-cta\" data-op=\"mp\"><b>Online race setup</b>${v111Icon('arrow')}</button>`:`<button class=\"r157-btn\" data-op=\"test-flight172\">Test flight</button><button class=\"v111-cta\" data-op=\"course-next\"><b>Race setup</b>${v111Icon('arrow')}</button>`}");
s=s.replaceAll("window.REDLINE_RELEASE='v195-fleet-release'","window.REDLINE_RELEASE='v196-fleet-release'");
new vm.Script(s);const next='assets/engine163/'+crypto.createHash('sha256').update(s).digest('hex').slice(0,24)+'.js';write(next,s);fs.unlinkSync(path.join(out,engine));write('game.html',html.replace(engine,next));console.log('V196_GUEST_FLEET_ACCESS_PASS');
};