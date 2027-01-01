from playwright.sync_api import sync_playwright
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import threading,os
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Quiet)
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 p=b.new_page(color_scheme='dark',viewport={'width':1440,'height':900})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.set_default_timeout(6000)
 p.goto('http://127.0.0.1:%s/#playground'%server.server_port)
 p.click('#theme')
 p.wait_for_function("document.documentElement.classList.contains('light') && !switching")
 p.click('#theme')
 p.wait_for_function("!document.documentElement.classList.contains('light') && !switching")
 p.click('#tone')
 p.wait_for_selector('#tone.playing')
 p.click('#tone')
 p.set_input_files('#audiofile','docs/pulse-demo.mp3')
 p.click('#sample')
 p.click('#tone')
 p.wait_for_selector('#tone.playing')
 p.click('#play')
 p.wait_for_function("document.querySelector('video').currentTime>0.3")
 p.evaluate("location.hash='beta'")
 p.wait_for_selector('#state-pulse-beta')
 p.evaluate("""for(const id of ['pulse','glide']) document.documentElement.setAttribute('data-beta-'+id,builds[id+'-beta'].version)""")
 p.click('.versionRow:has(#state-pulse-beta) > summary')
 p.wait_for_selector('#download-pulse-beta a')
 assert p.evaluate("""Math.abs(document.querySelector('.after #copy').getBoundingClientRect().top-document.querySelector('.after .btn').getBoundingClientRect().top)<1""")
 assert not errors,errors
 print('Theme wipe, demo audio, return from local file, video and Beta alignment OK')
