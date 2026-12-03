from pathlib import Path
f=Path(__file__).resolve().parent/'server.py'
s=f.read_text()
def replace(a,b):
 global s
 assert s.count(a)==1,(a[:100],s.count(a))
 s=s.replace(a,b)
replace("        self.slow_peer_disconnects = 0","        self.slow_peer_disconnects = 0\n        self.settlement_tasks = set()\n        self.settlement_failures = 0\n        self.settlement_expired = 0")
replace("                if (message.get('type')=='snapshot' and room.get('started') and not room.get('result_saved')\n                      and not room.get('saving') and time.monotonic() >= room.get('save_retry_at',0) and message.get('players')\n                      and all(p.get('finished') is not None for p in message['players'] if not p.get('bot'))):\n                    room['saving']=True\n                    asyncio.create_task(self.persist_match(room,message))",
"""                if message.get('type')=='snapshot' and room.get('started') and not room.get('result_saved'):
                    self.capture_settlement(room,message)
                    self.schedule_settlement(room)""")
replace("    async def sweep(self):", """    def capture_settlement(self, room, snapshot):
        if room.get('result_saved') or room.get('settlement_snapshot') is not None:
            return
        humans=[p for p in snapshot.get('players',[]) if not p.get('bot')]
        if not humans or not all(p.get('finished') is not None for p in humans):
            return
        # Preserve the first completed authoritative tick and timestamp across retries.
        room['settlement_snapshot']=snapshot
        room['settlement_completed']=datetime.now(timezone.utc)
        room['settlement_deadline']=time.monotonic()+600

    def schedule_settlement(self, room):
        if (room.get('result_saved') or room.get('saving') or room.get('settlement_snapshot') is None
                or room.get('lease_lost') or time.monotonic()<room.get('save_retry_at',0)
                or time.monotonic()>=room.get('settlement_deadline',0)):
            return
        room['saving']=True
        task=asyncio.create_task(self.persist_match(room,room['settlement_snapshot']))
        self.settlement_tasks.add(task)
        task.add_done_callback(self.settlement_tasks.discard)

    async def sweep(self):""")
replace("                        if not ok:\n                            # Fail closed", "                        if not ok:\n                            room['lease_lost']=True\n                            # Fail closed")
replace("                    active = any(p.get('ws') and not p['ws'].closed for p in room['players'].values())","""                    self.schedule_settlement(room)
                    active = any(p.get('ws') and not p['ws'].closed for p in room['players'].values())""")
replace("                        if now-room['empty_since'] > IDLE_TTL:\n                            await self.command", """                        if now-room['empty_since'] > IDLE_TTL:
                            if room.get('saving') or (not room.get('result_saved') and room.get('settlement_snapshot') is not None and now<room['settlement_deadline']):
                                continue
                            if not room.get('result_saved') and room.get('settlement_snapshot') is not None:
                                self.settlement_expired+=1
                                print('[AUTHORITY] completed settlement recovery expired',flush=True)
                            await self.command""")
replace("            completed=datetime.now(timezone.utc)", "            completed=room.get('settlement_completed') or datetime.now(timezone.utc)")
replace("            room['result_saved']=True\n            room.pop('save_retry_at',None)", "            room['result_saved']=True\n            room.pop('settlement_snapshot',None)\n            room.pop('save_retry_at',None)")
replace("            if not self.production:\n                room['result_saved']=True\n                return","            if not self.production:\n                room['result_saved']=True\n                room.pop('settlement_snapshot',None)\n                return")
replace("            failures=min(6,room.get('save_failures',0)+1)","            self.settlement_failures+=1\n            failures=min(6,room.get('save_failures',0)+1)")
replace("        if self.http:await self.http.close()\n\ndef create_app():","""        # Let in-flight persistence finish while its HTTP session is still valid.
        if self.settlement_tasks:
            _,pending=await asyncio.wait(tuple(self.settlement_tasks),timeout=9)
            for task in pending:task.cancel()
            if pending:await asyncio.gather(*pending,return_exceptions=True)
        if self.http:await self.http.close()

def create_app():""")
# Bound previous socket close during replacement and lease revocation, so a stale peer cannot hold the global room lock.
replace("    async def socket(self, req):", """    async def close_peer(self, ws, code, message):
        try:
            await asyncio.wait_for(ws.close(code=code,message=message),timeout=2.0)
        except (asyncio.TimeoutError, ConnectionError):
            # aiohttp's WebSocketResponse owns the request transport; abort if close cannot complete.
            req=getattr(ws,'_req',None)
            transport=getattr(req,'transport',None)
            if transport is not None:transport.close()

    async def socket(self, req):""")
replace("                    await previous.close(code=4000,message=b'reconnected')","                    await self.close_peer(previous,4000,b'reconnected')")
replace("                                    await player['ws'].close(code=1011,message=b'authority lease unavailable')","                                    await self.close_peer(player['ws'],1011,b'authority lease unavailable')")
# Expose only aggregate, non-sensitive counters, including settlement failures.
replace("'fleet193':modern,'airframes':","'fleet193':modern,'diagnostics':{'snapshotDrops':gateway.snapshot_drops,'slowPeerDisconnects':gateway.slow_peer_disconnects,'pendingCommands':len(gateway.pending),'settlementFailures':gateway.settlement_failures,'settlementExpired':gateway.settlement_expired,'settlementsInFlight':len(gateway.settlement_tasks)},'airframes':")
compile(s,str(f),'exec')
f.write_text(s)
print('AUTHORITY207_SETTLEMENT_RECOVERY_PATCH_PASS')
