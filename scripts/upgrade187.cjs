'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=function(out){
const file=path.join(out,'assets/frost/runtime.js');let s=fs.readFileSync(file,'utf8');
const rep=(a,b)=>{assert.equal(s.split(a).length-1,1,'v187 '+a.slice(0,110));s=s.replace(a,()=>b);};
// A medium forest tier provides the authored geometry at lower bandwidth; ultra/near views can request full detail.
rep("async function streamTile(st){","async function streamTile(st,record){");
rep("const pack=await binary(st.item.file);","const pack=await binary(record.file);");
rep("item:st.item,partition:false","item:record,partition:false");
rep("mesh.name=st.item.name+' / streamed high';","mesh.name=st.item.name+(record===st.item?' / streamed high':' / streamed medium');");
rep("st.high=mesh;stats.streamCompleted++;","st.high=mesh;st.residentRecord=record;stats.streamCompleted++;");
rep("const radius=st.item.worldCell?near+45:st.item.forestCell?near+35:near;","const radius=st.item.worldCell?near+30:st.item.forestCell?(level===2?65:near+15):near;");
rep("const states=[...streamStates.values()].map(st=>{const d=distanceToTile(st,streamEye),ahead=Math.min(distanceToTile(st,streamAhead),distanceToTile(st,routeAhead));return {st,d,priority:Math.min(d,ahead+50)+(st.item.forestCell?-35:st.item.worldCell?0:18)};}).sort((a,b)=>a.priority-b.priority);","const states=[...streamStates.values()].map(st=>{const d=distanceToTile(st,streamEye),ahead=Math.min(distanceToTile(st,streamAhead),distanceToTile(st,routeAhead));const record=st.item.medium&&(level>0||d>65)?st.item.medium:st.item;return {st,d,record,priority:Math.min(d,ahead+50)+(st.item.forestCell?-12:st.item.worldCell?0:18)};}).sort((a,b)=>a.priority-b.priority);");
rep("let resident=states.filter(x=>x.st.high).length,active=0,proxy=0,worldActive=0;","let resident=states.filter(x=>x.st.high).length,active=0,proxy=0,worldActive=0,visibleDetailTriangles=0,mediumActive=0;");
rep("for(const {st,d} of states){const radius=","for(const {st,d,record} of states){if(st.high&&st.residentRecord!==record&&!st.loading&&now>=(st.nextUpgrade||0)){root.remove(st.high);st.high.geometry.dispose();st.high=null;st.residentRecord=null;st.nextUpgrade=now+3000;resident--;stats.streamEvictions++;}const radius=");
rep("if(useHigh){active++;if(st.item.worldCell)worldActive++;}","if(useHigh){active++;visibleDetailTriangles+=st.residentRecord?.triangles||st.item.triangles;if(st.residentRecord!==st.item)mediumActive++;if(st.item.worldCell)worldActive++;}");
rep("for(const {st,d,priority} of states){","for(const {st,d,priority,record} of states){");
rep("streamTile(st);}","streamTile(st,record);}");
rep("stats.streamResident=resident;stats.streamActive=active;stats.worldActive=worldActive;","stats.streamResident=resident;stats.streamActive=active;stats.worldActive=worldActive;stats.mediumActive=mediumActive;stats.visibleDetailTriangles=visibleDetailTriangles;");
rep("const batchProxyStart=performance.now(),worldProxyGroups=new Map(),batchMaterials=[];","const batchProxyStart=performance.now(),worldProxyGroups=new Map();");
rep("batchMaterials.push(material);","");
new vm.Script(s);fs.writeFileSync(file,s);
console.log('V187_MEDIUM_FOREST_AND_RUNTIME_CLEANUP_PASS');
};