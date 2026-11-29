'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=function(out){
 const read=p=>fs.readFileSync(path.join(out,p),'utf8'),write=(p,s)=>fs.writeFileSync(path.join(out,p),s);
 let html=read('game.html'),before=Buffer.byteLength(html);const renderer=read('three159.js'),matches=[...html.matchAll(/<script data-redline-three="r187">([\s\S]*?)<\/script>/g)];
 assert.equal(matches.length,1);assert.equal(matches[0][1],renderer,'Renderer must be byte-identical to shared shell renderer');
 html=html.replace(matches[0][0],'<script data-redline-three="r187" src="./three159.js"></script>');
 const engines=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].filter(m=>m[1].includes('/* REDLINE Stage 4 / offline-first product systems.')&&m[1].includes('window.REDLINE_LIVE_WORLD_STATUS'));
 assert.equal(engines.length,1);let engine=engines[0][1];assert(!engine.includes('document.currentScript')&&!engine.includes('document.write'),'Externalization must preserve parser execution semantics');
 const old="window.REDLINE_RELEASE='v162-streamlined-candidate';";let total=0;engine=engine.replaceAll(old,()=>{total++;return "window.REDLINE_RELEASE='v163-portal-candidate';"});html=html.replaceAll(old,()=>{total++;return "window.REDLINE_RELEASE='v163-portal-candidate';"});assert(total>=2,'release markers');
 const digest=crypto.createHash('sha256').update(engine).digest('hex').slice(0,24),filename='assets/engine163/'+digest+'.js';fs.mkdirSync(path.join(out,'assets/engine163'),{recursive:true});new vm.Script(engine,{filename});write(filename,engine);
 // This remains a classic parser-blocking script in exactly its original position.
 const updated=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].filter(m=>m[1].includes('/* REDLINE Stage 4 / offline-first product systems.')&&m[1].includes('window.REDLINE_LIVE_WORLD_STATUS'));assert.equal(updated.length,1);html=html.replace(updated[0][0],'<script src="./'+filename+'"></script>');
 html=html.replaceAll('window.REDLINE_UI_RELEASE="v162-streamlined-candidate";','window.REDLINE_UI_RELEASE="v163-portal-candidate";');
 write('game.html',html);
 for(const p of ['intro159.js','kestrel159.js','three159.js','glb159.js'])new vm.Script(read(p),{filename:p});
 const after=Buffer.byteLength(html);assert(after<before*.55,'Expected cached engine split');console.log('V163_CACHE_SPLIT_PASS',JSON.stringify({before,after,rendererBytes:Buffer.byteLength(renderer),engineBytes:Buffer.byteLength(engine),engine:filename}));
};