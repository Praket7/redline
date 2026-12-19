'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=process.argv[2]||'dist159',html=fs.readFileSync(path.join(dir,'game.html'),'utf8');
const engine=fs.readFileSync(path.join(dir,html.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0]),'utf8');
const select=engine.match(/function adaptQuality\(now\)\{const pixelBudget=([^,]+),cap=/)?.[1];
assert(select,'missing active race pixel budget');
let cases=0;
for(const REDLINE_MOBILE of [false,true])for(const r279Low of [false,true])for(const FROST of [false,true])for(const qualityTier of ['balanced','ultra','performance']){
 const got=vm.runInNewContext(select,{REDLINE_MOBILE,r279Low,FROST,qualityTier});
 const other=REDLINE_MOBILE?210000:r279Low?275000:2100000;
 assert.equal(got,!REDLINE_MOBILE&&!r279Low&&FROST&&qualityTier==='balanced'?750000:other);
 cases++;
}
console.log('V295_FROST_PIXEL_SCOPE_PASS',cases);
