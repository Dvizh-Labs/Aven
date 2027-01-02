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
 document.documentElement.setAttribute('data-beta-pulse','5.4.0')
 document.documentElement.setAttribute('data-beta-glide','4.5.0')
 })""")
 t.goto(url)
 t.evaluate("builds.glide.version='4.8.0';builds.pulse.version='5.7.0';location.hash='beta'")
 t.wait_for_timeout(500)
 t.evaluate("document.querySelectorAll('.versionRow').forEach(el=>el.open=true)")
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
 make('g','Glide-Beta-4.5.0.zip')
 orig=snapshot('g')
 choose('pulse-beta','g')
 assert 'manifest.json' in t.inner_text('[data-folder=pulse-beta] .message')
 assert orig==snapshot('g')
 target='**/downloads/'+catalog['glide-beta']['file']
 t.route(target,lambda r:r.fulfill(body=b'wrong'))
 choose('glide-beta','g')
 assert 'SHA-256' in t.inner_text('[data-folder=glide-beta] .message')
 t.unroute(target)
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
 choose('glide-beta','g')
 t.click('[data-folder=glide-beta] .review button')
 t.wait_for_function("!FolderUpdates.busy()")
 expected=files(catalog['glide-beta']['file'])|{'mine.txt':'YWJj'}
 assert snapshot('g')==expected,t.inner_text('[data-folder=glide-beta] .message')
 assert not errors,errors
 make('p','Pulse-Beta-5.4.0.zip')
 choose('pulse-beta','p')
 t.click('[data-folder=pulse-beta] .review button')
 t.wait_for_function("!FolderUpdates.busy()")
 assert snapshot('p')==files(catalog['pulse-beta']['file'])|{'mine.txt':'YWJj'}
 assert not errors,errors
 print('4.5.0 to',catalog['glide-beta']['version'],'and 5.4.0 to',catalog['pulse-beta']['version'],'OK')
 b.close()
