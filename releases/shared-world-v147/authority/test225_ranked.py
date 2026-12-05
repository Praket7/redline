# Exercise the actual gateway functions without external dependencies or production credentials.
import ast,asyncio
from pathlib import Path
tree=ast.parse(Path(__file__).with_name('server.py').read_text())
ns={}
exec(compile(ast.Module(body=[x for x in tree.body if isinstance(x,(ast.FunctionDef,ast.AsyncFunctionDef)) and x.name in ('ranked_policy170','ranked_start170')],type_ignores=[]),'rank225','exec'),ns)
policy,start=ns['ranked_policy170'],ns['ranked_start170']
class Reply:
    status=200
    def __init__(self,value):self.value=value
    async def __aenter__(self):return self
    async def __aexit__(self,*a):pass
    async def json(self,**kw):return self.value
class Gateway:
    production=True
    supabase_key='fixture'
    supabase_url='https://fixture.invalid'
    def __init__(self,value):self.http=self;self.value=value
    def post(self,*a,**kw):
        assert kw['headers']['Authorization']=='Bearer fixture'
        assert kw['json']=={'p_code':'ROOM','p_id':'PILOT','p_secret':'secret'}
        return Reply(self.value)
msg={'room':'ROOM','id':'PILOT','secret':'secret','accessToken':'fixture'}
def run(v):return asyncio.run(policy(Gateway(v),msg,True))
models=['kestrel','copper','blade','spirit','apex','podracer','batmobile','delorean','skycar']
assert run({'ranked':False}) is False
for m in models:
    assert run(dict(ranked=True,course='grand',format='full',model=m,ai_opponents=0,humans=2))==m
    room={'ranked170':True,'players':{'a':{'model':m,'ranked_model225':m},'b':{'model':m,'ranked_model225':m}}}
    assert start(room,2,'full',0)
    assert not start(room,1,'full',0)
    assert not start(room,2,'entry',0)
    assert not start(room,2,'full',1)
    assert not start(room,2,'full',False)
    room['players']['b']['model']='blade' if m!='blade' else 'copper'
    assert not start(room,2,'full',0)
    room['players']['b']['ranked_model225']=room['players']['b']['model']
    assert not start(room,2,'full',0)
for invalid in [dict(ranked=True,course='grand',format='full',model='invalid',ai_opponents=0,humans=2),dict(ranked=True,course='iron',format='full',model='copper',ai_opponents=0,humans=2),{'ranked':True},None]:
    try:run(invalid)
    except ValueError:pass
    else:raise AssertionError(invalid)
assert start({'ranked170':False},2,'entry',2)
print('V225_RANKED_GATEWAY_TEST_PASS nine models, pinned start, mixed model denial, invalid policy denial, casual unchanged')
