importScripts('prefs.js')
chrome.runtime.onInstalled.addListener(({reason})=>{
 chrome.contextMenus.removeAll(()=>{
  chrome.contextMenus.create({id:'config',contexts:['action'],title:'Настройки / Settings'})
  chrome.contextMenus.create({id:'glide',contexts:['video'],title:'Glide · Picture in Picture'})
 })
 if(reason==='install')chrome.runtime.openOptionsPage()
})
chrome.contextMenus.onClicked.addListener((info,tab)=>{
 if(info.menuItemId==='config')chrome.runtime.openOptionsPage()
 else launch(tab,false,info.srcUrl)
})
chrome.action.onClicked.addListener(tab=>launch(tab,false))
chrome.commands.onCommand.addListener((key,tab)=>{if(key==='native') launch(tab,true)})

async function launch(tab,native,src=""){
 if(!tab?.id)return
 const tabId=tab.id
 const cfg=await chrome.storage.local.get(defaults),t=translate(cfg)
 let error
 try{
  const [res]=await chrome.scripting.executeScript({target:{tabId},func:glidePlayer,args:[native,cfg,src]})
  error=res?.result || ''
 }catch{error=t('На этой странице запуск недоступен','Unavailable on this page')}
 try{
  await chrome.action.setBadgeText({tabId,text:error?'!':''})
  await chrome.action.setTitle({tabId,title:error||'Glide · Alt+G'})
 }catch{}
}

async function glidePlayer(native,cfg,src='',retry=false){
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
    videos.push({el,score:(src&&el.currentSrc===src?1e12:0)+(!el.paused?1e10:0)+(!el.muted&&el.volume?1e8:0)+area})
   }
   if(el.shadowRoot)scan(el.shadowRoot)
   if(el.localName==='iframe' && el.contentDocument)scan(el.contentDocument)
  }
 }
 scan(doc)
 const v=videos.sort((a,b)=>b.score-a.score)[0]?.el
 if(!v)return t('Запусти видео или открой его на сайте источника','Play a video or open its original site')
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
  if(!retry)action(t('Открыть','Open'),()=>glidePlayer(native,cfg,src,true))
  action(t('Закрыть','Close'),()=>{})
  doc.documentElement.append(box)
  setTimeout(()=>box.remove(),20000)
 }
 if(native||home!==doc||!window.documentPictureInPicture)return fallback()
 let w
 try{
  const ratio=v.videoWidth/v.videoHeight
  const width=Math.round(Math.max(240,Math.min(cfg.width,620*ratio)))
  w=await window.documentPictureInPicture.requestWindow({width,height:Math.min(650,Math.round(width/ratio)),preferInitialWindowPlacement:true,disallowReturnToOpener:true})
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
 const returnToTab=()=>{returning=true;w.close()}
 globalThis.glideReturn=returnToTab
 const abort=new AbortController()
 if(cfg.restore)doc.addEventListener('visibilitychange',()=>{
  if(doc.visibilityState==='visible')returnToTab()
 },{signal:abort.signal})
 w.addEventListener('pagehide',()=>{
  abort.abort()
  w.clearTimeout(timer)
  const playing=returning&&!v.paused&&!v.ended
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
 const jump=n=>{if(Number.isFinite(v.duration))v.currentTime=Math.min(v.duration,Math.max(0,v.currentTime+n))}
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
 const live=add('button',menu);live.textContent=t('К прямому эфиру','Go live')
 live.onclick=()=>{if(v.seekable.length)v.currentTime=v.seekable.end(v.seekable.length-1)}
 const stats=add('p',menu);stats.hidden=!cfg.stats
 const close=add('button',menu);close.textContent=t('Готово','Done');close.onclick=()=>{menu.hidden=true;wake()}
 const time=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
 function progress(){
  const finite=Number.isFinite(v.duration)&&v.duration>0
  seek.hidden=!finite
  back.hidden=next.hidden=!finite
  live.hidden=finite||!v.seekable.length
  speed.parentElement.hidden=!finite
  if(cfg.stats){
   const q=v.getVideoPlaybackQuality()
   stats.textContent=v.videoWidth+' × '+v.videoHeight+' · '+q.droppedVideoFrames+' '+t('пропущено','dropped')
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
 w.onclick=e=>{if(e.target===v){e.stopPropagation();if(!menu.hidden)menu.hidden=true;else toggle()}wake()}
 w.onkeydown=e=>{
  if(e.key==='Escape'&&!menu.hidden){menu.hidden=true;wake();return}
  if(e.target?.tagName==='SELECT'||(e.target?.tagName==='BUTTON'&&e.key===' '))return
  const change=n=>{v.volume=Math.max(0,Math.min(1,v.volume+n));v.muted=!v.volume}
  const fn=({' ':toggle,ArrowLeft:()=>jump(-cfg.step),ArrowRight:()=>jump(cfg.step),ArrowUp:()=>change(.05),ArrowDown:()=>change(-.05),KeyM:mute,Escape:()=>w.close()})[e.code==='KeyM'?'KeyM':e.key]
  if(fn){e.preventDefault();fn();wake()}
 }
 update();progress()
}
