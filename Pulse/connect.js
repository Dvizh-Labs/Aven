chrome.storage.local.get('avenPeer').then(({avenPeer})=>{
 const ru=document.documentElement.lang!=='en'
 const peer=chrome.runtime.getManifest().name.startsWith('Pulse')?'Glide':'Pulse'
 const a=document.createElement('a')
 a.href='https://dvizh-labs.github.io/Aven/#hub'
 a.target='_blank';a.rel='noopener'
 a.style.cssText='display:block;padding:20px;text-align:center;color:inherit;font:14px system-ui'
 a.textContent='Aven Connect · '+(avenPeer?(ru?'Последняя встреча: ':'Last seen: ')+peer+' '+avenPeer.version+' · '+new Date(avenPeer.seen).toLocaleDateString():(ru?'Проверить связь':'Check connection'))
 document.body.append(a)
})

;(async()=>{
 const {pairedId='',prefs,language}=await chrome.storage.local.get(['pairedId','prefs','language'])
 const ru=(language==='auto'?navigator.language:language||prefs?.lang||'ru').startsWith('ru')
 const peer=chrome.runtime.getManifest().name.startsWith('Pulse')?'Glide':'Pulse'
 const box=document.createElement('details')
 box.style.cssText='max-width:560px;margin:14px auto 36px;padding:18px;border-radius:18px;background:#8881;font:14px/1.55 system-ui;overflow-wrap:anywhere'
 const add=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;box.append(el);return el}
 add('summary','Mini Pulse · '+(ru?'Связать расширения':'Pair extensions')).style.cursor='pointer'
 add('p',ru?'Вставь ID второго расширения здесь и повтори в его настройках. Убери ID для отключения. Glide сможет менять громкость вкладки, где уже запущен Pulse.':'Enter the other extension ID here and repeat in its settings. Clear to disconnect. Glide can adjust the tab already using Pulse.')
 const hub=add('a',ru?'Связать через Aven Hub ↗':'Pair via Aven Hub ↗')
 hub.href='https://dvizh-labs.github.io/Aven/#hub';hub.target='_blank';hub.rel='noopener';hub.style.cssText='display:block;margin:6px 0 14px;color:inherit'
 add('code',chrome.runtime.id).style.userSelect='all'
 add('p',peer+' ID')
 const input=add('input','');input.value=pairedId;input.maxLength=32;input.style.cssText='display:block;width:100%;box-sizing:border-box;padding:10px;border-radius:9px;border:1px solid #8886;font:13px monospace;margin:6px 0 12px'
 input.setAttribute('aria-label',peer+' ID')
 const save=add('button',ru?'Сохранить':'Save'),status=add('span','')
 save.onclick=async()=>{
  const id=input.value.trim()
  if(id&&(!/^[a-p]{32}$/.test(id)||id===chrome.runtime.id)){status.textContent=' × ID';return}
  await chrome.storage.local.set({pairedId:id})
  status.textContent=' ✓'
 }
 document.body.append(box)
})()
;(async()=>{
 if(!chrome.storage.sync)return
 const {avenSync,avenSyncError}=await chrome.storage.local.get(['avenSync','avenSyncError'])
 const ru=document.documentElement.lang!=='en'
 const label=document.createElement('label'),input=document.createElement('input')
 input.type='checkbox';input.checked=!!avenSync
 label.style.cssText='display:block;max-width:540px;margin:16px auto;padding:16px;font:14px/1.55 system-ui'
 label.append(input,ru?' Синхронизировать оформление и основные настройки через Chrome. При включении загрузятся сохранённые параметры. Нужны один профиль с синхронизацией и одинаковый ID расширения.':' Sync appearance and basic preferences via Chrome. Enabling loads saved values. Requires Chrome sync and matching extension IDs.')
 const status=document.createElement('span')
 const update=error=>status.textContent=error?(ru?' Ошибка синхронизации.':' Sync failed.'):''
 update(avenSyncError);label.append(status)
 chrome.storage.onChanged.addListener((c,a)=>{if(a==='local'&&c.avenSyncError)update(c.avenSyncError.newValue)})
 input.onchange=()=>chrome.storage.local.set({avenSync:input.checked})
 document.body.append(label)
})()
