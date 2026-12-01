'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),out=path.join(root,'dist158'),src=fs.readFileSync(path.join(root,'index.html'),'utf8');
const hash=crypto.createHash('sha1').update('blob '+Buffer.byteLength(src)+'\0').update(src).digest('hex');
assert.equal(hash,'b77a6012f282788d8c75b6c98737949482babf40','Unexpected baseline: do not patch another release');
const ops=JSON.parse(fs.readFileSync(path.join(__dirname,'patch158.json'),'utf8'));let html=src;
for(const [a,b,n] of ops){assert.equal(html.split(a).length-1,n,'Patch anchor: '+a.slice(0,100));html=html.split(a).join(b);}
function scripts(h){return [...h.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].filter(m=>!m[1].includes('src=')&&!m[1].includes('application/json')&&!m[1].includes('type="module"')&&m[2].trim()).map(m=>m[2]);}
for(const [i,code] of scripts(html).entries())new vm.Script(code,{filename:'inline-'+i+'.js'});
function physics(h){const code=scripts(h).find(x=>x.includes('function rawEnvelope(')&&x.includes('function integrateStep('));assert(code,'flight source');const ctx={};vm.createContext(ctx);vm.runInContext(code,ctx);return {F:ctx.REDLINE_FLIGHT,A:ctx.REDLINE_AIRFRAMES};}
const old=physics(src),next=physics(html);let tests=0;const data=[];
for(const model of Object.keys(next.A.all)){
 const st=next.F.raceSettings('grand',model),before=old.A.stats(model,'sport',80,75),after=next.A.stats(model,'expert',80,75);
 assert(after.cruise>before.cruise&&after.acceleration>before.acceleration&&after.boostSpeed>before.boostSpeed);tests++;
 const a=old.F.createFlight(),b=next.F.createFlight(),c=next.F.createFlight();
 for(let i=0;i<900;i++){const input={throttle:i<700?1:0,boost:i>=180&&i<350,steer:i>=400&&i<500?.3:0,brake:i>=700,pitch:0,lift:0};
  old.F.stepFlight(a,input,st,1/60);next.F.stepFlight(b,input,st,1/60);next.F.stepFlight(c,input,{...st,handlingMode:'expert'},1/60);
  assert.equal(JSON.stringify(a),JSON.stringify(b),'Sport authority changed');assert(Number.isFinite(c.x)&&Number.isFinite(c.speed)&&c.energy>=0&&c.energy<=1);tests+=2;
 }
 data.push({model,sport:before,expert:after});
}
assert(html.includes('REDLINE_NETWORK_RELEASE=156'),'network release');assert(html.includes('id="rlSpeedDial"')&&html.includes('dmcCabin158'),'runtime integration');
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
for(const entry of fs.readdirSync(root,{withFileTypes:true})){if(entry.isDirectory()){if(entry.name==='assets')fs.cpSync(path.join(root,entry.name),path.join(out,entry.name),{recursive:true});continue;}if(new Set(['authority-config.js','course153.js','delorean_mirrors.js','delorean_runtime.js','design157.css','environment156.js','flight158.css','flight_prediction.js','flow.js','iron-tide.pack','performance.js','presentation157.js','rivals154.js','score.js','shared_world_client.js','spatial156.js']).has(entry.name))fs.copyFileSync(path.join(root,entry.name),path.join(out,entry.name));}
fs.writeFileSync(path.join(out,'index.html'),html);
for(const file of ['delorean_runtime.js','performance.js'])new vm.Script(fs.readFileSync(path.join(out,file),'utf8'),{filename:file});
const manifest={release:'v158-flight',networkRelease:156,physicsRevision:153,files:{}};
function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory())walk(p);else{const b=fs.readFileSync(p);manifest.files[path.relative(out,p).split(path.sep).join('/')]={bytes:b.length,sha256:crypto.createHash('sha256').update(b).digest('hex')};}}}walk(out);
fs.writeFileSync(path.join(out,'FROST_VEIN_MANIFEST.json'),JSON.stringify(manifest,null,2));
console.log(JSON.stringify({patches:ops.length,scripts:scripts(html).length,checks:tests,models:data,files:Object.keys(manifest.files).length},null,2));console.log('REDLINE_V158_BUILD_PASS');
