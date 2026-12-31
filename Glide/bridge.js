// Pair only during simultaneous clicks in the same top-level Aven Hub tab.
;(()=>{
 const api=chrome.runtime,manifest=api.getManifest()
 const pulse=manifest.name.startsWith('Pulse'),beta=manifest.name.endsWith(' Beta')
 let invitation
 const allowed=s=>s.id===api.id&&s.tab&&!s.tab.incognito&&s.frameId===0&&s.url?.startsWith('https://dvizh-labs.github.io/Aven/')
 api.onMessageExternal.addListener((m,s,reply)=>{
  if(m?.op!=='aven-pair'||!invitation||invitation.expires<Date.now()||invitation.peer!==s.id||invitation.tab!==s.tab?.id||s.frameId!==0||!s.url?.startsWith('https://dvizh-labs.github.io/Aven/')||m.beta!==beta||m.pulse===pulse)return
  reply({accepted:true})
 })
 api.onMessage.addListener((m,s,reply)=>{
  if(!allowed(s))return
  if(m.aven==='reload'){
   reply(true)
   setTimeout(()=>api.reload(),250)
   return
  }
  if(m.aven==='pair'&&/^[a-p]{32}$/.test(m.peer)&&m.peer!==api.id){
   invitation={tab:s.tab.id,peer:m.peer,expires:Date.now()+5000}
   reply(true)
   return
  }
  if(m.aven==='confirm-pair'&&invitation&&invitation.tab===s.tab.id&&invitation.peer===m.peer&&invitation.expires>=Date.now()){
   chrome.storage.local.set({pairedId:m.peer}).then(()=>reply(true),()=>reply(false))
   return true
  }
  if(m.aven==='shared'&&['game','eco','normal','light','dark','auto'].includes(m.mode)){
   const mode=m.mode,theme=['light','dark','auto'].includes(mode)
   ;(async()=>{
    if(pulse){
     const {prefs={}}=await chrome.storage.local.get('prefs')
     await chrome.storage.local.set({prefs:{...prefs,...(theme?{theme:mode}:{eco:mode!=='normal'})}})
     if(!theme)await send({op:'avenGame',patch:{active:mode==='game'}})
    }else await chrome.storage.local.set(theme?{theme:mode}:{gaming:mode==='game',eco:mode==='eco'})
   })().then(()=>reply(true),()=>reply(false))
   return true
  }
 })
})()

// Sync a small explicit selection only. Never copy hosts, pairing or permissions.
;(()=>{
 const {storage,runtime}=chrome
 const pulse=runtime.getManifest().name.startsWith('Pulse')
 const choices={theme:['auto','dark','light'],compact:[true,false],eco:[true,false],...(pulse?{wave:[true,false],lang:['ru','en']}:{language:['ru','en','auto'],skin:['classic','cinema','floating'],step:[5,10,15,30],wheel:[0,1,2,5,10],gaming:[true,false],edgeSeek:[true,false]})}
 const select=obj=>Object.fromEntries(Object.entries(choices).filter(([k,list])=>list.includes(obj?.[k])).map(([k])=>[k,obj[k]]))
 let queue=Promise.resolve()
 async function sync(pull){
  const local=await storage.local.get(['avenSync','prefs',...Object.keys(choices)])
  if(!local.avenSync)return
  const base=pulse?local.prefs:local
  const remote=select((await storage.sync.get('avenAppearance')).avenAppearance)
  const current=select({...defaults,...base})
  if(pull&&Object.keys(remote).length){
   if(Object.keys(remote).some(k=>remote[k]!==current[k]))await storage.local.set(pulse?{prefs:{...base,...remote}}:remote)
  }else if(JSON.stringify(remote)!==JSON.stringify(current))await storage.sync.set({avenAppearance:current})
  await storage.local.remove('avenSyncError')
 }
 storage.onChanged.addListener((c,area)=>{
  if(area==='sync'?c.avenAppearance:area==='local'&&(c.avenSync|| (pulse?c.prefs:Object.keys(choices).some(k=>c[k])))){
   queue=queue.then(()=>sync(area==='sync'||!!c.avenSync)).catch(()=>storage.local.set({avenSyncError:true}))
  }
 })
})()
