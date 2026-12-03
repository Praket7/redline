import asyncio,os,time,copy
os.environ['REDLINE_REQUIRE_AUTH']='0'
from server import Gateway
async def main():
 g=Gateway();g.production=True;calls=[]
 async def fake_rpc(name,payload):
  assert name=='redline_authority_save_v147'
  calls.append(copy.deepcopy(payload))
  if len(calls)==1:return False
  return True
 g.lease_rpc=fake_rpc
 room={'started':True,'result_saved':False,'saving':False,'physics_revision':153,'game_release':156}
 snapshot={'world':'fixture-world','room':'fixture-room','course':'grand','revision':37,'tick':601,'startTick':1,'format':'full','players':[{'id':'p1','name':'A','model':'kestrel','finished':9.8,'gates':36},{'id':'p2','name':'B','model':'kestrel','finished':10.0,'gates':36}]}
 incomplete=copy.deepcopy(snapshot);incomplete['players'][1]['finished']=None
 g.capture_settlement(room,incomplete);assert 'settlement_snapshot' not in room
 g.capture_settlement(room,snapshot);assert room['settlement_snapshot'] is snapshot
 g.schedule_settlement(room);g.schedule_settlement(room)
 assert len(g.settlement_tasks)==1
 await asyncio.gather(*g.settlement_tasks)
 assert len(calls)==1 and not room['result_saved'] and g.settlement_failures==1
 newer=copy.deepcopy(snapshot);newer['tick']+=300
 g.capture_settlement(room,newer);assert room['settlement_snapshot'] is snapshot
 g.schedule_settlement(room);assert not g.settlement_tasks
 room['save_retry_at']=time.monotonic()-1
 g.schedule_settlement(room);await asyncio.gather(*g.settlement_tasks)
 assert len(calls)==2 and calls[0]==calls[1] and room['result_saved'] and 'settlement_snapshot' not in room
 g.schedule_settlement(room);assert not g.settlement_tasks
 other={'started':True,'result_saved':False,'saving':False,'lease_lost':True}
 g.capture_settlement(other,snapshot);g.schedule_settlement(other);assert not g.settlement_tasks
 print('AUTHORITY207_SETTLEMENT_PASS stable payload, retry backoff, no concurrent duplicate, no lease-lost write')
asyncio.run(main())
