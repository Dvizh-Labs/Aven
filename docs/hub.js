function hubActions(){
 const root=document.documentElement
 return ['stable','beta'].map(channel=>{
  const suffix=channel==='beta'?'-beta':''
  if(!ids.every(id=>root.hasAttribute('data-bridge-'+id+suffix)))return ''
  if(suffix&&ids.every(id=>root.hasAttribute('data-plus-'+id)))return betaLink('beta')
  if(!suffix&&ids.every(id=>root.hasAttribute('data-main-plus-'+id)))return betaLink('stable')
  const modes={game:t('Игра','Game'),eco:t('Экономия','Eco'),normal:t('Обычный','Normal'),auto:t('Система','System'),light:t('Светлая','Light'),dark:t('Тёмная','Dark')}
  return '<section class="link-tools"><div class="actions"><button class="primary" data-pair="'+channel+'">'+t('Связать','Pair')+' Mini Pulse · '+(suffix?'Beta':'Stable')+'</button></div><details><summary>'+t('Общие настройки','Shared settings')+'</summary><p>'+t('Для активных вкладок Pulse и следующего окна Glide.','For active Pulse tabs and the next Glide window.')+'</p><div class="actions">'+Object.entries(modes).map(([mode,label])=>'<button data-shared="'+channel+'" data-mode="'+mode+'">'+label+'</button>').join('')+'</div></details><small role="status"></small></section>'
 }).join('')
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-pair],button[data-shared],button[data-mini],button[data-main-mini]')
 if(!b||!e.isTrusted)return
 const section=b.closest('.link-tools'),out=section.querySelector('small'),pair=b.dataset.pair
 const suffix=b.dataset.mini||(pair||b.dataset.shared)==='beta'?'-beta':''
 out.textContent=t('Проверяю…','Checking…')
 const buttons=section.querySelectorAll('button')
 buttons.forEach(el=>el.disabled=true)
 setTimeout(()=>{
  if(b.dataset.mini||b.dataset.mainMini){
   const ok=ids.every(id=>document.documentElement.getAttribute((b.dataset.mainMini?'data-main-result-':'data-result-')+id)==='yes')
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
  if(path.startsWith('/rest/v1/aven_vault')&&method!=='GET')headers.Prefer='return=representation'
  else if(method==='POST'&&path.startsWith('/rest/'))headers.Prefer='resolution=merge-duplicates'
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
  if(response.status===409)fail('Копия уже изменилась. Обнови список.','Backup changed. Refresh the list.')
  if(!response.ok)throw Error()
  const text=await response.text()
  if(current!==avenSession)throw Error()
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
  account.open=true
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
  add('p',t('Настройки загружаются только по твоей команде. В JSON могут быть домены сайтов. Хранятся текущая и до трёх прошлых версий каждого набора.','Uploads are manual. JSON may include site domains. Each backup retains up to three previous versions.'),account)
  const file=field(account,'JSON','file');file.accept='.json'
  const history=add('div','',account)
  history.className='cloudHistory'
  const apps=['Pulse','Glide','Presets']
  const path=app=>route+'?app=eq.'+app
  const object=x=>x&&typeof x==='object'&&!Array.isArray(x)
  function validate(app,v){
   if(app==='Presets'){
    if(Array.isArray(v)&&v.length<=1000&&v.every(r=>Array.isArray(r)&&r.length===2&&typeof r[0]==='string'&&r[0].length<=26&&/^P49-[\w-]{34}$/.test(r[1])))return
   }else if(v?.app===app&&v.schema===1&&(app==='Pulse'?object(v.prefs)&&object(v.personal):app==='Glide'&&object(v.data?.sites)))return
   fail('Ожидается экспорт настроек Pulse или Glide.','Expected a Pulse or Glide settings export.')
  }
  const conflict=()=>fail('Копия изменилась. Обнови список и проверь версию.','Backup changed. Refresh the list and check the version.')
  const when=r=>'v'+r.revision+(r.saved_at?' · '+new Date(r.saved_at).toLocaleString(document.documentElement.lang||'ru'):'')
  async function save(app,payload,expected){
   validate(app,payload)
   const rows=await request(path(app)+'&select=revision,saved_at')
   const current=rows[0]
   if(expected!==undefined&&expected!==current?.revision)conflict()
   if(!confirm(app+' · '+(current?when(current):t('Первая копия','First backup'))+'\n'+t('Сохранить в облаке? Останутся три предыдущие версии.','Save to cloud? Up to three earlier versions will remain.')))return
   const written=current?await request(path(app)+'&revision=eq.'+current.revision+'&select=revision','PATCH',{payload}):await request(route+'?select=revision','POST',{owner:session.user.id,app,payload})
   if(!written?.length)conflict()
   history.replaceChildren()
   note.textContent=t('Сохранено','Saved')+' · '+app+' v'+written[0].revision
  }
  function download(app,r){
   validate(app,r.payload)
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([JSON.stringify(r.payload)],{type:'application/json'}))
   a.download=app+'-v'+r.revision+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
  }
  act(account,t('Загрузить JSON','Upload JSON'),async()=>{
   const f=file.files[0];if(!f||f.size>1000000)fail('Выбери JSON до 1 МБ.','Select JSON up to 1 MB.')
   const v=JSON.parse(await f.text())
   if(!['Glide','Pulse'].includes(v?.app))throw Error()
   await save(v.app,v)
  })
  act(account,t('Загрузить мои пресеты','Upload my presets'),()=>save('Presets',saved.slice()))
  act(account,t('История копий','Backup history'),async()=>{
   const rows=await request(route+'?select=app,revision,payload,saved_at,history')
   history.replaceChildren()
   if(!rows.length)add('p',t('Копий пока нет','No backups yet'),history)
   for(const row of rows){
    if(!apps.includes(row.app))continue
    const details=add('details','',history)
    add('summary',row.app+' · '+when(row),details)
    for(const r of [row,...row.history]){
     const block=add('div','',details);block.className='actions'
     add('small',when(r),block)
     act(block,t('Скачать','Download'),()=>download(row.app,r))
     if(r!==row)act(block,t('Сделать текущей','Restore version'),()=>save(row.app,r.payload,row.revision))
    }
   }
  })
  account.append(history)
  for(const app of apps){
   act(account,'↓ '+app,async()=>{
    const rows=await request(path(app)+'&select=payload,revision')
    if(!rows.length)fail('Для '+app+' пока нет копии.','No backup for '+app+' yet.')
    const {payload}=rows[0];validate(app,payload)
    if(app==='Presets'){
     if(confirm(t('Заменить местные пресеты?','Replace local presets?'))){localStorage.setItem('aven.codes',JSON.stringify(payload));saved.splice(0,saved.length,...payload);draw()}
    }else download(app,rows[0])
   })
   act(account,'× '+app,async()=>{
    const [r]=await request(path(app)+'&select=revision,saved_at')
    if(!r||!confirm(app+' · '+when(r)+' · '+t('Удалить все версии из облака?','Delete all cloud versions?')))return
    const result=await request(path(app)+'&revision=eq.'+r.revision+'&select=revision','DELETE')
    if(!result?.length)conflict()
    history.replaceChildren();note.textContent=t('Удалено','Deleted')
   })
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

function betaLink(channel){
 const main=channel==='stable'
 const button=(mode,ru,en)=>'<button data-shared="beta" data-mode="'+mode+'">'+t(ru,en)+'</button>'
 const html='<section id="betaLink" class="link-tools"><h3>Mini Pulse · Beta</h3>'+
 '<p data-link-info></p><div class="actions"><button class="primary" data-pair="beta">'+t('Связать Pulse и Glide','Connect Pulse and Glide')+'</button>'+
 '<button data-mini="mirror-on" hidden>'+t('Синхронизировать тему','Sync theme')+'</button>'+
 '<button data-mini="mirror-off" hidden>'+t('Отключить синхронизацию','Stop theme sync')+'</button>'+
 '<button data-mini="disconnect" hidden>'+t('Разъединить','Disconnect')+'</button></div>'+
 '<details><summary>'+t('Общие профили и тема','Shared profiles and theme')+'</summary>'+
 '<p>'+t('Игра включает Pure+ и приглушает Pulse. Кино выбирает Cinema и возвращает прежнее приглушение. Настройки сайта имеют приоритет.','Game selects Pure+ and lowers Pulse volume. Cinema selects Cinema and restores previous ducking. Site settings take priority.')+'</p>'+
 '<div class="actions">'+button('play','Игра','Game')+button('watch','Кино','Cinema')+button('eco','Экономия','Eco')+button('normal','Обычный','Normal')+'</div>'+
 '<div class="actions">'+button('auto','Системная','System')+button('dark','Тёмная','Dark')+button('light','Светлая','Light')+'</div></details><small role="status"></small></section>'
 return main?html.replaceAll('betaLink','mainLink').replaceAll('="beta"','="stable"').replaceAll('data-mini=','data-main-mini=').replace('· Beta','· Stable'):html
}
function refreshLink(){
 for(const main of [false,true])refreshChannel(main)
}
function refreshChannel(main){
 const section=document.querySelector(main?'#mainLink':'#betaLink')
 const mini=main?'data-main-mini':'data-mini'
 if(!section)return
 const states=ids.map(id=>document.documentElement.getAttribute((main?'data-main-mini-':'data-mini-')+id))
 const paired=states.every(s=>s==='on'||s==='sync'),sync=states.every(s=>s==='sync')
 section.querySelector('[data-pair]').hidden=paired
 section.querySelector('['+mini+'="mirror-on"]').hidden=!paired||sync
 section.querySelector('['+mini+'="mirror-off"]').hidden=!sync
 section.querySelector('['+mini+'="disconnect"]').hidden=!paired
 section.querySelector('[data-link-info]').textContent=!paired?t('Свяжи расширения в этом браузере без ввода ID.','Pair in this browser without entering IDs.'):sync?t('Связано · тема синхронизируется в обе стороны.','Connected · two-way theme sync is on.'):t('Связано. Включи Pulse на вкладке с видео. При включении синхронизации сначала применится тема Glide.','Connected. Start Pulse on the video tab. Theme sync starts with the Glide theme.')
}
new MutationObserver(refreshLink).observe(document.documentElement,{attributes:true,attributeFilter:['data-mini-pulse','data-mini-glide','data-main-mini-pulse','data-main-mini-glide']})
