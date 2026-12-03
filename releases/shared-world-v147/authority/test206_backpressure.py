import asyncio
from server import Gateway
class Pipe:
 def write(self,v):pass
 async def drain(self):raise ConnectionError('forced pipe failure')
class Proc:
 returncode=None
 stdin=Pipe()
async def main():
 g=Gateway();g.proc=Proc()
 try:await g.command({'op':'fixture'},reply=True)
 except ConnectionError:pass
 else:raise AssertionError('expected pipe failure')
 assert not g.pending
 print('AUTHORITY206_FAILED_PIPE_CLEANUP_PASS')
if __name__=='__main__':asyncio.run(main())
