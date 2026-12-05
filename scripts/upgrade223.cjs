'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=function(out){
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
 const edit=(s,a,b)=>{assert.equal(s.split(a).length-1,1,'v223 anchor '+a.slice(0,100));return s.replace(a,()=>b)};
 let h=read('game.html'),old=h.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0],s=read(old);
 const render=fs.readFileSync(path.join(__dirname,'runtime223-career.js'),'utf8').trim();
 const a=s.indexOf('function careerHTML(passport){'),z=s.indexOf('\nfunction academyHTML()',a);assert(a>0&&z>a);
 s=s.slice(0,a)+render+s.slice(z);
 const b=s.indexOf('function v123Career(){'),c=s.indexOf('\n function v123Modes()',b);assert(b>0&&c>b);
 s=s.slice(0,b)+"function v123Career(){return REDLINE_S4.careerHTML(REDLINE_PRODUCT.snapshot());}"+s.slice(c);
 s=edit(s,"main.prepend(n);}","main.prepend(n);if(screen==='career'){const track=main.querySelector('.r223-track'),active=track?.querySelector('[aria-current=step]');if(active&&track.scrollWidth>track.clientWidth)track.scrollLeft=Math.max(0,active.offsetLeft-track.offsetLeft-8);}if(screen==='career')main.querySelectorAll('[data-r223-jump]').forEach(b=>b.addEventListener('click',()=>main.querySelector('#r223-division-'+b.dataset.r223Jump)?.scrollIntoView({block:'start',behavior:config.reducedMotion?'auto':'smooth'})));}");
 s=edit(s,"if(screen==='career'){if(verifiedCareer166)paintCareer166();else loadCareer166();}","if(screen==='career'){if(verifiedCareer166||!window.REDLINE_SESSION159?.snapshot().authenticated)paintCareer166();else loadCareer166();}");
 s=s.replace("window.REDLINE_RELEASE='v221-stage1-qualification-preview'","window.REDLINE_RELEASE='v223-career-preview'");
 new vm.Script(s);const next='assets/engine163/'+crypto.createHash('sha256').update(s).digest('hex').slice(0,24)+'.js';
 write(next,s);fs.unlinkSync(path.join(out,old));h=h.replace(old,next);
 const css=fs.readFileSync(path.join(__dirname,'runtime223-career.css'),'utf8');write('game.html',edit(h,'</head>','<style id="r223-career-css">'+css+'</style></head>'));
 console.log('V223_CAREER_LAYOUT_PASS');
};