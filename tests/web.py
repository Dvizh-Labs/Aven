"""Run from repository root. Set AVEN_URL for testing a live deployment."""
import os, json, hashlib, tempfile, threading
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
url=os.environ.get('AVEN_URL')
if not url:
 server=ThreadingHTTPServer(('127.0.0.1',0),Quiet)
 threading.Thread(target=server.serve_forever,daemon=True).start()
 url='http://127.0.0.1:%d/'%server.server_port
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 t=b.new_page()
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.on('response',lambda res:errors.append(str(res.status)+' '+res.url) if res.status>=400 else None)
 t.set_default_timeout(5000)
 t.goto(url,wait_until='domcontentloaded')
 t.wait_for_selector('.hero')
 print('Loaded',t.title(),flush=True)
 for width in [360,1440]:
  t.set_viewport_size(dict(width=width,height=860))
  for lang in ['ru','en']:
   if t.evaluate('document.documentElement.lang')!=lang:t.click('#lang')
   for route in ['home','pulse','glide','playground','install','updates','stable','restore','beta','hub','help','labs','changes']:
    t.evaluate('route=>location.hash=route',route)
    t.wait_for_function("() => document.documentElement.lang && document.querySelector('main h1') && !document.querySelector('main h1').textContent.includes('undefined')")
    t.wait_for_timeout(65)
    assert t.evaluate('document.body.scrollWidth<=innerWidth'),(width,lang,route)
    assert not errors,errors
   t.click('#theme')
 print('13 routes, two languages, desktop/mobile OK',flush=True)
 t.click('#lang')
 t.click('a.update')
 t.wait_for_selector('#state-glide')
 t.evaluate("document.documentElement.setAttribute('data-aven-glide','2.0.0')")
 assert 'Есть обновление' in t.inner_text('#state-glide')
 import zipfile
 with zipfile.ZipFile('downloads/'+t.evaluate('builds.pulse.file')) as z:
  t.set_input_files('[data-app=pulse]',dict(name="manifest.json",mimeType='application/json',buffer=z.read('Pulse/manifest.json')))
 t.wait_for_function("document.querySelector('#state-pulse').textContent.includes('Актуальная')")
 t.set_input_files('[data-app=glide]','Pulse/manifest.json')
 t.wait_for_function("document.querySelector('#state-glide').textContent.includes('Проверь')")
 t.evaluate("document.documentElement.setAttribute('data-beta-pulse','5.8.0');location.hash='beta'")
 t.wait_for_function("location.hash==='#stable' && !!document.querySelector('#state-pulse')")
 assert not t.locator('a[href="#beta"],a[href*="-Beta-"]').count()
 t.evaluate("location.hash='hub'")
 t.wait_for_selector('[data-beta-settings]')
 assert not t.locator('a[href="#beta"]').count()
 t.evaluate("location.hash='updates'")
 t.wait_for_selector('[data-folder=pulse]',state='attached')
 assert not t.locator('[data-folder=pulse-beta]').count()
 for route in ['updates','beta']:
  if route=='beta':
   t.evaluate("builds.pulse.version='5.7.0';location.hash='beta'")
   t.wait_for_selector('#state-pulse-beta')
   assert not t.locator('#state-glide-beta').count()
   t.evaluate("builds.glide.version='4.8.0';render()")
  t.evaluate('route=>location.hash=route',route)
  for id in ['pulse','glide']:
   key=id+('-beta' if route=='beta' else '')
   t.wait_for_selector('#download-'+key,state='attached')
   t.locator('#download-'+key).evaluate("el=>el.closest('details').open=true")
   t.wait_for_selector('#download-'+key+' a')
   with t.expect_download(timeout=15000) as result:
    t.locator('#download-'+key+' a').click()
   file=result.value.path()
   assert hashlib.sha256(file.read_bytes()).hexdigest()==t.evaluate('id=>builds[id].sha256',key)
   t.set_input_files('[data-zip='+key+']',file)
   t.wait_for_function("k=>document.querySelector('[data-zip='+k+']+div').textContent.includes('✓')",arg=key)
   print(result.value.suggested_filename,'OK',flush=True)
 t.evaluate("location.hash='playground'")
 t.click('#play')
 t.wait_for_function("document.querySelector('video').currentTime>0")
 t.click('#tone')
 t.wait_for_selector('#tone.playing')
 assert '12' in t.inner_text('#note-pulse')
 t.evaluate("location.hash='restore'")
 t.set_input_files('#backup',dict(name='backup.json',mimeType='application/json',buffer=b'{"app":"Glide","schema":1,"data":{"gaming":false,"sites":{}}}'))
 t.wait_for_function("document.querySelector('#backup-result').textContent.includes('распознан.')")
 t.evaluate("location.hash='install'")
 t.wait_for_selector('#copy')
 for i in range(3):t.locator('article .actions button:last-child').last.click()
 t.wait_for_selector('#state-pulse')
 assert not errors,errors
 print('Playground, Restore, install wizard OK')
 b.close()
