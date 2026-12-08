'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=out=>{
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s),src=n=>fs.readFileSync(path.join(__dirname,n),'utf8');
 const edit=(s,a,b)=>{assert.equal(s.split(a).length-1,1,'UI273 anchor '+a.slice(0,140));return s.replace(a,()=>b)};
 let h=read('game.html'),old=h.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0],s=read(old),home=read('home169.js');
 const shell=t=>edit(t,'class="v111-header u172-header"','class="v111-header u172-header r273-shell" data-ui-release="273"');
 s=shell(s);home=shell(home);
 const a=s.indexOf('function rankPanel(){'),b=s.indexOf('function paintRank170()',a);assert(a>0&&b>a);s=s.slice(0,a)+src('ui273-rank.js')+'\n'+s.slice(b);
 // Version the lightweight entry resources together to avoid a stale Home shell with a fresh game engine.
 const homeHash=crypto.createHash('sha256').update(home).digest('hex').slice(0,12),css=src('ui273.css'),homeCss=read('home169.css')+'\n'+css,cssHash=crypto.createHash('sha256').update(homeCss).digest('hex').slice(0,12);
 write('home169.js',home);write('home169.css',homeCss);
 const idx=read('index.html');write('index.html',edit(edit(idx,'./home169.js','./home169.js?v='+homeHash),'./home169.css','./home169.css?v='+cssHash));
 s=edit(s,"window.REDLINE_RELEASE='v272-reference-ui';","window.REDLINE_RELEASE='v273-unified-menu';");
 new vm.Script(s);new vm.Script(home);
 const next='assets/engine163/'+crypto.createHash('sha256').update(s).digest('hex').slice(0,24)+'.js';write(next,s);fs.unlinkSync(path.join(out,old));h=h.replace(old,next);write('game.html',edit(h,'</head>','<style id="r273-ui">'+css+'</style></head>'));console.log('UI273_BUILD_PASS');
};
