'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
module.exports=out=>{
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
 let html=read('game.html'),old=html.match(/assets\/engine163\/[a-f0-9]{24}\.js/)?.[0];assert(old);
 let e=read(old);
 const edit=(a,b)=>{assert.equal(e.split(a).length,2,'V289 race optimization anchor: '+a.slice(0,110));e=e.replace(a,()=>b);};
 // Keep the authoritative contact/ray index. Rival clearance needs only
 // a boolean, so filter its candidates by height and return on the first hit.
 edit("const contactMarks=[],rayMarks=[];let contactSerial=0,raySerial=0;",
      "const contactMarks=[],rayMarks=[],probeColumns=new Map();let contactSerial=0,raySerial=0;");
 edit("  for(let x=l;x<=r;x++)for(let z=t;z<=bt;z++){\n   const k=key(x,z);let list=buckets.get(k);\n   if(!list){list=[];buckets.set(k,list)}list.push(i);\n  }",
 `  const y0=Math.floor(minY/cellSize),y1=Math.floor(maxY/cellSize);
  for(let x=l;x<=r;x++)for(let z=t;z<=bt;z++){
   const k=key(x,z);let list=buckets.get(k);
   if(!list){list=[];buckets.set(k,list)}list.push(i);
   let column=probeColumns.get(k);if(!column){column=new Map();probeColumns.set(k,column);}
   for(let y=y0;y<=y1;y++){let entries=column.get(y);if(!entries){entries=[];column.set(y,entries);}entries.push(i);}
  }`);
 edit(" function contact(point,radius,previous){if(IRON&&ironCollisions)",
 ` function probeHit(item,point,radius,minX,maxX,minY,maxY,minZ,maxZ){
  if((item.owner&&!item.owner.alive)||maxY<item.minY||minY>item.maxY||maxX<item.minX||minX>item.maxX||maxZ<item.minZ||minZ>item.maxZ)return false;
  const v=item.v;a.set(v[0],v[1],v[2]);b.set(v[3],v[4],v[5]);c.set(v[6],v[7],v[8]);
  tmp.set(a,b,c);tmp.closestPointToPoint(point,projected);delta.subVectors(point,projected);
  const ds=delta.lengthSq();return ds<radius*radius&&radius-Math.sqrt(ds)>0;
 }
 // A short lookahead can reuse one conservative candidate set for all its
 // samples; the narrow-phase still tests each existing sample, in order.
 function probeSweep(from,to,r){
  if(IRON)return null;
  r+=1e-8; // Keep interpolated endpoints inside the broad phase at cell boundaries.
  const minX=Math.min(from.x,to.x)-r,maxX=Math.max(from.x,to.x)+r,minY=Math.min(from.y,to.y)-r,maxY=Math.max(from.y,to.y)+r,minZ=Math.min(from.z,to.z)-r,maxZ=Math.max(from.z,to.z)+r;
  const x0=Math.floor(minX/cellSize),x1=Math.floor(maxX/cellSize),y0=Math.floor(minY/cellSize),y1=Math.floor(maxY/cellSize),z0=Math.floor(minZ/cellSize),z1=Math.floor(maxZ/cellSize);
  if((x1-x0+1)*(y1-y0+1)*(z1-z0+1)>12)return null;
  const found=[],mark=++contactSerial;
  for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){
   const column=probeColumns.get(key(x,z));if(!column)continue;
   for(let y=y0;y<=y1;y++){
    const ids=column.get(y);if(!ids)continue;
    for(const id of ids){
     if(contactMarks[id]===mark)continue;contactMarks[id]=mark;
     const t=triangles[id];
     if(maxX<t.minX||minX>t.maxX||maxY<t.minY||minY>t.maxY||maxZ<t.minZ||minZ>t.maxZ)continue;
     if(found.length>=160)return null;
     found.push(t);
    }
   }
  }
  return found;
 }
 function blocked(point,radius,previous,candidates){
  if(IRON&&ironCollisions)return !!ironCollisions.contact(point,Math.min(radius,2.4),previous);
  const minX=point.x-radius,maxX=point.x+radius,minY=point.y-radius,maxY=point.y+radius,minZ=point.z-radius,maxZ=point.z+radius;
  if(candidates){
   for(const item of candidates)if(probeHit(item,point,radius,minX,maxX,minY,maxY,minZ,maxZ))return true;
   return false;
  }
  const mark=++contactSerial;
  const x1=Math.floor(maxX/cellSize),z0=Math.floor(minZ/cellSize),z1=Math.floor(maxZ/cellSize),y0=Math.floor(minY/cellSize),y1=Math.floor(maxY/cellSize);
  for(let ix=Math.floor(minX/cellSize);ix<=x1;ix++)for(let iz=z0;iz<=z1;iz++){
   const column=probeColumns.get(key(ix,iz));if(!column)continue;
   for(let iy=y0;iy<=y1;iy++){
    const list=column.get(iy);if(!list)continue;
    for(let j=0;j<list.length;j++){
     const id=list[j];if(contactMarks[id]===mark)continue;contactMarks[id]=mark;
     const item=triangles[id];
     if(probeHit(item,point,radius,minX,maxX,minY,maxY,minZ,maxZ))return true;
    }
   }
  }
  return false;
 }
 function contact(point,radius,previous){if(IRON&&ironCollisions)`);
 edit("return{addGeometry,addCylinderProxy,contact,castRay,legacyRay:","return{addGeometry,addCylinderProxy,contact,blocked,probeSweep,castRay,legacyRay:");
  edit("const length=from.distanceTo(to),count=Math.max(1,Math.ceil(length/1.7)),p=new THREE.Vector3();",
      "const length=from.distanceTo(to),count=Math.max(1,Math.ceil(length/1.7)),p=new THREE.Vector3();let candidates;");
 edit("if(CLIFF_COLLIDER.contact(p,radius,from))return false;",
      "if(count>=6&&s===1)candidates=CLIFF_COLLIDER.probeSweep(from,to,radius);if(CLIFF_COLLIDER.blocked(p,radius,from,candidates))return false;");
 // Apply the proven exact Raven terrain tiling to the other canyon race.
 // Terrain attributes, indices, world collider, textures and physics stay intact.
 edit("if(r277BootQuick&&REDLINE_WORLD==='raven'){r279TerrainTiles(geo,mat279);}",
 "if(REDLINE_WORLD==='raven'||REDLINE_WORLD==='grand'){r279TerrainTiles(geo,mat279);}");
 // Prewarm the same BVHs that otherwise allocate and sort thousands of
 // triangles synchronously during the first contact with an Iron Tide prop.
 // Restrict to large nearby geometries and yield between builds.
 edit("return {add,contact,castRay,stats:()=>({collisionInstances:refs.length,collisionCells:cells.size,indexedTriangles:triangles})};",
 `let warmCount=0,warmTriangles=0;
 async function warm(route,paint){
  const selected=new Set(),bounds=new T.Box3(),limit=200000;let budget=0,lastYield=performance.now();
  const size=g=>Math.ceil((g.index?.count||g.attributes.position.count)/3);
  for(let i=0;i<route.length;i+=5){
   const [x,y,z]=route[i];
   bounds.min.set(x-58,y-34,z-58);bounds.max.set(x+58,y+34,z+58);
   visit(bounds,ref=>{const n=size(ref.g);if(n>=3500&&!selected.has(ref.g)&&budget+n<=limit){selected.add(ref.g);budget+=n;}});
  }
  for(const geom of selected){
   const before=triangles;data(geom);warmCount++;warmTriangles+=triangles-before;
   if(performance.now()-lastYield>8){await paint();lastYield=performance.now();}
  }
 }
 return {add,contact,castRay,warm,stats:()=>({collisionInstances:refs.length,collisionCells:cells.size,indexedTriangles:triangles,warmCount,warmTriangles})};`);
 edit("await window.RL133_BUILD_IRON(THREE,S,Rn,cam,ironCollisions.add);window.REDLINE_IRON_METRICS",
 "await window.RL133_BUILD_IRON(THREE,S,Rn,cam,ironCollisions.add);await ironCollisions.warm(RL133_ROUTE.points,v115Paint);window.REDLINE_IRON_METRICS");
 new vm.Script(e);const name='assets/engine163/'+hash(e).slice(0,24)+'.js';
 write(name,e);write('game.html',html.replace(old,name));fs.unlinkSync(path.join(out,old));
};
