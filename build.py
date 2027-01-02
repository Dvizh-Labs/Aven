"""Package stable builds and separate experimental builds from the same sources."""
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED,ZipInfo
import json,hashlib
from stable.patch import release as upgrade
from beta.pulse8 import tune
catalog={}
for product in ('Pulse','Glide'):
 root=Path(product)
 base=json.loads((root/'manifest.json').read_text())
 for beta in [False,True]:
  manifest=json.loads(json.dumps(base))
  if not beta:
   manifest["version"]="6.2.0" if product=="Pulse" else "5.2.0"
   manifest["version_name"]=manifest["version"]
  if beta:
   manifest['name']=product+' Beta'
   manifest['version']='5.8.0' if product=='Pulse' else '4.9.0'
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
    if beta or f.name in ('player.js','popup.js'):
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
    if f.name=='worker.js' and product=='Pulse':
     text=data.decode()
     text=text[:text.index('// Never start capture remotely.')]+Path('beta/pulse-control.js').read_text()+text[text.index("importScripts('bridge.js')"):]
     text=text.replace(" if(op==='list')return states()", " if(op==='miniControl')return miniControl({id,patch})\n if(op==='list')return states()")
     text=text.replace("['prefs','personal']", "['prefs','personal','avenGame']")
     text=text.replace("\n s.vol=clamp(s.vol,maxFor(s.site))", "\n if(!all[id]&&data.avenGame&&!s.privateMode){s.avenGameBefore=!!s.game;s.game=true}\n s.vol=clamp(s.vol,maxFor(s.site))")
     data=text.encode()
    if f.name=='bridge.js':
     text=data.decode().replace("'game','eco','normal','light'", "'play','watch','game','eco','normal','light'")
     text=text.replace("const mode=m.mode,theme=", "const mode=m.mode,game=mode==='game'||mode==='play',theme=")
     text=text.replace("eco:mode!=='normal'","eco:game||mode==='eco'")
     text=text.replace("if(!theme)await send({op:'avenGame',patch:{active:mode==='game'}})","if(!theme){await chrome.storage.local.set({avenGame:game});await send({op:'avenGame',patch:{active:game}})}")
     text=text.replace("}else await chrome.storage.local.set(theme?{theme:mode}:{gaming:mode==='game',eco:mode==='eco'})",''' }else if(theme)await chrome.storage.local.set({theme:mode})
    else{
     const config=await chrome.storage.local.get({...defaults,avenBefore:null})
     const {pure,compact,profile,avenBefore}=config
     const preset=mode==='play'||mode==='watch'
     const patch=preset?{avenBefore:avenBefore||{pure,compact,profile},pure:game,profile:game?'game':'cinema',compact:game}:{...avenBefore,avenBefore:null}
     await chrome.storage.local.set({...patch,gaming:game,eco:mode==='eco'||mode==='play'})
    }''')
     data=Path('beta/shared.js').read_bytes()+text.encode()
    if f.name=='aven.js':
     data=data.replace(b"'game','eco','normal','light'",b"'play','watch','game','eco','normal','light'")+b'\n'+Path('beta/hub-content.js').read_bytes()
    if product=='Glide':
     ui=Path('beta/glide')
     if f.name in ('16.png','48.png','128.png','settings.js','settings.html'):data=(ui/f.name).read_bytes()
     if f.name=='settings.html':
      import base64
      data=data.replace(b'DEMO_CLIP',base64.b64encode(Path('docs/dusk.webm').read_bytes()))
     if f.name=='settings.css':data+=b'\n'+(ui/'extra.css').read_bytes()
     if f.name=='popup.css':data+=b'\n'+(ui/'popup.css').read_bytes()
     if f.name in ('popup.html','popup.js','overlay.js'):data=(ui/f.name).read_bytes()
     if f.name=='popup.js':data+=b'\n'+(ui/'mini.js').read_bytes()
     if f.name=='worker.js':data+=b'\n'+(ui/'action.js').read_bytes()
     if f.name=='prefs.js':
      data=data.replace(b'var defaults={',b"var defaults={direct:'menu',keymap:'JKL',lockRatio:true,rememberSize:false,pure:false,pausePure:true,mediaSeek:false,contain:true,")
      data=data.replace(b'return {...cfg,...cfg.sites[host],sites:undefined}',b'''const result={...cfg,...cfg.sites[host],sites:undefined}
 if(result.rememberSize&&!chrome.extension?.inIncognitoContext){
  const key='size:'+host
  result.windowSize=(await chrome.storage.local.get(key))[key]
 }
 return result''')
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
      patch(b'  await closed','''  await Promise.race([closed,new Promise(resolve=>setTimeout(resolve,800))])
  if(video&&video.ownerDocument!==doc)return t('Glide: повтори переключение','Glide: try switching again')'''.encode())
      patch(b' const home=v.ownerDocument',b''' if(!cfg.automatic)globalThis.glideDismissed=null
 const home=v.ownerDocument''')
      patch(b'  const playing=(returning',b'''  if(!returning)globalThis.glideDismissed=v
  const playing=(returning''')
      patch(b'  const ratio=v.videoWidth/v.videoHeight',b'''  const ratio=v.videoWidth&&v.videoHeight?v.videoWidth/v.videoHeight:16/9''')
      patch(b'  w=await window.documentPictureInPicture.requestWindow({width,height:Math.min(650,Math.round(width/ratio)),',b'''  const saved=cfg.rememberSize&&cfg.windowSize
  const size=saved&&Number.isFinite(saved.width)&&Number.isFinite(saved.height)?
   {width:Math.max(180,Math.min(saved.width,screen.availWidth-24)),height:Math.max(100,Math.min(saved.height,screen.availHeight-80))}:
   {width,height:Math.min(650,Math.round(width/ratio))}
  if(cfg.lockRatio!==false){
   size.width=Math.min(size.width,Math.round((screen.availHeight-80)*ratio))
   size.height=Math.round(size.width/ratio)
  }
  w=await window.documentPictureInPicture.requestWindow({...size,''')
      start=data.index(b' const tracks=Array.from(v.textTracks)')
      end=data.index(b' const rt=',start)
      data=data[:start]+(ui/'captions.js').read_bytes()+data[end:]
      patch(b" tracks.forEach(track=>track.addEventListener('cuechange',positionCues,{signal:abort.signal}))",b'')
      start=data.index(b' const channel=location.pathname')
      end=data.index(b" style.textContent+='.chat video",start)
      data=data[:start]+(ui/'twitch.js').read_bytes()+data[end:]
      patch(b" const badge=add('strong',header)",b" const badge=add('button',header)")
      patch(b' const stats=add',b''' badge.onclick=()=>{live.click();if(v.paused)v.play().catch(()=>{});wake()}
 badge.title=live.textContent
 const stats=add''')
      patch(b'  badge.hidden=!stream',b'''  badge.hidden=!stream
  if(stream){
   const lag=v.seekable.length?Math.floor(v.seekable.end(v.seekable.length-1)-v.currentTime):0
   const text=lag>3?'LIVE -'+lag+'s':'LIVE'
   if(badge.textContent!==text)badge.textContent=text
   badge.disabled=!v.seekable.length
  }''')
      patch(b"if(e.code==='KeyJ'||e.code==='KeyL'||e.code==='KeyK'){",b'''if(e.ctrlKey||e.altKey||e.metaKey)return
  const mediaKey=cfg.keymap.indexOf(e.code.replace(/^Key/,''))
  if(mediaKey>=0){''')
      patch(b"if(e.code==='KeyK')toggle()",b"if(mediaKey===1){if(!e.repeat)toggle()}")
      patch(b"else jump(e.code==='KeyJ'?-5:5)",b"else jump(mediaKey===0?-cfg.step:cfg.step)")
      start=data.index(b" if(rt?.id&&!chrome.extension?.inIncognitoContext)chrome.storage.local.get('pairedId')")
      end=data.index(b' // Show a one-click',start)
      data=data[:start]+(ui/'mini.js').read_bytes()+(ui/'cinema-mini.js').read_bytes()+data[end:]
      patch(b"  b.classList.remove('sleep');w.clearTimeout(timer)",b'''  const sleeping=b.classList.contains('sleep')
  b.classList.remove('sleep');w.clearTimeout(timer)
  if(sleeping){progress();paintRanges()}''')
      patch(b" v.addEventListener('timeupdate',progress,",b" v.addEventListener('timeupdate',()=>{if(cfg.stats||!b.classList.contains('sleep'))progress()},")
      patch(b" function paintRanges(){",b" function paintRanges(){\n  if(b.classList.contains('sleep'))return")
      patch(b'if(samples.size>60)',b'if(samples.size>24)')
      patch(b'if(v.paused||seek.hidden||v.readyState<2)return',b"if(v.paused||seek.hidden||v.readyState<2||v.mediaKeys||b.classList.contains('sleep'))return")
      patch(b'if(!ctx||performance.now()-lastPaint<230)',b'if(!ctx||performance.now()-lastPaint<400)')
      patch(b"   const watchAds=w.setInterval(youtubeControls,cfg.gaming||cfg.eco?1600:800)",b'''   const watchAds=w.setInterval(()=>{
    if(menu.hidden&&!player.classList.contains('ad-showing')){skip.hidden=true;return}
    youtubeControls()
   },cfg.gaming||cfg.eco?1800:1000)
   more.addEventListener('click',youtubeControls)''')
      patch(b'w.onpointermove=wake;',b"""let lastMove=-Infinity
 w.onpointermove=()=>{
  const now=performance.now()
  if(now-lastMove<80&&!b.classList.contains('sleep'))return
  lastMove=now;wake()
 };""")
      anchor=b' update();progress();paintRanges()'
      assert data.count(anchor)==1
      data=data.replace(anchor,(ui/'window.js').read_bytes()+(ui/'cinema.js').read_bytes()+anchor)
      data=data.replace(" choice(t('Масштаб'".encode()," const fit=choice(t('Масштаб'".encode()).replace(b' const sleep=choice',b" if(cfg.contain===false){fit.value='cover';fit.onchange()}\n const sleep=choice")
    if product=='Pulse':data=tune(f.name,data)
    if f.name in ('popup43.css','settings43.css','popup.css','settings.css'):
     data+=b'\n'+Path('beta/surface.css').read_bytes()
    if not beta and f.suffix in ('.html','.js','.txt','.md'):
     data=data.replace(b'5.8 Beta',b'6.0').replace(b'4.9 Beta',b'5.0').replace(b'4.9 BETA',b'5.0').replace(b'Glide 4 Beta',b'Glide 5').replace(b'Pulse Beta',b'Pulse').replace(b'Glide Beta',b'Glide').replace(b'/Aven/#beta',b'/Aven/#updates')
     if f.name=='customize.js':
      data=data.replace(b"'library','personal']",b"'library','personal','headset8']").replace(b"return {prefs:{...defaults",b"return {headset8:d.headset8||null,prefs:{...defaults")
     if f.name=='personal.js':
      data=data.replace(b' return {prefs,profiles,library,personal:',b""" const h=raw.headset8
 if(h!=null&&(!object(h)||!Array.isArray(h.eq)||h.eq.length!==10||!h.eq.every(v=>int(v,-12,12))||!int(h.dialog,0,100)||!int(h.space,0,100)))bad()
 return {...(h?{headset8:{eq:h.eq,dialog:h.dialog,space:h.space}}:{}),prefs,profiles,library,personal:""")
     if f.name=='aven.js':
      data=data.replace(b"btn?.dataset.pair==='beta'",b"btn?.dataset.pair==='stable'").replace(b'btn?.dataset.mini',b'btn?.dataset.mainMini')
      for attr in ('plus','mini','result'):
       data=data.replace(('data-'+attr+'-').encode(),('data-main-'+attr+'-').encode())
     if f.name in ('README.md','README.txt'):
      data=Path('RELEASE.md').read_bytes()
    if not beta:data=upgrade(product,f.name,data)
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
