# Patch the materialized v207 server; no flight protocol or physics revision change.
from pathlib import Path
import ast
p=Path(__file__).parent/'server.py'
s=p.read_text()
def rep(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a))
    s=s.replace(a,b)
models=('kestrel','copper','blade','spirit','apex','podracer','batmobile','delorean','skycar')
rep("if value != {'ranked':True,'course':'grand','format':'full','model':'kestrel','ai_opponents':0,'humans':2}:", "if value.get('model') not in "+repr(models)+" or value != {'ranked':True,'course':'grand','format':'full','model':value.get('model'),'ai_opponents':0,'humans':2}:")
rep("    return True\n\ndef ranked_start170", "    return value['model']\n\ndef ranked_start170")
rep("all(v['model']=='kestrel' for v in room['players'].values())","all(v['model']==v.get('ranked_model225') for v in room['players'].values()) and len({v['model'] for v in room['players'].values()})==1")
rep("ranked170 = await ranked_policy170(self,msg,account_bound)\n            if ranked170 and (revision!=153 or release!=156 or course!='grand' or model!='kestrel'):\n                raise ValueError('Ranked requires the current Kestrel and Grand Gorge')","ranked_model225 = await ranked_policy170(self,msg,account_bound)\n            ranked170 = bool(ranked_model225)\n            if ranked170 and (revision!=153 or release!=156 or course!='grand' or model!=ranked_model225):\n                raise ValueError('Ranked requires the aircraft assigned by matchmaking')")
rep("'model':model,'name':str(msg.get('name') or 'Pilot')[:18],","'model':model,'ranked_model225':ranked_model225,'name':str(msg.get('name') or 'Pilot')[:18],")
rep("                p['features']=revision==153","                if ranked170 and (p.get('ranked_model225')!=ranked_model225 or p['model']!=ranked_model225):raise ValueError('Ranked reconnect aircraft mismatch')\n                p['features']=revision==153")
rep("if room.get('ranked170') and model_choice!='kestrel':","if room.get('ranked170') and model_choice!=p.get('ranked_model225'):")
rep("Ranked aircraft locked to Kestrel","Ranked aircraft locked to matchmaking assignment")
rep("Ranked requires two Kestrels, full Grand Gorge and zero bots","Ranked requires two assigned matching aircraft, full Grand Gorge and zero bots")
rep("'rankedPolicy170':True,'physicsRevision':153","'rankedPolicy170':True,'rankedFleet225':True,'physicsRevision':153")
compile(s,str(p),'exec')
p.write_text(s)
print('V225_GATEWAY_PATCH_PASS')
