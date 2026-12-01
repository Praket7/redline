"""Actual gateway test: four new airframes, model change, starts, snapshots, legacy rejection."""
import asyncio,os
os.environ['REDLINE_REQUIRE_AUTH']='0'
os.environ['REDLINE_COLLISION_STRICT']='1'
from aiohttp import ClientSession,web
from server import create_app
async def main():
 runner=web.AppRunner(create_app());await runner.setup()
 site=web.TCPSite(runner,'127.0.0.1',0);await site.start()
 base=f'http://127.0.0.1:{site._server.sockets[0].getsockname()[1]}'
 async def recv(w,t,pred=lambda _:True):
  async with asyncio.timeout(15):
   while True:
    d=await w.receive_json()
    if d.get('type')==t and pred(d):return d
 async def join(s,code,model,release=156):
  w=await s.ws_connect(base+'/ws');await w.send_json({'op':'join','room':code,'course':'grand','physicsRevision':153,'release':release,'model':model});return w
 try:
  async with ClientSession() as s:
   async with s.get(base+'/health153') as r:
    h=await r.json();assert h['fleet193'] and len(h['airframes'])==9 and h['rankedPolicy170']
   bad=await join(s,'FLEETOLD','apex',155);assert 'invalid course or aircraft' in (await recv(bad,'error'))['message'];await bad.close()
   a=await join(s,'FLEET193','apex');ja=await recv(a,'joined')
   b=await join(s,'FLEET193','skycar');jb=await recv(b,'joined');assert ja['world']==jb['world']
   await a.send_json({'op':'model','model':'podracer'})
   await b.send_json({'op':'model','model':'batmobile'})
   await recv(a,'snapshot',lambda d:{p['model'] for p in d['players']}=={'podracer','batmobile'})
   await a.send_json({'op':'start','format':'full','bots':0})
   await recv(a,'started');snap=await recv(b,'snapshot',lambda d:d.get('startTick') is not None and d['tick']>d['startTick'])
   assert {p['model'] for p in snap['players']}=={'podracer','batmobile'}
   await a.send_json({'op':'input','input':{'seq':1,'throttle':1,'boost':True}})
   await b.send_json({'op':'input','input':{'seq':1,'throttle':1}})
   snap=await recv(b,'snapshot',lambda d:any(p.get('speed',0)>0 for p in d['players']))
   assert snap['physicsRevision']==153
   await a.close();await b.close()
 finally:await runner.cleanup()
 print('FLEET193_SOCKET_PASS: four vehicle IDs, common world, selection updates, authoritative movement, legacy rejected')
asyncio.run(main())
