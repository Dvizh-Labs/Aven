"""Exercise the picker workflow with disposable browser-private directories only."""
from pathlib import Path
from zipfile import ZipFile
import base64, threading, os, json, hashlib
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Quiet)
threading.Thread(target=server.serve_forever,daemon=True).start()
url=os.getenv('AVEN_URL',f'http://127.0.0.1:{server.server_port}/')
catalog=json.loads(Path('docs/releases.js').read_text().split('=',1)[1].strip().rstrip(';'))
def files(filename):
 with ZipFile('downloads/'+filename) as z:return {key.split('/')[-1]:base64.b64encode(z.read(key)).decode() for key in z.namelist() if not key.endswith('/')}
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 t=b.new_page(viewport={'width':1300,'height':960})
 t.set_default_timeout(7000)
 errors=[]
 t.on('pageerror',lambda err:errors.append(str(err)))
 t.add_init_script("""window.showDirectoryPicker=async()=>window.chosen
 document.addEventListener('DOMContentLoaded',()=>{
 document.documentElement.setAttribute('data-beta-pulse','5.1.0')
 document.documentElement.setAttribute('data-beta-glide','2.1.0')
 })""")
 t.goto(url)
 t.wait_for_timeout(650)
 t.screenshot(path='/tmp/aven4.png')
 t.click('[href="#playground"]')
 t.click('[data-eq="2"]');t.click('#tone');t.click('#tone')
 t.click('#speed');t.click('#cinema');t.click('#size')
 assert t.evaluate('document.querySelector("video").playbackRate===1.25')
 t.click('[href="#hub"]')
 assert t.locator('[data-beta-settings]').count()==2
 t.click('a.update')
 t.locator('[data-folder=glide-beta]').wait_for()
 def make(id,filename):
  t.evaluate("""async ([id,files])=>{
   const root=await navigator.storage.getDirectory()
   const dir=await root.getDirectoryHandle(id,{create:true})
   for(const [n,v] of Object.entries(files)){
    const f=await dir.getFileHandle(n,{create:true}),w=await f.createWritable()
    await w.write(Uint8Array.from(atob(v),c=>c.charCodeAt(0)));await w.close()
   }
   window[id]=window.chosen=dir
  }""",[id,files(filename)|{'mine.txt':'YWJj'}])
 def snapshot(id):
  return t.evaluate("""async id=>{
    const obj={}
    for await(const [k,h] of window[id].entries()){
     obj[k]=btoa(Array.from(new Uint8Array(await (await h.getFile()).arrayBuffer()),v=>String.fromCharCode(v)).join(''))
    }
    return obj
  }""",id)
 def choose(id,dir):
  t.evaluate('d=>{window.chosen=window[d]}',dir)
  t.click('[data-folder="'+id+'"] .pick')
  t.wait_for_function("!FolderUpdates.busy()")
  assert not errors,errors
 make('g','Glide-Beta-2.1.0.zip')
 make('p','Pulse-Beta-5.1.0.zip')
 orig=snapshot('g')
 choose('pulse-beta','g')
 assert 'manifest.json' in t.inner_text('[data-folder=pulse-beta] .message')
 assert orig==snapshot('g')
 t.route('**/downloads/Glide-Beta-3.1.1.zip',lambda r:r.fulfill(body=b'wrong'))
 choose('glide-beta','g')
 assert 'SHA-256' in t.inner_text('[data-folder=glide-beta] .message')
 t.unroute('**/downloads/Glide-Beta-3.1.1.zip')
 choose('glide-beta','g')
 assert snapshot('g')==orig
 t.evaluate("""()=>{
  const write=FileSystemFileHandle.prototype.createWritable;let count=0
  FileSystemFileHandle.prototype.createWritable=function(...args){
    if(++count===3){FileSystemFileHandle.prototype.createWritable=write;throw Error('test')}
    return write.apply(this,args)
  }
 }""")
 print(t.inner_text('[data-folder=glide-beta] .message'),flush=True)
 t.click('[data-folder=glide-beta] .review button')
 t.wait_for_function("!FolderUpdates.busy()")
 assert 'отменены' in t.inner_text('[data-folder=glide-beta] .message'),t.inner_text('[data-folder=glide-beta] .message')
 assert snapshot('g')==orig
 print('Wrong folder, corrupt ZIP and interrupted write rollback OK',flush=True)
 t.check('[data-folder=glide-beta] .remember input')
 choose('glide-beta','g');choose('pulse-beta','p')
 t.screenshot(path='/tmp/updates4.png')
 t.click('#apply-all')
 t.wait_for_function("!FolderUpdates.busy()")
 for id,dir in [('pulse-beta','p'),('glide-beta','g')]:
  expected=files(catalog[id]['file'])|{'mine.txt':'YWJj'}
  assert snapshot(dir)==expected,t.inner_text('[data-folder='+id+'] .message')
  choose(id,dir)
  assert 'актуальны' in t.inner_text('[data-folder='+id+'] .message')
 with t.expect_download() as d:t.click('[data-folder=glide-beta] .copy')
 with ZipFile(d.value.path()) as z:
  assert z.testzip()==None
  for key in z.namelist():assert orig[key.split('/')[-1]]==base64.b64encode(z.read(key)).decode()
 t.reload()
 t.locator('.saved:visible').first.wait_for()
 t.click('.forget:visible')
 t.evaluate("location.hash='stable'")
 t.locator('[data-folder=glide]').wait_for()
 for id,old in [('pulse','Pulse-4.9.zip'),('glide','Glide-1.5.0.zip')]:
  make(id+'Dir',old);choose(id,id+'Dir')
  t.click('[data-folder='+id+'] .review button')
  t.wait_for_function("!FolderUpdates.busy()")
  result=snapshot(id+'Dir')
  assert all(result.get(k)==v for k,v in files(catalog[id]['file']).items())
 assert not errors,errors
 print('Both Beta and Stable updates, backups, remembered directory and user file preservation OK')
 b.close()
