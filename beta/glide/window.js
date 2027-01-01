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
