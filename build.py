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
   manifest['version']='5.3.1' if product=='Pulse' else '4.1.0'
   manifest['version_name']=manifest['version']+' Beta'
   if product=='Glide':
    manifest['action']={'default_popup':'popup.html','default_title':'Glide Beta'}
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
     if f.name in ('README.txt','README.md'):data=Path('beta/README.md').read_bytes()
     if f.name=='worker.js':data=data.replace('Glide · Alt+G'.encode(),b'Glide Beta')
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
     if f.name=='README.txt':data=b'Beta build. Shortcuts are not preassigned. Open from the toolbar.\n'+data
    if glide_beta:
     ui=Path('beta/glide')
     if f.name in ('16.png','48.png','128.png','settings.js','settings.html'):data=(ui/f.name).read_bytes()
     if f.name=='settings.html':
      import base64
      data=data.replace(b'DEMO_CLIP',base64.b64encode(Path('docs/dusk.webm').read_bytes()))
     if f.name=='settings.css':data+=b'\n'+(ui/'extra.css').read_bytes()
     if f.name=='popup.css':data+=b'\n'+(ui/'popup.css').read_bytes()
     if f.name in ('popup.html','popup.js'):data=(ui/f.name).read_bytes()
     if f.name=='prefs.js':data=data.replace(b'var defaults={',b'var defaults={pure:false,pausePure:true,mediaSeek:false,contain:true,')
     if f.name=='player.js':
      def patch(old,new):
       global data
       assert data.count(old)==1,old
       data=data.replace(old,new)
      patch(b'  globalThis.glideReturn()\n  return',b'''  const previous=globalThis.glideSession
  const video=previous.document.querySelector('video')
  const closed=new Promise(resolve=>previous.addEventListener('pagehide',resolve,{once:true}))
  globalThis.glideReturn()
  if(!cfg.switchMode)return
  await closed
  preferred=video
 ''')
      patch(b' const videos=[]',b''' if(globalThis.glidePure){
  const state=globalThis.glidePure
  await state.exit()
  if(!cfg.switchMode)return
  preferred=state.v
 }
 native=native||cfg.pure
 const videos=[]''')
      patch(b' if(home.pictureInPictureElement){await home.exitPictureInPicture();return}',b''' if(home.pictureInPictureElement){await home.exitPictureInPicture();if(!cfg.switchMode)return}
 '''+(ui/'pure.js').read_bytes())
      patch(b'await v.requestPictureInPicture()}catch(err)',b'await openPure()}catch(err)')
      patch(b'if(native||home!==doc||!window.documentPictureInPicture)return fallback()',b'''if(native||home!==doc||!window.documentPictureInPicture){
  try{await openPure()}catch(err){promptUser(err)}
  return
 }''')
      anchor=b' update();progress();paintRanges()'
      assert data.count(anchor)==1
      data=data.replace(anchor,(ui/'cinema.js').read_bytes()+anchor)
      data=data.replace(" choice(t('Масштаб'".encode()," const fit=choice(t('Масштаб'".encode()).replace(b' const sleep=choice',b" if(cfg.contain===false){fit.value='cover';fit.onchange()}\n const sleep=choice")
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
