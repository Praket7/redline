'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=function(out){
const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s),edit=(s,a,b)=>{assert.equal(s.split(a).length-1,1,'v262 anchor '+a.slice(0,110));return s.replace(a,()=>b)};
let h=read('game.html'),old=h.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0],s=read(old);
const runtime=fs.readFileSync(path.join(__dirname,'combat262.js'),'utf8');
const css='#r261Damage{opacity:1!important;z-index:95;pointer-events:none}#r261Damage .r262-pane{opacity:.85}#r261Damage .r262-fall{display:none}#r261Damage .r262-crack{fill:none;stroke-linejoin:round;stroke-linecap:round;vector-effect:non-scaling-stroke}#r261Damage.r262-struck .r262-crack{stroke-dasharray:1;animation:r262Spread .29s cubic-bezier(.18,.66,.32,1) both}#r261Damage[data-hull="0"] .r262-pane{animation:r262PaneGone .18s ease-out both}#r261Damage[data-hull="0"] .r262-fall{display:block}#r261Damage[data-hull="0"] .r262-shard{transform-box:fill-box;transform-origin:center;animation:r262Drop .96s cubic-bezier(.42,.02,.78,1) var(--delay) both}#r261Damage .r262-glint{opacity:0}#r261Damage.r262-struck .r262-glint{animation:r262Flash .32s ease-out both}@keyframes r262Spread{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}@keyframes r262PaneGone{0%{opacity:.85}100%{opacity:0}}@keyframes r262Flash{0%{opacity:.31}100%{opacity:0}}@keyframes r262Drop{0%{transform:translate(0,0) rotate(0);opacity:1}12%{opacity:1}80%{opacity:.7}100%{transform:translate(var(--dx),var(--dy)) rotate(var(--rot));opacity:0}}@media(prefers-reduced-motion:reduce){#r261Damage .r262-crack,#r261Damage .r262-pane,#r261Damage .r262-glint,#r261Damage .r262-shard{animation:none!important}#r261Damage[data-hull="0"] .r262-pane{opacity:.5}#r261Damage[data-hull="0"] .r262-fall{display:none}}body.r157-reduced #r261Damage .r262-crack,body.r157-reduced #r261Damage .r262-pane,body.r157-reduced #r261Damage .r262-glint,body.r157-reduced #r261Damage .r262-shard{animation:none!important}body.r157-reduced #r261Damage[data-hull="0"] .r262-pane{opacity:.5}body.r157-reduced #r261Damage[data-hull="0"] .r262-fall{display:none}';
h=edit(h,'</head>','<script>'+runtime+'</script><style id="r262-glass">'+css+'</style></head>');
s=edit(s,'let candidate=null,closest=REDLINE_COMBAT261.RULES.cone;','let candidate=null,closest=REDLINE_COMBAT262.RULES.cone;');
s=edit(s,'forward.lerp(assisted,REDLINE_COMBAT261.RULES.assist).normalize();','const v=r188Velocity(guidedRival),lat=v.clone().addScaledVector(assisted,-v.dot(assisted)).length();forward.fromArray(REDLINE_COMBAT262.guide(forward.toArray(),assisted.toArray(),lat));');
const start=s.indexOf('let r261DamageEl=null;'),end=s.indexOf('window.REDLINE_DAMAGE261=',start);assert(start>=0&&end>start);
s=s.slice(0,start)+String.raw`
let r261DamageEl=null;
function r261Cracks(hull,impact=false){
 if(!r261DamageEl){const g=REDLINE_COMBAT262.glass();r261DamageEl=document.createElement('div');r261DamageEl.id='r261Damage';r261DamageEl.setAttribute('aria-hidden','true');
 const stroke=(d,main)=>'<path pathLength="1" class="r262-crack" d="'+d+'" stroke="#08141e" stroke-opacity="'+(main?.79:.55)+'" stroke-width="'+(main?1.85:.85)+'"/><path pathLength="1" class="r262-crack" d="'+d+'" transform="translate(.65 -.55)" stroke="#e4f5f6" stroke-opacity="'+(main?.87:.49)+'" stroke-width="'+(main?.95:.48)+'"/>';
 const shards=g.cells.map(p=>'<polygon class="r262-shard" points="'+p.points+'" fill="#c7eaf0" fill-opacity="'+p.opacity+'" stroke="#d5e9ee" stroke-opacity=".58" stroke-width=".85" vector-effect="non-scaling-stroke" style="--delay:'+p.delay+'ms;--dx:'+p.dx+'px;--dy:'+p.dy+'px;--rot:'+p.rot+'deg"/>').join('');
 const facets=g.cells.filter((_,i)=>i%5===0).map(p=>'<polygon points="'+p.points+'" fill="#b6e8f0" fill-opacity=".026"/>').join('');
 r261DamageEl.innerHTML='<svg viewBox="0 0 1000 600" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="r262FlashGrad"><stop stop-color="#e8faff" stop-opacity=".8"/><stop offset="1" stop-color="#c5eaf1" stop-opacity="0"/></radialGradient></defs><g class="r262-pane">'+facets+g.main.map(d=>stroke(d,true)).join('')+g.branches.map(d=>stroke(d,false)).join('')+'<circle cx="736" cy="234" r="3.8" fill="#e7f6f9" opacity=".8"/></g><g class="r262-fall">'+shards+'</g><ellipse class="r262-glint" cx="736" cy="234" rx="170" ry="140" fill="url(#r262FlashGrad)"/></svg>';
 document.body.append(r261DamageEl);}
 const prior=r261DamageEl.dataset.hull,next=String(Math.max(0,Math.min(2,hull)));if(prior===next)return;
 r261DamageEl.classList.remove('r262-struck');r261DamageEl.dataset.hull=next;
 if(impact){void r261DamageEl.offsetWidth;r261DamageEl.classList.add('r262-struck');}
}
`+'\n'+s.slice(end);
new vm.Script(s);const next='assets/engine163/'+crypto.createHash('sha256').update(s).digest('hex').slice(0,24)+'.js';write(next,s);fs.unlinkSync(path.join(out,old));write('game.html',h.replace(old,next));console.log('V262_COMBAT_AND_GLASS_BUILD_PASS');
};
