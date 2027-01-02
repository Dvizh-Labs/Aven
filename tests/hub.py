from pathlib import Path
import os,threading,subprocess,json
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
server=ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler)
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 t=b.new_page()
 t.set_default_timeout(4000)
 t.add_init_script("""navigator.clipboard.writeText=async text=>window.code=text""")
 t.goto(f'http://127.0.0.1:{server.server_port}/#hub')
 t.evaluate("""for(const id of ['pulse','glide','pulse-beta','glide-beta']){
 document.documentElement.setAttribute('data-bridge-'+id,'1')
 document.documentElement.setAttribute('data-'+(id.includes('beta')?'beta':'aven')+'-'+id.split('-')[0],builds[id].version)
 }""")
 t.evaluate("""for(const id of ["pulse","glide"])document.documentElement.setAttribute("data-plus-"+id,"1")""")
 t.evaluate('for(const id of ["pulse","glide"])document.documentElement.setAttribute("data-main-plus-"+id,"1")')
 t.wait_for_selector('#mainLink [data-pair=stable]')
 assert t.locator('#mainLink [data-shared=stable]').count()>=4
 t.click('[data-pair=beta]')
 t.evaluate("""for(const id of ["pulse","glide"])document.documentElement.setAttribute("data-mini-"+id,"on")""")
 t.wait_for_selector("#betaLink [data-mini=disconnect]")
 assert t.locator("#betaLink [data-pair]").is_hidden()
 assert t.locator("#mainLink [data-pair]").is_visible()
 t.evaluate('for(const id of ["pulse","glide"])document.documentElement.setAttribute("data-main-mini-"+id,"sync")')
 t.wait_for_selector('#mainLink [data-main-mini=mirror-off]')
 assert t.locator('#betaLink [data-mini=mirror-on]').is_visible()
 t.locator("[data-panel]").nth(1).click()
 t.locator('#library details:first-of-type summary').scroll_into_view_if_needed();t.wait_for_timeout(450);t.click('#library details:first-of-type summary')
 codes=[]
 for button in t.locator('#library .actions button').all():
  button.click()
  codes.append(t.evaluate('window.code'))
 t.fill('#library details:first-of-type input:first-of-type','My EQ')
 t.fill('#library details:first-of-type input:last-of-type',codes[0])
 t.click('#library details:first-of-type > button')
 t.reload()
 t.locator("[data-panel]").nth(1).click()
 t.locator('#library details:first-of-type summary').scroll_into_view_if_needed();t.wait_for_timeout(450);t.click('#library details:first-of-type summary')
 t.get_by_text('My EQ',exact=True).wait_for()
 subprocess.run(['node','-e',"""const fs=require('fs'),vm=require('vm')
 const ctx=vm.createContext({atob,btoa,console})
 for(const f of ['common','personal','pro'])vm.runInContext(fs.readFileSync('Pulse/'+f+'.js','utf8'),ctx)
 vm.runInContext(process.argv[1]+'.map(readCode49)',ctx)""",json.dumps(codes)],check=True)
 print('Hub status, persistence and Pulse decoder OK')
