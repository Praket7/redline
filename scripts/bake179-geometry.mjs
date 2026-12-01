import assert from 'node:assert/strict';
import fs from 'node:fs';import zlib from 'node:zlib';import {MeshoptSimplifier as S} from '/Users/pcg/Projects/redline-v179-tools/node_modules/meshoptimizer/index.js';
await S.ready;const dir='assets/frost/',dest=dir+'geometry179/';fs.mkdirSync(dest,{recursive:true});const m=JSON.parse(fs.readFileSync(dir+'meshes.json')),oldPacks=m.packs.slice(),outPacks=[],outMeshes=[],report=[];let parts=[],bytes=0,packNo=0;
const half=x=>{let s=x&32768?-1:1,e=(x>>10)&31,m=x&1023;return e===0?s*m*2**-24:e===31?(m?NaN:s*Infinity):s*(1+m/1024)*2**(e-15)};
function flush(){if(!parts.length)return;const f='geometry179/mesh-'+String(packNo++).padStart(2,'0')+'.pack';fs.writeFileSync(dir+f,Buffer.concat(parts,bytes));outPacks.push(f);parts=[];bytes=0;}
for(let pi=0;pi<oldPacks.length;pi++){
 const pack=fs.readFileSync(dir+oldPacks[pi]);
 for(const item of m.meshes.filter(x=>x.pack===pi)){
  let data=pack.subarray(item.offset,item.offset+item.bytes),n=item.vertices,tri=item.triangles;
  const detail=item.name.startsWith('spruce-detail:'),mid=item.name.startsWith('spruce-mid:');
  if(detail||mid){
   const raw=zlib.gunzipSync(data),ni=raw.readUInt32LE(4),pos=new Float32Array(n*3),idx=new Uint32Array(ni),attrs=new Float32Array(n*6);
   for(let i=0;i<n;i++){let at=8+i*26;for(let j=0;j<3;j++){pos[i*3+j]=raw.readFloatLE(at+j*4);attrs[i*6+j]=raw.readInt16LE(at+12+j*2)/32767;}attrs[i*6+3]=half(raw.readUInt16LE(at+18));attrs[i*6+4]=half(raw.readUInt16LE(at+20));attrs[i*6+5]=raw.readUInt16LE(at+24);}
   for(let i=0;i<ni;i++)idx[i]=raw.readUInt32LE(8+n*26+i*4);
   let [reduced,error]=S.simplifyWithAttributes(idx,pos,3,attrs,6,[.12,.12,.12,1.2,1.2,20],null,Math.floor(ni*(detail?.42:.62)/3)*3,.0025,['Permissive']);
   if(reduced.length<ni){
    const [remap,newN]=S.compactMesh(reduced);const newRaw=Buffer.alloc(8+newN*26+reduced.length*4);newRaw.writeUInt32LE(newN,0);newRaw.writeUInt32LE(reduced.length,4);
    let copied=0;for(let i=0;i<remap.length;i++){const v=remap[i];if(v!==0xffffffff){assert(v<newN);raw.copy(newRaw,8+v*26,8+i*26,8+(i+1)*26);copied++;}}assert.equal(copied,newN);assert.equal(newRaw.readUInt32LE(0),newN);assert.equal(newRaw.readUInt32LE(4),reduced.length);
    for(let i=0;i<reduced.length;i++){assert(reduced[i]<newN);newRaw.writeUInt32LE(reduced[i],8+newN*26+i*4);}
    data=zlib.gzipSync(newRaw,{level:4});n=newN;tri=reduced.length/3;
   }
   report.push({name:item.name,oldTriangles:item.triangles,newTriangles:tri,oldBytes:item.bytes,newBytes:data.length,error});
  }
  if(bytes&&bytes+data.length>8*1024*1024)flush();
  outMeshes.push({...item,pack:packNo,offset:bytes,bytes:data.length,vertices:n,triangles:tri});parts.push(data);bytes+=data.length;
 }
 console.log('pack',pi+1,'/',oldPacks.length,'forest optimized',report.length);
}
flush();const optimized={...m,packs:outPacks,meshes:outMeshes,triangles:outMeshes.reduce((a,x)=>a+x.triangles,0),vertices:outMeshes.reduce((a,x)=>a+x.vertices,0)};
fs.writeFileSync(dest+'meshes.json',JSON.stringify(optimized));fs.writeFileSync(dest+'report.json',JSON.stringify({originalTriangles:m.triangles,optimizedTriangles:optimized.triangles,originalBytes:m.meshes.reduce((a,x)=>a+x.bytes,0),optimizedBytes:outMeshes.reduce((a,x)=>a+x.bytes,0),foliage:report},null,2));
console.log('RESULT',JSON.stringify({before:m.triangles,after:optimized.triangles,oldBytes:m.meshes.reduce((a,x)=>a+x.bytes,0),newBytes:outMeshes.reduce((a,x)=>a+x.bytes,0),maxError:Math.max(...report.map(x=>x.error))}));
