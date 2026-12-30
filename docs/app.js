function ribbon(){
 let paths=''
 for(let i=0;i<88;i++){
  const k=i/87
  paths+='<path d="M 0 '+(258-88*k)+' C 180 '+(96+400*k)+' 232 '+(460-520*k)+' 384 '+(222-120*k)+' S 553 '+(18+465*k)+' 765 '+(100+116*k)+'"/>'
 }
 return '<svg viewBox="0 0 765 415" aria-hidden="true"><defs><linearGradient id="wave"><stop stop-color="#96aaff" stop-opacity="0"/><stop offset=".28" stop-color="#8071ff"/><stop offset=".55" stop-color="#d8baff"/><stop offset=".8" stop-color="#ff9b89"/><stop offset="1" stop-color="#ffbc81" stop-opacity=".06"/></linearGradient></defs><g stroke="url(#wave)" fill="none" stroke-width="1.15" opacity=".78">'+paths+'</g></svg>'
}
const valid=v=>typeof v==='string'&&/^\d{1,5}(\.\d{1,5}){0,3}$/.test(v)
function compare(a,b){
 const p=a.split('.'),q=b.split('.')
 for(let i=0;i<4;i++){const diff=Number(p[i]||0)-Number(q[i]||0);if(diff)return diff}
 return 0
}
const $=s=>document.querySelector(s)
const main=$('main'),ids=['pulse','glide']
let en=localStorage.language==='en',light=localStorage.theme?localStorage.theme==='light':matchMedia('(prefers-color-scheme: light)').matches
const t=(ru,eng)=>en?eng:ru
const name=id=>id.startsWith('pulse')?'Pulse':'Glide'
const btn=(route,title,style='btn')=>'<a class="'+style+'" href="#'+route+'">'+title+'</a>'
const link=(id,label=t('Скачать ZIP','Download ZIP'))=>'<a class="btn primary" download href="downloads/'+builds[id].file+'">'+label+'</a>'
const page=(title,text)=>'<div class="page"><h1>'+title+'</h1><p>'+text+'</p></div>'
const desc=id=>id==='pulse'?t('Меняй громкость каждой вкладки, выделяй речь и выравнивай звук во время игры.','Mix audio across tabs, bring out dialogue and level sound while you play.'):t('Смотри видео поверх игры или документа и управляй просмотром в мини-плеере.','Keep a video above your game or document with controls in the mini player.')
const change=id=>id==='pulse'?t('Aven Connect показывает, когда в последний раз обнаружен Glide. Экспорт настроек доступен в Pulse.','Aven Connect shows when Glide was last detected. Export your settings in Pulse.'):t('Кнопка над видео, список вкладок, профили сайтов и резервные копии.','Video overlay button, tab picker, per-site preferences and backups.')
const experiments=id=>id==='pulse'?t('В поле громкости нажми ↑ или ↓ для шага в 1%. С Shift шаг составит 10%.','Use ↑ or ↓ in the volume field for 1% steps. Hold Shift for 10%.'):t('Попробуй клавиши J и L для перемотки на 5 секунд и K для паузы.','Try J and L to jump five seconds, and K to pause.')
function card(id,full=false){
 const sound=id==='pulse'
 const demos=sound?'<div class="panel"><div class="row">'+t('Громкость вкладки','Tab volume')+'<output>125%</output></div><div class="bars">'+Array.from({length:48},()=>'<i></i>').join('')+'</div><input aria-label="Pulse" id="gain" type="range" max="300" value="125"></div>':'<div class="screen"><video aria-label="Glide" preload="metadata" playsinline loop muted poster="dusk.webp" src="dusk.webm"></video><div class="row"><button id="play" aria-label="'+t('Пуск или пауза','Play or pause')+'">▶</button><input type="range" value="0" max="1000" aria-label="'+t('Перемотка','Seek')+'" id="pos"><time>0:00</time><button aria-label="Picture in Picture" title="Picture in Picture" id="pip">⛶</button></div></div>'
 return '<section class="card"><div class="art '+id+'">'+demos+'<span class="demo">'+t('Демо','Demo')+'</span></div><div class="info"><div class="row"><h2>'+name(id)+'</h2><small>v'+builds[id].version+'</small></div><p>'+desc(id)+'</p><div class="actions">'+(full?(sound?'<button id="tone" class="primary">'+t('Проверить звук','Test sound')+'</button>':'<button class="primary" id="float">Picture in Picture</button>')+link(id):link(id)+btn(id,t('Подробнее','Explore')))+'</div><span role="status" id="note-'+id+'"></span></div></section>'
}
function install(){
 return page(t('Установка','Installation'),t('Chrome 116 или новее на компьютере. Каждое расширение работает самостоятельно.','Desktop Chrome 116 or later. Both extensions work independently.'))+
 '<article><h2>'+t('Выбери расширение','Choose your extension')+'</h2><p>'+t('Распакуй ZIP в постоянную папку. Если расширение уже установлено, открой Aven Update.','Extract the ZIP into a permanent folder. Already installed? Go to Aven Update.')+'</p><div class="actions">'+link('pulse','Pulse')+link('glide','Glide')+btn('updates','Aven Update')+'</div></article><article><h2>'+t('Добавь в браузер','Add to browser')+'</h2><ol><li>'+t('Вставь в адресную строку','Paste into your address bar')+' <code>chrome://extensions</code></li><li>'+t('Включи режим разработчика и нажми «Загрузить распакованное расширение».','Enable Developer mode and click Load unpacked.')+'</li><li>'+t('Выбери папку с manifest.json и закрепи значок. Обнови вкладки с видео.','Choose the folder with manifest.json, pin the icon and refresh your video tabs.')+'</li></ol><button id="copy">'+t('Копировать адрес','Copy address')+'</button></article>'
}
const read=id=>document.documentElement.getAttribute('data-'+(id.endsWith('-beta')?'beta':'aven')+'-'+id.split('-')[0])
function connect(){
 const both=ids.every(id=>valid(read(id))&&compare(read(id),id==='glide'?'1.5.0':'4.9.2')>=0)
 return '<h2>Aven Connect</h2><p>'+ (both?t('Pulse и Glide обнаружены вместе. В настройках сохранится дата этой проверки.','Pulse and Glide found together. Settings will show the date of this check.'):t('Открой страницу с обоими расширениями. Они запомнят версию друг друга и дату проверки.','Visit with both extensions enabled to remember each other’s version and detection date.'))+'</p><div class="actions">'+ids.map(id=>valid(read(id))&&compare(read(id),id==='glide'?'1.5.0':'4.9.2')>=0?'<button data-settings="'+id+'">'+name(id)+' '+read(id)+' · '+t('Настройки','Settings')+'</button>':btn(id,name(id)+' · '+(valid(read(id))?t('Обнови для Connect','Update for Connect'):t('Не обнаружено','Not detected')))).join('')+'</div>'
}
function updateCard(id){
 const r=builds[id]
 return '<article><div class="row"><h2>'+name(id)+'</h2><small>'+r.version+'</small></div><div role="status" class="status" id="state-'+id+'"></div><p>'+(id.endsWith('-beta')?experiments(id.split('-')[0]):change(id))+'</p><div class="actions" id="download-'+id+'"></div><details><summary>'+t('Выбрать manifest.json','Choose manifest.json')+'</summary><p>'+t('Из папки установленного расширения. Файл остаётся на устройстве.','From your extension folder. The file stays local.')+'</p><input aria-label="'+id+' manifest.json" type="file" accept=".json" data-app="'+id+'"></details><details><summary>SHA-256</summary><code>'+r.sha256+'</code></details></article>'
}
function check(id,v){
 const el=$('#state-'+id)
 if(!el)return
 const c=valid(v)?compare(v,builds[id].version):null
 el.textContent=c===null?t('Версия не определена','Version not detected'):v+' · '+(c<0?t('Есть обновление','Update available'):c===0?t('Актуальная версия','Up to date'):t('Новее версии в каталоге','Newer than catalog'))
 $('#download-'+id).innerHTML=c>0?'':link(id,c===null?t('Скачать ZIP','Download ZIP'):c===0?t('Скачать повторно','Download again'):t('Скачать обновление','Download update'))
}
function detect(){
 for(const id of Object.keys(builds))check(id,read(id))
 if($('#peer'))$('#peer').innerHTML=connect()
}
function updatePage(beta){
 const intro=beta?t('Отдельные тестовые сборки. Отключи основную версию и установи Beta из отдельной папки. Горячие клавиши назначаются вручную.','Separate test builds. Disable stable first, then load Beta from a separate folder. Assign shortcuts manually.'):t('Проверь установленные версии. Для старых сборок можно выбрать manifest.json вручную.','Check your extensions. For older builds choose manifest.json manually.')
 return page(beta?'Aven Beta':'Aven Update',intro)+'<div class="actions">'+btn(beta?'updates':'beta',beta?'Aven Update':'Aven Beta')+btn('restore','Aven Restore')+'<button id="scan">'+t('Обновить данные','Refresh')+'</button></div><div class="grid">'+ids.map(id=>updateCard(id+(beta?'-beta':''))).join('')+'</div><article><h2>'+t('Как обновить','Apply the update')+'</h2><p>'+t('Распакуй ZIP. Замени файлы в прежней папке, сохрани путь к manifest.json. Открой chrome://extensions и нажми круглую стрелку на карточке. Обнови эту страницу.','Extract the ZIP. Replace files in the same folder, keeping the path to manifest.json. Open chrome://extensions, click Reload on the extension and refresh this page.')+'</p>'+btn('install',t('Первая установка','First install'))+'</article><article id="peer"></article>'
}
function restore(){
 return page('Aven Restore',t('Настройки хранятся на устройстве. Экспортируй их в JSON перед сменой компьютера или переходом в Beta.','Your settings stay on your device. Export JSON before moving computers or trying Beta.'))+'<article id="peer"></article><article><h2>'+t('Перенос настроек','Move settings')+'</h2><p>'+t('Нажми кнопку настроек выше или открой параметры расширения через правый клик по его значку. Выбери «Экспорт», затем «Импорт» на новом устройстве. В обоих расширениях можно отменить импорт. Копия может содержать домены профилей.','Open settings above or right-click the extension icon. Choose Export and then Import on the new device. Both extensions support undo. Backups can include profile domains.')+'</p><label>'+t('Проверить структуру копии локально','Check backup format locally')+'<br><input id="backup" type="file" accept=".json"></label><p id="backup-result" role="status"></p></article>'
}
function home(){
 return '<div class="hero"><div class="tag">Aven　/　'+t('Расширения для Chrome','Chrome extensions')+'</div><h1>'+t('Звук и видео<br>под контролем','Your sound.<br>Your screen.')+'</h1><p>'+t('Настраивай звук во вкладках и смотри видео поверх игры. Бесплатно, без рекламы и подписок.','Tune each tab and keep video above your game. Free, with no ads or subscriptions.')+'</p><div class="actions">'+btn('playground',t('Попробовать','Try the demos'),'btn primary')+btn('install',t('Установка','Install'))+'</div>'+ribbon()+'</div><div class="grid">'+ids.map(id=>card(id)).join('')+'</div><article id="peer"></article><div class="grid">'+[['restore','Restore',t('Перенос настроек','Move your preferences')],['beta','Beta',t('Тестовые сборки','Experimental builds')]].map(([id,title,body])=>'<article><h2>Aven '+title+'</h2><p>'+body+'</p>'+btn(id,t('Открыть','Open'))+'</article>').join('')+'</div>'
}
function product(id){
 return page(name(id),desc(id))+'<div class="grid">'+card(id,true)+'<article><h2>'+t('Как пользоваться','Getting started')+'</h2><p>'+(id==='pulse'?t('Нажми Pulse на вкладке с аудио и измени громкость. Для речи попробуй усиление диалогов. Здесь ползунок управляет только коротким тестовым тоном.','Click Pulse on an audio tab and move the slider. Try dialogue boost for speech. This demo controls a short test tone only.'):t('Нажми Alt + G на вкладке с видео. В меню Glide включи кнопку над роликом и обнови страницу. Крестик ставит видео на паузу, стрелка возвращает во вкладку. Для стандартного PiP нажми Alt + Shift + G.','Press Alt + G on a video tab. Enable the overlay in Glide and reload the tab. Close pauses video, the return button keeps playing. Alt + Shift + G opens native PiP.'))+'</p><p>'+change(id)+'</p>'+btn('install',t('Установка','Install'))+'</article></div>'
}
let audioCtx,amp
function playDemo(){
 const gain=$('#gain')
 if(gain){
  gain.oninput=()=>{
   $('output').textContent=gain.value+'%'
   if(amp)amp.gain.setTargetAtTime(gain.value*.00018,audioCtx.currentTime,.04)
   document.querySelectorAll('.bars i').forEach((el,i)=>el.style.height=3+Math.abs(Math.sin(i*.32)*Math.cos(i*2.4))*Math.sqrt(gain.value/300)*48+'px')
  }
  gain.oninput()
  if($('#tone'))$('#tone').onclick=async()=>{
   const note=$('#note-pulse')
   try{
    if(!audioCtx)audioCtx=new AudioContext()
    await audioCtx.resume()
    if(amp)amp.disconnect()
    const tone=audioCtx.createOscillator()
    amp=audioCtx.createGain()
    const local=amp
    tone.frequency.value=330
    amp.gain.value=0
    tone.connect(amp).connect(audioCtx.destination)
    gain.oninput();tone.start();tone.stop(audioCtx.currentTime+2)
    note.textContent=t('Играет тестовый тон','Playing test tone')
    tone.onended=()=>{if(amp===local){local.disconnect();amp=null;note.textContent=''}}
   }catch{note.textContent=t('Браузер заблокировал звук','Audio blocked')}
  }
 }
 const v=$('video')
 if(!v)return
 const note=$('#note-glide')
 v.onplay=()=>$('#play').textContent='Ⅱ'
 v.onpause=()=>{if($('#play'))$('#play').textContent='▶'}
 v.ontimeupdate=()=>{
  if(!$('#pos')||!v.duration)return
  $('#pos').value=1000*v.currentTime/v.duration
  $('time').textContent='0:'+String(Math.floor(v.currentTime)).padStart(2,'0')
 }
 $('#pos').oninput=e=>{if(v.duration)v.currentTime=e.target.value*v.duration/1000}
 $('#play').onclick=()=>v.paused?v.play().catch(()=>note.textContent=t('Видео недоступно','Video unavailable')):v.pause()
 $('#pip').onclick=async()=>{
  try{
   if(document.pictureInPictureElement===v)await document.exitPictureInPicture()
   else{await v.play();await v.requestPictureInPicture()}
   note.textContent=''
  }catch{note.textContent=t('Браузер не разрешил PiP. Попробуй Chrome на ПК.','PiP unavailable. Try desktop Chrome.')}
 }
 if($('#float'))$('#float').onclick=$('#pip').onclick
}
function wizard(){
 const list=[...document.querySelectorAll('article ol li')]
 if(!list.length)return
 let step=0
 const buttons=document.createElement('div')
 buttons.className='actions'
 const back=document.createElement('button'),next=document.createElement('button'),hint=document.createElement('span')
 hint.setAttribute('role','status')
 const copy=$('#copy')
 copy.after(buttons)
 buttons.append(back,hint,next)
 back.textContent=t('Назад','Back')
 function draw(){
  list.forEach((el,i)=>el.hidden=i!==step)
  copy.hidden=step!==0
  back.disabled=step===0
  next.textContent=step===2?t('Проверить установку','Check installation'):t('Дальше','Next')
  hint.textContent=(step+1)+' / 3'
 }
 back.onclick=()=>{if(step>0)step--;draw()}
 next.onclick=()=>{
  if(step===2){location.hash='updates';location.reload();return}
  step++;draw()
 }
 draw()
}
function wire(){
 wizard()
 detect()
 if($('#scan'))$('#scan').onclick=()=>location.reload()
 if($('#copy'))$('#copy').onclick=async e=>{
  const button=e.currentTarget
  try{await navigator.clipboard.writeText('chrome://extensions');button.textContent=t('Скопировано','Copied')}catch{button.textContent='chrome://extensions'}
 }
 document.querySelectorAll('[data-app]').forEach(input=>input.onchange=async()=>{
  const id=input.dataset.app,f=input.files[0]
  if(!f)return
  try{
   if(f.size>131072)throw Error()
   const m=JSON.parse(await f.text())
   if(!valid(m.version)||!new RegExp('^'+name(id)+'( |$)','i').test(m.name)||!m.manifest_version||id.endsWith('-beta')!==/ Beta$/.test(m.name))throw Error()
   check(id,m.version)
  }catch{check(id,null);$('#state-'+id).textContent=t('Проверь расширение и канал сборки','Check product and release channel')}
 })
 if($('#backup'))$('#backup').onchange=async e=>{
  const f=e.target.files[0],out=$('#backup-result')
  if(!f)return
  try{
   if(f.size>12000000)throw Error()
   const m=JSON.parse(await f.text())
   const record=x=>x&&typeof x==='object'&&!Array.isArray(x)
   if(m.schema!==1||!(m.app==='Pulse'&&record(m.prefs)&&record(m.personal)||m.app==='Glide'&&record(m.data?.sites)&&record(m.data)&&typeof m.data.gaming==='boolean'))throw Error()
   out.textContent=m.app+' · '+t('Формат распознан. Для восстановления открой настройки расширения.','Format recognized. Import in extension settings.')
  }catch{out.textContent=t('Формат не распознан','Unrecognized backup')}
 }
 playDemo()
}
function render(){
 if(amp){amp.disconnect();amp=null}
 const route=location.hash.slice(1)||'home'
 document.documentElement.lang=en?'en':'ru'
 document.documentElement.classList.toggle('light',light)
 $('header .wrap').innerHTML='<a class="brand" href="#home"><img src="a.svg" alt="">Aven</a><nav>'+[['pulse','Pulse'],['glide','Glide'],['playground','Playground'],['install',t('Установка','Install')]].map(([id,label])=>btn(id,label,id===route?'active':'')).join('')+'</nav><div class="tools"><button id="lang">'+(en?'RU':'EN')+'</button><button aria-label="'+t('Сменить тему','Change theme')+'" id="theme">'+(light?'☾':'☼')+'</button>'+btn('updates',t('Обновления','Updates'),'update')+'</div>'
 $('footer').innerHTML='<span>Aven　/　Dvizh Labs</span>'+[['changes',t('Что нового','What’s new')],['restore','Restore'],['beta','Beta'],['updates','Update']].map(([id,label])=>btn(id,label,'')).join('')
 $('#lang').onclick=()=>{en=!en;localStorage.language=en?'en':'ru';render()}
 $('#theme').onclick=()=>{light=!light;localStorage.theme=light?'light':'dark';document.documentElement.classList.toggle('light',light)}
 const pages={home,install,restore,updates:()=>updatePage(false),beta:()=>updatePage(true),
 playground:()=>page('Aven Playground',t('Попробуй короткий тестовый звук и видео в стандартном PiP браузера. Демонстрации работают без установки.','Try a short test tone and native browser PiP. No installation needed.'))+'<div class="grid">'+ids.map(id=>card(id,true)).join('')+'</div>',
 changes:()=>page(t('Что нового','What’s new'),'Aven 2.0')+ids.map(id=>'<article><h2>'+name(id)+' '+builds[id].version+'</h2><p>'+change(id)+'</p>'+btn('updates','Aven Update')+'</article>').join('')}
 main.innerHTML=ids.includes(route)?product(route):Object.hasOwn(pages,route)?pages[route]():home()
 wire()
 document.title=($('h1')?.innerText||'Aven').replace(/\n/g,' ')+' · Aven'
 window.scrollTo(0,0)
}
new MutationObserver(detect).observe(document.documentElement,{attributes:true,attributeFilter:['data-aven-pulse','data-aven-glide','data-beta-pulse','data-beta-glide']})
addEventListener('hashchange',render)
render()
