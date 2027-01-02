from playwright.sync_api import sync_playwright
from pathlib import Path
import threading,os,json,tempfile,zipfile
suffix='' if os.getenv('STABLE') else '-beta'
builds=json.loads(Path('docs/releases.js').read_text().split('=',1)[1].strip().rstrip(';'))
tmp=tempfile.TemporaryDirectory()
with zipfile.ZipFile('downloads/'+builds['glide'+suffix]['file']) as z:z.extractall(tmp.name)
root=Path(tmp.name)/('Glide'+suffix.title())

from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Quiet)
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
 t=b.new_page();t.set_default_timeout(5000)
 errors=[]
 t.on('pageerror',lambda e: errors.append(str(e)))
 t.goto('http://127.0.0.1:'+str(server.server_port)+'/docs/dusk.webm')
 t.add_script_tag(path=root/'prefs.js')
 t.add_script_tag(path=root/'player.js')
 t.evaluate("""()=>{window.v=document.querySelector('video');v.muted=true;v.loop=true;const btn=document.createElement('button');btn.textContent='Go';btn.style='position:fixed;top:0;z-index:999';document.body.append(btn);btn.onclick=async()=>{window.done=false;await glidePlayer(false,{...defaults,language:'ru',...opts});window.done=true}}""")
 t.evaluate("async()=>{const blob=await (await fetch(v.src)).blob();v.src=URL.createObjectURL(blob)}")
 t.wait_for_function('v.readyState>=2')
 def run(pure,switch=False):
  t.evaluate('a=>window.opts=a',dict(pure=pure,switchMode=switch,mediaSeek=True,keymap="ZXC",rememberSize=True,windowSize={"width":514,"height":290}))
  t.click('button');t.wait_for_timeout(300)
  assert t.evaluate('done'),errors
 t.evaluate('v.play()')
 run(True)
 assert t.evaluate('!!globalThis.glidePure')
 t.keyboard.press('Alt+x');assert t.evaluate('v.paused')
 t.keyboard.press('Alt+x')
 run(False,True)
 assert t.evaluate("!!globalThis.glideSession?.document.querySelector('.transport')")
 t.evaluate("""()=>{window.pip=glideSession;window.ccBtn=[...pip.document.querySelectorAll('header button')].find(x=>x.textContent==='CC')
 window.testTrack=v.addTextTrack('subtitles','Example','en')
 testTrack.addCue(new VTTCue(0,9,'Caption'))
 }""")
 if not suffix:
  t.evaluate("""async()=>{
   window.press=code=>pip.dispatchEvent(new pip.KeyboardEvent("keydown",{code,key:code,bubbles:true}))
   v.pause();v.currentTime=.2
  }""")
  t.wait_for_function("!v.seeking",polling=50)
  t.evaluate("""()=>{
   press('BracketLeft')
   v.currentTime=1.6
  }""")
  t.wait_for_function("!v.seeking",polling=50)
  t.evaluate("""()=>{
   press('BracketRight')
  }""")
  assert t.evaluate("!pip.document.querySelector('.loopTag').hidden && Math.abs(v.currentTime-.2)<.05")
  t.wait_for_function("!v.seeking",polling=50);t.evaluate("()=>{v.play()}")
  t.wait_for_timeout(1820)
  assert t.evaluate("v.currentTime<1.65 && !v.paused")
  t.evaluate("press('Backslash');v.playbackRate=1.25;press('ShiftLeft')")
  assert t.evaluate("v.playbackRate===2")
  t.evaluate("pip.dispatchEvent(new pip.Event('blur'))")
  assert t.evaluate("v.playbackRate===1.25")
  t.evaluate("v.pause();v.currentTime=.3;press('Digit5')")
  assert t.evaluate("Math.abs(v.currentTime-v.duration/2)<.05")
  t.evaluate("pip.document.querySelector('.clipTools>button').click()")
  assert t.evaluate("Math.abs(v.currentTime-.3)<.05")
  t.evaluate("press('Period')")
  assert t.evaluate("Math.abs(v.currentTime-.4)<.05")
  t.evaluate("()=>{v.playbackRate=1;v.play()}");t.wait_for_function("!v.paused&&!v.seeking",polling=65)
  assert t.evaluate("""()=>{
   const choices=[...pip.document.querySelectorAll('button[data-width]')]
   const resize=pip.resizeTo,results=[]
   try{
    pip.resizeTo=(x,y)=>results.push([x,y])
    for(const btn of choices)btn.click()
   }finally{pip.resizeTo=resize}
   return choices.map(x=>x.dataset.width).join()==='320,480,720' && results.length===3 &&
     results.every(([x,y])=>x>0&&y>0&&x<=pip.screen.availWidth&&y<=pip.screen.availHeight)
  }""")
  print("Window size choices and bounds OK")
  print("Loop, hold speed, blur restore, digit seek, undo and fine step OK")
 t.wait_for_function('!ccBtn.hidden',polling=60)
 t.evaluate("ccBtn.click()")
 t.wait_for_function("testTrack.mode==='showing'")
 t.evaluate("ccBtn.click()")
 t.wait_for_function("testTrack.mode==='disabled'")
 t.evaluate("""()=>{const marker=document.createElement('i');marker.dataset.aTarget='player-overlay-live-indicator';document.body.append(marker);v.dispatchEvent(new Event('timeupdate'))}""")
 assert t.evaluate("pip.document.body.classList.contains('stream')")
 assert t.evaluate("pip.document.querySelector('.transport button').hidden")
 t.evaluate("document.querySelector('i[data-a-target]').remove()")
 run(True,True)
 assert t.evaluate('!!globalThis.glidePure')
 run(True)
 assert t.evaluate('!v.paused&&!globalThis.glidePure')
 run(True)
 t.evaluate('document.exitPictureInPicture()');t.wait_for_timeout(200)
 assert t.evaluate('v.paused&&!globalThis.glidePure')
 assert not errors,errors
 print('Pure+, Cinema, shortcut mapping, dynamic captions, live stream and return OK')
 b.close()
server.shutdown()
tmp.cleanup()
