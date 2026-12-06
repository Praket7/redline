"""V242 independent actual WebSocket clients; no server-side position injection."""
import asyncio,os,time,math,statistics
os.environ['REDLINE_REQUIRE_AUTH']='0'
os.environ['REDLINE_COLLISION_STRICT']='1'
from aiohttp import ClientSession,web
from server import create_app
async def recv(w,typ,pred=lambda _:True):
    async with asyncio.timeout(15):
        while True:
            m=await w.receive_json()
            if m.get('type')==typ and pred(m):return m
async def main():
    results=[]
    for count,course in [(2,'grand'),(4,'iron'),(8,'frost')]:
        runner=web.AppRunner(create_app());await runner.setup()
        site=web.TCPSite(runner,'127.0.0.1',0);await site.start()
        base=f'http://127.0.0.1:{site._server.sockets[0].getsockname()[1]}'
        try:
            async with ClientSession() as s:
                async with s.get(base+'/health153') as r:
                    h=await r.json();assert h['multiplayer242'] and h['maxPilots']==8
                code='QUAL'+str(count)
                async def join(token=None,modern=True):
                    w=await s.ws_connect(base+'/ws')
                    await w.send_json(dict(op='join',room=code,course=course,physicsRevision=153,release=156,multiplayer242=modern,token=token))
                    return w
                clients=[];ids=[]
                for i in range(count):
                    w=await join();j=await recv(w,'joined');clients.append(w);ids.append(j)
                    assert j['capacity']==8
                assert len({j['id'] for j in ids})==count and len({j['world'] for j in ids})==1
                if count==8:
                    w=await join();assert 'full' in (await recv(w,'error'))['message'];await w.close()
                w=await join(modern=False);assert 'capacity' in (await recv(w,'error'))['message'].lower();await w.close()
                await clients[-1].send_json({'op':'start'});assert 'host' in (await recv(clients[-1],'error'))['message']
                # Disconnect then refuse start until complete roster has reconnected.
                await clients[-1].close()
                await recv(clients[0],'snapshot',lambda d:any(p['id']==ids[-1]['id'] and not p['connected'] for p in d['players']))
                await clients[0].send_json({'op':'start'});assert 'connected' in (await recv(clients[0],'error'))['message']
                clients[-1]=await join(ids[-1]['token']);j=await recv(clients[-1],'joined');assert j['id']==ids[-1]['id'] and j['world']==ids[-1]['world']
                await clients[0].send_json({'op':'start','bots':0});await recv(clients[0],'started')
                snapshots=await asyncio.gather(*(recv(w,'snapshot',lambda d:d.get('startTick') is not None and d['tick']>d['startTick']) for w in clients))
                start=snapshots[0];assert len(start['players'])==count and all(p['connected'] for p in start['players'])
                assert len({p['slot'] for p in start['players']})==count
                first={p['id']:p['p'] for p in start['players']}
                # Simulate staggered client input timing, not fabricated ping or packet-loss metrics.
                async def drive(w,i):
                    for seq in range(1,41):
                        await w.send_json({'op':'input','input':{'seq':seq,'throttle':.8,'lift':.2 if i%2 else 0,'p':[999999,999999,999999],'gates':999,'finished':1,'model':'skycar'}})
                        await asyncio.sleep(.018+(i%3)*.006+(0.025 if seq%7==0 else 0))
                await asyncio.gather(*(drive(w,i) for i,w in enumerate(clients)))
                final=await asyncio.gather(*(recv(w,'snapshot',lambda d:len(d['players'])==count and all(p['ack']==40 for p in d['players'])) for w in clients))
                for snapshot in final:
                    assert snapshot['world']==ids[0]['world']
                    assert all(p['model']=='kestrel' and p['finished'] is None and p['gates']<999 and all(math.isfinite(x) and abs(x)<10000 for x in p['p']) for p in snapshot['players'])
                    assert all(math.dist(p['p'],first[p['id']])>0.1 for p in snapshot['players'])
                await clients[0].send_json({'op':'input','input':{'seq':1,'throttle':-1}})
                await clients[0].send_json({'op':'input','input':{'seq':9007199254740991,'throttle':1}})
                await clients[0].send_json({'op':'input','input':{'seq':True,'throttle':1}})
                await clients[0].send_json({'op':'ping242','nonce':43})
                pong=await recv(clients[0],'pong242');assert pong['nonce']==43
                await clients[0].send_json({'op':'input','input':{'seq':41,'throttle':.5}})
                await recv(clients[0],'snapshot',lambda d:next(p for p in d['players'] if p['id']==ids[0]['id'])['ack']==41)
                # Reconnect after actual race input. Identity, world and ACK are retained.
                await clients[0].close();await recv(clients[1],'snapshot',lambda d:any(p['id']==ids[0]['id'] and not p['connected'] for p in d['players']))
                clients[0]=await join(ids[0]['token']);j=await recv(clients[0],'joined')
                assert j['id']==ids[0]['id'] and j['world']==ids[0]['world'] and j['ack']==41
                await recv(clients[0],'snapshot',lambda d:all(p['connected'] for p in d['players']))
                for w in clients:await w.close()
                results.append({'pilots':count,'course':course,'sameWorld':True,'authoritativeMovement':True,'reconnect':True,'sequenceAndPoseForgeryRejected':True,'ping':True,'completeRace':False})
        finally:await runner.cleanup()
    print('V242_SOCKET_PASS',results)
asyncio.run(main())
