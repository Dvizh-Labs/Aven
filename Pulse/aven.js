;(()=>{
 const root=document.documentElement
 const me=chrome.runtime.getManifest().name.startsWith('Pulse')?'pulse':'glide'
 const other=me==='pulse'?'glide':'pulse'
 root.setAttribute('data-aven-'+me,chrome.runtime.getManifest().version)
 const detect=()=>{
  const v=root.getAttribute('data-aven-'+other)
  if(/^\d{1,5}(\.\d{1,5}){1,3}$/.test(v))chrome.storage.local.set({avenPeer:{version:v,seen:Date.now()}})
 }
 detect()
 new MutationObserver(detect).observe(root,{attributes:true,attributeFilter:['data-aven-'+other]})
 document.addEventListener('click',e=>{
  if(e.isTrusted&&e.target.closest?.('[data-settings="'+me+'"]'))chrome.runtime.sendMessage({aven:'settings'})
 })
})()
