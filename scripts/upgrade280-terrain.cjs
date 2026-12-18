'use strict';
const fs=require('node:fs'),path=require('node:path'),z=require('node:zlib'),crypto=require('node:crypto'),assert=require('node:assert/strict'),vm=require('node:vm');
const hash=v=>crypto.createHash('sha256').update(v).digest('hex');

function r280DecodeRaven(raw){
 const length=raw.byteLength;
 if(length!==(421*421*5+4)*4)return null;
 const input=new Uint8Array(raw),count=length/4,result=new ArrayBuffer(length),dv=new DataView(result);
 let previous=0;
 for(let i=0;i<count;i++){
  const delta=input[i]|(input[count+i]<<8)|(input[count*2+i]<<16)|(input[count*3+i]<<24);
  previous=(previous+delta)>>>0;dv.setUint32(i*4,previous,true);
 }
 return result;
}
function r279FetchRaven(url){
 const net=navigator.connection;
 if(net?.saveData||/^(?:slow-2g|2g|3g)$/.test(net?.effectiveType||'')||typeof DecompressionStream!=='function')return Promise.resolve(null);
 const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),2100);
 return fetch(url,{signal:ac.signal}).then(async r=>{
  if(!r.ok||!r.body)return null;
  const bytes=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const result=r280DecodeRaven(bytes);if(!result)return null;
  const a=new Float32Array(result);if(a[0]!==421||!a.every(Number.isFinite))return null;
  return a;
 }).catch(()=>null).finally(()=>clearTimeout(timer));
}
module.exports=out=>{
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,d)=>fs.writeFileSync(path.join(out,n),d);
 let html=read('game.html');const old=html.match(/assets\/engine163\/[a-f0-9]{24}\.js/)?.[0];assert(old);
 let engine=read(old);const m=engine.match(/function r279FetchRaven\(url\)\{[\s\S]*?(?=\nlet r279Baked=)/);assert(m,'V280 Raven loader');
 const oldPack=engine.match(/r279FetchRaven\("\.\/(assets\/raven-terrain279-[a-f0-9]+\.pack)"\)/)?.[1];assert(oldPack,'V280 Raven asset');
 const packed=fs.readFileSync(path.join(out,oldPack)),raw=z.gunzipSync(packed),count=raw.length/4,lanes=Buffer.allocUnsafe(raw.length);
 let previous=0;
 for(let i=0;i<count;i++){
  const word=raw.readUInt32LE(i*4),delta=(word-previous)>>>0;
  for(let k=0;k<4;k++)lanes[k*count+i]=(delta>>>(k*8))&255;
  previous=word;
 }
 const smaller=z.gzipSync(lanes,{level:9});assert(smaller.length<packed.length*.82,'Raven codec must reduce transfer');
 const checked=z.gunzipSync(smaller);const roundtrip=r280DecodeRaven(checked.buffer.slice(checked.byteOffset,checked.byteOffset+checked.byteLength));assert(roundtrip&&Buffer.from(roundtrip).equals(raw),'Raven bytes differ after transform');
 const pack='assets/raven-terrain279-'+hash(smaller).slice(0,12)+'.pack';write(pack,smaller);fs.unlinkSync(path.join(out,oldPack));
 engine=engine.replace(m[0],()=>r280DecodeRaven.toString()+'\n'+r279FetchRaven.toString()).replace(oldPack,pack);
 new vm.Script(engine);
 const next='assets/engine163/'+hash(engine).slice(0,24)+'.js';assert(next!==old);write(next,engine);fs.unlinkSync(path.join(out,old));
 html=html.replace(old,next);write('game.html',html);
 console.log('V280_RAVEN_LOSSLESS',packed.length,smaller.length);
};
