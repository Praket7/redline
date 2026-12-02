import pathlib as p,json,struct,collections
for file in ('vehicle.glb','vehicle_lod1.glb'):
 f=p.Path('assets/vehicles/fleet192/skycar')/file;b=f.read_bytes();l=struct.unpack_from('<I',b,12)[0];j=json.loads(b[20:20+l]);data=bytearray(b[28+l:]);nodes={n.get('name'):n for n in j['nodes']}
 cam=nodes['FPV_CAMERA'];panel=nodes['HYBRID_DASHBOARD']
 if abs(cam['translation'][0])<1e-6:assert panel.get('translation',[0])[0]>.39;print('ALREADY_CENTERED',file);continue
 assert abs(cam['translation'][0]+.4)<1e-6;cam['translation'][0]=0;panel['translation']=[.400565,0,0]
 moved=removed=0
 for pr in j['meshes'][nodes['V04_COCKPIT']['mesh']]['primitives']:
  a=j['accessors'][pr['attributes']['POSITION']];v=j['bufferViews'][a['bufferView']];o=v.get('byteOffset',0)+a.get('byteOffset',0);stride=v.get('byteStride',12);pts=[struct.unpack_from('<3f',data,o+k*stride) for k in range(a['count'])]
  ia=j['accessors'][pr['indices']];iv=j['bufferViews'][ia['bufferView']];io=iv.get('byteOffset',0)+ia.get('byteOffset',0);fmt='H' if ia['componentType']==5123 else 'I';idx=struct.unpack_from('<'+fmt*ia['count'],data,io);parent=list(range(len(pts)))
  def root(x):
   while parent[x]!=x:parent[x]=parent[parent[x]];x=parent[x]
   return x
  def union(x,y):parent[root(x)]=root(y)
  weld={}
  for k,q in enumerate(pts):
   key=tuple(round(x,5) for x in q)
   if key in weld:union(k,weld[key])
   else:weld[key]=k
  for k in range(0,len(idx),3):union(idx[k],idx[k+1]);union(idx[k],idx[k+2])
  groups=collections.defaultdict(list)
  for k in set(idx):groups[root(k)].append(k)
  keep=set()
  for g,inds in groups.items():
   lo=min(pts[k][0] for k in inds);hi=max(pts[k][0] for k in inds)
   if (lo+hi)/2<-.08 and hi<=.065:
    keep.add(g);moved+=1
    for k in inds:
     x,y,z=pts[k];pts[k]=(x+.4,y,z);struct.pack_into('<3f',data,o+k*stride,*pts[k])
   else:removed+=1
  new=[idx[k+t] for k in range(0,len(idx),3) if root(idx[k]) in keep for t in range(3)]
  assert new,(file,j['materials'][pr['material']]['name'])
  struct.pack_into('<'+fmt*len(new),data,io,*new);ia['count']=len(new)
  if 'min' in ia:ia['min']=[min(new)]
  if 'max' in ia:ia['max']=[max(new)]
  a['min']=[min(q[k] for q in pts) for k in range(3)];a['max']=[max(q[k] for q in pts) for k in range(3)]
 assert moved>30 and removed>3
 js=json.dumps(j,separators=(',',':')).encode();js+=b' '*((-len(js))%4);body=struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(data),b'BIN\x00')+data;f.write_bytes(struct.pack('<4sII',b'glTF',2,len(body)+12)+body);print('SKYCAR_CENTERED',file,moved,removed)
