from pathlib import Path
import threading
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
server=ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler)
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=__import__('os').getenv('CHROMIUM'))
 t=b.new_page()
 t.set_default_timeout(5000)
 t.on('pageerror',lambda e:print('Error:',e))
 t.route("https://dvizh-labs.github.io/**",lambda r:r.fulfill(response=t.request.get(r.request.url.replace('https://dvizh-labs.github.io/Aven',f'http://127.0.0.1:{server.server_port}'))))
 t.goto("https://dvizh-labs.github.io/Aven/#hub")
 t.evaluate("window.apps={}")
 for product in ['Pulse','Glide']:
  folder=Path('.')/product
  src="""(()=>{
 const product='PRODUCT',id=(product==='Glide'?'a':'b').repeat(32)
 const api=apps[id]={id,getManifest:()=>({name:product,version:'3.0.0'}),onMessage:{addListener(fn){this.cb=fn}},onMessageExternal:{addListener(fn){this.cb=fn}},reload(){this.reloaded=true},sendMessage:(to,m)=>new Promise(resolve=>{
 const s={id,frameId:0,url:location.href,tab:{id:1}}
 if(m)apps[to].onMessageExternal.cb(m,s,resolve)
 else api.onMessage.cb(to,s,resolve)
 })}
 const chrome={runtime:api,storage:{onChanged:{addListener(){}},local:{get:async()=>api.data||{},set:async obj=>api.data={...api.data,...obj}}}}
 const send=async()=>{}
 """.replace('PRODUCT',product)
  t.evaluate(src+(folder/'bridge.js').read_text()+'\n'+(folder/'aven.js').read_text()+'\n})()')
 t.click('[data-pair=stable]')
 t.wait_for_function("Object.values(apps).every(a=>a.data?.pairedId&&apps[a.data.pairedId]!==a)")
 t.wait_for_timeout(1900)
 t.click('.link-tools summary')
 t.click('[data-mode=dark]')
 t.wait_for_function("Object.values(apps).every(a=>(a.data.prefs||a.data).theme==='dark')")
 t.evaluate("""let el=document.createElement('button');el.dataset.updateId='glide';el.textContent='Apply';document.body.prepend(el)""")
 t.click('[data-update-id]')
 t.evaluate("document.documentElement.setAttribute('data-written','glide');document.dispatchEvent(new Event('aven-written'))")
 t.wait_for_function("apps['a'.repeat(32)].reloaded&&!apps['b'.repeat(32)].reloaded")
 print('Pair, shared theme and selective reload using mock Chrome messaging OK')
