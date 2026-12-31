;(()=>{
 const root=document.documentElement,api=chrome.runtime,manifest=api.getManifest()
 const beta=manifest.name.endsWith(' Beta'),channel=beta?'beta':'stable'
 const me=manifest.name.startsWith('Pulse')?'pulse':'glide'
 const other=me==='pulse'?'glide':'pulse'
 const id=me+(beta?'-beta':''),prefix='data-aven-'
 const trusted=location.origin==='https://dvizh-labs.github.io'&&location.pathname.startsWith('/Aven/')&&top===window
 const bridge='data-bridge-'+id
 if(trusted)root.setAttribute(bridge,'1')
 root.setAttribute(prefix+me,manifest.version)
 function detect(){
  const version=root.getAttribute(prefix+other)
  if(/^\d{1,5}(\.\d{1,5}){1,3}$/.test(version))chrome.storage.local.set({avenPeer:{version,seen:Date.now()}})
 }
 detect()
 new MutationObserver(detect).observe(root,{attributes:true,attributeFilter:[prefix+other]})
 let armedUntil=0
 function pair(){
  const key='data-pair-'+channel+'-',result='data-linked-'+id
  root.setAttribute(key+me,api.id)
  root.setAttribute(result,'pending')
  setTimeout(async()=>{
   const peer=root.getAttribute(key+other)
   if(!/^[a-p]{32}$/.test(peer||'')||peer===api.id){root.setAttribute(result,'error');return}
   try{
    await api.sendMessage({aven:'pair',peer})
    let ok=false
    for(let i=0;i<5&&!ok;i++){
     await new Promise(resolve=>setTimeout(resolve,180))
     const response=await api.sendMessage(peer,{op:'aven-pair',pulse:me==='pulse',beta}).catch(()=>null)
     if(response?.accepted)ok=await api.sendMessage({aven:'confirm-pair',peer})
    }
    root.setAttribute(result,ok?'yes':'error')
   }catch{root.setAttribute(result,'error')}
  },80)
  setTimeout(()=>root.removeAttribute(key+me),1500)
 }
 document.addEventListener('click',e=>{
  if(!e.isTrusted||!api.id)return
  const btn=e.target.closest?.('button')
  if(!btn)return
  if(btn.matches('[data-settings="'+me+'"]'))api.sendMessage({aven:'settings'})
  if(!trusted)return
  if(btn.dataset.pair===channel)pair()
  if(btn.dataset.shared===channel){
   const mode=btn.dataset.mode;root.removeAttribute('data-mode-'+id)
   if(['game','eco','normal','light','dark','auto'].includes(mode))
    api.sendMessage({aven:'shared',mode}).then(ok=>root.setAttribute('data-mode-'+id,ok?mode:'error'))
  }
  if(btn.dataset.updateId===id||btn.id==='apply-all'&&document.querySelector('[data-update-id="'+id+'"]')){
   armedUntil=Date.now()+90000
  }
 },true)
 if(trusted)document.addEventListener('aven-written',()=>{
  if(Date.now()>armedUntil||root.getAttribute('data-written')!==id)return
  armedUntil=0
  api.sendMessage({aven:'reload'}).then(ok=>{
   if(ok)root.setAttribute('data-reload-'+id,'sent')
  }).catch(()=>{})
 })
})()
