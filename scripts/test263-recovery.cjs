'use strict';
const assert=require('node:assert/strict'),R=require('./recovery263.js');
(async()=>{
 const input={issue:'load',course:'grand',airframe:'apex',screen:'race',software:false,online:true,width:1440,height:810,access_token:'secret',email:'private@example.com',room:'PRIVATE',message:'sensitive'};
 const d=R.diagnostics(input);assert.deepEqual(Object.keys(d).sort(),['airframe','course','graphics','issue','online','release','screen','viewport']);assert.equal(d.release,263);assert.equal(d.course,'grand');assert(!JSON.stringify(d).includes('secret'));assert(!JSON.stringify(d).includes('PRIVATE'));
 assert.equal(R.diagnostics({course:'<script>',airframe:'invalid'}).course,'unknown');assert.equal(R.classify({name:'RaceLoadTimeout'}),'timeout');assert.equal(R.classify(Error('bad')),'load');
 let cleared=0;let handle;const timers={set:f=>{handle=f;return 1},clear:()=>{cleared++}};
 assert.equal(await R.withDeadline(()=>42,100,timers),42);assert.equal(cleared,1);
 const hung=R.withDeadline(()=>new Promise(()=>{}),100,timers);handle();await assert.rejects(hung,{name:'RaceLoadTimeout'});assert.equal(cleared,2);
 await assert.rejects(R.withDeadline(()=>{throw Error('asset')},100,timers),/asset/);assert.equal(cleared,3);
 console.log('V263_UNIT_PASS privacy whitelist, timeout, exception, cleanup');
})().catch(e=>{console.error(e);process.exitCode=1});
