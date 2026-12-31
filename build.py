"""Package stable builds and separate experimental builds from the same sources."""
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED,ZipInfo
import json,hashlib
catalog={}
for product in ('Pulse','Glide'):
 root=Path(product)
 base=json.loads((root/'manifest.json').read_text())
 for beta in [False,True]:
  manifest=base.copy()
  if beta:
   manifest['name']=product+' Beta'
   manifest['version']='5.1.1' if product=='Pulse' else '2.1.1'
   manifest['version_name']=manifest['version']+' Beta'
   manifest.pop('commands',None)
  folder=product+('-Beta' if beta else '')
  name=folder+'-'+manifest['version']+'.zip'
  path=Path('downloads')/name
  with ZipFile(path,'w',compression=ZIP_DEFLATED) as archive:
   for f in sorted(root.iterdir()):
    if not f.is_file() or f.name.startswith('.'):continue
    data=f.read_bytes()
    if f.name=='manifest.json':data=json.dumps(manifest,ensure_ascii=False,indent=2).encode()
    if beta:
     if f.name=='aven.js':data=data.replace(b'data-aven-',b'data-beta-').replace(b'data-settings',b'data-beta-settings')
     if f.name=='player.js':
      data=data.replace(b"const change=n=>",b"""if(e.code==='KeyJ'||e.code==='KeyL'||e.code==='KeyK'){
   e.preventDefault()
   if(e.code==='KeyK')toggle()
   else jump(e.code==='KeyJ'?-5:5)
   wake();return
  }
  const change=n=>""")
     if f.name=='popup.js' and product=='Pulse':
      data+=b"""
document.querySelector('#num').addEventListener('keydown',event=>{
 if(!['ArrowUp','ArrowDown'].includes(event.key))return
 event.preventDefault()
 const delta=(event.key==='ArrowUp'?1:-1)*(event.shiftKey?10:1)
 const input=event.currentTarget
 input.value=String(Math.max(0,Math.min(600,Number(input.value)+delta)))
 input.dispatchEvent(new Event('change'))
})
"""
     if f.name=='popup.js' and product=='Glide':data=data.replace('   ·   Alt + G'.encode(),b'   Beta')
     if f.name=='settings.html':data=data.replace(b'2.0<',b'2.1 Beta<')
     if f.name=='README.txt':data=b'Beta build. Shortcuts are not preassigned. Open from the toolbar.\n'+data
    archive.writestr(ZipInfo(folder+'/'+f.name),data,compress_type=ZIP_DEFLATED)
  target=Path('docs/downloads')/name
  target.write_bytes(path.read_bytes())
  catalog[folder.lower()]=dict(version=manifest['version'],file=name,sha256=hashlib.sha256(path.read_bytes()).hexdigest())
Path('docs/releases.js').write_text('const builds='+json.dumps(catalog,indent=2)+';\n')

# Keep both root publication and the standalone docs directory usable.
web=Path('docs/index.html').read_text()
for ref in ('style.css','a.svg','app.js','releases.js'):
 web=web.replace('"'+ref,'"docs/'+ref)
Path('index.html').write_text(web)
