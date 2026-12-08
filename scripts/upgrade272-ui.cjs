'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=out=>{
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s),src=n=>fs.readFileSync(path.join(__dirname,n),'utf8');
 const edit=(s,a,b)=>{assert.equal(s.split(a).length-1,1,'UI272 anchor '+a.slice(0,150));return s.replace(a,()=>b)};
 const range=(s,a,b,v)=>{const i=s.indexOf(a),j=s.indexOf(b,i+1);assert(i>=0&&j>i,a);return s.slice(0,i)+v+'\n'+s.slice(j)};
 let h=read('game.html'),old=h.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0],s=read(old),home=read('home169.js');
 for(const n of ['home','engine']){if(n==='home')home=range(home,'function renderLanding(){','function r157Daily()',src('ui272-home.js'));else s=range(s,'function renderLanding(){','function r157Daily()',src('ui272-home.js'));}
 s=range(s,'function rankPanel(){','function paintRank170()',src('ui272-rank.js'));
 // Replace scenic thumbnails everywhere they were used, including daily event pages.
 for(const a of ['home','engine']){if(a==='home')home=home.split('assets/home209/').join('assets/ui272/');else s=s.split('assets/home209/').join('assets/ui272/');}
 s=edit(s,'u172-play r271-play','u172-play r271-play r272-play');
 s=edit(s,'<h1>Choose your race.</h1>','<h1>CHOOSE YOUR <em>RACE.</em></h1>');
 s=edit(s,'<b>${label}</b><small>${desc}</small></button>', '<span class="r272-mode-icon">${v111Icon(({race:"flag",trial:"stats",combat:"arrow",free:"hangar"})[id])}</span><span><b>${label}</b><small>${desc}</small></span></button>');
 s=edit(s,'<div class="r271-circuit-hero" data-circuit="${c.id}"', '<div class="r272-brief-grid"><div class="r271-circuit-hero" data-circuit="${c.id}"');
 s=edit(s,'</small></span></div><img class="r157-route-map"','</small></span></div><div class="r272-map"><small class="r272-kicker">/// CIRCUIT MAP</small><img class="r157-route-map"');
 s=edit(s,'<span>Optional cyan lines are marked in local AI races.</span></div>', '<span>Optional cyan lines are marked in local AI races.</span></div></div></div>');
 // Put the real launch control within the race setup, rather than across the circuit artwork.
 s=edit(s,'</details></section></div><section class="u172-launch">','</details><section class="u172-launch">');
 s=edit(s,'<b>Enter race</b>${v111Icon(\'arrow\')}</button></section></main>','<b>Enter race</b>${v111Icon(\'arrow\')}</button></section></section></div></main>');
 // The map and metrics share the lower briefing region. Race setup and actual selectors remain unchanged.
 s=edit(s,'<h2>Race preparation</h2>','<h2>Race setup <span>///</span></h2>');
 s=edit(s,'<h1>Road to the championship<span>.</span></h1>','<h1>ROAD TO THE <em>CHAMPIONSHIP.</em></h1>');
 s=edit(s,'</header>\'+feature+\'<section class="r223-overview"','</header><div class="r272-career-top">\'+feature+\'<section class="r223-overview"');
 s=edit(s,"+'</section><nav class=\"r223-track\"","+'</section></div><nav class=\"r223-track\"");
 s=edit(s,'<div class="r223-section-heading"><h2>Career events</h2>','<div class="r223-section-heading"><h2>Championship schedule</h2>');
 s=edit(s,'<div class="r223-stages">\'+stages+\'</div><div class="r223-bottom">','<div class="r272-career-schedule"><aside class="r272-career-poster"><small>/// REDLINE</small><h2>CAREER<br>CHAMPIONSHIP</h2><p>Five licenses · Nine events</p><span>Earn medals to advance.</span></aside><div class="r223-stages">\'+stages+\'</div></div><div class="r223-bottom">');
 // Move the existing fleet panel after the event schedule rather than between the event tabs and schedule.
 s=edit(s,".replace('<div class=\"r223-section-heading\">',fleet+'<div class=\"r223-section-heading\">')",".replace('<div class=\"r223-bottom\">',fleet+'<div class=\"r223-bottom\">')");
 s=edit(s,"window.REDLINE_RELEASE='v271-ui-transformation';","window.REDLINE_RELEASE='v272-reference-ui';");
 const art=path.resolve(__dirname,'../assets/ui272'),dst=path.join(out,'assets/ui272');fs.mkdirSync(dst,{recursive:true});
 for(const n of ['raven','grand','iron','frost',...['kestrel','copper','blade','spirit','apex','podracer','batmobile','delorean','skycar'].map(x=>'hero-'+x)]){const f=path.join(art,n+'.webp');assert(fs.statSync(f).size>20000,n);fs.copyFileSync(f,path.join(dst,n+'.webp'));}
 new vm.Script(home);new vm.Script(s);write('home169.js',home);const css=src('ui272.css');write('home169.css',read('home169.css')+'\n'+css);
 const next='assets/engine163/'+crypto.createHash('sha256').update(s).digest('hex').slice(0,24)+'.js';write(next,s);fs.unlinkSync(path.join(out,old));h=h.replace(old,next);write('game.html',edit(h,'</head>','<style id="r272-ui">'+css+'</style></head>'));console.log('UI272_BUILD_PASS');
};
