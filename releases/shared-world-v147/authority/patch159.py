from pathlib import Path
p=Path(__file__).parent/'server.py'
s=p.read_text()
def rep(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b)
rep('class Gateway:', 'from account159 import verify_room_account\n\nclass Gateway:')
rep("            auth = await self.authenticate(msg)\n            async with self.lock:", "            auth = await self.authenticate(msg)\n            account_bound = await verify_room_account(self,msg)\n            async with self.lock:")
rep("'protocol':145,'physicsRevision':revision,'course':course,'release':release})","'protocol':145,'physicsRevision':revision,'course':course,'release':release,'accountBound':account_bound})")
rep("'destructibleHazards':True,'physicsRevision':153","'destructibleHazards':True,'accountBindings':True,'physicsRevision':153")
# Do not grant ranks from the unranked gateway. The DB checks the active JWT and
# room capability, locks identity during lobby and derives rewards from trusted results.
p.write_text(s)
compile(s,str(p),'exec')
print('REDLINE_ACCOUNT159_PATCH_PASS')
