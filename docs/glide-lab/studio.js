const $=s=>document.querySelector(s),pip=$('#pip'),panel=$('#panel'),video=$('video')
const en=localStorage.language==='en',t=(a,b)=>en?b:a
const skins={
 classic:t('Компактная панель с чёткими границами.','A compact, solid control bar.'),
 cinema:t('Управление прямо на видео. Больше места для кадра.','Controls directly over the picture.'),
 floating:t('Отдельная капсула и быстрые переключатели.','Floating controls and quick toggles.')
}
const previewPip={requestWindow:async()=>pip.contentWindow}
const doc=()=>pip.contentDocument
let selected='cinema',gaming=false,ready=false
function resizePreview(){
 const frame=pip.parentElement
 frame.id=frame.id?'':'small'
 $('#size').textContent=frame.id?'↔ 100%':'↔ 435 px'
}
function finishPreview(){
 if(doc().pictureInPictureElement)doc().exitPictureInPicture().catch(()=>{})
 video.pause()
 doc().querySelector('aside').hidden=true
}
function mode(k,send=true){
 if(!Object.hasOwn(skins,k))return
 selected=k
 doc().body.dataset.skin=k
 $('#description').textContent=skins[k]
 for(const el of document.querySelectorAll('[data-mode]'))el.setAttribute('aria-pressed',el.dataset.mode===k)
 if(send)panel.contentWindow.postMessage(k,location.origin)
}
for(const el of document.querySelectorAll('[data-mode]'))el.onclick=()=>mode(el.dataset.mode)
$('#size').onclick=resizePreview
$('#reset').onclick=()=>location.reload()
$('#more').onclick=()=>{
 const menu=doc().querySelector('aside')
 if(!menu)return
 if(menu.hidden)doc().querySelector('nav button:last-child').click()
 else menu.hidden=true
}
addEventListener('message',e=>{
 if(e.origin!==location.origin||e.source!==panel.contentWindow)return
 const {action,value}=e.data||{}
 if(action==='ready')mode(selected)
 if(action==='skin')mode(value,false)
 if(action==='play'){if(video.paused)video.play().catch(()=>{});else video.pause()}
 if(action==='gaming'){gaming=value;doc().body.classList.toggle('game',gaming)}
 if(action==='native')video.requestPictureInPicture().catch(()=>$('#note').textContent=t('Браузер не разрешил PiP','PiP unavailable'))
})
if(en){
 document.documentElement.lang='en'
 $('#more').textContent='Menu •••';$('#reset').textContent='Reset'
 $('#playerLabel').textContent='Player';$('#popupLabel').textContent='Extension popup'
 $('#note').textContent='Try the controls without installing. Chrome adds a site bar above the actual PiP window. Demo preferences stay here.'
}
mode(location.hash.slice(1)||selected)
async function mount(){
 if(ready)return
 ready=true
 await glidePlayer(false,{...defaults,language:en?'en':'ru',skin:selected,gaming},'',false,video)
 doc().querySelector('header span').textContent=t('Закат над озером','Sunset over the lake')
 doc().querySelector('video').hidden=false
 const position=()=>{if(Number.isFinite(video.duration)){video.currentTime=video.duration*.28;video.removeEventListener('durationchange',position)}};video.addEventListener('durationchange',position);position()
}
video.addEventListener('loadeddata',mount,{once:true})
fetch('../dusk.webm').then(r=>r.blob()).then(blob=>video.src=URL.createObjectURL(blob)).catch(()=>video.src='../dusk.webm')
