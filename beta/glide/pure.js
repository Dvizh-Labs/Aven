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
  const seek=delta=>{
   if(Number.isFinite(v.duration))v.currentTime=Math.max(0,Math.min(v.duration,v.currentTime+delta))
  }
  const session=home.defaultView.navigator.mediaSession
  const installed=[]
  // Optional: Media Session has no API to read/restore a site's previous handlers.
  if(cfg.mediaSeek&&session&&Number.isFinite(v.duration)){
   for(const [action,direction] of [['seekbackward',-1],['seekforward',1]]){
    try{session.setActionHandler(action,()=>seek(direction*cfg.step));installed.push(action)}catch{}
   }
  }
  doc.addEventListener('keydown',e=>{
   if(!e.altKey||e.shiftKey||e.metaKey||e.ctrlKey||e.defaultPrevented||e.target.closest?.('input,textarea,select,[contenteditable]'))return
   if(!['KeyJ','KeyK','KeyL'].includes(e.code))return
   e.preventDefault()
   if(e.code==='KeyK'){if(!e.repeat)v.paused?v.play().catch(()=>{}):v.pause()}
   else seek(e.code==='KeyJ'?-cfg.step:cfg.step)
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
   if(cfg.pausePure&&!state.returning&&!v.ended)v.pause()
  },{once:true})
 }
