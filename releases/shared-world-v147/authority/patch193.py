from pathlib import Path
import json
root=Path(__file__).resolve().parent
ids=['podracer','apex','batmobile','skycar']
profiles=json.loads((root/'fleet193_profiles.json').read_text())
assert list(profiles)==ids
old="['kestrel','blade','copper','spirit','delorean']"
new="['kestrel','blade','copper','spirit','delorean','podracer','apex','batmobile','skycar']"
oldtuple="('kestrel','blade','copper','spirit','delorean')"
newtuple="('kestrel','blade','copper','spirit','delorean','podracer','apex','batmobile','skycar')"
def replace(s,a,b,n=1):
 assert s.count(a)==n,(a,s.count(a))
 return s.replace(a,b)
f=root/'flight.cjs';s=f.read_text();s=replace(s,"    delorean:Object.freeze({id:",''.join('    '+i+':Object.freeze('+json.dumps(profiles[i],separators=(',',':'))+'),\n' for i in ids)+"    delorean:Object.freeze({id:");f.write_text(s)
f=root/'world.cjs';s=f.read_text();s=replace(s,'const models=new Set('+old+');','const models=new Set('+new+');');f.write_text(s)
f=root/'worker.cjs';s=f.read_text();s=replace(s,'!'+old+'.includes(m.model)','!(w.wireRevision===153&&w.wireRelease===156?'+new+':'+old+').includes(m.model)');f.write_text(s)
f=root/'server.py';s=f.read_text();s=replace(s,"model not in "+oldtuple+":","model not in ("+newtuple+" if revision==153 and release==156 else "+oldtuple+"):");s=replace(s,"model_choice not in "+oldtuple+":","model_choice not in ("+newtuple+" if room['physics_revision']==153 and room['game_release']==156 else "+oldtuple+"):");s=replace(s,"'protocol':145,'airframes':"+old+",'maps':gateway.maps,'authenticated':gateway.production and gateway.db_ready},status=200 if ok else 503,headers=headers)\n    app.router.add_get","'protocol':145,'fleet193':modern,'airframes':"+new+" if modern else "+old+",'maps':gateway.maps,'authenticated':gateway.production and gateway.db_ready},status=200 if ok else 503,headers=headers)\n    app.router.add_get");compile(s,str(f),'exec');f.write_text(s)
print('FLEET193_AUTHORITY_PATCH_PASS')
