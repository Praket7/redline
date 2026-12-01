'use strict';
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),assert=require('node:assert/strict');
module.exports=function verify179(root){
 const original=JSON.parse(fs.readFileSync(path.join(root,'meshes.json'))),next=JSON.parse(fs.readFileSync(path.join(root,'geometry179/meshes.json')));
 const oldPacks=original.packs.map(n=>fs.readFileSync(path.join(root,n))),newPacks=next.packs.map(n=>fs.readFileSync(path.join(root,n)));
 assert.equal(next.meshes.length,original.meshes.length);
 let tris=0,verts=0,preserved=0,reduced=0;
 for(let i=0;i<next.meshes.length;i++){
  const a=original.meshes[i],b=next.meshes[i],bytes=newPacks[b.pack].subarray(b.offset,b.offset+b.bytes);
  assert.equal(bytes.length,b.bytes);const raw=zlib.gunzipSync(bytes),n=raw.readUInt32LE(0),ni=raw.readUInt32LE(4);
  assert.equal(n,b.vertices,b.name+' vertex count');assert.equal(ni,b.triangles*3,b.name+' index count');assert.equal(raw.length,8+n*26+ni*4,b.name+' record size');
  assert.equal(a.name,b.name);assert.deepEqual(a.bounds,b.bounds);assert(b.triangles<=a.triangles);
  if(!/^spruce-(detail|mid):/.test(a.name)){assert(bytes.equals(oldPacks[a.pack].subarray(a.offset,a.offset+a.bytes)),a.name+' nonforest payload changed');preserved++;}
  else if(b.triangles<a.triangles)reduced++;
  for(let j=0;j<ni;j++)assert(raw.readUInt32LE(8+n*26+j*4)<n,b.name+' invalid index');
  tris+=ni/3;verts+=n;
 }
 assert.equal(tris,next.triangles);assert.equal(verts,next.vertices);assert.equal(tris,4355056);
 console.log('V179_PACK_INTEGRITY_PASS',JSON.stringify({meshes:next.meshes.length,nonForestByteIdentical:preserved,forestReduced:reduced,triangles:tris,vertices:verts,originalBytes:oldPacks.reduce((a,b)=>a+b.length,0),optimizedBytes:newPacks.reduce((a,b)=>a+b.length,0)}));
};
if(require.main===module)module.exports(process.argv[2]||'assets/frost');
