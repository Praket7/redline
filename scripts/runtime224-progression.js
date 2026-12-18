/* REDLINE v224 fleet progression. */
(function(root){'use strict';
const fleet=[
 ['kestrel','Kestrel X4',0,0,0,'Starter'],
 ['copper','Copper Wraith',0,0,0,'Starter'],
 ['blade','Blade Noir',2,2,5,'Clear Rookie'],
 ['spirit','Spirit Nocturne',4,4,10,'Clear Professional'],
 ['apex','Apex',6,6,16,'Clear Elite'],
 ['podracer','Twin-engine Podracer',8,8,24,'Clear Apex'],
 ['batmobile','Beyond Batmobile',9,9,35,'Clear Legend'],
 ['delorean','DeLorean DMC-12',0,15,50,'15 medal points'],
 ['skycar','M400 Skycar',0,21,70,'21 medal points']];
const art={kestrel:'kestrel-4b010425522f.webp',blade:'blade-557cc01d7ba1.webp',copper:'copper-5e617d67d3ea.webp',spirit:'spirit-823d3a201d66.webp',delorean:'delorean-a379bc019001.webp',podracer:'podracer-v200.webp',apex:'apex-v200.webp',batmobile:'batmobile-v200.webp',skycar:'skycar-v200.webp'};
const num=n=>Math.max(0,Number(n)||0);
function career(s,ids,profile){const m=s?.data?.medals||{},cleared=ids.findIndex(id=>num(m[id])<1)<0?ids.length:ids.findIndex(id=>num(m[id])<1),points=ids.reduce((a,id)=>a+Math.min(3,num(m[id])),0);return fleet.filter(f=>(cleared>=f[2]&&points>=f[3])||(profile&&num(profile.wins)>=f[4])).map(f=>f[0]);}
function ranked(profile){return fleet.filter(f=>num(profile?.wins)>=f[4]).map(f=>f[0]);}
function selected(key,allowed,storage){let v;try{v=storage.getItem(key)}catch{}return allowed.includes(v)?v:'kestrel';}
function render(kind,allowed,active,selectable=true){
 const isCareer=kind==='career',count=allowed.length+' of '+fleet.length+' unlocked';
 const cards=fleet.map((f,i)=>{
  const available=allowed.includes(f[0]),activeCard=active===f[0],tag=isCareer?f[5]:f[4]===0?'Starter':f[4]+' verified wins';
  const alternative=isCareer&&(f[2]||f[3])?' or '+f[4]+' ranked wins':'';
  const body='<span class="r224-craft-art" style="--tone:'+(['#697f8b','#b27b43','#8492a8','#5d778b','#9c343b','#946a47','#556277','#767d8e','#668aa8'][i])+'"><img src="assets/fleet165/'+art[f[0]]+'" alt="" loading="lazy"><span class="r224-craft-number">'+String(i+1).padStart(2,'0')+'</span></span><span class="r224-craft-text"><b>'+f[1]+'</b><small>'+(available?(activeCard?'Selected':'Unlocked'):tag)+'</small>'+(!available&&alternative?'<span class="r285-fleet-alternative">'+alternative.trim()+'</span>':'')+'</span>';
  return isCareer||kind==='ranked'?'<button type="button" class="r224-craft '+(activeCard?'selected':available?'available':'locked')+'" data-'+(kind==='ranked'?'r225-ranked':'r224-craft')+'="'+f[0]+'" aria-pressed="'+activeCard+'" '+(available&&selectable?'':'disabled')+'>'+body+'</button>':'<article class="r224-craft '+(available?'available':'locked')+'">'+body+'</article>';
 });
 const grid=(items,extra='')=>'<div class="r224-fleet-grid'+extra+'">'+items.join('')+'</div>';
 if(isCareer)return '<section class="r224-fleet"><h2>'+count.replace(' unlocked',' aircraft unlocked')+'</h2>'+grid(cards.slice(0,4),' r285-featured-fleet')+'<details class="r285-fleet-more"><summary>See all '+fleet.length+' aircraft</summary><p>Choose an unlocked aircraft for Career events. All nine are available in Play and Casual.</p>'+grid(cards.slice(4))+'</details></section>';
 return '<section class="r224-fleet"><header><div><h2>Ranked rewards</h2><p>Earn verified wins to unlock aircraft. Ranked duels match the same aircraft for fair competition.</p></div><span>'+count+'</span></header>'+grid(cards)+'</section>';
}
const api={fleet,career,ranked,selected,render};if(typeof module==='object'&&module.exports)module.exports=api;root.REDLINE_PROGRESSION224=api;
})(globalThis);