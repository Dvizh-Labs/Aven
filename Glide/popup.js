const $=s=>document.querySelector(s)
async function init(){
 const [tab]=await chrome.tabs.query({active:true,currentWindow:true})
 const cfg=await chrome.storage.local.get(defaults),t=translate(cfg)
 document.documentElement.style.colorScheme=cfg.theme==='auto'?'light dark':cfg.theme
 const url=new URL(tab.url||'about:blank'),key=url.hostname
 const origin=url.protocol+'//'+key+'/*'
 const valid=/^https?:$/.test(url.protocol)
 $('#keys').textContent=t('Настройки','Settings')
 $('#keys').onclick=()=>chrome.runtime.openOptionsPage()
 $('#go').textContent=t('Открыть / вернуть','Open / return')+'   ·   Alt + G'
 $('#heading').textContent=t('Вкладки с видео','Video tabs')
 $('#hint').textContent=t('Видны текущая вкладка и разрешённые сайты. Выбор вкладки переключит фокус на неё.','Current tab and allowed sites only. Selecting a tab brings it into focus.')
 $('#aven').onclick=()=>chrome.tabs.create({url:'https://aven-extensions.ribbedchaff33.chatgpt.site/#updates'})
 async function run(id,native=false){
  try{
   if(id!==tab.id){await chrome.runtime.sendMessage({op:'switch',id});return}
   const page=await chrome.tabs.get(id)
   const settings=await configFor(new URL(page.url).hostname)
   const [r]=await chrome.scripting.executeScript({target:{tabId:id},func:glidePlayer,args:[native,settings]})
   if(r?.result)$('#msg').textContent=r.result
   else window.close()
  }catch{$('#msg').textContent=t('Открой страницу с видео','Open a video page')}
 }
 $('#go').onclick=()=>run(tab.id)
 $('#native').onclick=()=>run(tab.id,true)
 if(valid&&!key.endsWith('chatgpt.site')&&key!=='dvizh-labs.github.io'){
  const el=$('#site')
  const {sites={}}=await chrome.storage.local.get('sites')
  const local=sites[key]||{}
  const row=(title,input)=>{
   const label=document.createElement('label');label.append(title,input);el.append(label)
  }
  const allow=document.createElement('input');allow.type='checkbox'
  allow.checked=await chrome.permissions.contains({origins:[origin]})
  row(t('Кнопка на видео','Video button'),allow)
  allow.onchange=async()=>{
   try{
    if(allow.checked){
     allow.checked=await chrome.permissions.request({origins:[origin]})
     if(allow.checked)await chrome.scripting.executeScript({target:{tabId:tab.id},files:['prefs.js','player.js','overlay.js']})
    }else await chrome.permissions.remove({origins:[origin]})
    $('#msg').textContent=t('Обнови вкладку с видео','Refresh the video tab')
   }catch{$('#msg').textContent=t('Проверь разрешения сайта','Check site permissions')}
  }
  const note=document.createElement('p')
  note.textContent=t('¹ Включи кнопку на видео и обнови вкладку. Запуск определяет браузер.','¹ Enable the video button and refresh the tab. Browser decides when to launch.')
  el.append(note)
  const host=document.createElement('p');host.textContent=key;el.prepend(host)
  for(const [k,label,options] of [['autoPiP',t('Авто-PiP¹','Auto PiP¹'),[[true,t('Вкл','On')],[false,t('Выкл','Off')]]],['profile',t('Изображение','Picture'),[['normal',t('Стандарт','Standard')],['cinema',t('Кино','Cinema')],['game',t('Игра','Game')]]],['gaming',t('Игровой режим','Game mode'),[[true,t('Вкл','On')],[false,t('Выкл','Off')]]],['width',t('Ширина','Width'),[320,400,480,560,640,800].map(n=>[n,n+' px'])],['step',t('Шаг','Seek'),[5,10,15,30].map(n=>[n,n+' s'])]]){
   const input=document.createElement('select')
   input.add(new Option(t('Как в настройках','Default'),''))
   for(const [value,text] of options)input.add(new Option(text,String(value)))
   input.value=String(local[k]??'')
   input.onchange=async()=>{
    if(!input.value)delete local[k];else local[k]=k==='profile'?input.value:JSON.parse(input.value)
    if(Object.keys(local).length)sites[key]=local;else delete sites[key]
    await chrome.storage.local.set({sites})
   }
   row(label,input)
  }
 }
 for(const page of await chrome.tabs.query({currentWindow:true})){
  if(page.id!==tab.id&&(!page.url||!/^https?:/.test(page.url)))continue
  try{
   const [r]=await chrome.scripting.executeScript({target:{tabId:page.id},func:()=>!!globalThis.glideSession||[...document.querySelectorAll('video')].some(v=>v.videoWidth&&!v.ended)})
   if(!r.result)continue
   const b=document.createElement('button');b.textContent=(page.active?'● ':'▷ ')+page.title;b.onclick=()=>run(page.id);$('#tabs').append(b)
  }catch{}
 }
 if(!$('#tabs').children.length)$('#tabs').textContent=t('Запусти видео','Play a video')
}
init()
