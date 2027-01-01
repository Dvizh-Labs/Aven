const $=s=>document.querySelector(s),root=document.documentElement
const paths={
 play:'M6 4L20 12L6 20Z',pause:'M6 5H10V19H6ZM14 5H18V19H14Z',
 rewind:'M5 6a9 9 0 1 1-1 11M5 2v5h5',forward:'M19 6a9 9 0 1 0 1 11M19 2v5h-5',
 sun:'M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6 6M18 18L19 19M5 19L6 18M18 6L19 5M17 12a5 5 0 1 1-10 0a5 5 0 1 1 10 0',
 update:'M4 10a8 8 0 1 1 1 6M4 4V10H10M12 8V12L15 14',
 gear:'M10 2h4l.7 2.4 2.2 1.2 2.5-.5 2 3.5-1.8 2v2.8l1.8 2-2 3.5-2.5-.5-2.2 1.2L14 22h-4l-.7-2.4-2.2-1.2-2.5.5-2-3.5 1.8-2v-2.8l-1.8-2 2-3.5 2.5.5 2.2-1.2z M15.5 12a3.5 3.5 0 1 1-7 0a3.5 3.5 0 1 1 7 0',
 pip:'M6 18H4Q2 18 2 16V6Q2 4 4 4H19Q21 4 21 6V9M10 12H22V20H10ZM6 8L9 11M6 11H9V8',
 game:'M8 6H16Q20 6 21 13L22 17Q22 22 17 17L15 15H9L7 17Q2 22 2 17L3 13Q4 6 8 6ZM6 11H10M8 9V13M15 12h.1M18 10h.1',
 auto:'M3 10a9 9 0 1 1 1 7M3 4V10H9M10 9V15L15 12Z',
 sliders:'M3 7H7M11 7H21M3 17H13M17 17H21M7 5H11V9H7ZM13 15H17V19H13Z',
 back:'M15 5L8 12L15 19',right:'M9 5L16 12L9 19',tick:'M5 13L10 18L20 6',video:'M3 5H21V19H3ZM10 9L15 12L10 15Z'
}
function icon(key){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('width',19);svg.setAttribute('height',19)
 const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',paths[key]);svg.append(path);return svg
}
async function inspectVideo(action,value){
 if(action==='pulse'){
  if(chrome.extension?.inIncognitoContext)return
  const {pairedId}=await chrome.storage.local.get('pairedId')
  if(!pairedId)return
  const message={op:'miniPulse'}
  if(value)Object.assign(message,value)
  return chrome.runtime.sendMessage(pairedId,message).catch(()=>null)
 }
 const pip=!!globalThis.glideSession&&!globalThis.glideSession.closed
 const v=pip?globalThis.glideSession.document.querySelector('video'):globalThis.glidePure?.v||document.pictureInPictureElement||[...document.querySelectorAll('video')].filter(v=>v.videoWidth&&!v.ended).sort((a,b)=>a.paused-b.paused||b.videoWidth-a.videoWidth)[0]
 if(!v)return
 const stream=!Number.isFinite(v.duration)||!!document.querySelector('.html5-video-player.ytp-live,.ytp-live.ytp-live-active,[data-a-target="player-overlay-live-indicator"]')
 const end=stream&&v.seekable.length?v.seekable.end(v.seekable.length-1):0
 if(action==='live'&&end>0){v.currentTime=Math.max(v.seekable.start(v.seekable.length-1),end-.4);await v.play()}
 let img
 if(action==='toggle')v.paused?await v.play():v.pause()
 if(!stream&&Number.isFinite(value)){
  if(action==='jump')v.currentTime=Math.max(0,Math.min(v.duration,v.currentTime+value))
  if(action==='seek')v.currentTime=Math.max(0,Math.min(v.duration,v.duration*value))
 }
 if(action==='preview')try{
  if(v.mediaKeys)throw Error('Protected video')
  const c=document.createElement('canvas');c.width=156;c.height=Math.max(1,Math.min(220,Math.round(156*v.videoHeight/v.videoWidth)))
  c.getContext('2d').drawImage(v,0,0,c.width,c.height);img=c.toDataURL('image/jpeg',.75)
 }catch{}
 if(!img&&action==='preview'){
  const art=v.poster||document.querySelector('meta[property="og:image"]')?.content
  if(art)try{
   const u=new URL(art,location.href)
   if(u.origin===location.origin&&u.protocol==='https:')img=u.href
  }catch{}
 }
 const pure=!!(globalThis.glidePure||document.pictureInPictureElement)
 return {pip:pip||pure,pure,img,paused:v.paused,time:v.currentTime,duration:stream?0:v.duration,stream,lag:end?Math.max(0,end-v.currentTime):null}
}
async function init(){
 const ext=chrome
 const [tab]=await ext.tabs.query({active:true,currentWindow:true})
 const url=new URL(tab.url||'about:blank'),host=url.hostname,origin=url.protocol+'//'+host+'/*'
 const valid=/^https?:$/.test(url.protocol)
 const cfg=await ext.storage.local.get({...defaults,sites:{},pairedId:'',skin:'cinema'})
 const t=translate(cfg),local=cfg.sites[host]||{},msg=$('#msg')
 const canGrant=valid&&!host.endsWith('chatgpt.site')&&host!=='dvizh-labs.github.io'
 let allowed=canGrant&&await ext.permissions.contains({origins:[origin]})
 root.toggleAttribute('data-light',cfg.theme==='light'||cfg.theme==='auto'&&matchMedia('(prefers-color-scheme: light)').matches)
 function render(){
  display()
  root.toggleAttribute('data-gaming',local.gaming??cfg.gaming)
  $('#quick').replaceChildren()
  if(valid)for(const [k,title,path] of [['gaming',t('Игровой режим','Game mode'),'game'],['autoPiP',t('Авто-PiP','Auto PiP'),'auto']]){
   toggle($('#quick'),title,local[k]??cfg[k],async on=>{
    if(k==='autoPiP'&&on&&!allowed){
     if(!canGrant){msg.textContent=t('Недоступно на этом сайте','Unavailable on this site');return}
     if(!await access(true))return
    }
    local[k]=on;await save();render()
   },path)
  }
 }
 async function access(on){
  try{
    if(on)allowed=await ext.permissions.request({origins:[origin]})
    else {await ext.permissions.remove({origins:[origin]});allowed=false}
   msg.textContent=allowed===on?t('Обнови вкладку с видео','Refresh the video tab'):t('Нужен доступ к сайту','Site access required')
   return allowed===on
  }catch{msg.textContent=t('Проверь разрешения сайта','Check site permissions');return false}
 }
 async function save(){
  if(Object.keys(local).length)cfg.sites[host]=local;else delete cfg.sites[host]
  await ext.storage.local.set({sites:cfg.sites})
 }
 const item=(parent,title,fn)=>{
  const b=document.createElement('button');b.className='item';b.onclick=fn
  const text=document.createElement('span');text.textContent=title;b.append(text);parent.append(b);return b
 }
 function toggle(parent,title,on,fn,path){
  const b=item(parent,title,()=>fn(!on));b.setAttribute('role','switch');b.setAttribute('aria-checked',!!on)
  if(path)b.prepend(icon(path))
  b.append(document.createElement('i'))
 }
 const list=$('#list')
 function front(){$('#front').hidden=false;$('#inner').hidden=true}
 function panel(title,back=front){
  $('#inner').hidden=false;$('#front').hidden=true;list.replaceChildren()
  $('#back').replaceChildren(icon('back'),title);$('#back').onclick=back
 }
 function site(){
  panel(host||'Glide')
  function field(key,title,choices){
   const value=key==='skin'?cfg.skin:local[key]??cfg[key]
   const b=item(list,title,()=>{
    panel(title,site)
    for(const [k,label] of choices){
     const opt=item(list,label,async()=>{
      if(key==='skin'){cfg.skin=k;await ext.storage.local.set({skin:k})}
      else{local[key]=k;if(key==='width')await ext.storage.local.remove('size:'+host);await save()}
      render();site()
     })
     if(k===value)opt.append(icon('tick'))
    }
   })
   const detail=document.createElement('small');detail.textContent=choices.find(x=>x[0]===value)?.[1]||value
   b.append(detail,icon('right'))
  }
  field('skin',t('Стиль Cinema','Cinema style'),[['classic','Classic'],['cinema','Cinema'],['floating','Floating']])
  if(!valid)return
  if(Object.hasOwn(local,'pure'))item(list,t('Использовать режим по умолчанию','Use default mode'),async()=>{delete local.pure;await save();render();front()})
  if(canGrant)toggle(list,t('Кнопка на видео','Video button'),allowed,async on=>{
   if(await access(on)){if(!on){local.autoPiP=false;await save()}render();site()}
  })
  field('profile',t('Изображение','Picture'),[['normal',t('Стандарт','Standard')],['cinema',t('Кино','Cinema')],['game',t('Игра','Game')]])
  toggle(list,t('Запоминать размер Cinema','Remember Cinema size'),local.rememberSize??cfg.rememberSize,async on=>{
   local.rememberSize=on
   if(!on)await ext.storage.local.remove('size:'+host)
   await save();site()
  })
  field('width',t('Ширина','Width'),[320,400,480,560,640,800].map(n=>[n,n+' px']))
  field('step',t('Перемотка','Seek'),[5,10,15,30].map(n=>[n,n+t(' с',' s')]))
  item(list,t('Сбросить для сайта','Reset this site'),async()=>{for(const k of Object.keys(local))delete local[k];await ext.storage.local.remove('size:'+host);await save();render();front()})
 }
 $('#keys').append(icon('gear'));$('#keys').ariaLabel=t('Все настройки','All settings')
 $('#keys').onclick=()=>ext.runtime.openOptionsPage()
 $('#site').append(icon('sliders'),t('Настройки сайта','Site settings'),icon('right'));$('#site').onclick=site
 $('#host').textContent=host||'Chrome'
 $('#name').textContent=tab.title||host
 const favicon=$('#favicon')
 if(tab.favIconUrl&&/^(https:|data:image)/.test(tab.favIconUrl)){
  favicon.referrerPolicy='no-referrer';favicon.onload=()=>favicon.hidden=false;favicon.src=tab.favIconUrl
 }
 function cover(img){
  if(!img)return
  const picture=new Image()
  picture.referrerPolicy='no-referrer';picture.alt=''
  picture.onload=()=>$('#thumb').replaceChildren(picture)
  picture.src=img
 }
 $('#thumb').append(icon('video'))
 document.documentElement.lang=t('ru','en')
 function tool(id,key,title){
  const b=$(id);b.title=title;b.setAttribute('aria-label',title);b.replaceChildren(icon(key))
 }
 tool('#aven','update','Aven Update')
 tool('#theme','sun',t('Сменить тему','Switch theme'))
 $('#theme').onclick=async()=>{
  cfg.theme=root.toggleAttribute('data-light')?'light':'dark'
  await ext.storage.local.set({theme:cfg.theme})
 }
 $('#aven').onclick=()=>ext.tabs.create({url:'https://dvizh-labs.github.io/Aven/#beta'})
 function paint(range){
  range.style.setProperty('--pct',100*(range.value-range.min)/(range.max-range.min)+'%')
 }
 for(const range of document.querySelectorAll('input[type=range]'))range.addEventListener('input',()=>paint(range))
 const videos=[]
 let current=null,step,reading=false
 const mode=()=>local.pure??cfg.pure
 const control=async(action,value=null)=>{
  const [r]=await ext.scripting.executeScript({target:{tabId:tab.id},func:inspectVideo,args:[action,value]})
  return r?.result
 }
 function display(){
  step=local.step??cfg.step
  for(const [id,pure] of [['#pure',true],['#cinema',false]]){
   $(id).setAttribute('aria-pressed',mode()===pure)
   $(id).title=pure?t('Окно Chrome без постоянной панели','Chrome video window'):t('Плеер с управлением Glide','Glide controls')
  }
  const active=current?.pip
  root.toggleAttribute('data-empty',!current)
  $('#active').hidden=!active
  $('#active').textContent=active?(current.pure?'Pure+':'Cinema'):''
  $('#live').hidden=!current?.stream
  if(current?.stream){
   const lag=Math.floor(current.lag||0)
   $('#live').textContent=lag>3?t('К эфиру · −','Go live · −')+lag+t(' с',' s'):'● LIVE'
   $('#live').disabled=current.lag==null||lag<4
  }
  $('#go').hidden=!current
  $('#modes').hidden=!current
  $('#mix').hidden=!current||!cfg.pairedId||!!tab.incognito
  $('#pure').disabled=$('#cinema').disabled=!valid||(!current&&videos.length>0)
  const switchMode=active&&current.pure!==mode()
  const label=!current?t('Выбрать видео','Select video'):switchMode?t('Переключить на ','Switch to ')+(mode()?'Pure+':'Cinema'):active?t('Вернуть во вкладку','Return to tab'):t('Открыть ','Open ')+(mode()?'Pure+':'Cinema')
  $('#go').replaceChildren(icon(active&&!switchMode?'back':'pip'),label)
  $('#go').disabled=!current&&!videos.length
  $('#transport').hidden=!current
  $('#empty').hidden=!!current
  $('#empty').textContent=videos.length?t('Видео в другой вкладке','Video in another tab'):t('Запусти видео на сайте','Start a video on the page')
  const finite=current?.duration>0
  $('#timeline').hidden=!finite
  if(!current)return
  tool('#play',current.paused?'play':'pause',current.paused?t('Пуск','Play'):t('Пауза','Pause'))
  for(const [id,key,sign] of [['#prev','rewind','−'],['#next','forward','+']]){
   tool(id,key,sign+step+t(' с',' s'))
   const n=document.createElement('span');n.textContent=step;$(id).append(n);$(id).hidden=!finite
  }
  if(finite){
   const format=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')
   $('#elapsed').textContent=format(current.time);$('#duration').textContent=format(current.duration)
   if(!$('#seek').matches(':active'))$('#seek').value=1000*current.time/current.duration
   paint($('#seek'))
  }
 }
 async function refresh(action='read',value){
  if(reading&&action==='read')return
  reading=true
  try{
   const state=await control(action,value)
   if(!state){if(current){current=null;display();$('#thumb').replaceChildren(icon('video'))}return}
   const changed=!current||current.paused!==state.paused||current.pip!==state.pip||current.pure!==state.pure||!!current.duration!==!!state.duration
   if(!current)control('preview').then(r=>cover(r?.img)).catch(()=>{})
   current=state
   if(changed||action!=='read'||state.stream)display()
   else if(state.duration&&!$('#seek').matches(':active')){
    $('#elapsed').textContent=Math.floor(state.time/60)+':'+String(Math.floor(state.time%60)).padStart(2,'0')
    $('#seek').value=1000*state.time/state.duration
    paint($('#seek'))
   }
  }catch{if(action!=='read')msg.textContent=t('Обнови вкладку с видео','Refresh the video tab')}
  finally{reading=false}
 }
 for(const [id,pure] of [['#pure',true],['#cinema',false]])$(id).onclick=async()=>{
  if(mode()===pure)return
  local.pure=pure;display();await save()
 }
 $('#live').onclick=()=>refresh('live')
 $('#play').onclick=()=>refresh('toggle')
 $('#prev').onclick=()=>refresh('jump',-step)
 $('#next').onclick=()=>refresh('jump',step)
 $('#seek').ariaLabel=t('Перемотка','Seek')
 $('#seek').onchange=e=>refresh('seek',+e.target.value/1000)
 $('#go').onclick=async()=>{
  if(!current)return $('#source').click()
  try{
   $('#go').disabled=true
   const options={...await configFor(host),pure:mode()}
   options.switchMode=!!current.pip&&current.pure!==mode()
   const [r]=await ext.scripting.executeScript({target:{tabId:tab.id},func:glidePlayer,args:[false,options]})
   if(r?.result)msg.textContent=r.result;else window.close()
  }catch{msg.textContent=t('Открой вкладку с видео','Open a video tab')}finally{$('#go').disabled=false}
 }
 $('#source i').append(icon('right'))
 $('#source').onclick=()=>{
  panel(t('Вкладки с видео','Video tabs'))
  for(const page of videos)item(list,page.title,async()=>{
   front()
   if(page.id===tab.id)return
   await ext.runtime.sendMessage({op:'switch',id:page.id});window.close()
  }).prepend(icon('video'))
  if(!videos.length)item(list,t('Запусти видео на сайте','Play a video first'),front)
 }
 document.onkeydown=e=>{
  if(!$('#inner').hidden){if(e.key==='Escape'){e.preventDefault();$('#back').click()}return}
  if(e.altKey||e.ctrlKey||e.metaKey||!current)return
  const target=['#prev','#play','#next'][cfg.keymap.indexOf(e.code.replace(/^Key/,''))]
  if(target&&!$(target).hidden){e.preventDefault();$(target).click()}
 }
 render()
 $('#go').disabled=true
 const pages=await ext.tabs.query({currentWindow:true})
 await Promise.all(pages.map(async page=>{
  const here=page.id===tab.id
  if(!here&&(!/^https?:/.test(page.url)||page.discarded))return
  try{
   const [r]=await ext.scripting.executeScript({target:{tabId:page.id},func:inspectVideo,args:[here?'preview':'read']})
   if(!r.result)return
   videos.push(page)
   if(!here)return
   current=r.result
   cover(current.img)
  }catch{}
 }))
 const others=videos.filter(page=>page.id!==tab.id)
 const strip=$('#tabs')
 strip.hidden=!others.length
 for(const page of others.sort((a,b)=>b.lastAccessed-a.lastAccessed)){
  const btn=document.createElement('button')
  btn.append(icon('video'),Object.assign(document.createElement('span'),{textContent:page.title||new URL(page.url).hostname}))
  btn.title=t('Перейти · ','Switch tab · ')+page.title
  btn.onclick=async()=>{try{await ext.tabs.update(page.id,{active:true});window.close()}catch{btn.remove()}}
  strip.append(btn)
 }
 $('#source').title=t('Открыть PiP из вкладки','Open PiP from a tab')
 display()
 if(valid){
  const loadMix=cfg.pairedId&&!tab.incognito?miniPanel($('#mix'),t,patch=>control('pulse',patch)):null
  if(current)loadMix?.()
  let timer
  async function poll(){
   clearTimeout(timer)
   if(document.hidden)return
   if(!$('#front').hidden){
    const hadVideo=!!current
    await refresh()
    if(!hadVideo&&current)loadMix?.()
   }
   timer=setTimeout(poll,!current||current.paused||$('#front').hidden?3000:1000)
  }
  timer=setTimeout(poll,current&&!current.paused?1000:3000)
  document.addEventListener('visibilitychange',poll)
  window.addEventListener('pagehide',()=>clearTimeout(timer),{once:true})
 }
}
init().catch(()=>$('#msg').textContent='Glide · Reload / Перезагрузи расширение')
