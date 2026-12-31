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
const assets=new URL('.',document.currentScript.src).href
let prefs
try{prefs=window.localStorage}catch{prefs={}}
const remember=(key,value)=>{try{prefs[key]=value}catch{}}
let en=prefs.language==='en',light=prefs.theme?prefs.theme==='light':matchMedia('(prefers-color-scheme: light)').matches
const t=(ru,eng)=>en?eng:ru
const name=id=>id.startsWith('pulse')?'Pulse':'Glide'
const btn=(route,title,style='btn')=>'<a class="'+style+'" href="#'+route+'">'+title+'</a>'
const link=(id,label=t('Скачать ZIP','Download ZIP'))=>'<a class="btn primary" download href="'+assets+'downloads/'+builds[id].file+'">'+label+'</a>'
const page=(title,text)=>'<div class="page"><h1>'+title+'</h1><p>'+text+'</p></div>'
const desc=id=>id==='pulse'?t('Меняй громкость каждой вкладки, выделяй речь и выравнивай звук во время игры.','Mix audio across tabs, bring out dialogue and level sound while you play.'):t('Смотри видео поверх игры или документа и управляй просмотром в мини-плеере.','Keep a video above your game or document with controls in the mini player.')
const change=id=>id==='pulse'?t('Профили наушников G435 и кино, переключатель выравнивания и индикатор ограничения пиков.','G435 and cinema profiles, a leveling switch and a peak reduction indicator.'):t('Переключение видео, профили изображения, субтитры HTML5 и Mini Pulse. Авто-PiP по умолчанию выключен.','Video switching, picture profiles, HTML5 captions and Mini Pulse. Auto PiP is off by default.')
const experiments=id=>id==='pulse'?t('В поле громкости нажми ↑ или ↓ для шага в 1%. С Shift шаг составит 10%.','Use ↑ or ↓ in the volume field for 1% steps. Hold Shift for 10%.'):t('Три стиля плеера и компактное окно. Выбери «Настройки сайта → Стиль Glide». Исправлен запуск фонового процесса.','Three player styles and a compact popup. Open Site settings → Glide style. Fixed background worker startup.')
function card(id,full=false){
 const sound=id==='pulse'
 const demos=sound?'<div class="panel"><div class="row">'+t('Громкость вкладки','Tab volume')+'<output>125%</output></div><div class="bars">'+Array.from({length:48},()=>'<i></i>').join('')+'</div><input aria-label="Pulse" id="gain" type="range" max="300" value="125"></div>':'<div class="screen"><video aria-label="Glide" preload="metadata" playsinline loop muted poster="'+assets+'dusk.webp" src="'+assets+'dusk.webm"></video><div class="row"><button id="play" aria-label="'+t('Пуск или пауза','Play or pause')+'">▶</button><input type="range" value="0" max="1000" aria-label="'+t('Перемотка','Seek')+'" id="pos"><time>0:00</time><button aria-label="Picture in Picture" title="Picture in Picture" id="pip">⛶</button></div></div>'
 return '<section class="card"><div class="art '+id+'">'+demos+'<span class="demo">'+t('Демо','Demo')+'</span></div><div class="info"><div class="row"><h2>'+name(id)+'</h2><small>v'+builds[id].version+'</small></div><p>'+desc(id)+'</p><div class="actions">'+(full?(sound?'<button id="tone" class="primary">'+t('Проверить звук','Test sound')+'</button>':'<button class="primary" id="float">Picture in Picture</button>')+link(id):link(id)+btn(id,t('Подробнее','Explore')))+'</div><span role="status" id="note-'+id+'"></span></div></section>'
}
function install(){
 return page(t('Установка','Installation'),t('Chrome 116 или новее на компьютере. Каждое расширение работает самостоятельно.','Desktop Chrome 116 or later. Both extensions work independently.'))+
 '<aside class="mobile">'+t('Устанавливай расширения на компьютере. Сохрани ссылку, чтобы продолжить позже.','Install on a computer. Save the link to continue later.')+' <button id="send">'+t('Скопировать ссылку','Copy link')+'</button></aside><article><h2>'+t('Выбери расширение','Choose your extension')+'</h2><p>'+t('Распакуй ZIP в постоянную папку. Если расширение уже установлено, открой Aven Update.','Extract the ZIP into a permanent folder. Already installed? Go to Aven Update.')+'</p><div class="actions">'+link('pulse','Pulse')+link('glide','Glide')+btn('updates','Aven Update')+'</div></article><article><h2>'+t('Добавь в браузер','Add to browser')+'</h2><ol><li>'+t('Вставь в адресную строку','Paste into your address bar')+' <code>chrome://extensions</code></li><li>'+t('Включи режим разработчика и нажми «Загрузить распакованное расширение».','Enable Developer mode and click Load unpacked.')+'</li><li>'+t('Выбери папку с manifest.json и закрепи значок. Обнови вкладки с видео.','Choose the folder with manifest.json, pin the icon and refresh your video tabs.')+'</li></ol><button id="copy">'+t('Копировать адрес','Copy address')+'</button></article>'
}
const read=id=>document.documentElement.getAttribute('data-'+(id.endsWith('-beta')?'beta':'aven')+'-'+id.split('-')[0])
function connect(){
 const both=ids.every(id=>valid(read(id))&&compare(read(id),id==='glide'?'1.5.0':'4.9.2')>=0)
 return '<h2>Aven Connect</h2><p>'+ (both?t('Pulse и Glide обнаружены вместе. В настройках сохранится дата этой проверки.','Pulse and Glide found together. Settings will show the date of this check.'):t('Открой страницу с обоими расширениями. Они запомнят версию друг друга и дату проверки.','Visit with both extensions enabled to remember each other’s version and detection date.'))+'</p><div class="actions">'+ids.map(id=>valid(read(id))&&compare(read(id),id==='glide'?'1.5.0':'4.9.2')>=0?'<button data-settings="'+id+'">'+name(id)+' '+read(id)+' · '+t('Настройки','Settings')+'</button>':btn(id,name(id)+' · '+(valid(read(id))?t('Обнови для Connect','Update for Connect'):t('Не обнаружено','Not detected')))).join('')+'</div>'
}
function updateCard(id){
 const r=builds[id]
 return '<article><div class="row"><h2>'+name(id)+'</h2><small>'+r.version+'</small></div><div role="status" class="status" id="state-'+id+'"></div><p>'+(id.endsWith('-beta')?experiments(id.split('-')[0]):change(id))+'</p><div class="actions" id="download-'+id+'"></div><details><summary>'+t('Выбрать manifest.json','Choose manifest.json')+'</summary><p>'+t('Из папки установленного расширения. Файл остаётся на устройстве.','From your extension folder. The file stays local.')+'</p><input aria-label="'+id+' manifest.json" type="file" accept=".json" data-app="'+id+'"></details>'+verifyZip(id)+rollback(id)+'</article>'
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
 const anyUpdate=ids.some(id=>valid(read(id))&&compare(read(id),builds[id].version)<0)
 $('.update')?.classList.toggle('fresh',anyUpdate)
}
function updatePage(beta){
 const intro=beta?t('Отдельные тестовые сборки. Отключи основную версию и установи Beta из отдельной папки. Горячие клавиши назначаются вручную.','Separate test builds. Disable stable first, then load Beta from a separate folder. Assign shortcuts manually.'):t('Проверь установленные версии. Для старых сборок можно выбрать manifest.json вручную.','Check your extensions. For older builds choose manifest.json manually.')
 return page(beta?'Aven Beta':'Aven Update',intro)+'<div class="actions">'+(beta?'<a class="btn primary" href="'+assets+'glide-lab/">'+t('Сравнить три стиля Glide','Compare Glide styles')+'</a>':'')+btn(beta?'updates':'beta',beta?'Aven Update':'Aven Beta')+btn('restore','Aven Restore')+btn('help',t('Помощь','Help'))+'<button id="scan">'+t('Обновить данные','Refresh')+'</button></div><div class="grid">'+ids.map(id=>updateCard(id+(beta?'-beta':''))).join('')+'</div><article><h2>'+t('Как обновить','Apply the update')+'</h2><p>'+t('Распакуй ZIP. Замени файлы в прежней папке, сохрани путь к manifest.json. Открой chrome://extensions и нажми круглую стрелку на карточке. Обнови эту страницу.','Extract the ZIP. Replace files in the same folder, keeping the path to manifest.json. Open chrome://extensions, click Reload on the extension and refresh this page.')+'</p>'+btn('install',t('Первая установка','First install'))+'</article><article id="peer"></article><article><h2>'+t('Основная версия и Beta','Stable and Beta')+'</h2><p>'+t('Основная сборка подходит для повседневного использования. Beta ставится отдельно, без назначенных горячих клавиш. Отключи вторую копию на время проверки.','Use the main build for daily use. Beta installs separately without default shortcuts. Disable the other copy during testing.')+'</p>'+ids.map(id=>'<p><b>'+name(id)+'</b>　'+builds[id].version+' → '+builds[id+'-beta'].version+' Beta<br>'+experiments(id)+'</p>').join('')+'</article>'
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
 if(!list.length||!$("#copy"))return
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
 wireExtra()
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
const repo='https://github.com/Dvizh-Labs/Aven'
const external=(url,title)=>'<a class="btn" target="_blank" rel="noopener noreferrer" href="'+url+'">'+title+' ↗</a>'
const archive={pulse:['5.0.0','4.9.2'],glide:['2.0.0','1.5.0'],'pulse-beta':['5.1.0','4.10.0'],'glide-beta':['2.1.0','1.6.0']}
function rollback(id){
 const prefix=id.endsWith('-beta')?name(id)+'-Beta':name(id)
 return '<details><summary>'+t('Предыдущие версии','Older versions')+'</summary><p>'+t('Сохрани настройки через «Экспорт». Замени файлы в той же папке и перезагрузи расширение. Старые версии могут не распознать новые настройки.','Export your settings, replace files in the same folder and reload the extension. Older versions may not recognize newer settings.')+'</p><div class="actions">'+archive[id].map(v=>'<a class="btn" download href="'+assets+'downloads/'+prefix+'-'+v+'.zip">'+v+' ↓</a>').join('')+'</div></details>'
}
function verifyZip(id){
 return '<details><summary>'+t('Проверить ZIP','Verify ZIP')+'</summary><p>'+t('Выбери скачанный файл. Проверка SHA-256 выполняется на устройстве.','Choose the downloaded ZIP. SHA-256 is checked on this device.')+'</p><code>'+builds[id].file+'</code><br><input type="file" data-zip="'+id+'" aria-label="ZIP '+id+'" accept=".zip"><div role="status"></div><code>'+builds[id].sha256+'</code></details>'
}
function hub(){
 return page('Aven Hub',t('Расширения в этом браузере. Для проверки включи их и обнови страницу.','Extensions in this browser. Enable them and refresh this page to check.'))+
 '<article id="peer"></article><article><h2>Mini Pulse</h2><p>'+t('Регулируй усиление Pulse прямо в окне Glide. Для этого нужны оба расширения на компьютере.','Adjust Pulse gain from the Glide window. Both desktop extensions are required.')+'</p><ol>'+
 [t('Открой настройки каждого расширения и раскрой Mini Pulse внизу страницы.','Open Mini Pulse at the bottom of each extension’s settings.'),t('Скопируй ID из Glide в Pulse и наоборот. Сохрани оба поля.','Copy Glide’s ID into Pulse and vice versa. Save both fields.'),t('На вкладке с роликом измени громкость в Pulse. Открой Glide → ••• → Mini Pulse.','Change the volume in Pulse on a video tab, then open Glide → ••• → Mini Pulse.')].map(x=>'<li>'+x+'</li>').join('')+'</ol></article><div class="grid">'+[['updates','Update',t('Проверить версии','Check versions')],['restore','Restore',t('Проверить резервную копию','Check a backup')],['beta','Beta',t('Выбрать тестовую сборку','Choose a test build')],['playground','Playground',t('Попробовать без установки','Try without installing')]].map(([id,title,text])=>'<article><h2>Aven '+title+'</h2><p>'+text+'</p>'+btn(id,t('Открыть','Open'))+'</article>').join('')+'</div>'
}
function help(){
 const faqs=[
 [t('Почему расширение не видно?','Why is my extension missing?'),t('Убедись, что используешь тот же профиль Chrome и разрешил расширению доступ к этой странице. Перезагрузи вкладку. В Update можно вручную выбрать manifest.json.','Use the same Chrome profile and allow the extension on this site. Refresh the tab or choose manifest.json manually in Update.')],
 [t('Как установить с телефона?','Can I install on my phone?'),t('Скопируй ссылку на сайт и открой её на компьютере. Здесь можно посмотреть демо и выбрать сборку. Для установки нужен настольный Chrome 116+.','Copy this site link to a computer. You can explore demos and builds here. Installation requires desktop Chrome 116+.')],
 [t('Glide не находит видео','Glide cannot find the video'),t('Запусти видео на исходном сайте и нажми Alt + G. Попробуй стандартное окно через Alt + Shift + G. В игре проверь режим без рамки.','Play the video on the source site and press Alt + G. Try native PiP with Alt + Shift + G. Use borderless mode in games.')],
 [t('Почему громкость не меняется?','Why does the volume stay the same?'),t('Открой Pulse на вкладке с аудио и подвигай ползунок. Проверь отключение звука в микшере и лимит сайта. Защищённые страницы могут блокировать обработку.','Open Pulse on the audio tab and move the slider. Check the mixer mute and site cap. Protected pages may restrict audio capture.')],
 [t('Что делать после скачивания ZIP?','What happens after downloading?'),t('Браузер не заменит файлы автоматически. Распакуй архив в прежнюю папку, открой chrome://extensions и нажми «Обновить» на карточке.','Unpack the archive over the old folder and click Reload on the extension at chrome://extensions.')]]
 return page(t('Помощь','Help'),t('Установка, звук и видео поверх окон.','Installation, audio and picture-in-picture.'))+'<article>'+faqs.map(([a,b])=>'<details><summary>'+a+'</summary><p>'+b+'</p></details>').join('')+'<div class="actions">'+btn('install',t('Установка','Install'))+btn('hub','Aven Hub')+'</div></article>'+feedback()
}
function feedback(){
 return '<article><h2>'+t('Обратная связь','Feedback')+'</h2><p>'+t('Откроется черновик в GitHub Issues. Перед публикацией убери личные данные. За идеи можно голосовать реакцией 👍 в открытых обсуждениях.','Opens a GitHub issue draft. Remove personal information before posting. Vote with a thumbs-up reaction on open issues.')+'</p><div class="actions">'+['bug','idea'].map(kind=>{
  const bug=kind==='bug'
  const title=bug?t('Сообщить об ошибке','Report a bug'):t('Предложить идею','Suggest an idea')
  const body=bug?t('Расширение и версия\nБраузер и ОС\nДействия\nЧто ожидалось\nЧто произошло','Extension and version\nBrowser and OS\nSteps\nExpected result\nActual result'):t('Какую задачу хочется решить?\nКак это должно работать?','What problem would this solve?\nHow should it work?')
  return external(repo+'/issues/new?title='+encodeURIComponent(bug?'[Bug] ':'[Idea] ')+'&amp;body='+encodeURIComponent(body),title)
 }).join('')+external(repo+'/issues',t('Все обсуждения','View issues'))+'</div></article>'
}
function labs(){
 return page('Dvizh Labs',t('Мы делаем бесплатные расширения с открытым кодом для тех, кто смотрит видео, играет и работает в одном браузере.','We build free, open-source extensions for watching, playing and working in one browser.'))+
 '<div class="actions">'+external(repo,'GitHub')+btn('changes',t('Что нового','What’s new'))+'</div><article><h2>'+t('План развития','Roadmap')+'</h2>'+
 [[t('Доступно','Available'),'Pulse '+builds.pulse.version+' · Glide '+builds.glide.version+' · Aven Web 3.0'],[t('Тестируем','Testing'),t('Авто-PiP, чат Twitch и Mini Pulse','Auto PiP, Twitch chat and Mini Pulse')],[t('В планах','Planned'),t('Необязательный Aven ID, синхронизация настроек, общие пресеты','Optional Aven ID, synced settings and shared presets')]].map(([stage,text])=>'<div class="milestone"><strong>'+stage+'</strong><p>'+text+'</p></div>').join('')+'</article>'+feedback()
}
function wireExtra(){
 document.querySelectorAll('[data-zip]').forEach(input=>input.onchange=async()=>{
  const out=input.nextElementSibling,file=input.files[0]
  if(!file){out.textContent='';return}
  try{
   if(file.size>32*1024*1024)throw Error()
   const raw=await crypto.subtle.digest('SHA-256',await file.arrayBuffer())
   const hash=Array.from(new Uint8Array(raw),b=>b.toString(16).padStart(2,'0')).join('')
   if(input.files[0]!==file)return
   out.textContent=hash===builds[input.dataset.zip].sha256?t('✓ Файл совпадает с этой сборкой','✓ File matches this build'):t('Файл отличается. Проверь версию или скачай ZIP заново.','File differs. Check the version or download again.')
  }catch{out.textContent=t('Не удалось прочитать ZIP до 32 МБ','Could not read a ZIP up to 32 MB')}
 })
 const send=$('#send')
 if(send)send.onclick=async()=>{
  const url=location.href.split('#')[0]+'#install'
  try{await navigator.clipboard.writeText(url);send.textContent=t('Ссылка скопирована','Link copied')}catch{send.textContent=url}
 }
}

function render(){
 const previous=$('video')
 if(previous){previous.onpause=previous.onplay=previous.ontimeupdate=null;previous.pause()}
 if(amp){amp.disconnect();amp=null}
 const route=location.hash.slice(1)||'home'
 document.documentElement.lang=en?'en':'ru'
 document.documentElement.classList.toggle('light',light)
 $('header .wrap').innerHTML='<a class="brand" href="#home"><img src="'+assets+'a.svg" alt="">Aven</a><nav>'+[['pulse','Pulse'],['glide','Glide'],['hub','Hub'],['playground','Playground'],['install',t('Установка','Install')]].map(([id,label])=>btn(id,label,id===route?'active':'')).join('')+'</nav><div class="tools"><button id="lang">'+(en?'RU':'EN')+'</button><button aria-label="'+t('Сменить тему','Change theme')+'" id="theme">'+(light?'☾':'☼')+'</button>'+btn('updates',t('Обновления','Updates'),'update')+'</div>'
 $('footer').innerHTML='<span>Aven　/　3.0</span>'+[['hub','Hub'],['help',t('Помощь','Help')],['labs','Dvizh Labs'],['changes',t('Что нового','What’s new')],['restore','Restore'],['beta','Beta'],['updates','Update']].map(([id,label])=>btn(id,label,'')).join('')
 $('#lang').onclick=()=>{en=!en;remember('language',en?'en':'ru');render()}
 $('#theme').onclick=()=>{light=!light;remember('theme',light?'light':'dark');document.documentElement.classList.toggle('light',light)}
 const pages={home,install,restore,hub,help,labs,updates:()=>updatePage(false),beta:()=>updatePage(true),
 playground:()=>page('Aven Playground',t('Попробуй короткий тестовый звук и видео в стандартном PiP браузера. Демонстрации работают без установки.','Try a short test tone and native browser PiP. No installation needed.'))+'<div class="grid">'+ids.map(id=>card(id,true)).join('')+'</div>',
 changes:()=>page(t('Что нового','What’s new'),'Aven Web 3.0')+'<article><h2>'+t('Обновления на GitHub Pages','Updates on GitHub Pages')+'</h2><p>'+t('Ссылки из новых сборок ведут на публичный сайт. В Aven Update можно проверить ZIP и скачать предыдущую версию.','The latest builds link to this public site. Verify a ZIP or download older builds from Aven Update.')+'</p>'+btn('hub','Aven Hub')+'</article><div class="grid">'+ids.map(id=>'<article><h2>'+name(id)+' '+builds[id].version+'</h2><p>'+change(id)+'</p>'+btn('updates','Aven Update')+'</article>').join('')+'</div>'}
 main.innerHTML=ids.includes(route)?product(route):Object.hasOwn(pages,route)?pages[route]():home()
 wire()
 document.title=($('h1')?.innerText||'Aven').replace(/\n/g,' ')+' · Aven'
 window.scrollTo(0,0)
}
new MutationObserver(detect).observe(document.documentElement,{attributes:true,attributeFilter:['data-aven-pulse','data-aven-glide','data-beta-pulse','data-beta-glide']})
addEventListener('hashchange',render)
render()
