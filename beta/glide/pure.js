 // Inserted inside glidePlayer so the function is self-contained in the isolated world.
 async function openPure(){
  const pip=await v.requestPictureInPicture()
  if(home.pictureInPictureElement!==v&&v.getRootNode().pictureInPictureElement!==v)return
  const life=new AbortController(),signal=life.signal
  const state={v,pip,returning:false,exit:async()=>{
   state.returning=true
   try{await home.exitPictureInPicture()}catch(e){state.returning=false;throw e}
  }}
  globalThis.glidePure=state
  const isLive=()=>!!doc.querySelector('.html5-video-player.ytp-live,.ytp-live.ytp-live-active,[data-a-target="player-overlay-live-indicator"]')
  const seek=delta=>{
   if(Number.isFinite(v.duration)&&!isLive())v.currentTime=Math.max(0,Math.min(v.duration,v.currentTime+delta))
  }
  const session=home.defaultView.navigator.mediaSession
  const installed=[]
  // Optional: Media Session has no API to read/restore a site's previous handlers.
  if(cfg.mediaSeek&&session&&Number.isFinite(v.duration)&&!isLive()){
   for(const [action,direction] of [['seekbackward',-1],['seekforward',1]]){
    try{session.setActionHandler(action,()=>seek(direction*cfg.step));installed.push(action)}catch{}
   }
  }
  if(installed.length){
   try{
    session.setActionHandler('seekto',details=>{
     if(Number.isFinite(details.seekTime))seek(details.seekTime-v.currentTime)
    })
    installed.push('seekto')
   }catch{}
  }
  doc.addEventListener('keydown',e=>{
   if(!e.altKey||e.shiftKey||e.metaKey||e.ctrlKey||e.defaultPrevented||e.target.closest?.('input,textarea,select,[contenteditable]'))return
   const key=cfg.keymap.indexOf(e.code.replace(/^Key/,''))
   if(key<0)return
   e.preventDefault()
   if(key===1){if(!e.repeat)v.paused?v.play().catch(()=>{}):v.pause()}
   else seek(key===0?-cfg.step:cfg.step)
  },{signal,capture:true})
  if(cfg.restore)doc.addEventListener('visibilitychange',()=>{
   if(!doc.hidden)state.exit().catch(()=>{})
  },{signal})
  v.addEventListener('leavepictureinpicture',()=>{
   life.abort()
   if(globalThis.glidePure!==state)return
   delete globalThis.glidePure
   for(const action of installed)try{session.setActionHandler(action,null)}catch{}
   // Chrome reports the same event for its own close and return buttons.
   if(!state.returning){
    globalThis.glideDismissed=v
    if(cfg.pausePure&&!v.ended&&!(cfg.automatic&&!doc.hidden))v.pause()
   }
  },{once:true})
 }
