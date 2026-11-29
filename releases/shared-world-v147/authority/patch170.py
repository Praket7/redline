"""Patch the checksum-verified v156 authority after the v159 account patch."""
from pathlib import Path
p=Path(__file__).parent/'server.py'
s=p.read_text()
def rep(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a))
    s=s.replace(a,b)
rep('class Gateway:', '''async def ranked_policy170(gateway,msg,account_bound):
    if not gateway.production or not account_bound:
        return False
    headers={'apikey':gateway.supabase_key,'Content-Type':'application/json',
             'Authorization':'Bearer '+msg['accessToken']}
    args={'p_code':msg['room'],'p_id':msg['id'],'p_secret':msg['secret']}
    async with gateway.http.post(gateway.supabase_url+'/rest/v1/rpc/redline_rank170_policy',json=args,headers=headers) as response:
        value=await response.json(content_type=None)
        if response.status!=200 or not isinstance(value,dict) or type(value.get('ranked')) is not bool:
            raise ValueError('Unable to verify ranked policy')
    if not value['ranked']:
        return False
    if value != {'ranked':True,'course':'grand','format':'full','model':'kestrel','ai_opponents':0,'humans':2}:
        raise ValueError('Unsupported ranked rule set')
    return True

def ranked_start170(room,online,fmt,bots):
    return not room.get('ranked170') or (online==2 and len(room['players'])==2 and fmt=='full' and type(bots) is int and bots==0 and all(v['model']=='kestrel' for v in room['players'].values()))

class Gateway:''')
rep('            account_bound = await verify_room_account(self,msg)\n            async with self.lock:', '''            account_bound = await verify_room_account(self,msg)
            ranked170 = await ranked_policy170(self,msg,account_bound)
            if ranked170 and (revision!=153 or release!=156 or course!='grand' or model!='kestrel'):
                raise ValueError('Ranked requires the current Kestrel and Grand Gorge')
            async with self.lock:''')
rep("'physics_revision':revision,'game_release':release}","'physics_revision':revision,'game_release':release,'ranked170':ranked170}")
rep("                if room['course'] != course:", "                if room.get('ranked170',False)!=ranked170: raise ValueError('Room ranked policy changed')\n                if room['course'] != course:")
rep("'release':release,'accountBound':account_bound})","'release':release,'accountBound':account_bound,'ranked170':ranked170})")
rep("                    model_choice=data.get('model')","                    model_choice=data.get('model')\n                    if room.get('ranked170') and model_choice!='kestrel':\n                        await ws.send_json({'type':'error','message':'Ranked aircraft locked to Kestrel'});continue")
rep("                            fmt=data.get('format','full');bots=data.get('bots',0);level=data.get('difficulty','club')","                            fmt=data.get('format','full');bots=data.get('bots',0);level=data.get('difficulty','club')\n                            if not ranked_start170(room,online,fmt,bots):\n                                await ws.send_json({'type':'error','message':'Ranked requires two Kestrels, full Grand Gorge and zero bots'});continue")
rep("'accountBindings':True,'physicsRevision':153","'accountBindings':True,'rankedPolicy170':True,'physicsRevision':153")
# Compile and exercise the pure start rule without starting the worker.
import ast
tree=ast.parse(s)
fn=next(x for x in tree.body if isinstance(x,ast.FunctionDef) and x.name=='ranked_start170')
ns={}
exec(compile(ast.Module(body=[fn],type_ignores=[]),str(p),'exec'),ns)
check=ns['ranked_start170']
room={'ranked170':True,'players':{'a':{'model':'kestrel'},'b':{'model':'kestrel'}}}
assert check(room,2,'full',0)
assert not check(room,1,'full',0)
assert not check(room,2,'entry',0)
assert not check(room,2,'full',1)
assert not check(room,2,'full',False)
room['players']['b']['model']='blade'
assert not check(room,2,'full',0)
assert check({'ranked170':False},2,'entry',2)
compile(s,str(p),'exec')
p.write_text(s)
print('RANK170_GATEWAY_POLICY_PASS')
