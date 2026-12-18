'use strict';
const a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),z=require('node:zlib');
const out=path.resolve(process.argv[2]||'dist159'),html=fs.readFileSync(path.join(out,'game.html'),'utf8');
const src=fs.readFileSync(path.join(out,html.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0]),'utf8');
const pack=src.match(/r279FetchRaven\("\.\/(assets\/raven-terrain279-[a-f0-9]+\.pack)"\)/)?.[1];
a(pack,'Raven pack reference');
const compact=fs.readFileSync(path.join(out,pack)), original=fs.readFileSync(path.join(__dirname,'../assets/raven-terrain279.pack'));
const decodedSpan=src.match(/function r280DecodeRaven\([\s\S]*?(?=\nlet r279Baked=)/)?.[0];
a(decodedSpan,'requires the lossless Raven byte-plane codec and slow-link policy');
const raw=z.gunzipSync(compact);
const recovered=vm.runInNewContext(decodedSpan+'\nr280DecodeRaven(raw)',{raw:raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength)});
a.deepEqual(Buffer.from(recovered),z.gunzipSync(original),'all float bytes must be preserved');
a(compact.length<=original.length*.82,'lossless pack must be at least 18% smaller');
(async()=>{
 for(const [connection,expected] of [[{saveData:true},false],[{effectiveType:'2g'},false],[{effectiveType:'3g'},false],[{effectiveType:'4g'},true],[undefined,true]]){
  let calls=0;
  const result=await vm.runInNewContext(decodedSpan+'\nr279FetchRaven(url)',{navigator:{connection},url:'/raven',DecompressionStream,AbortController,setTimeout,clearTimeout,Response,fetch:async()=>{calls++;return new Response(compact);}});
  a.equal(calls,expected?1:0);a.equal(Boolean(result),expected);
 }
 console.log(JSON.stringify({case:'raven-lossless-and-network',packBytes:compact.length,baselineBytes:original.length,networkCases:5}));
})().catch(e=>{console.error(e);process.exitCode=1;});
