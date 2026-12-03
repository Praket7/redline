'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=function(out){
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
 const edit=(s,a,b)=>{assert.equal(s.split(a).length-1,1,'v209 anchor '+a.slice(0,100));return s.replace(a,()=>b)};
 const src=path.resolve(__dirname,'../assets/home209'),dest=path.join(out,'assets/home209');fs.mkdirSync(dest,{recursive:true});
 for(const n of ['grand','raven','iron','frost'])fs.copyFileSync(path.join(src,n+'.webp'),path.join(dest,n+'.webp'));
 function menu(s){
  s=edit(s,"function r157Art(id){return v111Art(id)||'assets/ui/route-'+id+'.svg';}","function r157Art(id){return id==='raven'?'assets/home209/raven.webp':v111Art(id)||'assets/ui/route-'+id+'.svg';}\n function r209HeroArt(id){return ['grand','raven','iron','frost'].includes(id)?'assets/home209/'+id+'.webp':r157Art(id);}");
  s=edit(s,"<main class=\"v111-page r157-home u172-home\"><section class=\"u172-hero\" style=\"--art:url('${r157Art(c.id)}')\">","<main class=\"v111-page r157-home u172-home\"><section class=\"u172-hero r209-scenic\" style=\"--art:url('${r209HeroArt(c.id)}')\">");
  s=edit(s,'src="assets/ui/route-${daily.id}.svg"','src="${r157Art(daily.id)}"');
  return s;
 }
 const home=menu(read('home169.js'));new vm.Script(home);write('home169.js',home);
 let h=read('game.html'),old=h.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0],s=menu(read(old));
 s=s.replaceAll("window.REDLINE_RELEASE='v208-race-stability-candidate'","window.REDLINE_RELEASE='v209-scenic-menu-preview'");
 new vm.Script(s);const next='assets/engine163/'+crypto.createHash('sha256').update(s).digest('hex').slice(0,24)+'.js';write(next,s);fs.unlinkSync(path.join(out,old));
 const css=String.raw`
/* v209: course artwork uses a HUD-free environment render, not the race canvas. */
body[data-redline-screen="landing"] #rlScreens .u172-hero.r209-scenic:has(.u175-craft){background:linear-gradient(90deg,rgba(10,15,22,.83) 0%,rgba(13,18,26,.62) 27%,rgba(14,20,28,.16) 63%,rgba(12,17,24,.12) 100%),linear-gradient(0deg,rgba(10,14,20,.76),transparent 38%),var(--art) center 46%/cover no-repeat!important;isolation:isolate;overflow:hidden}
body[data-redline-screen="landing"] #rlScreens .u172-hero.r209-scenic:has(.u175-craft)::before{display:none!important;background:none!important}
body[data-redline-screen="landing"] #rlScreens .u172-hero.r209-scenic:has(.u175-craft) .u172-hero-copy{max-width:56%!important}
body[data-redline-screen="landing"] #rlScreens .u172-hero.r209-scenic:has(.u175-craft) h1{font-size:clamp(36px,5.45vw,86px)!important;text-shadow:0 3px 14px #0005;text-wrap:balance}
body[data-redline-screen="landing"] #rlScreens .u172-hero.r209-scenic .u175-craft{width:53%!important}
body[data-redline-screen="landing"] #rlScreens .u172-hero.r209-scenic .u175-craft img{filter:drop-shadow(0 24px 20px #000a)!important}
body[data-redline-screen="landing"] #rlScreens .u172-home-grid .u172-card-body img{object-fit:cover!important}
@media(max-width:800px){body[data-redline-screen="landing"] #rlScreens .u172-hero.r209-scenic:has(.u175-craft){background:linear-gradient(0deg,rgba(10,15,22,.88),rgba(12,17,24,.24) 80%),var(--art) center/cover no-repeat!important}body[data-redline-screen="landing"] #rlScreens .u172-hero.r209-scenic:has(.u175-craft) .u172-hero-copy{max-width:100%!important}body[data-redline-screen="landing"] #rlScreens .u172-hero.r209-scenic:has(.u175-craft) h1{font-size:38px!important}body[data-redline-screen="landing"] #rlScreens .u172-hero.r209-scenic .u175-craft{width:100%!important}}
`;
 write('home169.css',read('home169.css')+'\n'+css);
 h=h.replace(old,next);h=edit(h,'</head>','<style id="r209-scenic-menu">'+css+'</style></head>');write('game.html',h);
 console.log('V209_SCENIC_MENU_PATCH_PASS');
};
