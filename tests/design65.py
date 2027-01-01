from playwright.sync_api import sync_playwright
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import os,threading
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),Quiet)
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
 p=b.new_page(reduced_motion='reduce')
 p.set_default_timeout(4000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto('http://127.0.0.1:%s/'%server.server_port)
 for w,h in [(1440,900),(360,810),(2560,1080),(768,1024),(320,680)]:
  p.set_viewport_size(dict(width=w,height=h))
  for theme in ['dark','light']:
   if p.evaluate("document.documentElement.classList.contains('light')")!=(theme=='light'):p.click('#theme')
   for route in ['home','pulse','glide','hub','install','updates']:
    p.evaluate('id=>location.hash=id',route)
    p.wait_for_selector('main[data-route='+route+']')
    assert p.evaluate('document.body.scrollWidth<=innerWidth'),(w,theme,route)
    if os.getenv('CAPTURE') and w in (360,1440,2560):p.screenshot(path=f'/tmp/v{w}{theme}{route}.jpg',quality=80)
    if route=='home':
     p.click('#choose')
     assert p.locator('.collection').evaluate('(el)=>el.getBoundingClientRect().top<innerHeight')
     if os.getenv('CAPTURE'):p.screenshot(path=f'/tmp/v{w}{theme}duo.jpg')
    if route=='pulse':
     p.click('[data-eq="2"]')
     before=int(p.input_value('#gain'))
     p.focus('#gain');p.keyboard.press('ArrowRight')
     assert p.inner_text('.mixer output')==str(before+1)+'%'
    if route=='glide':
     p.click('#play');p.wait_for_function("document.querySelector('video').currentTime>0")
     p.click('#size');p.wait_for_selector('.watch.mini')
    assert not errors,errors
  print(w,'ok',flush=True)
