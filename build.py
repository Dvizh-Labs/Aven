"""Package stable builds and separate experimental builds from the same sources."""
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED,ZipInfo
import json,hashlib
catalog={}
for product in ('Pulse','Glide'):
 root=Path(product)
 base=json.loads((root/'manifest.json').read_text())
 for beta in [False,True]:
  manifest=json.loads(json.dumps(base))
  if beta:
   manifest['name']=product+' Beta'
   manifest['version']='5.3.1' if product=='Pulse' else '3.1.1'
   manifest['version_name']=manifest['version']+' Beta'
   if product=='Glide':
    manifest['action']={'default_popup':'popup.html','default_title':'Glide Beta'}
    manifest['version_name']=manifest['version']
    for command in manifest['commands'].values():command.pop('suggested_key',None)
   else:manifest.pop('commands',None)
  folder=product+('-Beta' if beta else '')
  name=folder+'-'+manifest['version']+'.zip'
  path=Path('downloads')/name
  with ZipFile(path,'w',compression=ZIP_DEFLATED) as archive:
   lab=Path('docs/glide-lab')
   glide_beta=beta and product=='Glide'
   for f in sorted(root.iterdir()):
    if not f.is_file() or f.name.startswith('.'):continue
    data=f.read_bytes()
    if product=='Glide' and not beta and f.name in ('prefs.js','popup.css','popup.html','popup.js'):
     (lab/f.name).write_bytes(data)
    if glide_beta:
     if f.name=='popup.html':data=data.replace(b'<small>3.0</small>',b'<small>Beta</small>')
     if f.name=='popup.js':data=data.replace(b'Aven/#updates',b'Aven/#beta')
     if f.name in ('README.txt','README.md'):data=Path('beta/README.md').read_bytes()
     if f.name=='worker.js':data=data.replace('Glide · Alt+G'.encode(),b'Glide Beta')
     if f.name=='settings.js':
      data=data.replace('нажми Alt + G или открой меню Glide'.encode(),'открой меню Glide'.encode()).replace(b'press Alt + G or open',b'open')
      data=data.replace('через Alt + Shift + G'.encode(),'из меню Glide'.encode()).replace(b'via Alt + Shift + G',b'from the Glide menu')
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
     if glide_beta and f.name=='player.js':(lab/'player.js').write_bytes(data.replace(b'window.documentPictureInPicture',b'previewPip').replace(b'w.close()',b'finishPreview()').replace(b'w.resizeTo(',b'resizePreview('))
     if f.name=='settings.html':data=data.replace(b'3.0<',b'3.1 Beta<')
     if f.name=='README.txt':data=b'Beta build. Shortcuts are not preassigned. Open from the toolbar.\n'+data
    archive.writestr(ZipInfo(folder+'/'+f.name),data,compress_type=ZIP_DEFLATED)
  target=Path('docs/downloads')/name
  target.write_bytes(path.read_bytes())
  catalog[folder.lower()]=dict(version=manifest['version'],file=name,sha256=hashlib.sha256(path.read_bytes()).hexdigest())
Path('docs/releases.js').write_text('const builds='+json.dumps(catalog,indent=2)+';\n')

# Keep both root publication and the standalone docs directory usable.
web=Path('docs/index.html').read_text()
for ref in ('style.css','a.svg','app.js','releases.js','ranges.js','updater.js','hub.js'):
 web=web.replace('"'+ref,'"docs/'+ref)
Path('index.html').write_text(web)

# Byte ranges in deterministic, flat ZIPs. The updater authenticates the whole ZIP before unpacking.
import struct
ranges={}
for key,release in catalog.items():
 path=Path('downloads')/release['file']
 raw=path.read_bytes()
 ranges[key]={}
 with ZipFile(path) as archive:
  for info in archive.infolist():
   folder,name=info.filename.split('/',1)
   assert '/' not in name and info.compress_type==ZIP_DEFLATED
   length,extra=struct.unpack_from('<HH',raw,info.header_offset+26)
   ranges[key][name]=[info.header_offset+30+length+extra,info.compress_size,info.file_size]
Path('docs/ranges.js').write_text('const ranges='+json.dumps(ranges,separators=(',',':'))+';\n')
