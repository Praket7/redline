#!/usr/bin/env python3
"""Compact only REDLINE-generated screenshot evidence; retain report data and checksums."""
import hashlib,json,subprocess,os,re,time
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]/"evidence"
assert ROOT.is_dir() and ROOT.name=="evidence" and ROOT.parent.name=="REDLINE"
INDEX=ROOT/"EVIDENCE_COMPACTION.json"
prior=json.loads(INDEX.read_text()) if INDEX.exists() else {"operations":[]}
def digest(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()
def dimensions(p):
    r=subprocess.run(["sips","-g","pixelWidth","-g","pixelHeight",str(p)],capture_output=True,text=True,check=True)
    return tuple(int(x) for x in re.findall(r"pixel(?:Width|Height): (\d+)",r.stdout))
ops=[]
def persist():
    prior["operations"].extend(ops)
    tmp=INDEX.with_suffix(".tmp")
    tmp.write_text(json.dumps(prior,indent=2)+"\n")
    tmp.replace(INDEX)
    ops.clear()
# Only known intermediate runs whose final screenshots are preserved.
stage=ROOT/"stage1-v221"
for old,new in [("candidate-map-frost-chase.png","qualified-map-frost-chase.png"),("candidate-map-frost-fpv.png","qualified-map-frost-fpv.png"),("final-ai-frost-elite.png","qualified-ai-frost-elite.png"),("final-frost-rival-detail.png","qualified-frost-rival-detail.png"),("final-pack-frost-chase.png","qualified-pack-frost-chase.png")]:
    src,dst=stage/old,stage/new
    if src.is_file() and (dst.is_file() or dst.with_suffix(".jpg").is_file()):
        ops.append({"action":"remove-superseded-capture","source":str(src.relative_to(ROOT)),"replacement":str(dst.relative_to(ROOT)),"sha256":digest(src),"saved_bytes":src.stat().st_size})
        persist()
        src.unlink()
        # These earlier thumbnails duplicate the same discarded intermediate capture.
        thumb=src.with_suffix(".jpg")
        if thumb.is_file():
            ops.append({"action":"remove-superseded-thumbnail","source":str(thumb.relative_to(ROOT)),"sha256":digest(thumb),"saved_bytes":thumb.stat().st_size})
            persist();thumb.unlink()
# Keep all remaining screenshot subjects, at their original resolution.
for src in sorted(ROOT.rglob("*.png")):
    if src.is_symlink() or not src.is_file():continue
    if not (src.parent==ROOT or src.parent.name in ("stage1-v221","stage1-v222")):continue
    dst=src.with_suffix(".jpg")
    if dst.exists():dst=src.with_suffix(".full.jpg")
    if dst.exists():continue
    tmp=dst.with_name(dst.stem+".tmp.jpg")
    try:
        before=dimensions(src)
        subprocess.run(["sips","-s","format","jpeg","-s","formatOptions","82",str(src),"--out",str(tmp)],capture_output=True,check=True)
        if len(before)!=2 or dimensions(tmp)!=before or tmp.stat().st_size>=src.stat().st_size:
            continue
        rec={"action":"convert-screenshot","source":str(src.relative_to(ROOT)),"replacement":str(dst.relative_to(ROOT)),"pixels":before,"source_sha256":digest(src),"replacement_sha256":digest(tmp),"saved_bytes":src.stat().st_size-tmp.stat().st_size}
        tmp.replace(dst);ops.append(rec);persist();src.unlink()
    except (OSError,subprocess.CalledProcessError) as exc:
        print("Preserved original",src.name,str(exc))
    finally:
        if tmp.exists():tmp.unlink()
print("Evidence compaction complete; total recorded bytes saved",sum(x.get("saved_bytes",0) for x in prior["operations"]))
