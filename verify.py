from pathlib import Path
import json,hashlib,zipfile,subprocess
catalog=json.loads(Path('docs/releases.js').read_text().split('=',1)[1].strip().rstrip(';'))
for key,release in catalog.items():
 file=Path('downloads')/release['file']
 assert file.read_bytes()==(Path('docs')/file).read_bytes()
 assert hashlib.sha256(file.read_bytes()).hexdigest()==release['sha256']
 with zipfile.ZipFile(file) as z:
  assert not z.testzip()
  folder=key.split('-')[0].title()+('-Beta' if key.endswith('-beta') else '')+'/'
  m=json.loads(z.read(folder+'manifest.json'))
  assert m['version']==release['version']
  for ref in [m['background']['service_worker'],m['options_page'],m['action']['default_popup'],*m['icons'].values(),*[f for script in m['content_scripts'] for f in script['js']]]:
   assert folder+ref in z.namelist(),ref
  for path in z.namelist():
   if path.endswith('.js'):subprocess.run(['node','--check'],input=z.read(path),check=True)
 print(key,release['version'],'OK')
