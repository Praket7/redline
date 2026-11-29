/* Off-thread exact Frost transport decode. No geometry or collision approximation. */
'use strict';importScripts('../../spatial156.js');
let pack=null;
const half=x=>{const s=x&32768?-1:1,e=(x>>10)&31,m=x&1023;return e===0?s*m*2**-24:e===31?(m?NaN:s*Infinity):s*(1+m/1024)*2**(e-15)};
self.onmessage=async({data:d})=>{try{
 if(d.kind==='pack'){pack=d.bytes;self.postMessage({id:d.id,ok:true});return;}
 if(d.kind!=='mesh'||!pack)throw Error('Missing Frost transport');
 const item=d.item,raw=await new Response(new Blob([pack.slice(item.offset,item.offset+item.bytes)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),view=new DataView(raw),n=view.getUint32(0,true),ni=view.getUint32(4,true);
 if(n!==item.vertices||ni!==item.triangles*3||raw.byteLength!==8+n*26+ni*4)throw Error('Frost mesh integrity '+item.name);
 const pos=new Float32Array(n*3),nor=new Int16Array(n*3),col=new Float32Array(n*3),mi=new Uint16Array(n),ind=new Uint32Array(ni);
 for(let i=0;i<n;i++){const at=8+i*26;for(let j=0;j<3;j++){pos[i*3+j]=view.getFloat32(at+j*4,true);nor[i*3+j]=view.getInt16(at+12+j*2,true);col[i*3+j]=half(view.getUint16(at+18+j*2,true));}mi[i]=view.getUint16(at+24,true);}
 for(let i=0;i<ni;i++)ind[i]=view.getUint32(8+n*26+i*4,true);
 const partitioned=d.partition?self.REDLINE_SPATIAL156.partition(pos,nor,col,mi,ind):null,pieces=partitioned||[{key:'',pos,nor,col,mat:mi,ind}];
 let triangles=0;const transfer=[];for(const p of pieces){triangles+=p.ind.length/3;for(const k of ['pos','nor','col','mat','ind'])transfer.push(p[k].buffer);}if(triangles!==item.triangles)throw Error('Frost triangle integrity '+item.name);
 self.postMessage({id:d.id,ok:true,partitioned:!!partitioned,pieces},transfer);
 }catch(e){self.postMessage({id:d.id,ok:false,error:String(e.message||e)});}};