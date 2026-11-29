import asyncio
from account159 import verify_room_account
class Response:
 def __init__(self,status,val):self.status=status;self.val=val
 async def __aenter__(self):return self
 async def __aexit__(self,*_):pass
 async def json(self,**_):return self.val
class Http:
 def __init__(self,status,val):self.status=status;self.val=val;self.calls=[]
 def post(self,url,**kwargs):self.calls.append((url,kwargs));return Response(self.status,self.val)
class Gate:
 production=True;supabase_url='https://example.invalid';supabase_key='public'
 def __init__(self,status,val):self.http=Http(status,val)
async def denied(g,j):
 try:await verify_room_account(g,j)
 except ValueError:return
 raise AssertionError('unauthorized join accepted')
async def main():
 j={'room':'AABBCCDDEE','id':'id','secret':'secret'}
 g=Gate(200,False);assert await verify_room_account(g,j) is False;assert 'Authorization' not in g.http.calls[0][1]['headers']
 await denied(Gate(200,True),j)
 await denied(Gate(401,False),j)
 await denied(Gate(200,True),{**j,'accessToken':'bad'})
 a={**j,'accessToken':'abc.def.ghi'}
 g=Gate(200,True);assert await verify_room_account(g,a) is True;assert g.http.calls[0][0].endswith('/redline_bind_room_account_v159');assert g.http.calls[0][1]['headers']['Authorization']=='Bearer abc.def.ghi'
 await denied(Gate(403,False),a)
 await denied(Gate(200,False),a)
 await denied(Gate(200,{'unexpected':True}),a)
 print('REDLINE_ACCOUNT159_TEST_PASS')
asyncio.run(main())
