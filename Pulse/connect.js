chrome.storage.local.get('avenPeer').then(({avenPeer})=>{
 const ru=document.documentElement.lang!=='en'
 const peer=chrome.runtime.getManifest().name.startsWith('Pulse')?'Glide':'Pulse'
 const a=document.createElement('a')
 a.href='https://aven-extensions.ribbedchaff33.chatgpt.site/#updates'
 a.target='_blank';a.rel='noopener'
 a.style.cssText='display:block;padding:20px;text-align:center;color:inherit;font:14px system-ui'
 a.textContent='Aven Connect · '+(avenPeer?(ru?'Последняя встреча: ':'Last seen: ')+peer+' '+avenPeer.version+' · '+new Date(avenPeer.seen).toLocaleDateString():(ru?'Проверить связь':'Check connection'))
 document.body.append(a)
})
