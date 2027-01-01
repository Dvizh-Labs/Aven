// setPopup persists between service worker restarts. Always keep Settings in the context menu.
function toolbar(mode){
 return chrome.action.setPopup({popup:mode==='launch'?'':'popup.html'})
}
if(chrome.action?.onClicked){
 chrome.action.onClicked.addListener(tab=>launch(tab,false))
 chrome.storage.onChanged.addListener((changes,area)=>{
  if(area==='local'&&changes.direct)toolbar(changes.direct.newValue)
 })
 const syncAction=()=>chrome.storage.local.get('direct').then(({direct})=>toolbar(direct))
 chrome.runtime.onInstalled.addListener(syncAction)
 chrome.runtime.onStartup.addListener(syncAction)
}
