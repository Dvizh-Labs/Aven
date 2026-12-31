function hubActions(){
 const root=document.documentElement
 return ['stable','beta'].map(channel=>{
  const suffix=channel==='beta'?'-beta':''
  if(!ids.every(id=>root.hasAttribute('data-bridge-'+id+suffix)))return ''
  const modes={game:t('Игра','Game'),eco:t('Экономия','Eco'),normal:t('Обычный','Normal'),auto:t('Система','System'),light:t('Светлая','Light'),dark:t('Тёмная','Dark')}
  return '<section class="link-tools"><div class="actions"><button class="primary" data-pair="'+channel+'">'+t('Связать','Pair')+' Mini Pulse · '+(suffix?'Beta':'Stable')+'</button></div><details><summary>'+t('Общие настройки','Shared settings')+'</summary><p>'+t('Для активных вкладок Pulse и следующего окна Glide.','For active Pulse tabs and the next Glide window.')+'</p><div class="actions">'+Object.entries(modes).map(([mode,label])=>'<button data-shared="'+channel+'" data-mode="'+mode+'">'+label+'</button>').join('')+'</div></details><small role="status"></small></section>'
 }).join('')
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-pair],button[data-shared]')
 if(!b||!e.isTrusted)return
 const section=b.closest('.link-tools'),out=section.querySelector('small'),pair=b.dataset.pair
 const suffix=(pair||b.dataset.shared)==='beta'?'-beta':''
 out.textContent=t('Проверяю…','Checking…')
 const buttons=section.querySelectorAll('button')
 buttons.forEach(el=>el.disabled=true)
 setTimeout(()=>{
  const ok=ids.every(id=>document.documentElement.getAttribute((pair?'data-linked-':'data-mode-')+id+suffix)===(pair?'yes':b.dataset.mode))
  out.textContent=ok?(pair?t('Связано. Включи звук в Pulse и открой ••• в Glide.','Paired. Activate Pulse and open ••• in Glide.'):t('Применено','Applied')):t('Нет ответа от обоих расширений. Обнови страницу и повтори.','Both extensions must respond. Refresh and retry.')
  buttons.forEach(el=>el.disabled=false)
 },1800)
})
// Only a public project URL and publishable key belong here.
const avenCloud=null
let avenSession
function mountLibrary(box){
 const add=(tag,text,parent=box)=>{const el=document.createElement(tag);el.textContent=text;parent.append(el);return el}
 const field=(parent,hint,type='text')=>{
  const el=add('input','',parent);el.type=type;el.placeholder=hint;el.setAttribute('aria-label',hint);return el
 }
 const note=add('small','');note.role='status'
 const act=(parent,text,fn)=>{
  const b=add('button',text,parent)
  b.onclick=async()=>{b.disabled=true;note.textContent=''
   try{await fn()}catch{note.textContent=t('Не удалось выполнить. Проверь данные и подключение.','Check your input and connection.')}finally{b.disabled=false}}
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
 const account=add('details','')
 add('summary','Aven ID',account)
 async function request(path,method='GET',body){
  const key=avenCloud.key,headers={apikey:key,'Content-Type':'application/json'}
  if(method==='POST'&&path.startsWith('/rest/'))headers.Prefer='resolution=merge-duplicates'
  if(avenSession)headers.Authorization='Bearer '+avenSession.access_token
  const response=await fetch(avenCloud.url+path,{method,headers,body:JSON.stringify(body),cache:'no-store'})
  if(!response.ok)throw Error()
  const text=await response.text()
  if(text)return JSON.parse(text)
 }
 const route='/rest/v1/aven_vault'
 function panel(){
  while(account.children.length>1)account.lastChild.remove()
  if(!avenSession){
   const email=field(account,'Email','email'),pin=field(account,t('Код из письма','Email code'))
   act(account,t('Получить код','Email code'),async()=>{
    await request('/auth/v1/otp','POST',{email:email.value.trim(),create_user:true})
    note.textContent=t('Проверь почту','Check your inbox')
   })
   act(account,t('Войти','Sign in'),async()=>{
    avenSession=await request('/auth/v1/verify','POST',{type:'email',email:email.value.trim(),token:pin.value.trim()})
    panel()
   });return
  }
  add('p',avenSession.user.email,account)
  act(account,t('Выйти','Sign out'),async()=>{try{await request('/auth/v1/logout','POST')}finally{avenSession=null;panel()}})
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
    const [{payload}]=await request(path)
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
}
