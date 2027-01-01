function hubActions(){
 const root=document.documentElement
 return ['stable','beta'].map(channel=>{
  const suffix=channel==='beta'?'-beta':''
  if(!ids.every(id=>root.hasAttribute('data-bridge-'+id+suffix)))return ''
  if(suffix&&ids.every(id=>root.hasAttribute('data-plus-'+id)))return betaLink()
  const modes={game:t('Игра','Game'),eco:t('Экономия','Eco'),normal:t('Обычный','Normal'),auto:t('Система','System'),light:t('Светлая','Light'),dark:t('Тёмная','Dark')}
  return '<section class="link-tools"><div class="actions"><button class="primary" data-pair="'+channel+'">'+t('Связать','Pair')+' Mini Pulse · '+(suffix?'Beta':'Stable')+'</button></div><details><summary>'+t('Общие настройки','Shared settings')+'</summary><p>'+t('Для активных вкладок Pulse и следующего окна Glide.','For active Pulse tabs and the next Glide window.')+'</p><div class="actions">'+Object.entries(modes).map(([mode,label])=>'<button data-shared="'+channel+'" data-mode="'+mode+'">'+label+'</button>').join('')+'</div></details><small role="status"></small></section>'
 }).join('')
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-pair],button[data-shared],button[data-mini]')
 if(!b||!e.isTrusted)return
 const section=b.closest('.link-tools'),out=section.querySelector('small'),pair=b.dataset.pair
 const suffix=b.dataset.mini||(pair||b.dataset.shared)==='beta'?'-beta':''
 out.textContent=t('Проверяю…','Checking…')
 const buttons=section.querySelectorAll('button')
 buttons.forEach(el=>el.disabled=true)
 setTimeout(()=>{
  if(b.dataset.mini){
   const ok=ids.every(id=>document.documentElement.getAttribute('data-result-'+id)==='yes')
   out.textContent=ok?t('Готово','Done'):t('Проверь оба расширения и повтори.','Check both extensions and retry.')
   buttons.forEach(el=>el.disabled=false)
   refreshLink()
   return
  }
  const ok=ids.every(id=>document.documentElement.getAttribute((pair?'data-linked-':'data-mode-')+id+suffix)===(pair?'yes':b.dataset.mode))
  out.textContent=ok?(pair?t('Связано. Включи Pulse на вкладке с видео и открой Glide.','Paired. Start Pulse on the video tab and open Glide.'):t('Применено','Applied')):t('Нет ответа от обоих расширений. Обнови страницу и повтори.','Both extensions must respond. Refresh and retry.')
  buttons.forEach(el=>el.disabled=false)
  refreshLink()
 },1800)
})
// Only a public project URL and publishable key belong here.
const avenCloud={"url":"https://sfibjgerhoqcxflmnntz.supabase.co","key":"sb_publishable_fqnD8W2A2YV2L5Gc83d3_w_2mb8Lwpi"}
let avenSession
const loginKey='aven.pkce.v1'
const base64url=bytes=>btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')
const callback=new URLSearchParams(location.search)
let loginCode=callback.get('code')
let loginFailed=callback.has('error')||location.hash.startsWith('#error=')
if(loginCode||loginFailed)history.replaceState(null,'',location.pathname+'#hub')
function mountLibrary(box){
 const add=(tag,text,parent=box)=>{const el=document.createElement(tag);el.textContent=text;parent.append(el);return el}
 const field=(parent,hint,type='text')=>{
  const el=add('input','',parent);el.type=type;el.placeholder=hint;el.setAttribute('aria-label',hint);return el
 }
 const note=add('small','');note.role='status'
 const act=(parent,text,fn)=>{
  const b=add('button',text,parent)
  b.onclick=async()=>{b.disabled=true;note.textContent=''
   try{await fn()}catch(err){note.textContent=err?.hint||t('Не удалось выполнить. Проверь данные и подключение.','Check your input and connection.')}finally{b.disabled=false}}
 }
 const presets=add('details','')
 add('summary',t('Пресеты Pulse','Pulse presets'),presets)
 add('p',t('Скопируй код и примени его в менеджере Pulse. Громкость останется прежней.','Paste a code in the Pulse manager. Your volume stays unchanged.'),presets)
 const list=add('div','',presets);list.className='actions'
 function copy(title,code){
  act(list,title,async()=>{
   try{await navigator.clipboard.writeText(code);note.textContent=t('Код скопирован','Code copied')}
   catch{prompt(t('Скопируй код','Copy code'),code)}
  })
 }
 for(const [title,eq,dialog,space] of [[t('Кино','Cinema'),[3,3,1,0,-1,1,3,2,1,0],25,15],[t('Голос','Voice'),[-6,-4,-2,0,1,2,3,2,0,-1],40,0],[t('Шаги','Footsteps'),[-5,-3,-2,0,1,3,4,3,1,0],0,0]]){
  copy(title,'P49-'+btoa(String.fromCharCode(...eq.map(n=>n+12),0,0,0,0,0,dialog,space,100,100,2,0,0,0,0,4)).replaceAll('+','-').replaceAll('/','_').replaceAll('=',''))
 }
 const title=field(presets,t('Название','Name')),code=field(presets,'P49-…')
 title.maxLength=26;code.maxLength=38
 let saved=[];try{const data=JSON.parse(localStorage.getItem("aven.codes"));if(Array.isArray(data))saved=data.filter(row=>Array.isArray(row)&&typeof row[0]==="string"&&typeof row[1]==="string")}catch{}
 const draw=()=>{
  while(list.children.length>3)list.lastChild.remove()
  saved.forEach(([n,c],i)=>{
   copy(n,c)
   act(list,'× '+n,()=>{saved.splice(i,1);localStorage.setItem('aven.codes',JSON.stringify(saved));draw()})
  })
 }
 draw()
 act(presets,t('Сохранить здесь','Save locally'),()=>{
  if(!title.value.trim()||!/^P49-[\w-]{34}$/.test(code.value))throw Error()
  saved.push([title.value.trim(),code.value]);localStorage.setItem('aven.codes',JSON.stringify(saved));draw()
  title.value=code.value=''
 })
 if(!avenCloud)return
 const fail=(ru,en)=>{throw Object.assign(new Error(),{hint:t(ru,en)})}
 const account=add('details','')
 add('summary','Aven ID',account)
 async function request(path,method='GET',body){
  const key=avenCloud.key,headers={apikey:key,'Content-Type':'application/json'}
  if(method==='POST'&&path.startsWith('/rest/'))headers.Prefer='resolution=merge-duplicates'
  if(avenSession)headers.Authorization='Bearer '+avenSession.access_token
  const current=avenSession
  const response=await fetch(avenCloud.url+path,{method,headers,body:JSON.stringify(body),cache:'no-store',signal:AbortSignal.timeout(15000)})
  if(current!==avenSession)throw Error()
  if(response.status===429)fail('Слишком много запросов. Подожди перед повтором.','Too many requests. Wait before trying again.')
  if(response.status===401&&path.startsWith('/rest/')){
   avenSession=null;panel()
   fail('Сессия закончилась. Войди заново.','Session expired. Sign in again.')
  }
  if(!response.ok&&path==='/auth/v1/verify')fail('Проверь код или запроси новый.','Check the code or request a new one.')
  if(!response.ok)throw Error()
  const text=await response.text()
  if(text)return JSON.parse(text)
 }
 const route='/rest/v1/aven_vault'
 function panel(){
  while(account.children.length>1)account.lastChild.remove()
  if(!avenSession){
   add('p',t('Закрытый тест для команды Dvizh Labs. Открой ссылку из письма в этом же браузере. После перезагрузки потребуется войти снова.','Dvizh Labs team preview. Open the email link in this browser. Reloading signs you out.'),account)
   const email=field(account,'Email','email')
   email.required=true;email.autocomplete='email'
   act(account,t('Получить ссылку','Send sign-in link'),async()=>{
    if(!email.reportValidity())return
    const verifier=base64url(crypto.getRandomValues(new Uint8Array(48)))
    const challenge=base64url(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))))
    const previous=localStorage.getItem(loginKey)
    localStorage.setItem(loginKey,JSON.stringify({verifier,at:Date.now()}))
    try{
     await request('/auth/v1/otp','POST',{email:email.value.trim(),create_user:true,data:{aven_lang:document.documentElement.lang==='en'?'en':'ru'},code_challenge:challenge,code_challenge_method:'s256'})
    }catch(err){
     if(localStorage.getItem(loginKey)?.includes(verifier)){
      if(previous)localStorage.setItem(loginKey,previous)
      else localStorage.removeItem(loginKey)
     }
     throw err
    }
    note.textContent=t('Проверь почту. Используй последнюю ссылку.','Check your inbox. Use the latest link.')
   });return
  }
  add('p',avenSession.user.email,account)
  act(account,t('Выйти','Sign out'),async()=>{try{await request('/auth/v1/logout?scope=local','POST')}finally{avenSession=null;panel()}})
  const profile=add('details','',account)
  add('summary',t('Профиль и бета-доступ','Profile and beta access'),profile)
  const nick=field(profile,t('Имя','Name'))
  nick.maxLength=40
  const access=add('p','',profile)
  const session=avenSession
  const loadProfile=async()=>{
   const [names,products]=await Promise.all([request('/rest/v1/aven_profiles?select=display_name'),request('/rest/v1/aven_beta?select=product')])
   if(session!==avenSession)return
   if(!nick.value)nick.value=names[0]?.display_name||''
   access.textContent='Beta · '+(products.map(r=>r.product).join(', ')||t('нет приглашений','no invitations'))
  }
  profile.ontoggle=()=>{if(profile.open)loadProfile().catch(e=>note.textContent=e.hint||t('Профиль недоступен','Profile unavailable'))}
  act(profile,t('Сохранить имя','Save name'),async()=>{
   if(!nick.value.trim())return nick.focus()
   await request('/rest/v1/aven_profiles?on_conflict=owner','POST',{owner:session.user.id,display_name:nick.value.trim()})
   note.textContent=t('Имя сохранено','Name saved')
  })
  const feedback=add('details','',account)
  add('summary',t('Оставить отзыв','Leave feedback'),feedback)
  const product=add('select','',feedback)
  product.setAttribute('aria-label',t('Продукт','Product'))
  for(const item of ['Web','Pulse','Glide'])add('option',item,product)
  const msg=field(feedback,t('Твой отзыв','Your feedback'))
  msg.maxLength=2000
  act(feedback,t('Отправить','Send'),async()=>{
   if(!msg.value.trim())return msg.focus()
   await request('/rest/v1/aven_feedback','POST',{product:product.value,message:msg.value.trim()})
   msg.value='';note.textContent=t('Спасибо за отзыв!','Thanks for your feedback!')
  })
  add('p',t('Загрузка заменяет прошлую копию. В JSON могут быть адреса сайтов. Скачанный файл импортируй в настройках расширения.','Uploads replace the previous copy. JSON may include site addresses. Import the downloaded file in extension settings.'),account)
  const file=field(account,'JSON','file');file.accept='.json'
  const save=async(app,payload)=>{
   if(!confirm(t('Заменить личную копию в облаке? ','Replace your private cloud copy? ')+app))return
   await request(route+'?on_conflict=owner,app','POST',{owner:avenSession.user.id,app,payload})
   note.textContent=t('Сохранено','Saved')
  }
  act(account,t('Загрузить JSON','Upload JSON'),async()=>{
   const f=file.files[0];if(!f||f.size>1000000)throw Error()
   const v=JSON.parse(await f.text())
   if(v.schema!==1||!(v.app==='Pulse'&&v.prefs&&v.personal||v.app==='Glide'&&v.data?.sites))throw Error()
   await save(v.app,v)
  })
  act(account,t('Загрузить мои пресеты','Upload my presets'),()=>save('Presets',saved))
  for(const app of ['Pulse','Glide','Presets']){
   const path=route+'?app=eq.'+app
   act(account,'↓ '+app,async()=>{
    const rows=await request(path)
    if(!rows.length)fail('Для '+app+' пока нет копии.','No backup for '+app+' yet.')
    const {payload}=rows[0]
    if(app==='Presets'){
     if(!Array.isArray(payload)||!payload.every(row=>Array.isArray(row)&&typeof row[0]==='string'&&/^P49-[\w-]{34}$/.test(row[1])))throw Error()
     if(confirm(t('Заменить местные пресеты?','Replace local presets?'))){localStorage.setItem('aven.codes',JSON.stringify(payload));saved.splice(0,saved.length,...payload);draw()}
     return
    }
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(payload)],{type:'application/json'}));a.download=app+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
   })
   act(account,'× '+app,async()=>{if(confirm(t('Удалить из облака? ','Delete from cloud? ')+app)){await request(path,'DELETE');note.textContent=t('Удалено','Deleted')}})
  }
 }
 panel()
 if(loginCode||loginFailed){
  const code=loginCode
  loginCode=null;loginFailed=false
  account.open=true
  account.scrollIntoView({block:'center'})
  const finish=async()=>{
   const pending=JSON.parse(localStorage.getItem(loginKey)||'null')
   if(!code||!pending?.verifier||Date.now()-pending.at>3600000)throw Error()
   const session=await request('/auth/v1/token?grant_type=pkce','POST',{auth_code:code,code_verifier:pending.verifier})
   if(!session?.access_token||!session.user?.id)throw Error()
   localStorage.removeItem(loginKey)
   avenSession=session;panel()
   note.textContent=t('Вход выполнен','Signed in')
  }
  finish().catch(()=>note.textContent=t('Ссылка недействительна. Запроси новую и открой в этом же браузере.','Invalid link. Request a new one and open it in this browser.'))
 }
}

function betaLink(){
 const button=(mode,ru,en)=>'<button data-shared="beta" data-mode="'+mode+'">'+t(ru,en)+'</button>'
 return '<section id="betaLink" class="link-tools"><h3>Mini Pulse · Beta</h3>'+
 '<p data-link-info></p><div class="actions"><button class="primary" data-pair="beta">'+t('Связать Pulse и Glide','Connect Pulse and Glide')+'</button>'+
 '<button data-mini="mirror-on" hidden>'+t('Синхронизировать тему','Sync theme')+'</button>'+
 '<button data-mini="mirror-off" hidden>'+t('Отключить синхронизацию','Stop theme sync')+'</button>'+
 '<button data-mini="disconnect" hidden>'+t('Разъединить','Disconnect')+'</button></div>'+
 '<details><summary>'+t('Общие профили и тема','Shared profiles and theme')+'</summary>'+
 '<p>'+t('Игра включает Pure+ и приглушает Pulse. Кино выбирает Cinema и возвращает прежнее приглушение. Настройки сайта имеют приоритет.','Game selects Pure+ and lowers Pulse volume. Cinema selects Cinema and restores previous ducking. Site settings take priority.')+'</p>'+
 '<div class="actions">'+button('play','Игра','Game')+button('watch','Кино','Cinema')+button('eco','Экономия','Eco')+button('normal','Обычный','Normal')+'</div>'+
 '<div class="actions">'+button('auto','Системная','System')+button('dark','Тёмная','Dark')+button('light','Светлая','Light')+'</div></details><small role="status"></small></section>'
}
function refreshLink(){
 const section=document.querySelector('#betaLink')
 if(!section)return
 const states=ids.map(id=>document.documentElement.getAttribute('data-mini-'+id))
 const paired=states.every(s=>s==='on'||s==='sync'),sync=states.every(s=>s==='sync')
 section.querySelector('[data-pair]').hidden=paired
 section.querySelector('[data-mini="mirror-on"]').hidden=!paired||sync
 section.querySelector('[data-mini="mirror-off"]').hidden=!sync
 section.querySelector('[data-mini="disconnect"]').hidden=!paired
 section.querySelector('[data-link-info]').textContent=!paired?t('Свяжи расширения в этом браузере без ввода ID.','Pair in this browser without entering IDs.'):sync?t('Связано · тема синхронизируется в обе стороны.','Connected · two-way theme sync is on.'):t('Связано. Включи Pulse на вкладке с видео. При включении синхронизации сначала применится тема Glide.','Connected. Start Pulse on the video tab. Theme sync starts with the Glide theme.')
}
new MutationObserver(refreshLink).observe(document.documentElement,{attributes:true,attributeFilter:['data-mini-pulse','data-mini-glide']})
