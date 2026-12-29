chrome.action.onClicked.addListener(tab=>launch(tab,false))
chrome.commands.onCommand.addListener((key,tab)=>{if(key==='native') launch(tab,true)})

async function launch(tab,native){
 if(!tab?.id)return
 const tabId=tab.id
 let error
 try{
  const [res]=await chrome.scripting.executeScript({target:{tabId},func:glidePlayer,args:[native]})
  error=res?.result || ''
 }catch{error='На этой странице запуск недоступен'}
 try{
  await chrome.action.setBadgeText({tabId,text:error?'!':''})
  await chrome.action.setTitle({tabId,title:error||'Glide · открыть / вернуть (Alt+P)'})
 }catch{}
}

async function glidePlayer(native){
 const doc=document
 if(globalThis.glideSession && !globalThis.glideSession.closed){
  globalThis.glideSession.close()
  return
 }
 const videos=[]
 function scan(root){
  for(const el of root.querySelectorAll('*')){
   if(el.localName==='video' && el.readyState && el.videoWidth){
    const r=el.getBoundingClientRect()
    const area=Math.max(0,Math.min(innerWidth,r.right)-Math.max(0,r.left))*Math.max(0,Math.min(innerHeight,r.bottom)-Math.max(0,r.top))
    videos.push({el,score:(!el.paused?1e10:0)+(!el.muted&&el.volume?1e8:0)+area})
   }
   if(el.shadowRoot)scan(el.shadowRoot)
   if(el.localName==='iframe' && el.contentDocument)scan(el.contentDocument)
  }
 }
 scan(doc)
 const v=videos.sort((a,b)=>b.score-a.score)[0]?.el
 if(!v)return 'Запусти видео или открой его на сайте источника'
 const home=v.ownerDocument
 if(home.pictureInPictureElement){await home.exitPictureInPicture();return}
 const fallback=async()=>{
  try{await v.requestPictureInPicture()}catch{return 'Плеер не разрешил PiP. Попробуй открыть видео на сайте источника'}
 }
 if(native||home!==doc||!window.documentPictureInPicture)return fallback()
 let w
 try{
  const ratio=v.videoWidth/v.videoHeight
  const width=Math.round(Math.min(480,540*ratio))
  w=await window.documentPictureInPicture.requestWindow({width,height:Math.round(width/ratio)})
 }catch{return fallback()}
 globalThis.glideSession=w
 const d=w.document,b=d.body
 d.title='Glide'
 const marker=doc.createComment('Glide')
 const originalControls=v.controls
 const originalStyle=v.getAttribute('style')
 const parent=v.parentNode
 v.before(marker)
 let timer
 const abort=new AbortController()
 w.addEventListener('pagehide',()=>{
  abort.abort()
  w.clearTimeout(timer)
  const playing=!v.paused&&!v.ended
  if(marker.parentNode)marker.replaceWith(v)
  else if(parent.isConnected)parent.append(v)
  if(originalStyle===null)v.removeAttribute('style')
  else v.setAttribute('style',originalStyle)
  v.controls=originalControls
  if(playing&&v.isConnected)v.play().catch(()=>{})
  globalThis.glideSession=null
 },{once:true})
 const style=d.createElement('style')
 style.textContent=`
 body{margin:0;background:#050608;color:white;font:13px system-ui;user-select:none}
 section{position:fixed;inset:auto 0 0;padding:44px 14px 12px;background:linear-gradient(transparent,#05070be8);transition:opacity .2s}
 nav{display:flex;align-items:center;gap:4px}
 button{border:none;border-radius:12px;background:transparent;color:inherit;min-width:32px;height:34px;padding:0 6px;font:bold 13px system-ui;display:grid;place-items:center;cursor:pointer}
 button:hover{background:#ffffff30}
 svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round;stroke-width:1.9}
 input{accent-color:#79f2d0;cursor:pointer;width:100%;height:14px;margin:0}
 input+nav{margin-top:4px}
 nav input{width:clamp(45px,14vw,100px)}
 output{margin:auto;font:12px system-ui;font-variant-numeric:tabular-nums;white-space:nowrap}
 .sleep{cursor:none}.sleep section{opacity:0;pointer-events:none}
 @media(max-width:390px){output{display:none}nav{justify-content:space-between}section{padding:30px 6px 6px}}
 @media(max-width:285px){nav input,nav button:nth-child(3),nav button:first-child{display:none}}
 `
 d.head.append(style)
 const running=!v.paused
 b.append(v)
 v.controls=false
 for(const [key,val] of Object.entries({position:'fixed',inset:'0',width:'100%',height:'100%',transform:'none','object-fit':'contain','max-width':'none','max-height':'none',margin:'0','z-index':'auto'}))v.style.setProperty(key,val,'important')
 if(running)v.play().catch(()=>{})
 const add=(tag,p)=>p.appendChild(d.createElement(tag))
 const bar=add('section',b)
 const slider=(p,label,max,step,fn)=>{
  const e=add('input',p)
  e.type='range';e.min=0;e.max=max;e.step=step;e.title=label;e.setAttribute('aria-label',label)
  e.oninput=()=>fn(+e.value)
  return e
 }
 const seek=slider(bar,'Перемотка',1000,1,n=>{if(Number.isFinite(v.duration))v.currentTime=v.duration*n/1000})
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
 const back=button('Назад 10 с',()=>jump(-10),'−10')
 const play=button('Пуск / пауза',toggle)
 const next=button('Вперёд 10 с',()=>jump(10),'+10')
 const clock=add('output',row)
 const sound=button('Звук',mute)
 const volume=slider(row,'Громкость',1,.01,n=>{v.volume=n;v.muted=n===0})
 const speed=button('Скорость · правый клик для сброса',()=>{
  v.playbackRate=[.5,.75,1,1.25,1.5,1.75,2].find(x=>x>v.playbackRate)||.5
 })
 speed.oncontextmenu=e=>{e.preventDefault();v.playbackRate=1}
 const fit=button('Заполнить окно / поместить целиком',()=>{
  v.style.setProperty('object-fit',v.style.objectFit==='contain'?'cover':'contain','important')
 })
 icon(fit,'M3 9V4H9 M15 4H21V9 M21 15V20H15 M9 20H3V15')
 const time=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
 function progress(){
  const finite=Number.isFinite(v.duration)&&v.duration>0
  seek.hidden=!finite
  back.disabled=next.disabled=!finite
  if(finite)seek.value=1000*v.currentTime/v.duration
  clock.textContent=finite?time(v.currentTime)+' / '+time(v.duration):'LIVE'
 }
 function wake(){
  b.classList.remove('sleep');w.clearTimeout(timer)
  if(!v.paused)timer=w.setTimeout(()=>b.classList.add('sleep'),2200)
 }
 function update(){
  icon(play,v.paused?'M6 4L20 12L6 20Z':'M8 5V19M16 5V19')
  icon(sound,'M3 9H7L12 5V19L7 15H3Z '+(v.muted||!v.volume?'M16 9L22 15M22 9L16 15':'M16 9Q19 12 16 15M19 6Q25 12 19 18'))
  volume.value=v.muted?0:v.volume
  speed.textContent=v.playbackRate+'×'
  wake()
 }
 for(const name of ['play','pause','volumechange','ratechange'])v.addEventListener(name,update,{signal:abort.signal})
 v.addEventListener('timeupdate',progress,{signal:abort.signal})
 w.onpointermove=wake
 w.onclick=e=>{if(e.target===v){e.stopPropagation();toggle()}wake()}
 w.onkeydown=e=>{
  const fn=({' ':toggle,ArrowLeft:()=>jump(-10),ArrowRight:()=>jump(10),KeyM:mute,Escape:()=>w.close()})[e.code==='KeyM'?'KeyM':e.key]
  if(fn){e.preventDefault();fn();wake()}
 }
 update();progress()
}
