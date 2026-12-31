async function glidePlayer(native,cfg,src='',retry=false,preferred=null){
 globalThis.glidePrompt?.remove()
 const t=(ru,en)=>(cfg.language==='auto'?navigator.language.toLowerCase().startsWith('en'):cfg.language==='en')?en:ru
 const doc=document
 if(globalThis.glideSession && !globalThis.glideSession.closed){
  globalThis.glideReturn()
  return
 }
 const videos=[]
 function scan(root){
  for(const el of root.querySelectorAll('*')){
   if(el.localName==='video' && el.readyState && el.videoWidth && !el.ended){
    const r=el.getBoundingClientRect()
    const area=Math.max(0,Math.min(innerWidth,r.right)-Math.max(0,r.left))*Math.max(0,Math.min(innerHeight,r.bottom)-Math.max(0,r.top))
    videos.push({el,score:(el.matches("video.html5-main-video")&&area>0?5e10:0)+(src&&el.currentSrc===src?1e12:0)+(!el.paused?1e10:0)+(!el.muted&&el.volume?1e8:0)+area})
   }
   if(el.shadowRoot)scan(el.shadowRoot)
   if(el.localName==='iframe' && el.contentDocument)scan(el.contentDocument)
  }
 }
 scan(doc)
 const v=preferred||videos.sort((a,b)=>b.score-a.score)[0]?.el
 if(!v){promptNoVideo();return t('Запусти видео или открой его на сайте источника','Play a video or open its original site')}
 function promptNoVideo(){const n=doc.createElement('div');n.style.cssText='position:fixed;bottom:22px;right:22px;padding:16px;border-radius:16px;background:#191920;color:white;font:15px system-ui;z-index:2147483647';n.textContent=t('Glide · Запусти видео или открой его на сайте источника','Glide · Play a video or open the original site');doc.documentElement.append(n);setTimeout(()=>n.remove(),4500)}
 const home=v.ownerDocument
 if(home.pictureInPictureElement){await home.exitPictureInPicture();return}
 const fallback=async(reason)=>{
  // Let the user explicitly activate the page if browser focus was lost.
  if(!retry && (reason?.name==='NotAllowedError'||!navigator.userActivation.isActive)){
   promptUser(reason)
   return
  }
  try{await v.requestPictureInPicture()}catch(err){
   promptUser(err)
  }
 }
 function promptUser(reason){
  const box=doc.createElement('div')
  globalThis.glidePrompt=box
  box.style.cssText='all:initial;position:fixed;bottom:24px;right:18px;z-index:2147483647'
  const root=box.attachShadow({mode:'closed'})
  const panel=doc.createElement('div')
  panel.style.cssText='background:#191a20;color:white;border:1px solid #ffffff30;border-radius:18px;box-shadow:0 10px 35px #0006;padding:18px;max-width:min(310px,75vw);font:15px/1.45 system-ui'
  root.append(panel)
  const msg=doc.createElement('div')
  msg.textContent=retry?'Glide · '+(reason?.name||'PiP')+' · '+t('Плеер отклонил запрос. Попробуй другую вкладку с видео.','Player rejected the request. Try another video tab.'):t('Glide · Нажми здесь, чтобы открыть видео поверх окон.','Glide · Click here to open video on top.')
  panel.append(msg)
  function action(label,fn){
   const btn=doc.createElement('button')
   btn.textContent=label
   btn.style.cssText='border:0;border-radius:10px;margin:12px 8px 0 0;padding:9px 14px;background:#f0f3fa;color:#14151a;cursor:pointer;font:600 14px system-ui'
   btn.onclick=e=>{if(e.isTrusted){box.remove();fn()}}
   panel.append(btn)
  }
  if(!retry)action(t('Открыть','Open'),()=>glidePlayer(native,cfg,src,true,v))
  action(t('Закрыть','Close'),()=>{})
  doc.documentElement.append(box)
  setTimeout(()=>box.remove(),20000)
 }
 if(native||home!==doc||!previewPip)return fallback()
 let w
 try{
  const ratio=v.videoWidth/v.videoHeight
  const width=Math.round(Math.max(240,Math.min(cfg.width,620*ratio)))
  w=await previewPip.requestWindow({width,height:Math.min(650,Math.round(width/ratio)),preferInitialWindowPlacement:true,disallowReturnToOpener:true})
 }catch(err){return fallback(err)}
 globalThis.glideSession=w
 const d=w.document,b=d.body
 d.title='Glide'
 const marker=doc.createComment('Glide')
 const originalControls=v.controls
 const originalStyle=v.getAttribute('style')
 const parent=v.parentNode
 v.before(marker)
 let timer,sleepTimer,returning=false
 const returnToTab=()=>{returning=true;finishPreview()}
 globalThis.glideReturn=returnToTab
 const abort=new AbortController()
 if(cfg.restore)doc.addEventListener('visibilitychange',()=>{
  if(doc.visibilityState==='visible')returnToTab()
 },{signal:abort.signal})
 w.addEventListener('pagehide',()=>{
  abort.abort()
  w.clearTimeout(timer)
  const playing=(returning||(cfg.automatic&&!doc.hidden))&&!v.paused&&!v.ended
  if(!playing)v.pause()
  if(marker.parentNode)marker.replaceWith(v)
  else if(parent.isConnected)parent.append(v)
  if(originalStyle===null)v.removeAttribute('style')
  else v.setAttribute('style',originalStyle)
  v.controls=originalControls
  if(playing&&v.isConnected)v.play().catch(()=>{})
  globalThis.glideSession=null;globalThis.glideReturn=null
 },{once:true})
 const style=d.createElement('style')
 style.textContent=`
 body{margin:0;background:#050608;color:white;font:13px system-ui;user-select:none}
 section{position:fixed;inset:auto 0 0;padding:44px 14px 12px;background:linear-gradient(transparent,#05070be8);transition:opacity .2s}
 nav{display:flex;align-items:center;gap:4px}
 button{border:none;border-radius:12px;background:transparent;color:inherit;min-width:32px;height:34px;padding:0 6px;font:bold 13px system-ui;display:grid;place-items:center;cursor:pointer}
 button:hover{background:#ffffff30}
 svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round;stroke-width:1.9}
 input{accent-color:${cfg.accent==="iris"?"#b7a7ff":"#79f2d0"};cursor:pointer;width:100%;height:14px;margin:0}
 input+nav{margin-top:4px}
 nav input{width:clamp(45px,14vw,100px)}
 output{margin:auto;font:12px system-ui;font-variant-numeric:tabular-nums;white-space:nowrap}
 .sleep{cursor:none} .sleep header,.sleep section{opacity:0;pointer-events:none}
 header{position:fixed;inset:0 0 auto;display:flex;align-items:center;padding:5px 9px 20px;background:linear-gradient(#000a,transparent);gap:7px;transition:opacity .2s}
 header span{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:550}
 aside{position:fixed;right:8px;bottom:8px;max-height:calc(100vh - 40px);overflow:auto;background:#1e2025fa;padding:12px;border-radius:15px;width:min(230px,80vw);box-shadow:0 6px 30px #0005}
 aside label{display:flex;align-items:center;justify-content:space-between;gap:6px;margin:7px 0}
 select{color-scheme:dark;border:0;background:#383a42;border-radius:8px;padding:6px;max-width:54%}
 aside p{font-size:12px;color:#ccc;margin:5px}
 [hidden]{display:none!important}
 .compact nav input,.compact output,.compact nav button:first-child,.compact nav button:nth-child(3){display:none}
 .compact nav{justify-content:space-between}
 .game *{transition:none}
 header,section,aside{z-index:2}
 @media(max-height:155px){header{padding:0 5px}section{padding-top:4px}}
 @media(max-width:390px){output{display:none}nav{justify-content:space-between}section{padding:30px 6px 6px}}
 @media(max-width:315px){nav input,nav button:nth-child(3),nav button:first-child{display:none}}
 `
 style.textContent+=`nav{padding:3px 5px;background:#101116e8;border:1px solid #ffffff24;border-radius:17px;justify-content:space-between}nav button{font-weight:550}section{padding:22px 9px 9px}header button{background:#14151ac9}header span{text-shadow:0 1px 4px #000}.game nav{background:#101116;border:none}.game section{background:none}.game header{background:none}aside{border:1px solid #ffffff26;border-radius:18px}aside button{width:100%;background:#ffffff14}nav output{font-size:11px}@media(max-width:445px){nav output{display:none}}@media(max-width:360px){nav input{display:none}} @media(max-width:254px){nav{gap:0;padding:0}nav button{min-width:28px}} `
 d.head.append(style)
 const running=!v.paused
 b.append(v)
 v.controls=false
 for(const [key,val] of Object.entries({position:'fixed',inset:'0',width:'100%',height:'100%',transform:'none','object-fit':'contain','max-width':'none','max-height':'none',margin:'0','z-index':'auto'}))v.style.setProperty(key,val,'important')
 if(running)v.play().catch(()=>{})
 const add=(tag,p)=>p.appendChild(d.createElement(tag))
 b.classList.toggle('game',cfg.gaming)
 b.classList.toggle('compact',cfg.compact)
 const bar=add('section',b)
 const slider=(p,label,max,step,fn)=>{
  const e=add('input',p)
  e.type='range';e.min=0;e.max=max;e.step=step;e.title=label;e.setAttribute('aria-label',label)
  e.oninput=()=>fn(+e.value)
  return e
 }
 const seek=slider(bar,t('Перемотка','Seek'),1000,1,n=>{if(Number.isFinite(v.duration))v.currentTime=v.duration*n/1000})
 const row=add('nav',bar)
 function icon(btn,path){
  btn.replaceChildren()
  const svg=d.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('viewBox','0 0 24 24')
  const stroke=d.createElementNS(svg.namespaceURI,'path')
  stroke.setAttribute('d',path);svg.append(stroke);btn.append(svg)
 }
 function button(title,fn,label){
  const btn=add('button',row)
  btn.title=title;btn.setAttribute('aria-label',title);btn.onclick=fn
  if(label)btn.textContent=label
  return btn
 }
 const jump=n=>{if(!b.classList.contains('stream')&&Number.isFinite(v.duration))v.currentTime=Math.min(v.duration,Math.max(0,v.currentTime+n))}
 const toggle=()=>v.paused?v.play().catch(()=>{}):v.pause()
 const mute=()=>{v.muted=!v.muted}
 const back=button(t('Назад','Back'),()=>jump(-cfg.step),'−'+cfg.step)
 const play=button(t('Пуск / пауза','Play / pause'),toggle)
 const next=button(t('Вперёд','Forward'),()=>jump(cfg.step),'+'+cfg.step)
 const clock=add('output',row);clock.hidden=!cfg.clock
 const sound=button(t('Звук','Mute'),mute)
 const volume=slider(row,t('Громкость','Volume'),1,.01,n=>{v.volume=n;v.muted=n===0})
 volume.hidden=!cfg.volume
 const header=add('header',b)
 const heading=add('span',header)
 heading.textContent=cfg.title?doc.title:''
 const move=button(t('Вернуть во вкладку','Return to tab'),()=>{window.focus();returnToTab()})
 icon(move,'M3 5H21V19H3ZM8 15L16 9M10 9H16V14')
 header.append(move)
 const more=button(t('Ещё','More'),()=>{menu.hidden=!menu.hidden;wake()},'•••')
 const menu=add('aside',b);menu.hidden=true
 const choice=(name,items,fn)=>{
  const label=add('label',menu);label.textContent=name
  const e=add('select',label)
  for(const [value,title] of items){
   const o=add('option',e);o.value=value;o.textContent=title
  }
  e.onchange=()=>fn(e.value)
  return e
 }
 const speed=choice(t('Скорость','Speed'),[.25,.5,.75,1,1.25,1.5,1.75,2,2.5,3,3.5,4].map(x=>[x,x+'×']),n=>v.playbackRate=+n)
 choice(t('Масштаб','Fit'),[['contain',t('Целиком','Contain')],['cover',t('Заполнить','Cover')]],n=>v.style.setProperty('object-fit',n,'important'))
 const sleep=choice(t('Таймер сна','Sleep timer'),[[0,t('Выкл','Off')],...[5,15,30,45,60,90].map(x=>[x,x+t(' мин',' min')])],n=>{
  w.clearTimeout(sleepTimer)
  if(+n)sleepTimer=w.setTimeout(()=>{v.pause();sleep.value='0'},60000*n)
 })
 const tracks=Array.from(v.textTracks).filter(x=>['captions','subtitles'].includes(x.kind))
 if(tracks.length){
  const cc=choice(t('Субтитры','Captions'),[[-1,t('Выкл','Off')],...tracks.map((x,i)=>[i,x.label||x.language||String(i+1)])],n=>tracks.forEach((x,i)=>x.mode=i===+n?'showing':'disabled'))
  cc.value=String(tracks.findIndex(x=>x.mode==='showing'))
 }
 const rt=globalThis.chrome?.runtime
 const ask=m=>rt?.id?rt.sendMessage(m).catch(()=>null):Promise.resolve(null)
 const action=(text,fn)=>{
  const btn=add('button',menu)
  btn.textContent=text;btn.onclick=fn;btn.style.marginTop='6px'
  return btn
 }
 const picture={normal:'none',cinema:'contrast(1.07) saturate(1.1)',game:'brightness(1.09) contrast(1.03)'}
 const setPicture=key=>v.style.setProperty('filter',picture[key]||'none','important')
 const preset=choice(t('Изображение','Picture'),[['normal',t('Стандарт','Standard')],['cinema',t('Кино','Cinema')],['game',t('Игра','Game')]],setPicture)
 preset.value=cfg.profile;setPicture(cfg.profile)
 if(cfg.blur&&!cfg.gaming&&!cfg.eco){
  const canvas=add('canvas',b);canvas.width=64;canvas.height=36
  canvas.style.cssText='position:fixed;inset:-10%;width:120%;height:120%;filter:blur(20px) brightness(.55);pointer-events:none'
  b.prepend(canvas)
  const ctx=canvas.getContext('2d',{alpha:false})
  let lastPaint=-Infinity
  function paint(){
   if(!ctx||performance.now()-lastPaint<230)return
   lastPaint=performance.now()
   try{ctx.drawImage(v,0,0,64,36)}catch{}
  }
  v.addEventListener('timeupdate',paint,{signal:abort.signal});paint()
 }
 const bg={clear:'transparent',dark:'#000a',black:'#000'}[cfg.captionBg]
 const color={white:'#fff',cyan:'#92eeff',gold:'#ffdf60'}[cfg.captionColor]
 style.textContent+='video::cue{color:'+color+';background-color:'+bg+';font-size:'+cfg.captionSize+'%;text-shadow:0 1px 2px #000}'
 // Restore the author's cue positions as soon as each cue leaves the screen.
 const originals=new Map()
 function positionCues(){
  const active=new Set(tracks.flatMap(track=>Array.from(track.activeCues||[])))
  for(const [cue,old] of originals)if(!active.has(cue)){Object.assign(cue,old);originals.delete(cue)}
  for(const cue of active)if('snapToLines' in cue&&!originals.has(cue)){
   originals.set(cue,{line:cue.line,snapToLines:cue.snapToLines})
   cue.snapToLines=false;cue.line=cfg.captionPos
  }
 }
 tracks.forEach(track=>track.addEventListener('cuechange',positionCues,{signal:abort.signal}))
 positionCues()
 abort.signal.addEventListener('abort',()=>{for(const [cue,old] of originals)Object.assign(cue,old)})
 let priorWidth=0
 function resize(){
  const target=priorWidth||Math.min(w.screen.availWidth-32,Math.round(w.innerWidth*1.5))
  priorWidth=priorWidth?0:w.innerWidth
  resizePreview(target,Math.round(target*v.videoHeight/v.videoWidth)+w.outerHeight-w.innerHeight)
 }
 action(t('Изменить размер ×1,5 / назад','Resize ×1.5 / restore'),resize)
 seek.onwheel=e=>{e.preventDefault();jump(e.deltaY>0?-cfg.step:cfg.step);wake()}
 const tabs=action(t('Сменить видео','Switch video'),async event=>{
  if(!event.isTrusted)return
  const options=await ask({op:'alternatives'})
  list.replaceChildren()
  add('style',list).textContent='button{display:block;width:100%;padding:8px;margin:5px 0;background:#373943;border:none;border-radius:10px;color:white;font:13px system-ui;cursor:pointer;overflow-wrap:anywhere}'
  if(!options?.length){list.textContent=t('На разрешённых сайтах нет других видео','No other videos on allowed sites');return}
  for(const item of options){
   const opt=add('button',list);opt.textContent=item.title
   opt.onclick=async event=>{
    if(!event.isTrusted)return
    if(await ask({op:'selectVideo',id:item.id}))finishPreview()
    else list.textContent=t('Открой видео на вкладке','Open the video in its tab')
   }
  }
 })
 const list=add('div',menu).attachShadow({mode:'closed'})
 tabs.hidden=!rt?.id
 if(rt?.id&&!chrome.extension?.inIncognitoContext)chrome.storage.local.get('pairedId').then(({pairedId})=>{
  if(!pairedId)return
  const mini=action('Mini Pulse',async event=>{
   if(!event.isTrusted)return
   const send=vol=>rt.sendMessage(pairedId,{op:'miniPulse',vol}).catch(()=>null)
   const state=await send()
   if(!state||state.idle){mini.textContent=state?t('Включи Pulse на вкладке','Start Pulse on this tab'):t('Проверь ID в настройках','Check paired IDs');return}
   mini.hidden=true
   const label=add('p',menu);label.textContent='Pulse · '+state.vol+'%'
   const range=slider(menu,'Pulse',state.max,1,n=>{label.textContent='Pulse · '+n+'%'})
   range.min=1;range.value=state.vol
   range.onchange=async event=>{
    if(!event.isTrusted)return
    const result=await send(+range.value)
    if(!result?.vol){range.remove();label.remove();mini.hidden=false;return}
    range.value=result.vol;label.textContent='Pulse · '+result.vol+'%'
   }
  })
 })
 const channel=location.pathname.match(/^\/([a-z0-9_]+)\/?$/i)?.[1]
 if(channel&&/^(www\.)?twitch\.tv$/.test(location.hostname)){
  const url='https://www.twitch.tv/embed/'+channel+'/chat?darkpopout&parent='+location.hostname
  let chat
  const chatBtn=action(t('Чат Twitch','Twitch chat'),()=>{
   if(chat){chat.remove();chat=null;b.classList.remove('chat');chatBtn.textContent=t('Чат Twitch','Twitch chat');return}
   chat=add('iframe',b);chat.src=url;chat.title='Twitch'
   chat.style.cssText='position:fixed;right:0;top:0;width:min(45vw,340px);height:100%;border:0'
   b.classList.add('chat');chatBtn.textContent=t('Скрыть чат','Hide chat');menu.hidden=true;wake()
  })
  action(t('Чат отдельно ↗','Pop out chat ↗'),()=>window.open('https://www.twitch.tv/popout/'+channel+'/chat','_blank','noopener,popup,width=390,height=640'))
 }
 style.textContent+='.chat video,.chat section,.chat header{width:calc(100% - min(45vw,340px))!important;box-sizing:border-box}.chat nav input,.chat output,.chat nav button:first-child,.chat nav button:nth-child(3){display:none}.chat nav{flex-wrap:wrap}aside{z-index:4}aside button{height:auto;min-height:34px;overflow-wrap:anywhere}.sleep,.sleep video{cursor:none!important} @media(max-width:290px){aside{max-height:calc(100vh - 46px)}nav button{padding:0 3px}header span{font-size:11px}}'
 if(rt?.id&&cfg.smartPause){
  const pauseOther=m=>{if(m.op==='otherVideo')v.pause()}
  rt.onMessage.addListener(pauseOther)
  abort.signal.addEventListener('abort',()=>rt.onMessage.removeListener(pauseOther))
  doc.addEventListener('playing',e=>{if(e.target.localName==='video'&&!e.target.muted&&e.target.volume)v.pause()},{capture:true,signal:abort.signal})
 }
 let lastFrames=0,lastTime=0,fps='–'
 const badge=add('strong',header);badge.textContent='● LIVE';badge.style.color='#ff8585';header.prepend(badge)
 const live=add('button',menu);live.textContent=t('К прямому эфиру','Go live')
 live.onclick=()=>{if(v.seekable.length)v.currentTime=v.seekable.end(v.seekable.length-1)}
 const stats=add('p',menu);stats.hidden=!cfg.stats
 const close=add('button',menu);close.textContent=t('Готово','Done');close.onclick=()=>{menu.hidden=true;wake()}
 const time=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
 function progress(){
  const stream=!Number.isFinite(v.duration)||!!doc.querySelector('.ytp-live.ytp-live-active,.html5-video-player.ytp-live, [data-a-target="player-overlay-live-indicator"]')
  const finite=!stream&&v.duration>0
  b.classList.toggle('stream',stream)
  badge.hidden=!stream
  seek.hidden=!finite
  back.hidden=next.hidden=!finite
  live.hidden=finite||!v.seekable.length
  speed.parentElement.hidden=!finite
  if(cfg.stats){
   const q=v.getVideoPlaybackQuality()
   const now=performance.now()
   if(now-lastTime>=1000){
    if(lastTime)fps=Math.max(0,Math.round(1000*(q.totalVideoFrames-lastFrames)/(now-lastTime)))
    lastFrames=q.totalVideoFrames;lastTime=now
   }
   stats.textContent=fps+' FPS · '+v.videoWidth+' × '+v.videoHeight+' · '+q.droppedVideoFrames+' '+t('пропущено','dropped')
  }
  if(finite)seek.value=1000*v.currentTime/v.duration
  clock.textContent=finite?(cfg.remaining?'−'+time(Math.max(0,v.duration-v.currentTime)):time(v.currentTime)+' / '+time(v.duration)):'LIVE'
 }
 function wake(){
  b.classList.remove('sleep');w.clearTimeout(timer)
  if(!v.paused&&menu.hidden&&!bar.matches(':active'))timer=w.setTimeout(()=>b.classList.add('sleep'),cfg.gaming?850:cfg.delay*1000)
 }
 function update(){
  icon(play,v.paused?'M6 4L20 12L6 20Z':'M8 5V19M16 5V19')
  icon(sound,'M3 9H7L12 5V19L7 15H3Z '+(v.muted||!v.volume?'M16 9L22 15M22 9L16 15':'M16 9Q19 12 16 15M19 6Q25 12 19 18'))
  volume.value=v.muted?0:v.volume
  speed.value=String(v.playbackRate)
  wake()
 }
 for(const name of ['play','pause','volumechange','ratechange'])v.addEventListener(name,update,{signal:abort.signal})
 v.addEventListener('timeupdate',progress,{signal:abort.signal})
 w.onpointermove=wake;w.onpointerup=wake
 let single
 w.onclick=e=>{
  if(e.target===v){
   w.clearTimeout(single)
   if(!menu.hidden)menu.hidden=true
   else if(e.detail===2){
    const r=v.getBoundingClientRect(),x=(e.clientX-r.left)/r.width
    if(cfg.edgeSeek&&!seek.hidden&&(x<.28||x>.72)){
     jump(x<.28?-cfg.step:cfg.step)
     notify((x<.28?'−':'+')+cfg.step+t(' с',' s'))
    }else resize()
   }
   else single=w.setTimeout(toggle,245)
  }
  wake()
 }
 w.onkeydown=e=>{
  if(e.key==='Escape'&&!menu.hidden){menu.hidden=true;wake();return}
  if(e.target?.tagName==='INPUT'||e.target?.tagName==='SELECT'||(e.target?.tagName==='BUTTON'&&e.key===' '))return
  if(e.code==='KeyJ'||e.code==='KeyL'||e.code==='KeyK'){
   e.preventDefault()
   if(e.code==='KeyK')toggle()
   else jump(e.code==='KeyJ'?-5:5)
   wake();return
  }
  const change=n=>{v.volume=Math.max(0,Math.min(1,v.volume+n));v.muted=!v.volume}
  const fn=({' ':toggle,ArrowLeft:()=>jump(-cfg.step),ArrowRight:()=>jump(cfg.step),ArrowUp:()=>change(.05),ArrowDown:()=>change(-.05),KeyM:mute,Escape:()=>finishPreview()})[e.code==='KeyM'?'KeyM':e.key]
  if(fn){e.preventDefault();fn();wake()}
 }
 // Included inside glidePlayer so executeScript can serialize the entire UI.
 b.dataset.skin=cfg.skin||'cinema'
 style.textContent+=`
 body{--mint:${cfg.accent==='iris'?'#beaaff':'#85f1d2'};color-scheme:dark}
 body section,body.game section{padding:42px 13px 8px;background:linear-gradient(transparent,#0009 66%,#000b)}
 body header,body.game header{background:linear-gradient(#0009,transparent);padding:6px 12px 22px}
 body header span{font-size:12px;font-weight:500}
 body header button,body nav,body.game nav{background:transparent;border:none;padding:0}
 body nav{gap:5px;justify-content:flex-start}
 nav button,header button{border-radius:50%;height:30px;min-width:30px;padding:4px}
 nav button:last-child{margin-left:2px}
 nav svg{stroke-width:1.8;width:19px;height:19px}
 nav button:nth-child(2) svg{width:23px;height:23px}
 nav output{margin:0 4px;font-size:11px}
 nav .speaker{margin-left:auto}
 section input{appearance:none;display:block;background:transparent;height:15px;min-width:0}
 section input::-webkit-slider-runnable-track{height:3px;border-radius:3px;background:linear-gradient(to right,var(--mint) var(--pct,0%),#ffffff62 var(--pct,0%))}
 section input::-webkit-slider-thumb{appearance:none;width:9px;height:9px;border-radius:100%;background:var(--mint);margin-top:-3px}
 section input:hover::-webkit-slider-thumb{transform:scale(1.3)}
 body nav input{display:block;width:0;opacity:0;transition:width .16s,opacity .16s}
 body nav .speaker:is(:hover,:focus)+input,body nav input:is(:hover,:focus){width:clamp(35px,14vw,84px);opacity:1}
 body nav .speaker:after{content:'';position:absolute;width:8px;right:-7px;height:30px}
 .speaker{position:relative}
 body[data-skin=classic] section{background:linear-gradient(transparent,#05070899);padding:20px 12px 9px}
 body[data-skin=classic] nav{background:#121517ed;padding:3px 7px;border-radius:12px}
 body[data-skin=floating] nav{width:max-content;max-width:100%;margin:5px auto;background:#101318e8;padding:4px 9px;border-radius:32px;box-shadow:0 3px 12px #0004}
 body[data-skin=floating] section{background:transparent}
 body[data-skin=floating] nav output{display:none}
 body aside{padding:6px;right:8px;bottom:7px;width:min(236px,calc(100vw - 30px));max-height:calc(100vh - 30px);background:#15171bf7;box-shadow:0 5px 30px #0006;border-radius:16px;overscroll-behavior:contain;scrollbar-width:none}
 body aside::-webkit-scrollbar{display:none}
 body aside button{background:none;display:flex;align-items:center;gap:9px;border-radius:10px;min-height:30px;padding:6px 9px;text-align:left;font:500 13px system-ui;margin:0!important}
 body aside button:hover{background:#ffffff12}
 body aside button svg{width:16px;height:16px;color:#c6cad0}
 body aside button small{color:#b8bdc5;font-size:12px;margin-left:auto}
 body aside button[data-selected=true]{color:var(--mint);background:#91efd214}
 body aside .return{color:var(--mint);position:sticky;top:0;background:#15171b;z-index:1}
 body aside label{display:block;margin:0}
 body aside .options{display:grid;grid-template-columns:repeat(3,1fr);gap:3px}
 body aside .options button{justify-content:center;padding:5px}
 body aside p:empty{display:none}
 body:has(aside:not([hidden])) section,body:has(aside:not([hidden])) header{opacity:0;pointer-events:none}
 @media(min-width:385px){body:not(.compact):not(.chat):not([data-skin=floating]) nav output{display:block}}
 @media(max-width:340px){body nav{justify-content:space-between;gap:2px}body section{padding:28px 7px 5px}body nav:has(.speaker:hover,input:focus,input:hover) button:nth-child(-n+3):not(:nth-child(2)){display:none}}
 @media(max-height:174px){body aside button{min-height:25px;padding:3px 7px;font-size:12px}body header{padding:2px 6px}body section{padding-top:6px}}
 .game *{transition:none!important}
 `
 sound.className='speaker'
 icon(back,'M3 11a9 9 0 1 1 2 7M3 5v6h6M12 8v5l3 1')
 icon(next,'M21 11a9 9 0 1 0-2 7M21 5v6h-6M12 8v5l3 1')
 back.title+=' · '+cfg.step+'s';next.title+=' · '+cfg.step+'s'
 icon(more,'M5 12h.1M12 12h.1M19 12h.1')
 more.querySelector('svg').style.strokeWidth='4'
 function paintRanges(){
  for(const el of [seek,volume])el.style.setProperty('--pct',100*el.value/el.max+'%')
 }
 for(const ev of ['timeupdate','volumechange'])v.addEventListener(ev,paintRanges,{signal:abort.signal})
 paintRanges()
 const labels=Array.from(menu.querySelectorAll('label'))
 const resizeButton=menu.querySelector('button')
 resizeButton.textContent=t('Размер окна','Window size')
 const icons=['M12 3a9 9 0 1 0 9 9 9 9 0 0 0-9-9M10 8l6 4-6 4z','M3 5h18v14H3zM3 16l6-6 4 4 3-3 5 5','M12 3h8v8M20 3l-7 7M4 13v8h8M4 21l7-7','M3 7h18M3 17h18M7 4v6M16 14v6']
 const rootPanel=add('div',menu),sub=add('div',menu),extra=add('div',menu)
 const subhead=add('button',sub),content=add('div',sub)
 subhead.className='return'
 const playback=add('div',content),visual=add('div',content),options=add('div',content)
 const roots=[playback,visual,extra,options]
 function show(panel,title,prev){
  rootPanel.hidden=!!panel;sub.hidden=!panel
  for(const x of roots)x.hidden=x!==panel
  if(panel){
   subhead.replaceChildren('‹　'+title)
   subhead.onclick=prev||(()=>show())
  }
  menu.scrollTop=0
 }
 function entry(parent,title,n,fn){
  const entry=add('button',parent)
  icon(entry,icons[n]);entry.append(title)
  const val=add('small',entry);val.textContent='›'
  entry.onclick=fn
  return val
 }
 const playbackTitle=t('Воспроизведение','Playback'),visualTitle=t('Изображение','Picture')
 const rateInfo=entry(rootPanel,playbackTitle,0,()=>show(playback,playbackTitle))
 entry(rootPanel,visualTitle,1,()=>show(visual,visualTitle))
 icon(resizeButton,icons[2]);resizeButton.append(t('Размер окна','Window size'));rootPanel.append(resizeButton)
 entry(rootPanel,t('Ещё','More'),3,()=>show(extra,t('Ещё','More')))
 const refreshValues=[]
 for(const label of labels){
  const select=label.querySelector('select'),title=label.firstChild.textContent
  const group=[speed,sleep].includes(select)?playback:visual
  const parentTitle=group===playback?playbackTitle:visualTitle
  group.append(label);label.firstChild.remove();select.hidden=true
  const rowButton=add('button',label);rowButton.type='button';rowButton.append(title)
  const value=add('small',rowButton)
  const refresh=()=>{value.textContent=(select.selectedOptions[0]?.textContent||'')+'  ›'}
  refreshValues.push(refresh)
  rowButton.onclick=e=>{
   e.preventDefault()
   options.replaceChildren();options.className=select.options.length>5?'options':''
   for(const o of select.options){
    const opt=add('button',options);opt.textContent=o.textContent;opt.dataset.selected=String(o.selected)
    opt.onclick=()=>{select.value=o.value;select.onchange();refresh();show(group,parentTitle)}
   }
   show(options,title,()=>show(group,parentTitle))
  }
 }
 playback.append(live)
 for(const el of [...menu.children])if(![rootPanel,sub,extra,close].includes(el))extra.append(el)
 sub.append(extra);extra.append(stats);close.remove()
 new w.MutationObserver(records=>{
  for(const r of records)for(const el of r.addedNodes)if(el.parentNode===menu)extra.append(el)
 }).observe(menu,{childList:true})
 more.onclick=()=>{
  show();refreshValues.forEach(f=>f())
  rateInfo.textContent=speed.parentElement.hidden?'›':v.playbackRate+'×  ›'
  menu.hidden=false;wake()
 }
 show()
 close.textContent='×';close.title=t('Закрыть','Close');close.setAttribute('aria-label',close.title)
 b.append(close)
 close.style.cssText='position:fixed;top:8px;left:8px;z-index:5;background:#101216d9;border-radius:50%;width:30px;min-width:30px;height:30px;font-size:19px'
 style.textContent+='aside[hidden]+button{display:none}body:not(:has(aside:not([hidden])))>button{display:none}@media(max-width:290px){body aside{width:calc(100vw - 66px)}}'
 style.textContent+='@media(hover:hover){body:not(:hover) header span{opacity:0}}body.game header span{transition:none}body:not(.game) header span{transition:opacity .16s}'
 const toast=add('div',b)
 toast.style.cssText='position:fixed;left:50%;top:48%;transform:translate(-50%,-50%);background:#0b1015d9;color:white;padding:8px 15px;font:600 14px system-ui;border-radius:20px;pointer-events:none;z-index:3'
 toast.hidden=true
 let hideNotice
 function notify(text){
  toast.textContent=text;toast.hidden=false
  w.clearTimeout(hideNotice);hideNotice=w.setTimeout(()=>toast.hidden=true,680)
 }
 if(cfg.wheel>0){
  let lastWheel=-Infinity
  v.addEventListener('wheel',e=>{
   if(e.ctrlKey||e.metaKey||!menu.hidden||!e.deltaY)return
   e.preventDefault()
   if(e.timeStamp-lastWheel<45)return
   lastWheel=e.timeStamp
   v.volume=Math.min(1,Math.max(0,Math.round(100*v.volume-Math.sign(e.deltaY)*cfg.wheel)/100))
   v.muted=v.volume===0
   notify(Math.round(v.volume*100)+'%');wake()
  },{passive:false,signal:abort.signal})
 }
 if(rt?.id&&cfg.rememberSpeed&&!chrome.extension?.inIncognitoContext){
  const key='speed:'+location.hostname
  chrome.storage.local.get(key).then(r=>{
   if(!abort.signal.aborted&&Number.isFinite(r[key])&&r[key]>=.25&&r[key]<=4&&Number.isFinite(v.duration))v.playbackRate=r[key]
  })
  speed.onchange=()=>{
   v.playbackRate=+speed.value
   chrome.storage.local.set({[key]:v.playbackRate})
  }
 }
 // Sample the playing stream only. No second decoder and no seek on hover.
 const hint=add('div',b);hint.hidden=true;hint.className='seek-hint'
 hint.style.cssText='position:fixed;bottom:56px;z-index:3;padding:4px 7px;border-radius:10px;background:#101115ee;text-align:center;font:12px system-ui;pointer-events:none'
 const preview=add('div',hint),stamp=add('span',hint),samples=new Map()
 if(cfg.previews&&!cfg.gaming&&!cfg.eco){
  v.addEventListener('timeupdate',()=>{
   if(v.paused||seek.hidden||v.readyState<2)return
   const key=Math.floor(v.currentTime/3)
   if(samples.has(key))return
   const sample=d.createElement('canvas')
   sample.width=112;sample.height=63
   try{sample.getContext('2d').drawImage(v,0,0,112,63)}catch{return}
   samples.set(key,sample)
   if(samples.size>60)samples.delete(samples.keys().next().value)
  },{signal:abort.signal})
  v.addEventListener('emptied',()=>samples.clear(),{signal:abort.signal})
 }
 seek.onpointermove=e=>{
  if(!Number.isFinite(v.duration))return
  const r=seek.getBoundingClientRect(),value=Math.min(1,Math.max(0,(e.clientX-r.left)/r.width))*v.duration
  const frame=samples.get(Math.floor(value/3))
  preview.replaceChildren();if(frame)preview.append(frame)
  stamp.textContent=time(value);hint.hidden=false
  hint.style.left=Math.max(5,Math.min(w.innerWidth-hint.offsetWidth-5,e.clientX-hint.offsetWidth/2))+'px'
 }
 seek.onpointerleave=()=>hint.hidden=true
 style.textContent+='.sleep .seek-hint{display:none}'
 if(/(^|\.)youtube\.com$/.test(location.hostname)){
  const player=marker.parentElement?.closest('.html5-video-player')
  if(player){
   const find=selector=>[...player.querySelectorAll(selector)].find(el=>!el.disabled&&el.getAttribute('aria-disabled')!=='true'&&el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden')
   const ad=()=>player.classList.contains('ad-showing')&&find('.ytp-ad-skip-button-modern,.ytp-skip-ad-button,.ytp-ad-skip-button')
   const skip=add('button',b);skip.textContent=t('Пропустить рекламу','Skip ad')
   skip.style.cssText='position:fixed;right:10px;bottom:64px;z-index:3;padding:6px 12px;background:#151619e8;border:1px solid #fff4'
   skip.onclick=e=>{if(e.isTrusted&&cfg.skipAd){const el=ad();if(el)el.click()}}
   const nextVideo=action(t('Следующее видео','Next video'),e=>{
    if(!e.isTrusted)return
    const el=find('.ytp-next-button')
    if(el){returnToTab();window.setTimeout(()=>el.click(),100)}
   })
   extra.append(nextVideo)
   function youtubeControls(){
    skip.hidden=!cfg.skipAd||!ad()||!menu.hidden
    nextVideo.hidden=!find('.ytp-next-button')||player.classList.contains('ad-showing')
   }
   youtubeControls()
   const watchAds=w.setInterval(youtubeControls,cfg.gaming||cfg.eco?1600:800)
   abort.signal.addEventListener('abort',()=>w.clearInterval(watchAds))
  }
 }
 update();progress();paintRanges()
}
