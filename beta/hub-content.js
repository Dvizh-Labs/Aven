;(()=>{
 if(top!==window||location.origin!=='https://dvizh-labs.github.io'||!location.pathname.startsWith('/Aven/'))return
 const api=chrome.runtime,root=document.documentElement
 const product=api.getManifest().name.startsWith('Pulse')?'pulse':'glide'
 const attr='data-mini-'+product
 async function status(){
  const state=await api.sendMessage({aven:'link-state'}).catch(()=>null)
  root.setAttribute(attr,state?.mirror?'sync':state?.ok?'on':'off')
 }
 root.setAttribute('data-plus-'+product,'1')
 status()
 chrome.storage.onChanged.addListener((c,area)=>{
  if(area==='local'&&(c.pairedId||c.mirrorPeer))setTimeout(status,450)
 })
 document.addEventListener('click',async e=>{
  if(!e.isTrusted||!api.id)return
  const btn=e.target.closest('button')
  if(btn?.dataset.pair==='beta'){setTimeout(status,1300);return}
  const aven=btn?.dataset.mini
  if(!['mirror-on','mirror-off','disconnect'].includes(aven))return
  root.removeAttribute('data-result-'+product)
  let ok=await api.sendMessage({aven}).catch(()=>false)
  if(ok&&aven==='mirror-on'&&product==='glide'){
   for(let i=0;i<5;i++){
    await new Promise(resolve=>setTimeout(resolve,160))
    ok=await api.sendMessage({aven:'theme-push'}).catch(()=>false)
    if(ok)break
   }
  }
  root.setAttribute('data-result-'+product,ok?'yes':'no')
  setTimeout(status,200)
 },true)
})()
