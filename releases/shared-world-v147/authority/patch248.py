from pathlib import Path
def edit(s,a,b):
 assert s.count(a)==1,a
 return s.replace(a,b)
p=Path('server.py');s=p.read_text()
s=edit(s,'        self.input_rejections = 0','        self.input_rejections = 0\n        self.snapshot_bytes248 = 0\n        self.snapshot_messages248 = 0')
# Worker emits compact JSON already. Reuse it rather than decoding and serializing every broadcast again.
s=edit(s,"                encoded = json.dumps(message, separators=(',', ':'))","                encoded = raw.decode('utf-8').rstrip('\\n')\n                self.snapshot_messages248 += 1\n                self.snapshot_bytes248 += len(raw)-1")
s=edit(s,"'snapshotDrops':gateway.snapshot_drops,","'snapshotDrops':gateway.snapshot_drops,'snapshotMessages248':gateway.snapshot_messages248,'snapshotBytes248':gateway.snapshot_bytes248,")
# Explicit wire whitelist; preserve worker's canonical numeric and boolean checks.
s=edit(s,"                    last=now\n                    await self.command({'op':'input','room':code,'id':p['id'],'input':raw})","                    last=now\n                    raw={k:raw[k] for k in ('seq','throttle','steer','strafe','lift','pitch','headingTarget','boost','brake','fire','shield','emp','refuel','reload') if k in raw}\n                    if any(type(raw[k]) not in (int,float) or not -1e100 < raw[k] < 1e100 for k in ('throttle','steer','strafe','lift','pitch','headingTarget') if k in raw):\n                        self.input_rejections+=1;continue\n                    await self.command({'op':'input','room':code,'id':p['id'],'input':raw})")
compile(s,str(p),'exec');p.write_text(s)
