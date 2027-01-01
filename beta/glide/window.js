 if(cfg.rememberSize&&rt?.id&&!chrome.extension?.inIncognitoContext){
  let pending,last
  const persist=()=>{
   if(!last||!rt.id)return
   const size=last
   last=null
   chrome.storage.local.set({['size:'+location.hostname]:size}).catch(()=>{})
  }
  w.addEventListener('resize',()=>{
   if(w.innerWidth<180||w.innerHeight<100||b.classList.contains('chat'))return
   last={width:w.innerWidth,height:w.innerHeight}
   w.clearTimeout(pending)
   pending=w.setTimeout(persist,350)
  },{signal:abort.signal})
  abort.signal.addEventListener('abort',persist,{once:true})
 }
// Chromium may block programmatic resize without user activation. Try once
// after a drag settles and never chase a size refused by the window manager.
{
 let pending,previous=[w.innerWidth,w.innerHeight],target=null
 function settle(){
  const width=w.innerWidth,height=w.innerHeight
  const ratio=v.videoWidth/v.videoHeight
  const vertical=Math.abs(height-previous[1])*ratio>Math.abs(width-previous[0])
  previous=[width,height]
  if(!cfg.lockRatio||!Number.isFinite(ratio)||ratio<=0||b.classList.contains('chat')||w.closed)return
  if(Math.abs(width-height*ratio)<3)return
  const x=Math.round(Math.min(vertical?height*ratio:width,w.screen.availWidth-24,(w.screen.availHeight-80)*ratio))
  const y=Math.round(x/ratio)
  if(x<180||y<100||target===x+'x'+y)return
  target=x+'x'+y
  try{w.resizeTo(x+w.outerWidth-width,y+w.outerHeight-height)}catch{}
 }
 const schedule=()=>{
  w.clearTimeout(pending)
  pending=w.setTimeout(settle,180)
 }
 w.addEventListener('resize',()=>{
  if(Math.abs(w.innerWidth-w.innerHeight*v.videoWidth/v.videoHeight)<3)target=null
  schedule()
 },{signal:abort.signal})
 v.addEventListener('resize',()=>{target=null;schedule()},{signal:abort.signal})
 abort.signal.addEventListener('abort',()=>w.clearTimeout(pending),{once:true})
}
