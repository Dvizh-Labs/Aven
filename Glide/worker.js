importScripts('prefs.js','player.js')
const scripts=['prefs.js','player.js','overlay.js']
async function syncSites(){
 const {origins=[]}=await chrome.permissions.getAll()
 const matches=origins.filter(x=>/^https?:\/\//.test(x)&&x.endsWith('/*')&&!x.includes('chatgpt.site')&&!x.includes('dvizh-labs.github.io')&&!x.includes('*://'))
 const old=await chrome.scripting.getRegisteredContentScripts({ids:['aven-player']})
 if(!matches.length){
  if(old.length)await chrome.scripting.unregisterContentScripts({ids:['aven-player']})
  return
 }
 const spec={id:'aven-player',js:scripts,matches,runAt:'document_idle'}
 if(old.length)await chrome.scripting.updateContentScripts([spec])
 else await chrome.scripting.registerContentScripts([spec])
}
let queued=Promise.resolve()
function sync(){return queued=queued.catch(()=>{}).then(syncSites)}
chrome.permissions.onRemoved.addListener(sync)
chrome.permissions.onAdded.addListener(sync)
chrome.runtime.onInstalled.addListener(({reason})=>{
 sync()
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
chrome.commands?.onCommand?.addListener((key,tab)=>launch(tab,key==='native'))
async function launch(tab,native,src=''){
 if(!tab?.id)return
 let error
 try{
  const cfg=await configFor(new URL(tab.url).hostname)
  const [result]=await chrome.scripting.executeScript({target:{tabId:tab.id},func:glidePlayer,args:[native,cfg,src]})
  error=result?.result||''
 }catch{error='Glide · Open a video tab / Открой вкладку с видео'}
 await chrome.action.setBadgeText({tabId:tab.id,text:error?'!':''})
 await chrome.action.setTitle({tabId:tab.id,title:error||'Glide · Alt+G'})
 return error
}
chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
 if(sender.url!==chrome.runtime.getURL('popup.html')||msg.op!=='switch')return
 chrome.tabs.update(msg.id,{active:true}).then(tab=>launch(tab,false)).then(reply,()=>reply(false))
 return true
})
chrome.runtime.onMessage.addListener((msg,sender)=>{
 if(msg.aven==='settings'&&sender.id===chrome.runtime.id&&/^https:\/\/(aven-extensions\.ribbedchaff33\.chatgpt\.site\/|dvizh-labs\.github\.io\/Aven\/)/.test(sender.url||''))chrome.runtime.openOptionsPage()
})

// Only offer tabs that the user already granted to Glide.
async function videoTabs(source){
 const tabs=await chrome.tabs.query({windowId:source.windowId})
 const found=await Promise.all(tabs.map(async tab=>{
  if(tab.id===source.id||!/^https?:/.test(tab.url||'')||tab.discarded)return
  try{
   const [r]=await chrome.scripting.executeScript({target:{tabId:tab.id},func:()=>[...document.querySelectorAll('video')].some(v=>v.videoWidth&&!v.ended)})
   if(r.result)return {id:tab.id,title:tab.title||new URL(tab.url).hostname}
  }catch{}
 }))
 return found.filter(Boolean)
}
chrome.runtime.onMessage.addListener((m,s,reply)=>{
 if(!s.tab||s.frameId!==0||s.id!==chrome.runtime.id||!/^https?:/.test(s.url||''))return
 if(m.op==='playing'){
  chrome.tabs.query({windowId:s.tab.windowId}).then(tabs=>{
   for(const tab of tabs)if(tab.id!==s.tab.id&&tab.url)chrome.tabs.sendMessage(tab.id,{op:'otherVideo'}).catch(()=>{})
  })
  return
 }
 if(!['alternatives','selectVideo'].includes(m.op))return
 videoTabs(s.tab).then(async tabs=>{
  if(m.op==='alternatives')return tabs
  if(!tabs.some(t=>t.id===m.id))return false
  const tab=await chrome.tabs.update(m.id,{active:true})
  return !(await launch(tab,false))
 }).then(reply,()=>reply(false))
 return true
})

importScripts('bridge.js')
