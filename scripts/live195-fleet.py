import asyncio, re, pathlib, json, time
from aiohttp import ClientSession, ClientTimeout
src=next(pathlib.Path('dist159/assets/engine163').glob('*.js')).read_text()
key=re.search(r'sb_publishable_[A-Za-z0-9_-]+',src).group()
base='https://gudzbisvhrvmduvbtcrh.supabase.co/rest/v1/rpc/'
wsurl='wss://redline-shared-authority.onrender.com/ws'
async def main():
 async with ClientSession(timeout=ClientTimeout(total=35)) as s:
  async def rpc(n,v):
   async with s.post(base+n,json=v,headers={'apikey':key}) as r:
    j=await r.json()
    if r.status!=200:raise RuntimeError(n+' HTTP '+str(r.status)+' '+str(j.get('message','') if isinstance(j,dict) else ''))
    return j
  def cred(d):return {'p_code':d['room']['code'],'p_id':d['id'],'p_secret':d['secret']}
  async def read(w,t,fn=lambda _:True):
   async with asyncio.timeout(25):
    while True:
     m=await w.receive_json()
     if m.get('type')=='error':raise RuntimeError('authority '+m.get('message','unknown'))
     if m.get('type')==t and fn(m):return m
  async def socket(d,model,token=None):
   w=await s.ws_connect(wsurl,origin='https://redlin3.vercel.app',heartbeat=15)
   await w.send_json(dict(op='join',room=d['room']['code'],id=d['id'],secret=d['secret'],course='grand',model=model,name='Fleet QA',physicsRevision=153,release=156,token=token))
   return w,await read(w,'joined')
  a=b=None; sockets=[]
  try:
   a=await rpc('redline_create_room_v150',{'p_name':'Fleet QA Host','p_skin':0,'p_course':'grand'})
   b=await rpc('redline_join_room_v150',{'p_code':a['room']['code'],'p_name':'Fleet QA Guest','p_skin':0})
   for d,model in [(a,'apex'),(b,'skycar')]:
    await rpc('redline_lobby_model_v125',{**cred(d),'p_model':model})
   print('LIVE_DATABASE_TWO_PLAYERS_PASS',flush=True)
   x,jx=await socket(a,'apex');sockets.append(x)
   y,jy=await socket(b,'skycar');sockets.append(y)
   assert jx['world']==jy['world']
   print('LIVE_AUTHORITY_SHARED_WORLD_PASS',flush=True)
   for d,w,model in [(a,x,'podracer'),(b,y,'batmobile')]:
    await rpc('redline_lobby_model_v125',{**cred(d),'p_model':model})
    await w.send_json({'op':'model','model':model})
   await read(x,'snapshot',lambda m:{p['model'] for p in m['players']}=={'podracer','batmobile'})
   print('LIVE_ALL_FOUR_NEW_MODELS_PASS',flush=True)
   for d in [a,b]:await rpc('redline_set_ready',{**cred(d),'p_ready':True})
   await x.send_json({'op':'start','format':'full','bots':0})
   await read(x,'started')
   await read(y,'snapshot',lambda m:m.get('startTick') is not None and m['tick']>m['startTick'])
   for w in [x,y]:await w.send_json({'op':'input','input':{'seq':1,'throttle':1,'boost':False}})
   snap=await read(y,'snapshot',lambda m:any(p.get('speed',0)>0 for p in m['players']))
   print('LIVE_AUTHORITATIVE_MOVEMENT_PASS',flush=True)
   await y.close()
   y2,jy2=await socket(b,'batmobile',jy['token']);sockets.append(y2)
   assert jy2['id']==jy['id'] and jy2['world']==jy['world']
   snap2=await read(y2,'snapshot',lambda m:m['tick']>=snap['tick'])
   print('LIVE_RECONNECT_SAME_WORLD_PASS',flush=True)
  finally:
   for w in sockets:await w.close()
   for d in [b,a]:
    if d:
     try:await rpc('redline_leave_room',cred(d))
     except Exception as e:print('CLEANUP',str(e),flush=True)
   print('QA_PRIVATE_ROOM_CLEANUP_FINISHED',flush=True)
asyncio.run(main())
