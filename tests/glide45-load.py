"""Measure an isolated browser process group with local video. GPU process is not GPU utilization."""
from playwright.sync_api import sync_playwright
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import threading,tempfile,zipfile,os,time,sys,psutil,json
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Quiet)
threading.Thread(target=server.serve_forever,daemon=True).start()
with tempfile.TemporaryDirectory() as tmp,sync_playwright() as p:
 with zipfile.ZipFile(sys.argv[1]) as z:z.extractall(tmp)
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
 t=b.new_page()
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.goto('http://127.0.0.1:'+str(server.server_port)+'/docs/dusk.webm')
 for f in ['prefs.js','player.js']:t.add_script_tag(path=Path(tmp)/'Glide-Beta'/f)
 t.evaluate("""()=>{window.v=document.querySelector('video');v.muted=true;v.loop=true
 let btn=document.createElement('button');btn.textContent='Start';btn.style='position:fixed;top:0;z-index:999';document.body.append(btn)
 btn.onclick=async()=>{await v.play();await glidePlayer(false,{...defaults})}}""")
 t.wait_for_function('v.readyState>=2')
 t.click('button')
 t.wait_for_function('!!globalThis.glideSession',timeout=5000)
 cdp=b.new_browser_cdp_session()
 def sample():
  info=cdp.send('SystemInfo.getProcessInfo')['processInfo']
  rss=sum(psutil.Process(i['id']).memory_info().rss for i in info if psutil.pid_exists(i['id']))
  return (time.monotonic(),sum(i['cpuTime'] for i in info),rss/1048576)
 t.wait_for_timeout(2000)
 start=sample();peak=start[2]
 for n in range(int(sys.argv[2])):
  t.wait_for_timeout(1000)
  end=sample();peak=max(end[2],peak)
  if (n+1)%30==0:print(n+1,round(end[2]),flush=True)
 stats=t.evaluate('''()=>{const q=v.getVideoPlaybackQuality();return [q.totalVideoFrames,q.droppedVideoFrames,v.paused,!!glideSession]}''')
 print(sys.argv[1],dict(seconds=round(end[0]-start[0]),CPU_1core=round(100*(end[1]-start[1])/(end[0]-start[0]),1),rssMiB=[round(start[2]),round(end[2]),round(peak)],frames=stats,errors=errors))
 assert stats[0]>0 and stats[2:]==[False,True] and not errors
 b.close()
server.shutdown()
