import pathlib as p,json,struct,collections,math
root=p.Path('assets/vehicles/fleet192')
for id in ['apex','batmobile']:
 for filename in ['vehicle.glb','vehicle_lod1.glb']:
  f=root/id/filename;b=f.read_bytes();l=struct.unpack_from('<I',b,12)[0];j=json.loads(b[20:20+l]);data=bytearray(b[28+l:]);delta=.28 if id=='apex' else .44;changed=0
  rear=[n['translation'][2] for n in j['nodes'] if n.get('name','').startswith('THRUST_rear_')];expected=3.0 if id=='apex' else 2.86
  assert len(rear)==2
  if all(abs(z-expected-delta)<1e-5 for z in rear):print('ALREADY_BAKED',id,filename);continue
  assert all(abs(z-expected)<1e-5 for z in rear),(id,filename,rear)
  for prim in j['meshes'][0]['primitives']:
   name=j['materials'][prim['material']]['name']
   if name not in (['heatmetal','blue'] if id=='apex' else ['blackpaint','edge','red']):continue
   a=j['accessors'][prim['attributes']['POSITION']];v=j['bufferViews'][a['bufferView']];o=v.get('byteOffset',0)+a.get('byteOffset',0);stride=v.get('byteStride',12);pts=[struct.unpack_from('<3f',data,o+k*stride) for k in range(a['count'])];ia=j['accessors'][prim['indices']];iv=j['bufferViews'][ia['bufferView']];io=iv.get('byteOffset',0)+ia.get('byteOffset',0);idx=struct.unpack_from('<'+('H' if ia['componentType']==5123 else 'I')*ia['count'],data,io);parents=list(range(len(pts)))
   def rootof(x):
    while parents[x]!=x:parents[x]=parents[parents[x]];x=parents[x]
    return x
   def union(x,y):parents[rootof(x)]=rootof(y)
   weld={}
   for k,q in enumerate(pts):
    key=tuple(round(x,5) for x in q)
    if key in weld:union(k,weld[key])
    else:weld[key]=k
   for k in range(0,len(idx),3):union(idx[k],idx[k+1]);union(idx[k],idx[k+2])
   groups=collections.defaultdict(list)
   for k,q in enumerate(pts):groups[rootof(k)].append(k)
   for inds in groups.values():
    qs=[pts[k] for k in inds];lo=[min(q[k] for q in qs) for k in range(3)];hi=[max(q[k] for q in qs) for k in range(3)];cx=(lo[0]+hi[0])/2;cy=(lo[1]+hi[1])/2
    if not (lo[2]>2.2 and hi[2]>2.7 and abs(abs(cx)-(.58 if id=='apex' else .65))<.07 and abs(cy-(.58 if id=='apex' else .64))<.07 and hi[0]-lo[0]>.30 and hi[1]-lo[1]>.30):continue
    for k in inds:
     x,y,z=pts[k];pts[k]=(x,y,z+delta);struct.pack_into('<3f',data,o+k*stride,*pts[k])
    changed+=1;print('NOZZLE_COMPONENT',id,filename,name,round(hi[2]+delta,3),flush=True)
   a['min']=[min(q[k] for q in pts) for k in range(3)];a['max']=[max(q[k] for q in pts) for k in range(3)]
  assert changed==(4 if id=='apex' else 6),(id,filename,changed)
  for n in j['nodes']:
   if n.get('name','').startswith('THRUST_rear_') or id=='batmobile' and n.get('name') in ('THRUST_rotor_-1','THRUST_rotor_1'):n['translation'][2]+=delta
  js=json.dumps(j,separators=(',',':')).encode();js+=b' '*((-len(js))%4);body=struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(data),b'BIN\x00')+data;f.write_bytes(struct.pack('<4sII',b'glTF',2,len(body)+12)+body)
print('REAR_ENGINE_GEOMETRY_PASS')
