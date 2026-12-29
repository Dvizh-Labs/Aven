const defaults={language:'auto',theme:'auto',accent:'mint',gaming:false,compact:false,step:10,width:480,delay:2.2,title:true,clock:true,volume:true,remaining:false,restore:false,stats:false}
const translate=cfg=>(ru,en)=>(cfg.language==='auto'?navigator.language.toLowerCase().startsWith('en'):cfg.language==='en')?en:ru
