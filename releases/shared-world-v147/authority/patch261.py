from pathlib import Path
p=Path('world.cjs');s=p.read_text()
def edit(a,b):
 global s
 assert s.count(a)==1, (a,s.count(a))
 s=s.replace(a,b)
edit('stunUntil:0,finished:null','stunUntil:0,hull261:2,rebuild261:0,grace261:0,finished:null')
edit('if(p.finished!==null)continue;if(p.bot)',"""if(p.finished!==null)continue;
 if(p.rebuild261>this.tick){p.f.speed=p.f.vx=p.f.vy=p.f.vz=0;continue;}
 if(p.hull261===0){p.hull261=2;p.rebuild261=0;p.grace261=this.tick+90;p.stunUntil=0;this.emit('repair261',{id:p.id,hull:2});}
 if(p.bot)""")
edit('if(q===p||q.finished!==null||!q.connected)continue;const r=sub(pos(q.f),origin)','if(q===p||q.finished!==null||!q.connected||q.hull261===0||this.tick<q.grace261)continue;const r=sub(pos(q.f),origin)')
edit("if(hit){const blocked=this.tick<hit.shieldUntil;if(!blocked){FLOW.impact(hit.flow,this.tick,.9);hit.stunUntil=this.tick+45;hit.f.speed*=.38;hit.f.vx*=.38;hit.f.vy*=.38;hit.f.vz*=.38;}this.emit('hit',{id:hit.id,attacker:p.id,blocked});}","""if(hit){const blocked=this.tick<hit.shieldUntil;
 if(!blocked){hit.hull261=Math.max(0,(hit.hull261??2)-1);FLOW.impact(hit.flow,this.tick,.8);
 const disabled=hit.hull261===0, factor=disabled?0:.85;
 hit.f.speed*=factor;hit.f.vx*=factor;hit.f.vy*=factor;hit.f.vz*=factor;
 hit.grace261=this.tick+18;hit.stunUntil=this.tick+(disabled?69:12);
 if(disabled){hit.rebuild261=this.tick+69;hit.queue=[];hit.input={seq:hit.seq};}}
 this.emit('hit',{id:hit.id,attacker:p.id,blocked,hull:hit.hull261??2,destroyed:hit.hull261===0});}""")
edit('stunTicks:Math.max(0,p.stunUntil-this.tick),connected:p.connected','stunTicks:Math.max(0,p.stunUntil-this.tick),hull261:p.hull261??2,rebuild261:Math.max(0,p.rebuild261-this.tick),connected:p.connected')
p.write_text(s)
