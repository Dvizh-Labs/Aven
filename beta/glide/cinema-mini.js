 if(rt?.id&&!chrome.extension?.inIncognitoContext)chrome.storage.local.get('pairedId').then(({pairedId})=>{
  if(!pairedId||abort.signal.aborted)return
  const box=add('div',extra)
  box.hidden=true
  const load=miniPanel(box,t,patch=>rt.sendMessage(pairedId,{op:'miniPulse',...patch}))
  const open=entry(rootPanel,'Mini Pulse',0,()=>{
   box.hidden=false
   show(extra,t('Ещё','More'))
   extra.prepend(box)
   load()
  })
  open.textContent='›'
 })
