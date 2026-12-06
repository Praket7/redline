"""V242 bounded eight-pilot rooms, authoritative roster and network safety.
Applied only to the materialized release 156 server. Old 150/155 worlds stay at six."""
from pathlib import Path
import ast
root=Path(__file__).resolve().parent
def load(name):return (root/name).read_text()
def save(name,s):
    if name.endswith('.py'):ast.parse(s)
    (root/name).write_text(s)
def edit(s,a,b):
    assert s.count(a)==1,(a[:130],s.count(a))
    return s.replace(a,b)
s=load('server.py')
s=edit(s,'        self.counter = 0','        self.counter = 0\n        self.input_rejections = 0\n        self.reconnects242 = 0\n        self.start_rejections242 = 0')
s=edit(s,"'stage':room.get('stage'),'model':join['model'], 'member':member,","'stage':room.get('stage'),'model':join['model'], 'member':member, 'capacity':room.get('max_players',6),")
s=edit(s,"            ranked170 = bool(ranked_model225)","            ranked170 = bool(ranked_model225)\n            modern242=msg.get('multiplayer242') is True and revision==153 and release==156\n            capacity=2 if ranked170 else (auth.get('capacity',6) if self.production else (8 if modern242 else 6))\n            if type(capacity) is not int or not 2<=capacity<=8:raise ValueError('Invalid room capacity')\n            if capacity>6 and not modern242:raise ValueError('This eight-pilot room requires the updated client')")
s=edit(s,"'game_release':release,'ranked170':ranked170}","'game_release':release,'ranked170':ranked170,'capacity':capacity}")
s=edit(s,"                if room.get('ranked170',False)!=ranked170:","                if room.get('capacity',6)!=capacity:raise ValueError('Room capacity mismatch')\n                if room.get('ranked170',False)!=ranked170:")
s=edit(s,"                token = msg.get('token')","""                # Supabase membership is the authority for the pre-start roster. Remove only
                # disconnected pilots whose DB membership was removed, never race participants.
                if self.production and not room['started'] and auth['stage']=='lobby':
                    roster={str(x['id']) for x in auth['players']}
                    for pid,old in list(room['players'].items()):
                        if pid not in roster:
                            if old.get('ws') and not old['ws'].closed:
                                await self.close_peer(old['ws'],1008,b'room membership removed')
                            await self.command({'op':'remove242','room':code,'id':pid},True)
                            room['players'].pop(pid,None)
                token = msg.get('token')""")
s=edit(s,"len(room['players']) >= 6","len(room['players']) >= capacity")
s=edit(s,"                    slot = next((i for i in range(6) if all(x['slot']!=i for x in room['players'].values())),None)","                    slot = (auth.get('member',{}).get('slot',0)-1) if self.production and modern242 else next((i for i in range(capacity) if all(x['slot']!=i for x in room['players'].values())),None)\n                    if type(slot) is not int or not 0<=slot<capacity or any(x['slot']==slot for x in room['players'].values()):raise ValueError('room slot unavailable')")
s=edit(s,"                if p['ws'] is not None:","                if token:self.reconnects242+=1\n                if p['ws'] is not None:")
s=edit(s,"'slot':p['slot'],'physicsRevision':revision,'release':release},True)","'slot':p['slot'],'physicsRevision':revision,'release':release,'capacity':capacity},True)")
s=edit(s,"'protocol':145,'physicsRevision':revision,'course':course,'release':release,'accountBound':account_bound,'ranked170':ranked170})","'protocol':145,'physicsRevision':revision,'course':course,'release':release,'accountBound':account_bound,'ranked170':ranked170,'capacity':capacity,'multiplayer242':True})")
s=edit(s,"                if data.get('op')=='input':\n                    last=now\n                    await self.command({'op':'input','room':code,'id':p['id'],'input':data.get('input')})","""                if data.get('op')=='input':
                    raw=data.get('input')
                    if not isinstance(raw,dict) or type(raw.get('seq')) is not int or not 1<=raw['seq']<=9007199254740991:
                        self.input_rejections+=1;continue
                    last=now
                    await self.command({'op':'input','room':code,'id':p['id'],'input':raw})
                elif data.get('op')=='ping242':
                    nonce=data.get('nonce')
                    if type(nonce) is int and 0<=nonce<=2147483647:
                        await asyncio.wait_for(ws.send_json({'type':'pong242','nonce':nonce}),2)""")
s=edit(s,"                            if online<2:","                            if online<2 or online!=len(room['players']):\n                                self.start_rejections242+=1")
s=edit(s,"'two connected players required'","'At least two pilots required; every roster pilot must be connected'")
s=edit(s,"                            if type(bots) is not int or not 0<=bots<=3","                            if type(bots) is not int or not 0<=bots<=3 or online+bots>room.get('capacity',6)")
s=edit(s,"'rankedFleet225':True,'physicsRevision':153","'rankedFleet225':True,'multiplayer242':True,'maxPilots':8,'physicsRevision':153")
s=edit(s,"'pendingCommands':len(gateway.pending),","'pendingCommands':len(gateway.pending),'inputRejections':gateway.input_rejections,'reconnects242':gateway.reconnects242,'startRejections242':gateway.start_rejections242,")
# Prevent settling a partial or different authoritative roster.
s=edit(s,"        if not humans or not all(p.get('finished') is not None for p in humans):","        if not humans or (room.get('players') is not None and {p.get('id') for p in humans}!=set(room['players'])) or not all(p.get('finished') is not None for p in humans):")
save('server.py',s)
w=load('world.cjs')
w=edit(w,'MAX=6;','MAX=8;')
w=edit(w,"this.room=room;this.id=randomUUID();","this.room=room;this.capacity=6;this.id=randomUUID();")
w=edit(w,'this.players.size>=MAX','this.players.size>=this.capacity')
w=edit(w,'slot>=MAX','slot>=this.capacity')
w=edit(w,'bots+this.players.size>MAX','bots+this.players.size>this.capacity')
w=edit(w,'Array.from({length:MAX},','Array.from({length:this.capacity},')
w=edit(w,"const grid=id==='full'?null:RACE.grid(this,plan,[...slots,...botSlots]);","const grid=id==='full'&&slots.length+botSlots.length<=6?null:RACE.grid(this,plan,[...slots,...botSlots].sort((a,b)=>a-b));")
w=edit(w,'v.seq<=p.seq)return false;','v.seq<=p.seq||v.seq-p.seq>4096)return false;')
w=edit(w," disconnect(id){"," remove242(id){if(this.startTick!==null)throw Error('roster locked');return this.players.delete(id);}\n disconnect(id){")
save('world.cjs',w)
w=load('worker.cjs')
w=edit(w,"worlds.set(m.room,w);","w.capacity=LegacyMode?6:Math.max(2,Math.min(8,Number.isInteger(m.capacity)?m.capacity:6));worlds.set(m.room,w);")
# Legacy World has no remove method; lobby deletion works on map before start.
w=edit(w,"else if(m.op==='disconnect')w.disconnect(m.id);","else if(m.op==='remove242'){if(w.startTick!==null)throw Error('roster locked');w.players.delete(m.id);out({type:'reply',rid:m.rid,ok:true});}else if(m.op==='disconnect')w.disconnect(m.id);")
save('worker.cjs',w)
print('AUTHORITY242_PATCH_PASS')
