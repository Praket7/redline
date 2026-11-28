/* Partition only large static opaque meshes; all source triangles and attributes retained. */
(function(root){'use strict';
 function partition(pos,nor,col,mat,ind,cell=180){
  const buckets=new Map();for(let t=0;t<ind.length;t+=3){const a=ind[t]*3,b=ind[t+1]*3,c=ind[t+2]*3,x=Math.floor((pos[a]+pos[b]+pos[c])/(3*cell)),z=Math.floor((pos[a+2]+pos[b+2]+pos[c+2])/(3*cell)),key=x+':'+z;let list=buckets.get(key);if(!list)buckets.set(key,list=[]);list.push(t);}
  if(buckets.size<=1)return null;
  const chunks=[];for(const [key,tris] of buckets){const remap=new Map(),source=[],idx=new Uint32Array(tris.length*3);let at=0;for(const t of tris)for(let j=0;j<3;j++){const id=ind[t+j];let v=remap.get(id);if(v===undefined){v=source.length;source.push(id);remap.set(id,v);}idx[at++]=v;}
   const n=source.length,p=new Float32Array(n*3),no=new Int16Array(n*3),co=new Float32Array(n*3),m=new Uint16Array(n);for(let i=0;i<n;i++){const a=source[i];for(let j=0;j<3;j++){p[i*3+j]=pos[a*3+j];no[i*3+j]=nor[a*3+j];co[i*3+j]=col[a*3+j];}m[i]=mat[a];}chunks.push({key,pos:p,nor:no,col:co,mat:m,ind:idx});}
  return chunks;
 }
 function eligible(item){const b=item.bounds;return item.triangles>=40000&&!item.name.endsWith('~glass')&&!['horizon','frozen-tarn','helipad-surface','helipad-markings'].includes(item.name)&&Math.max(b[1][0]-b[0][0],b[1][2]-b[0][2])>=360;}
 const api=Object.freeze({partition,eligible});root.REDLINE_SPATIAL156=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(globalThis);
