"""Create local Chrome Web Store review packages only. Does not upload."""
import hashlib,json
from pathlib import Path
from zipfile import ZipFile,ZipInfo,ZIP_DEFLATED
catalog=json.loads(Path('docs/releases.js').read_text().split('=',1)[1].split(';')[0])
out=Path('store-build')
out.mkdir(exist_ok=True)
for key in ['pulse','glide']:
 release=catalog[key]
 src=Path('downloads')/release['file']
 assert hashlib.sha256(src.read_bytes()).hexdigest()==release['sha256']
 dst=out/src.name
 with ZipFile(src) as source,ZipFile(dst,'w') as target:
  for name in source.namelist():
   folder,base=name.split('/',1)
   assert folder==key.title() and '/' not in base
   target.writestr(ZipInfo(base),source.read(name),compress_type=ZIP_DEFLATED)
 with ZipFile(dst) as z:
  assert not z.testzip() and json.loads(z.read('manifest.json'))['version']==release['version']
 print(dst)
