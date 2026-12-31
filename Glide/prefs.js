var defaults={skin:'cinema',edgeSeek:true,wheel:5,previews:true,skipAd:true,rememberSpeed:false,eco:false,autoPiP:false,smartPause:false,blur:false,profile:'normal',captionSize:100,captionColor:'white',captionBg:'dark',captionPos:85,language:'auto',theme:'auto',accent:'mint',gaming:false,compact:false,step:10,width:480,delay:2.2,title:true,clock:true,volume:true,remaining:false,restore:false,stats:false}
var translate=cfg=>(ru,en)=>(cfg.language==='auto'?navigator.language.toLowerCase().startsWith('en'):cfg.language==='en')?en:ru
async function configFor(host){
 const cfg=await chrome.storage.local.get({...defaults,sites:{}})
 return {...cfg,...cfg.sites[host],sites:undefined}
}
