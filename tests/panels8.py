"""Run the ZIP settings views with disposable storage, no logged-in sites."""
import os,json,tempfile,zipfile
from pathlib import Path
from playwright.sync_api import sync_playwright
suffix='' if os.getenv('STABLE') else '-beta'
builds=json.loads(Path('docs/releases.js').read_text().split('=',1)[1].split(';')[0])
with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
 for k in ['pulse'+suffix,'glide'+suffix]:
  with zipfile.ZipFile('downloads/'+builds[k]['file']) as z:z.extractall(tmp)
 root=Path(tmp)
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 p=b.new_page(locale='ru-RU')
 p.set_default_timeout(3200)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.add_init_script("""window.db={};window.chrome={storage:{local:{get:async a=>({...(!Array.isArray(a)&&typeof a==='object'?a:{}),...db}),set:async d=>Object.assign(db,d)}},runtime:{id:'a'.repeat(32),getManifest:()=>({name:'Glide Beta'})}}""")
 p.goto((root/('Glide'+suffix.title())/'settings.html').as_uri())
 p.wait_for_selector('#cfg-lockRatio')
 assert p.is_checked('#cfg-lockRatio')
 p.uncheck('#cfg-lockRatio')
 p.wait_for_function('db.lockRatio===false')
 for width in [360,1100,1440,2560]:
  p.set_viewport_size(dict(width=width,height=900))
  for i in [1,2,0]:
   p.locator('#tabs button').nth(i).click()
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),(width,i)
 assert not errors,errors
 p.set_content('<section id="eq"></section><section id="sound"></section>')
 pro=(root/('Pulse'+suffix.title())/'pro.js').read_text()
 p.add_script_tag(content="""(()=>{const $=x=>document.querySelector(x),tr=x=>x,connected=true,presets={flat:Array(10).fill(0)},s={eq:Array(10).fill(1),space:5,dialog:12}
 function button(t,f){const b=document.createElement('button');b.textContent=t;b.onclick=f;return b}
 async function change(x){window.patch=x}
 """+pro[pro.index('function listeningPresets()'):].split('\n}',1)[0]+'\n}\nlisteningPresets()})()')
 p.click('summary');p.get_by_text('Запомнить',exact=True).click()
 p.get_by_text('Применить',exact=True).click()
 assert p.evaluate('patch.dialog===12&&patch.space===5&&patch.eq.every(x=>x===1)')
 assert not errors,errors
 print('Settings layouts, ratio default, toggle and headset recall OK')
 if not suffix:
  p.set_content('<button id="swapVolume"></button><div id="rates"></div>')
  pulse=(root/'Pulse/popup.js').read_text()
  glide=(root/'Glide/popup.js').read_text()
  p.add_script_tag(content="""(()=>{
   const $=x=>document.querySelector(x),tr=x=>x,t=tr,maxHere=()=>window.limit
   window.limit=180;window.s={vol:150}
   function change(patch){Object.assign(s,patch);paintSwap()}
   function refresh(action,rate){window.speed=rate;current.rate=rate;displayRates()}
  """+pulse[pulse.index('let otherLevel'):pulse.index('function draw()')]+"""
   paintSwap()
   let current={rate:1,duration:20}
  """+Path('stable/quick.js').read_text()+"""
   displayRates()
   window.live=()=>{current.duration=0;displayRates()}
  })()""")
  assert Path('stable/quick.js').read_text() in glide
  p.click('#swapVolume')
  assert p.evaluate('s.vol===50')
  p.evaluate('limit=120')
  p.click('#swapVolume')
  assert p.evaluate('s.vol===120')
  p.click('#swapVolume',modifiers=['Shift'])
  assert p.inner_text('#swapVolume')=='⇄ 120%'
  p.click('[data-rate="1.5"]')
  assert p.evaluate("speed===1.5") and p.get_attribute('[data-rate="1.5"]','aria-pressed')=='true'
  p.evaluate('live()')
  assert p.is_hidden('#rates') and not errors,errors
  print('Swap, volume cap, memory, playback presets and live visibility OK')
