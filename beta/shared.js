// Only explicitly paired extensions can mirror a theme. No tab or browsing data.
;(()=>{
 const api=chrome.runtime,storage=chrome.storage.local
 const pulse=api.getManifest().name.startsWith('Pulse')
 const themes=['auto','dark','light']
 const readTheme=async()=>{const d=await storage.get(['prefs','theme']);return (pulse?d.prefs?.theme:d.theme)||'auto'}
 let incoming
 const apply=async theme=>{
  if(!themes.includes(theme)||await readTheme()===theme)return
  incoming=theme
  if(pulse){
   const {prefs={}}=await storage.get('prefs')
   await storage.set({prefs:{...prefs,theme}})
  }else await storage.set({theme})
 }
 api.onMessageExternal.addListener((m,s,reply)=>{
  if(!['aven-check','aven-theme'].includes(m?.op)||!s.id||s.tab)return
  ;(async()=>{
   const {pairedId,mirrorPeer}=await storage.get(['pairedId','mirrorPeer'])
   if(!pairedId||pairedId!==s.id)return false
   if(m.op==='aven-check')return {ok:true,mirror:mirrorPeer===pairedId}
   if(mirrorPeer!==pairedId||!themes.includes(m.theme))return false
   await apply(m.theme)
   return true
  })().then(reply,()=>reply(false))
  return true
 })
 chrome.storage.onChanged.addListener((changes,area)=>{
  if(area!=='local')return
  const c=changes[pulse?'prefs':'theme']
  if(!c)return
  const theme=pulse?c.newValue?.theme:c.newValue
  if(theme===incoming){incoming=undefined;return}
  if(!themes.includes(theme)||theme===(pulse?c.oldValue?.theme:c.oldValue))return
  storage.get(['pairedId','mirrorPeer']).then(({pairedId,mirrorPeer})=>{
   if(pairedId&&pairedId===mirrorPeer)return api.sendMessage(pairedId,{op:'aven-theme',theme})
  }).catch(()=>{})
 })
 api.onMessage.addListener((m,s,reply)=>{
  if(s.id!==api.id||!s.tab||s.tab.incognito||s.frameId!==0||!s.url?.startsWith('https://dvizh-labs.github.io/Aven/'))return
  if(!['link-state','mirror-on','mirror-off','disconnect','theme-push'].includes(m?.aven))return
  ;(async()=>{
   const {pairedId,mirrorPeer}=await storage.get(['pairedId','mirrorPeer'])
   if(m.aven==='disconnect'){await storage.remove(['pairedId','mirrorPeer']);return true}
   if(m.aven==='mirror-off'){await storage.remove('mirrorPeer');return true}
   if(!pairedId)return false
   if(m.aven==='theme-push'&&!pulse&&pairedId===mirrorPeer)return api.sendMessage(pairedId,{op:'aven-theme',theme:await readTheme()})
   const peer=await api.sendMessage(pairedId,{op:'aven-check'})
   if(!peer?.ok)return false
   if(m.aven==='link-state')return {ok:true,mirror:mirrorPeer===pairedId&&peer.mirror}
   if(m.aven==='mirror-on'){await storage.set({mirrorPeer:pairedId});return true}
   return false
  })().then(reply,()=>reply(false))
  return true
 })
})()
