import numpy as np, pathlib as p,json,gzip,collections
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
r=p.Path('assets/frost');m=json.loads((r/'meshes.json').read_text());out=r/'forest185';out.mkdir(exist_ok=True)
dt=np.dtype([('p','<f4',(3,)),('n','<i2',(3,)),('c','<u2',(3,)),('m','<u2')])
packs={};tiles=[];counts=collections.Counter()
for x in m['meshes']:
 pre=x['name'].split(':')[0]
 if pre not in ['spruce-detail','spruce-mid','spruce-distance']:continue
 pi=x['pack'];pack=packs.get(pi)
 if pack is None:packs={pi:(r/m['packs'][pi]).read_bytes()};pack=packs[pi]
 b=gzip.decompress(pack[x['offset']:x['offset']+x['bytes']]);n,ni=np.frombuffer(b,'<u4',2);v=np.frombuffer(b,dt,n,8);idx=np.frombuffer(b,'<u4',ni,8+n*26).reshape(-1,3)
 if pre=='spruce-distance':
  # The authored index sequence is exactly two triangles per independent planar card.
  faces=idx.reshape(-1,6);assert np.all(faces[:,0]==faces[:,3]) and np.all(faces[:,2]==faces[:,4]),x['name']
  a,b,c,d=(v['p'][faces[:,i]] for i in [0,1,2,5]);uv=v['c'][faces[:,[0,1,2,5]]].view('<f2').astype('float32')
  assert np.max(np.abs(a+c-b-d))<.002,(x['name'],np.max(np.abs(a+c-b-d)))
  assert np.max(np.abs(uv[:,0]+uv[:,2]-uv[:,1]-uv[:,3]))<.002
  normal=v['n'][faces[:,0]].astype('float32')/32767
  records=np.concatenate([a,b-a,d-a,uv[:,0],uv[:,1]-uv[:,0],uv[:,3]-uv[:,0],normal],axis=1)
 else:
  bark=idx[np.all(v['m'][idx]==20,axis=1)];ids=np.unique(bark);pts=v['p'][ids];u,inv=np.unique(np.round(pts*100).astype('int32'),axis=0,return_inverse=True);mapping=np.zeros(n,'int32');mapping[ids]=inv;tri=mapping[bark];a=tri[:,[0,1,2]].ravel();z=tri[:,[1,2,0]].ravel();graph=coo_matrix((np.ones(len(a),'uint8'),(a,z)),shape=(len(u),len(u))).tocsr();count,lab=connected_components(graph,directed=False);lo=np.full((count,3),np.inf);hi=-lo.copy();up=pts[np.unique(inv,return_index=True)[1]];np.minimum.at(lo,lab,up);np.maximum.at(hi,lab,up);ext=hi-lo;trunk=(ext[:,1]>3)&(ext[:,1]>8*np.maximum(ext[:,0],ext[:,2]));lo,hi,ext=lo[trunk],hi[trunk],ext[trunk];assert len(lo)>0,x['name']
  center=(lo+hi)/2;center[:,1]=lo[:,1];h=ext[:,1]*1.045;w=h*.52;angles=(np.sin(center[:,0]*12.9898+center[:,2]*78.233)*43758.5453)%1*3.14159;variants=(np.abs(np.floor(center[:,0]*3+center[:,2]*7)).astype(int)%4)
  rec=[]
  for k in range(3):
   az=angles+k*np.pi/3;dx=np.cos(az)*w;dz=np.sin(az)*w;zero=np.zeros(len(h));a=center.copy();a[:,0]-=dx/2;a[:,2]-=dz/2;du=np.stack([dx,zero,dz],axis=1);dv=np.stack([zero,h,zero],axis=1)
   # Four full-tree columns, upper half of the authored atlas. Original UVs are bottom-origin? inspect source far card values below.
   u0=variants*.25+.012;uv=np.stack([u0,np.full(len(h),.48),np.full(len(h),.94)],axis=1);ux=np.stack([np.full(len(h),.226),zero,zero],axis=1);uy=np.stack([zero,np.full(len(h),-.46),zero],axis=1);norm=np.stack([-np.sin(az),zero,np.cos(az)],axis=1)
   rec.append(np.concatenate([a,du,dv,uv,ux,uy,norm],axis=1))
  records=np.concatenate(rec,axis=0);counts['reconstructedTrees']+=len(lo)
 counts[pre]+=len(records);data=records.astype('<f4').tobytes();tile={'name':x['name'],'bounds':x['bounds'],'count':len(records),'kind':pre};tiles.append((tile,data))
 print(x['name'],len(records),flush=True) if len(tiles)%100==0 else None
# Compact manifest and gzip exact float instance attributes.
offset=0;parts=[]
for t,b in tiles:t['offset']=offset;offset+=len(b);parts.append(b)
raw=b''.join(parts);(out/'cards.f32.gz').write_bytes(gzip.compress(raw,compresslevel=6,mtime=0));(out/'cards.json').write_text(json.dumps({'stride':21,'tiles':[t for t,b in tiles],'counts':dict(counts),'rawBytes':len(raw),'bytes':(out/'cards.f32.gz').stat().st_size},separators=(',',':')));print('FOREST',dict(counts),'raw',len(raw),'gzip',(out/'cards.f32.gz').stat().st_size,flush=True)
