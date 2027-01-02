from pathlib import Path
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 page=b.new_page()
 page.set_default_timeout(3000)
 page.goto('about:blank')
 page.route('https://test.invalid/**',lambda r:r.fulfill(body='<div id="box"></div>',content_type='text/html'))
 import json,base64,hashlib
 calls=[];records=[]
 def api(route):
  req=route.request
  headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'GET, POST, PATCH, DELETE, OPTIONS'}
  if req.method=='OPTIONS':return route.fulfill(status=204,headers=headers)
  data=req.post_data_json if req.post_data else {}
  calls.append((req.url,data))
  result=[] if '/rest/' in req.url else {}
  if '/aven_vault' in req.url:
   if req.method=='POST':
    records.append(dict(app=data['app'],payload=data['payload'],history=[],revision=1))
   if req.method=='PATCH':
    r=records[0]
    if ('revision=eq.'+str(r['revision'])+'&') not in req.url:return route.fulfill(json=[],headers=headers)
    records[0]=dict(app=r['app'],payload=data['payload'],revision=r['revision']+1,history=[dict(payload=r['payload'],revision=r['revision'])]+r['history'][:2])
   result=records
  if 'grant_type=pkce' in req.url:
   assert data['auth_code']=='example'
   digest=hashlib.sha256(data['code_verifier'].encode()).digest()
   assert calls[0][1]['code_challenge']==base64.urlsafe_b64encode(digest).decode().rstrip('=')
   assert calls[0][1]['data']=={'aven_lang':'ru'}
   result={'access_token':'mock','user':{'id':'1','email':'a@example.org'}}
  route.fulfill(json=result,headers=headers)
 page.route('https://*.supabase.co/**',api)
 def load(query=''):
  page.goto('https://test.invalid/'+query)
  page.add_script_tag(content="const t=(ru,en)=>en;"+Path('docs/hub.js').read_text())
  page.evaluate("mountLibrary(document.querySelector('#box'))")
 load()
 page.get_by_text('Aven ID').click()
 page.get_by_placeholder('Email',exact=True).fill('a@example.org')
 def click(name):page.get_by_role('button',name=name,exact=True).click()
 click('Send sign-in link')
 page.get_by_text('Check your inbox. Use the latest link.').wait_for()
 load('?code=example')
 page.get_by_text('Signed in',exact=True).wait_for()
 assert page.url.endswith('/#hub')
 assert not page.evaluate('localStorage.getItem("aven.pkce.v1")')
 page.get_by_text('Profile and beta access').click()
 page.get_by_text('Beta · no invitations').wait_for()
 page.get_by_placeholder('Name',exact=True).last.fill('Demo')
 click('Save name')
 page.get_by_text('Name saved').wait_for()
 page.get_by_text('Leave feedback').click()
 page.get_by_placeholder('Your feedback').fill('Test')
 click('Send')
 page.get_by_text('Thanks for your feedback!').wait_for()
 click('↓ Pulse')
 page.get_by_text('No backup for Pulse yet.').wait_for()
 def approve(dialog):
  if len(records) and records[0]['revision']==3:records[0]['revision']=4
  dialog.accept()
 page.on('dialog',approve)
 def upload(i):
  body=json.dumps(dict(app='Pulse',schema=1,prefs={'step':i},personal={}))
  page.set_input_files('input[type=file]',dict(name='test.json',mimeType='application/json',buffer=body.encode()))
  click('Upload JSON')
 for i in (1,2):
  upload(i)
  page.get_by_text('Saved · Pulse v'+str(i)).wait_for()
 click('Backup history')
 page.locator('.cloudHistory summary').click()
 click('Restore version')
 page.get_by_text('Saved · Pulse v3').wait_for()
 assert records[0]['payload']['prefs']['step']==1
 upload(5)
 page.get_by_text('Backup changed.',exact=False).wait_for()
 assert records[0]['payload']['prefs']['step']==1
 click('Sign out')
 page.get_by_placeholder('Email',exact=True).wait_for()
 assert len(calls)==17
 load('?code=expired')
 page.get_by_text('Invalid link.',exact=False).wait_for()
 assert len(calls)==17
 print('Mock email link, PKCE, profile, beta, feedback, missing backup, logout, invalid link OK')
