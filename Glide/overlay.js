;(()=>{
 if(globalThis.avenOverlay&&globalThis.avenOverlay===chrome.runtime.id)return
 globalThis.avenOverlay=chrome.runtime.id
 let cfg,video,timeout,host,button
 const read=()=>configFor(location.hostname).then(v=>{cfg=v;autoMode()})
 let armed=false
 function autoMode(){
  if(armed===cfg.autoPiP||!navigator.mediaSession)return
  try{
   navigator.mediaSession.setActionHandler('enterpictureinpicture',cfg.autoPiP?()=>{
    if(!cfg.autoPiP||globalThis.glideSession||document.pictureInPictureElement)return
    const current=[...document.querySelectorAll('video')].find(v=>!v.paused&&!v.ended&&v.videoWidth&&!v.muted)
    if(current)glidePlayer(false,{...cfg,automatic:true,restore:true},'',false,current)
   }:null)
   armed=cfg.autoPiP
  }catch{}
 }
 document.addEventListener('playing',e=>{
  const v=e.target
  if(v.localName==='video'&&v.videoWidth&&!v.muted&&v.volume&&chrome.runtime?.id)
   chrome.runtime.sendMessage({op:'playing'}).catch(()=>{})
 },true)
 read()
 chrome.storage.onChanged.addListener(read)
 function hide(){host?.remove();video=null}
 function hover(e){
  if(!cfg||!chrome.runtime?.id)return
  if(e.target===host){clearTimeout(timeout);return}
  const target=[...document.querySelectorAll('video')].find(v=>{
   if(!v.videoWidth||v.ended)return false
   const r=v.getBoundingClientRect()
   return r.width>=200&&r.height>=110&&e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom
  })
  if(!target){hide();return}
  if(!host){
   host=document.createElement('div')
   host.style.cssText='all:initial;position:fixed;z-index:2147483646'
   button=document.createElement('button')
   button.textContent='◱  Glide'
   button.style.cssText='color:white;background:#141518ee;box-shadow:0 2px 9px #0004;border:1px solid #ffffff4a;border-radius:14px;cursor:pointer;font:600 14px system-ui;padding:8px 13px'
   button.onclick=e=>{
    if(!e.isTrusted||!video)return
    const target=video;hide();glidePlayer(false,cfg,target.currentSrc,false,target)
   }
   host.attachShadow({mode:'closed'}).append(button)
  }
  video=target
  const r=video.getBoundingClientRect()
  host.style.top=Math.max(8,r.top+15)+'px';host.style.left=Math.min(innerWidth-106,r.right-110)+'px'
  if(!host.isConnected)(document.fullscreenElement||document.documentElement).append(host)
  clearTimeout(timeout);timeout=setTimeout(hide,cfg.gaming?850:2400)
 }
 let last=0
 document.addEventListener('pointermove',e=>{if(e.timeStamp-last>90||e.target===host){last=e.timeStamp;hover(e)}},{passive:true})
 window.addEventListener('scroll',hide,{passive:true})
 document.addEventListener('visibilitychange',hide)
})()
