function ribbon(){return '<svg class="wave" aria-hidden="true" viewBox="0 0 1500 510" preserveAspectRatio="none"><defs><linearGradient id="g"><stop stop-color="#5865ff"/><stop offset=".35" stop-color="#a5beff"/><stop offset=".6" stop-color="#9551ff"/><stop offset=".86" stop-color="#fab8ff"/><stop offset="1" stop-color="#6a33ef"/></linearGradient></defs>'+Array.from({length:94},(_,j)=>{let k=j/94;return '<path d="M-30 '+(50+190*k)+' C 300 '+(-115+655*k)+' 460 '+(660-320*k)+' 810 '+(340-72*k)+' S 1220 '+(-105+685*k)+' 1530 '+(120+90*k)+'" stroke="url(#g)" stroke-opacity="'+(.24+.54*k)+'" fill="none" stroke-width="1.2"/>'}).join('')+'</svg>'}
const valid=v=>typeof v==='string'&&/^\d{1,5}(\.\d{1,5}){0,3}$/.test(v)
function compare(a,b){
 const p=a.split('.'),q=b.split('.')
 for(let i=0;i<4;i++){const diff=Number(p[i]||0)-Number(q[i]||0);if(diff)return diff}
 return 0
}
const $=s=>document.querySelector(s)
const main=$('main'),ids=['pulse','glide']
const hasBeta=id=>valid(builds[id+'-beta']?.version)&&compare(builds[id+'-beta'].version,builds[id].version)>0
const channelFor=id=>hasBeta(id)&&valid(read(id+'-beta'))&&!valid(read(id))?id+'-beta':id
const visibleRoute=([route])=>route!=='beta'||ids.some(hasBeta)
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
const latest=id=>id==='pulse'?t('Меньше вычислений при защите от пиков и меньше фоновых проверок звука.','Fewer peak limiter calculations and background audio checks.'):t('Три размера окна в меню Cinema и более редкое обновление панели в игре.','Three window sizes in Cinema and fewer control updates while gaming.')
const change=id=>id==='pulse'?t('Кнопка ⇄ переключает два уровня громкости. Shift + клик запоминает текущий до закрытия панели.','Use ⇄ to swap two volume levels. Shift + click remembers the current level until the panel closes.'):t('Быстрый выбор скорости и новые инструменты Cinema — повтор A–B и отмена перемотки.','Quick speed presets, A–B loops and seek undo in Cinema.')
const launchIcon='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="2" y="4" width="20" height="16" rx="3"/><rect x="11" y="11" width="8" height="6" rx="1" fill="currentColor"/></svg>'
function card(id,full=false,standalone=false){
 const pulse=id==='pulse'
 const audio='<div class="mixer"><div class="row"><strong>'+t('Громкость','Volume')+'</strong><output>100%</output></div><div class="bars">'+Array.from({length:54},()=>'<i></i>').join('')+'</div><input type="range" aria-label="Pulse" id="gain" min="0" max="300" value="100"><div class="chips">'+[t('Оригинал','Original'),t('Бас','Bass'),t('Речь','Voice'),t('Ночь','Night')].map((v,i)=>'<button data-eq="'+i+'" aria-pressed="'+(i===0)+'">'+v+'</button>').join('')+'</div><div class="sound-actions"><button id="tone">'+t('Послушать','Listen')+'</button><button id="local">'+t('Свой файл','Local file')+' ＋</button><input type="file" accept="audio/*" hidden id="audiofile"></div><button hidden id="sample">'+t('Вернуть демо','Use demo track')+'</button></div>'
 const video='<div class="watch"><div class="screen"><video aria-label="Glide" preload="metadata" playsinline loop muted poster="'+assets+'orbit.webp" src="'+assets+'orbit.webm"></video><div class="row"><button id="play" aria-label="'+t('Пуск или пауза','Play or pause')+'"></button><input type="range" value="0" max="1000" aria-label="'+t('Перемотка','Seek')+'" id="pos"><time>0:00</time><button aria-label="Picture in Picture" title="Picture in Picture" id="pip">'+launchIcon+'</button></div></div><div class="chips"><button id="speed">1×</button><button id="cinema" aria-pressed="false">'+t('Кино','Cinema')+'</button><button id="size">'+t('Мини','Mini')+'</button></div></div>'
 if(standalone)return '<div class="live"><div class="art '+id+'">'+(pulse?audio:video)+'</div><span role="status" id="note-'+id+'"></span></div>'
 return '<section class="card"><div class="row studio-title"><h2>'+name(id)+'</h2><small>v'+builds[id].version+' · Stable</small></div><div class="art '+id+'">'+(pulse?audio:video)+'</div><div class="info"><p>'+desc(id)+'</p><div class="actions">'+'<span data-offer="'+id+'">'+link(id)+'</span>'+(full?btn('install',t('Как установить','How to install')):btn(id,t('Подробнее','Explore')))+'</div><span role="status" id="note-'+id+'"></span></div></section>'
}

function install(){
 return page(t('Установка','Installation'),t('Chrome 116 или новее на компьютере. Каждое расширение работает самостоятельно.','Desktop Chrome 116 or later. Both extensions work independently.'))+
 '<aside class="mobile">'+t('Устанавливай расширения на компьютере. Сохрани ссылку, чтобы продолжить позже.','Install on a computer. Save the link to continue later.')+' <button id="send">'+t('Скопировать ссылку','Copy link')+'</button></aside><article><h2>'+t('Выбери расширение','Choose your extension')+'</h2><p>'+t('Распакуй ZIP в постоянную папку. Если расширение уже установлено, открой Aven Update.','Extract the ZIP into a permanent folder. Already installed? Go to Aven Update.')+'</p><div class="actions">'+link('pulse','Pulse')+link('glide','Glide')+btn('updates','Aven Update')+'</div></article><article><h2>'+t('Добавь в браузер','Add to browser')+'</h2><ol><li>'+t('Вставь в адресную строку','Paste into your address bar')+' <code>chrome://extensions</code></li><li>'+t('Включи режим разработчика и нажми «Загрузить распакованное расширение».','Enable Developer mode and click Load unpacked.')+'</li><li>'+t('Выбери папку с manifest.json и закрепи значок. Обнови вкладки с видео.','Choose the folder with manifest.json, pin the icon and refresh your video tabs.')+'</li></ol><button id="copy">'+t('Копировать адрес','Copy address')+'</button></article>'
}
const read=id=>document.documentElement.getAttribute('data-'+(id.endsWith('-beta')?'beta':'aven')+'-'+id.split('-')[0])
const glyph=id=>'<img class="productIcon" width="46" height="46" alt="" src="'+assets+name(id)+'.png">'
function connect(){
 const channels=Object.keys(builds).filter(id=>valid(read(id)))
 const rows=ids.map(product=>{
  const list=channels.filter(id=>id.startsWith(product))
  const controls=list.map(id=>{
   const beta=id.endsWith('-beta'),version=read(id)
   const update=compare(version,builds[id].version)<0
   return '<div class="bundle"><span><i></i>'+(beta?'Beta ':'')+version+'</span><div class="actions"><button data-'+(beta?'beta-':'')+'settings="'+product+'">'+t('Настройки','Settings')+'</button>'+(beta&&!hasBeta(product)?btn('stable',t('Перейти на Stable','Switch to Stable'),'btn primary'):update?btn(beta?'beta':'stable',t('Обновить','Update'),'btn primary'):'')+'</div></div>'
  }).join('')
  return '<section class="unit"><div class="mark">'+glyph(product)+'<h2>'+name(product)+'</h2></div>'+(controls||'<div class="bundle"><span>'+t('Не обнаружено','Not detected')+'</span>'+btn(product,t('Подробнее','Explore'))+'</div>')+'</section>'
 })
 return '<div class="units">'+rows.join('')+'</div>'+(channels.length?'':'<p>'+t('Включи расширения, разреши доступ к сайту Aven и обнови страницу.','Enable extensions, allow access to Aven and reload.')+'</p>')+hubActions()
}
function updateCard(id){
 const r=builds[id],beta=id.endsWith('-beta')
 const title=name(id)+(beta?' Beta':'')
 return '<article class="update-card"><details class="versionRow"><summary>'+glyph(id)+'<span><strong>'+title+'</strong><span role="status" class="status" id="state-'+id+'"></span></span><small>v'+r.version+'</small></summary><div class="expand">'+FolderUpdates.card(id)+'<div class="actions manual" id="download-'+id+'"></div><details><summary>'+t('Проверка файлов и старые версии','Check files and older versions')+'</summary><p>'+(beta?t('Тестовая сборка для отдельной папки.','Use a separate folder for this preview.'):latest(id))+'</p><label>'+t('Проверить версию через manifest.json','Check version via manifest.json')+'<input aria-label="'+id+' manifest.json" type="file" accept=".json" data-app="'+id+'"></label>'+verifyZip(id)+rollback(id)+'</details></div></details></article>'
}

function check(id,v){
 const el=$('#state-'+id)
 if(!el)return
 const c=valid(v)?compare(v,builds[id].version):null
 el.textContent=c===null?t('Версия не определена','Version not detected'):v+' · '+(c<0?t('Есть обновление','Update available'):c===0?t('Актуальная версия','Up to date'):t('Новее версии в каталоге','Newer than catalog'))
 $('#download-'+id).innerHTML=c>0?'':link(id,c===null?t('Скачать ZIP','Download ZIP'):c===0?t('Скачать повторно','Download again'):t('Скачать обновление','Download update'))
}
function detect(){
 personalize()
 if(location.hash==='#updates'&&!FolderUpdates.busy()){
  for(const id of ids){
   const box=$('[data-folder^="'+id+'"]')
   const expected=channelFor(id)
   if(box&&box.dataset.folder!==expected&&!$('.folder .message:not(:empty)')){render();return}
  }
 }
 for(const id of Object.keys(builds))check(id,read(id))
 if($('#peer')){$('#peer').innerHTML=connect();refreshLink()}
 const anyUpdate=Object.keys(builds).some(id=>(!id.endsWith('-beta')||hasBeta(id.split('-')[0]))&&valid(read(id))&&compare(read(id),builds[id].version)<0)
 $('.update')?.classList.toggle('fresh',anyUpdate)
}
function updatePage(beta){
 const auto=location.hash==='#updates'
 const intro=beta?t('Для тестовой версии используй отдельную папку. Отключи основное расширение перед проверкой.','Use a separate folder for the beta. Disable the stable extension before testing.'):t('Раскрой строку расширения, чтобы обновить его или скачать ZIP.','Expand an extension to update its folder or download a ZIP.')
 const shown=beta?ids.filter(hasBeta).map(id=>id+'-beta'):auto?ids.map(channelFor):ids
 const choices=[['updates',t('Мои версии','Installed')],['stable',t('Основные','Stable')],['beta',t('Тестовые','Beta')]]
 return page(beta?'Aven Beta':t('Обновления','Updates'),intro)+
 (location.hash==='#stable'?'<article><details><summary>'+t('Переход с Beta','Switching from Beta')+'</summary><p>'+t('Экспортируй настройки в JSON. В Pulse Beta 5.8 отдельно запиши значения «Мои наушники», они не входят в JSON. Отключи Beta. Распакуй каждый Stable ZIP в новую папку, загрузи её в chrome://extensions, импортируй настройки и заново свяжи расширения в Hub.','Export settings to JSON. In Pulse Beta 5.8, write down your custom headphone values separately. Disable Beta. Extract each stable ZIP to a new folder, load it in chrome://extensions, import your settings and reconnect the extensions in Hub.')+'</p></details></article>':'')+
 '<div class="actions channels">'+choices.filter(visibleRoute).map(([id,title])=>btn(id,title,location.hash==='#'+id?'btn primary':'btn')).join('')+'<button id="scan">'+t('Проверить снова','Refresh')+'</button></div>'+
 '<div class="updateGuide"><span>'+t('Открой карточки и выбери обе папки. После проверки появится общая кнопка. В браузере останутся три копии файлов на расширение. Настройки экспортируются отдельно.','Expand both cards and select the two folders to enable a combined update. Three local file backups per extension. Export settings separately.')+'</span>'+'<a href="#account">Aven ID ↗</a>'+'</div>'+
 '<div class="grid" id="builds">'+shown.map(updateCard).join('')+'</div><button class="primary" id="apply-all" hidden>'+t('Обновить Pulse и Glide','Update Pulse and Glide')+'</button>'+
 '<article class="after"><h2>'+t('После обновления','After updating')+'</h2><p>'+t('Обнови вкладку с видео. Если расширение не перезапустилось, открой chrome://extensions и нажми ↻ на его карточке.','Refresh the video tab. If the extension did not restart, open chrome://extensions and click ↻ on its card.')+'</p><div class="actions"><button id="copy">'+t('Копировать адрес','Copy address')+'</button>'+btn('restore',t('Проверить копию','Check a backup'))+btn('install',t('Первая установка','First install'))+'</div></article>'+
 (beta?'<article><h2>'+t('Что попробовать','Try the beta')+'</h2><p>'+t('Отключи основную версию, распакуй Beta в отдельную папку. Назначь горячие клавиши вручную.','Disable the main version and extract Beta into a separate folder. Set shortcuts manually.')+'</p>'+'</article>':'')
}

function restore(){
 return page(t('Проверка копии','Check a backup'),t('Настройки хранятся на устройстве. Экспортируй их в JSON перед сменой компьютера или переходом в Beta.','Your settings stay on your device. Export JSON before moving computers or trying Beta.'))+'<article id="peer"></article><article><h2>'+t('Перенос настроек','Move settings')+'</h2><p>'+t('Нажми кнопку настроек выше или открой параметры расширения через правый клик по его значку. Выбери «Экспорт», затем «Импорт» на новом устройстве. В обоих расширениях можно отменить импорт. Копия может содержать домены профилей.','Open settings above or right-click the extension icon. Choose Export and then Import on the new device. Both extensions support undo. Backups can include profile domains.')+'</p><label>'+t('Проверить структуру копии локально','Check backup format locally')+'<br><input id="backup" type="file" accept=".json"></label><p id="backup-result" role="status"></p></article>'
}
function home(){
 const duo=ids.map(id=>card(id)).join('')
 return '<div class="hero">'+ribbon()+'<div class="intro"><h1>'+t('Звук и видео.<br><em>Под контролем.</em>','Sound and video.<br><em>Under control.</em>')+'</h1><p>'+t('Pulse управляет звуком вкладок. Glide держит видео поверх других окон.','Pulse controls audio in each tab. Glide keeps your video above other windows.')+'</p><div class="actions"><button class="primary" id="choose">'+t('Открыть студию ↓','Open studio ↓')+'</button>'+btn('install',t('Как установить','Install guide'))+'</div></div></div>'+
 '<section class="collection studio" tabindex="-1"><h2>'+t('Студия Aven','Aven Studio')+'</h2><p>'+t('Включи музыку и сравни пресеты. Запусти видео и попробуй мини-плеер.','Compare sound presets and try the floating video player.')+'</p><div class="grid">'+duo+'</div></section>'+
 '<article class="homeHub"><div><h2>Aven Hub</h2><p>'+t('Свяжи расширения, чтобы менять громкость Pulse из окна Glide.','Connect both extensions to control Pulse volume from Glide.')+'</p></div><div class="actions">'+btn('hub',t('Открыть Hub','Open Hub'),'btn primary')+btn('install',t('Как установить','Install guide'))+'</div></article>'
}
function productHero(id){
 const pulse=id==='pulse'
 return '<section class="feature '+id+'-feature">'+(pulse?ribbon():'')+'<div class="featureText"><small>'+name(id)+'　·　'+builds[id].version+' · Stable</small><h1>'+(pulse?t('Свой звук для<br><em>каждой вкладки.</em>','Every tab.<br><em>Its own sound.</em>'):t('Видео поверх<br><em>других окон.</em>','Keep video<br><em>in view.</em>'))+'</h1><p>'+desc(id)+'</p><div class="actions">'+link(id,t('Скачать ','Download ')+name(id))+btn('install',t('Как установить','Install guide'))+'</div></div>'+card(id,true,true)+'</section>'
}
function product(id){
 return productHero(id)+'<div class="grid productInfo"><article><h2>'+t('Как пользоваться','Getting started')+'</h2><p>'+(id==='pulse'?t('Нажми Pulse на вкладке с аудио и измени громкость. Для речи попробуй усиление диалогов. Здесь можно послушать демотрек или выбрать аудиофайл. Файл остаётся на устройстве.','Click Pulse on an audio tab and move the slider. Try dialogue boost for speech. Try the demo track or select a local audio file. It stays on this device.'):t('Нажми Alt + G на вкладке с видео. В меню Glide включи кнопку над роликом и обнови страницу. Крестик ставит видео на паузу, стрелка возвращает во вкладку. Для стандартного PiP нажми Alt + Shift + G.','Press Alt + G on a video tab. Enable the overlay in Glide and reload the tab. Close pauses video, the return button keeps playing. Alt + Shift + G opens native PiP.'))+'</p><p>'+change(id)+'</p>'+(id==='glide'?'<a class="btn" href="'+assets+'glide-lab/">'+t('Открыть полный плеер','Full player demo')+'</a>':btn('updates','Aven Update'))+'</article><article><h2>'+t('Вместе в Hub','Together in Hub')+'</h2><p>'+t('Управляй звуком вкладки прямо в мини-плеере. Включи Pulse на вкладке с видео, свяжи оба расширения в Hub и открой Mini Pulse в меню Glide.','Control tab audio from your floating player. Enable Pulse on your video tab, pair the extensions in Hub, then open Mini Pulse in Glide’s menu.')+'</p><div class="actions">'+btn('hub','Aven Hub','btn primary')+btn(id==='pulse'?'glide':'pulse',id==='pulse'?'Glide':'Pulse')+'</div></article></div>'
}
const studioPrefs={preset:0,gain:100,rate:1,film:false}
const audio=new Audio()
audio.preload='none'
let ctx,fileUrl,bass,presence,high,amp,limiter,analyser
const dock=document.createElement('div')
dock.id='dock';dock.hidden=true;document.body.append(dock)
let cleanupDemo=()=>{}
function playDemo(){
 const gain=$('#gain'),v=$('video')
 let frame,kind=studioPrefs.preset,playing=!audio.paused,ended=false
 const wave=$('.hero .wave,.feature .wave')
 const reduced=matchMedia('(prefers-reduced-motion:reduce)')
 dock.innerHTML='<a href="#pulse">Pulse</a><button id="transport"></button><input id="master" type="range" max="300" aria-label="'+t('Громкость','Volume')+'"><button id="dismiss" aria-label="'+t('Закрыть','Close')+'">×</button>'
 const sync=()=>{
  playing=!audio.paused
  $('#transport').textContent=playing?t('Пауза','Pause'):t('Продолжить','Resume')
  if(gain){$('#tone').classList.toggle('playing',playing);$('#tone').textContent=playing?t('Пауза','Pause'):t('Послушать','Listen')}
  if(wave)wave.style.scale=''
  cancelAnimationFrame(frame);draw()
 }
 audio.onplay=()=>{dock.hidden=false;sync()}
 audio.onpause=sync
 audio.onended=()=>{sync();dock.hidden=true;if(gain)$('#note-pulse').textContent=''}
 $('#master').value=studioPrefs.gain
 $('#master').oninput=e=>{studioPrefs.gain=+e.target.value;if(gain)gain.value=studioPrefs.gain;update()}
 $('#transport').onclick=()=>audio.paused?audio.play().catch(()=>dock.hidden=true):audio.pause()
 $('#dismiss').onclick=()=>{audio.pause();audio.currentTime=0;dock.hidden=true}
 const bars=[...document.querySelectorAll('.bars i')]
 const samples=new Uint8Array(128)
 const profiles=[[0,0,0],[9,-1,-2],[-6,6,1],[-5,2,-8]]
 function draw(){
  if(playing&&analyser)analyser.getByteFrequencyData(samples)
  if(wave&&playing&&!reduced.matches)wave.style.scale='1 '+(1+samples[6]/1000)
  bars.forEach((el,i)=>{
   const shape=playing?samples[Math.floor(Math.pow(i/54,2)*120)]/255:Math.abs(Math.sin(i*.21+.4)*Math.cos(i*2.4))*Math.sqrt(+gain.value/150)
   el.style.height=3+Math.min(1,shape*(1+profiles[kind][Math.floor(i/18)]/14))*57+'px'
  })
  if(playing&&(gain||wave&&!reduced.matches))frame=requestAnimationFrame(draw)
 }
 function update(){
  if(gain)$('.mixer output').textContent=gain.value+'%'
  $('#master').value=studioPrefs.gain
  if(ctx){
   const now=ctx.currentTime
   amp.gain.setTargetAtTime(studioPrefs.gain/100*(fileUrl ? .33 : .52),now,.035)
   ;[bass,presence,high].forEach((f,i)=>f.gain.setTargetAtTime(profiles[kind][i],now,.035))
   limiter.threshold.setTargetAtTime(kind===3?-30:-9,now,.025)
  }
  if(!playing)draw()
 }
 function stop(){
  playing=false;cancelAnimationFrame(frame)
  audio.pause();dock.hidden=true
  if(!ended&&gain){$('#tone').classList.remove('playing');$('#tone').textContent=t('Послушать','Listen');draw()}
 }
 cleanupDemo=()=>{
  ended=true;cancelAnimationFrame(frame)
  if(v){v.onpause=v.onplay=v.ontimeupdate=null;v.pause()}
 }
 if(gain){
  gain.value=studioPrefs.gain
  let bypass=false
  const ab=document.createElement('button')
  ab.id='compareSound'
  $('.mixer .row').append(ab)
  function compareSound(){
   ab.textContent=bypass?t('Вернуть эффект','Apply EQ'):t('Без эффекта','Bypass EQ')
   ab.disabled=!studioPrefs.preset
   ab.setAttribute('aria-pressed',bypass)
   kind=bypass?0:studioPrefs.preset
   update()
  }
  ab.onclick=()=>{bypass=!bypass;compareSound()}
  gain.oninput=()=>{studioPrefs.gain=+gain.value;update()}
  gain.ondblclick=()=>{gain.value=100;gain.oninput()}
  document.querySelectorAll('[data-eq]').forEach(el=>el.onclick=()=>{
   studioPrefs.preset=+el.dataset.eq;bypass=false
   document.querySelectorAll('[data-eq]').forEach(b=>b.setAttribute('aria-pressed',b===el))
   compareSound()
  })
  document.querySelectorAll('[data-eq]')[studioPrefs.preset].click()
  const notice=$('#note-pulse')

  const demo=()=>{audio.src=assets+'pulse-demo.mp3';audio.loop=false}
  if(!audio.src)demo()
  $('#sample').hidden=!fileUrl
  $('#sample').onclick=()=>{
   stop();URL.revokeObjectURL(fileUrl);fileUrl=null
   $('#audiofile').value='';demo();notice.textContent='';$('#sample').hidden=true
  }
  $('#local').onclick=()=>$('#audiofile').click()
  $('#audiofile').onchange=e=>{
   const f=e.target.files[0];if(!f)return
   stop()
   if(fileUrl)URL.revokeObjectURL(fileUrl)
   fileUrl=URL.createObjectURL(f);audio.src=fileUrl;audio.loop=true;$('#sample').hidden=false
   notice.textContent=f.name+' · '+t('Только на этом устройстве','Only on this device')
  }
  $('#tone').onclick=async()=>{
   if(playing){stop();return}
   try{
    if(!ctx){
     ctx=new AudioContext()
     bass=ctx.createBiquadFilter();bass.type='lowshelf';bass.frequency.value=190
     presence=ctx.createBiquadFilter();presence.type='peaking';presence.frequency.value=2300
     high=ctx.createBiquadFilter();high.type='highshelf';high.frequency.value=4400
     amp=ctx.createGain();amp.gain.value=0
     limiter=ctx.createDynamicsCompressor();analyser=ctx.createAnalyser();analyser.fftSize=256
     ctx.createMediaElementSource(audio).connect(bass)
     bass.connect(presence).connect(high).connect(amp).connect(limiter).connect(analyser).connect(ctx.destination)
    }
    await ctx.resume();if(ended)return
    update()
    if(!fileUrl)notice.textContent=t('Демо · 12 секунд','Demo · 12 seconds')
    await audio.play()
    if(ended)return
    sync()
   }catch{if(!ended){stop();notice.textContent=t('Не удалось воспроизвести звук','Could not play audio')}}
  }
 }
 sync()
 if(!v)return
 const note=$('#note-glide'),play=$('#play'),pos=$('#pos')
 v.onplay=()=>play.classList.add('playing')
 v.onpause=()=>play.classList.remove('playing')
 v.ontimeupdate=()=>{
  if(!Number.isFinite(v.duration))return
  pos.value=1000*v.currentTime/v.duration
  $('time').textContent='0:'+String(Math.floor(v.currentTime)).padStart(2,'0')
 }
 pos.oninput=()=>{if(Number.isFinite(v.duration))v.currentTime=pos.value*v.duration/1000}
 play.onclick=v.onclick=()=>v.paused?v.play().catch(()=>note.textContent=t('Видео недоступно','Video unavailable')):v.pause()
 v.playbackRate=studioPrefs.rate
 $('#speed').textContent=v.playbackRate+'×'
 v.classList.toggle('film',studioPrefs.film)
 $('#cinema').setAttribute('aria-pressed',studioPrefs.film)
 $('#speed').onclick=e=>{
  const rates=[1,1.25,1.5,2,.5]
  studioPrefs.rate=v.playbackRate=rates[(rates.indexOf(v.playbackRate)+1)%rates.length]
  e.currentTarget.textContent=v.playbackRate+'×'
 }
 $('#cinema').onclick=e=>e.currentTarget.setAttribute('aria-pressed',studioPrefs.film=v.classList.toggle('film'))
 $('#size').onclick=e=>e.currentTarget.textContent=$('.watch').classList.toggle('mini')?t('Развернуть','Expand'):t('Мини','Mini')
 $('#pip').onclick=async()=>{
  try{
   if(document.pictureInPictureElement===v)await document.exitPictureInPicture()
   else{await v.play();await v.requestPictureInPicture()}
   note.textContent=''
  }catch{note.textContent=t('Для PiP попробуй Chrome на ПК.','For PiP try desktop Chrome.')}
 }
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
 const progress=document.createElement('progress')
 progress.max=list.length
 progress.setAttribute('aria-label',t('Шаг установки','Installation step'))
 list[0].parentNode.before(progress)
 copy.after(buttons)
 buttons.append(back,hint,next)
 back.textContent=t('Назад','Back')
 function draw(){
  list.forEach((el,i)=>el.hidden=i!==step)
  copy.hidden=step!==0
  back.disabled=step===0
  next.textContent=step===2?t('Проверить установку','Check installation'):t('Дальше','Next')
  progress.value=step+1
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
 const hero=$('.hero')
 if($('#choose'))$('#choose').onclick=()=>{
  const target=$('.collection')
  target.focus({preventScroll:true})
  target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
 }
 if(hero&&matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches){
  const art=hero.querySelector('svg')
  let pending=0,x,y
  hero.onpointermove=e=>{
   x=e.clientX;y=e.clientY
   if(!pending)pending=requestAnimationFrame(()=>{
    pending=0
    if(!hero.isConnected||!art)return
    const r=hero.getBoundingClientRect()
    art.style.transform='translate('+((x-r.left)/r.width-.5)*20+'px,'+((y-r.top)/r.height-.5)*22+'px)'
   })
  }
  hero.onpointerleave=()=>{cancelAnimationFrame(pending);pending=0;if(art)art.style.transform=''}
 }
 FolderUpdates.wire()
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
 extras()
}
const repo='https://github.com/Dvizh-Labs/Aven'
const external=(url,title)=>'<a class="btn" target="_blank" rel="noopener noreferrer" href="'+url+'">'+title+' ↗</a>'
const archive={pulse:['6.1.0','6.0.0','5.2.1','5.0.1','5.0.0','4.9.2'],glide:['5.1.0','5.0.0','3.0.1','2.0.1','2.0.0','1.5.0'],'pulse-beta':['5.4.0','5.3.1','5.1.1','5.1.0','4.10.0'],'glide-beta':['4.5.0','4.3.0','4.1.0','4.0.0','3.1.1','2.2.0','2.1.0','1.6.0']}
function rollback(id){
 const prefix=id.endsWith('-beta')?name(id)+'-Beta':name(id)
 return '<details><summary>'+t('Предыдущие версии','Older versions')+'</summary><p>'+t('Сохрани настройки через «Экспорт». Замени файлы в той же папке и перезагрузи расширение. Старые версии могут не распознать новые настройки.','Export your settings, replace files in the same folder and reload the extension. Older versions may not recognize newer settings.')+'</p><div class="actions">'+archive[id].map(v=>'<a class="btn" download href="'+assets+'downloads/'+prefix+'-'+v+'.zip">'+v+' ↓</a>').join('')+'</div></details>'
}
function verifyZip(id){
 return '<details><summary>'+t('Проверить ZIP','Verify ZIP')+'</summary><p>'+t('Выбери скачанный файл. Проверка SHA-256 выполняется на устройстве.','Choose the downloaded ZIP. SHA-256 is checked on this device.')+'</p><code>'+builds[id].file+'</code><br><input type="file" data-zip="'+id+'" aria-label="ZIP '+id+'" accept=".zip"><div role="status"></div><code>'+builds[id].sha256+'</code></details>'
}
function hub(){
 return page('Aven Hub',t('Управляй Pulse и Glide в этом браузере.','Manage Pulse and Glide in this browser.'))+
 '<div class="panelnav">'+[t('Расширения','Extensions'),t('Настройки и Aven ID','Settings & Aven ID'),t('Инструменты','Tools')].map((x,i)=>'<button data-panel="'+i+'">'+x+'</button>').join('')+'</div>'+
 '<article id="peer"></article><article id="library"><h2>'+t('Мои настройки','My settings')+'</h2><p>'+t('Сохраняй пресеты в браузере или открой Aven ID для резервных копий.','Save presets in your browser or open Aven ID for backups.')+'</p></article><article class="mini-help"><details><summary>'+t('Связать вручную по ID','Pair manually by ID')+'</summary><p>'+t('Регулируй усиление Pulse прямо в окне Glide. Для этого нужны оба расширения на компьютере.','Adjust Pulse gain from the Glide window. Both desktop extensions are required.')+'</p><ol>'+
 [t('Открой настройки каждого расширения и раскрой Mini Pulse внизу страницы.','Open Mini Pulse at the bottom of each extension’s settings.'),t('Скопируй ID из Glide в Pulse и наоборот. Сохрани оба поля.','Copy Glide’s ID into Pulse and vice versa. Save both fields.'),t('На вкладке с роликом измени громкость в Pulse. Открой Glide → ••• → Mini Pulse.','Change the volume in Pulse on a video tab, then open Glide → ••• → Mini Pulse.')].map(x=>'<li>'+x+'</li>').join('')+'</ol></details></article><nav class="shortcuts" aria-label="'+t('Инструменты','Tools')+'">'+[
  ['updates',t('Проверить обновления','Check for updates'),'M4 10a8 8 0 1 1 1 7M4 4v6h6'],
  ['restore',t('Проверить копию','Check a backup'),'M4 5h16v5H4zM6 10v10h12V10M10 14h4'],
  ['beta',t('Тестовые версии','Beta versions'),'M9 3h6M10 3v7L4 20h16l-6-10V3M8 14h8'],
  ['playground',t('Попробовать демо','Try demos'),'M7 4l13 8-13 8z']
 ].filter(visibleRoute).map(([route,title,d])=>btn(route,'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'+title,'shortcut')).join('')+'</nav>'
}
function help(){
 const faqs=[
 [t('Почему расширение не видно?','Why is my extension missing?'),t('Убедись, что используешь тот же профиль Chrome и разрешил расширению доступ к этой странице. Перезагрузи вкладку. В Update можно вручную выбрать manifest.json.','Use the same Chrome profile and allow the extension on this site. Refresh the tab or choose manifest.json manually in Update.')],
 [t('Как установить с телефона?','Can I install on my phone?'),t('Скопируй ссылку на сайт и открой её на компьютере. Здесь можно посмотреть демо и выбрать сборку. Для установки нужен настольный Chrome 116+.','Copy this site link to a computer. You can explore demos and builds here. Installation requires desktop Chrome 116+.')],
 [t('Glide не находит видео','Glide cannot find the video'),t('Запусти видео на исходном сайте и нажми Alt + G. Попробуй стандартное окно через Alt + Shift + G. В игре проверь режим без рамки.','Play the video on the source site and press Alt + G. Try native PiP with Alt + Shift + G. Use borderless mode in games.')],
 [t('Почему громкость не меняется?','Why does the volume stay the same?'),t('Открой Pulse на вкладке с аудио и подвигай ползунок. Проверь отключение звука в микшере и лимит сайта. Защищённые страницы могут блокировать обработку.','Open Pulse on the audio tab and move the slider. Check the mixer mute and site cap. Protected pages may restrict audio capture.')],
 [t('Что делать после скачивания ZIP?','What happens after downloading?'),t('В разделе «Обновления» можно выбрать папку расширения. Для ручной установки распакуй архив в прежнюю папку, открой chrome://extensions и нажми «Обновить» на карточке.','Use the folder updater or unpack the archive over the old folder and click Reload on the extension at chrome://extensions.')]]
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
 [[t('Доступно','Available'),'Pulse '+builds.pulse.version+' · Glide '+builds.glide.version+' · Aven Web 8.0'],[t('Тестируем','Testing'),t('Aven ID и облачные копии','Aven ID and cloud backups')],[t('В планах','Planned'),t('Доступ к Aven ID для всех','Public Aven ID access')]].map(([stage,text])=>'<div class="milestone"><strong>'+stage+'</strong><p>'+text+'</p></div>').join('')+'</article>'+feedback()
}
function wireExtra(){
 if($('#library')){
  const signingIn=!!(location.hash==="#account"||loginCode||loginFailed||avenSession)
  mountLibrary($('#library'))
  const tabs=[...document.querySelectorAll('[data-panel]')]
  const sections=[$('#peer'),$('#library'),$('.shortcuts'),$('.mini-help')]
  tabs.forEach((b,i)=>b.onclick=()=>{
   tabs.forEach(x=>x.setAttribute('aria-pressed',b===x))
   sections.forEach((el,j)=>el.hidden=(j===3?0:j)!==i)
  })
  tabs[signingIn?1:0].click()
  if(signingIn)$('#library details:nth-of-type(2)').open=true
 }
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

let pending=false
window.addEventListener('aven-idle',()=>{if(pending){pending=false;render()}})
let switching=false
async function switchTheme(e){
 if(switching)return
 const rect=e.currentTarget.getBoundingClientRect()
 const x=e.detail?e.clientX:rect.left+rect.width/2,y=e.detail?e.clientY:rect.top+rect.height/2
 const radius=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))
 const root=document.documentElement
 const apply=()=>{
  light=!light;remember('theme',light?'light':'dark')
  root.classList.toggle('light',light);$('#theme').textContent=light?'☾':'☼'
 }
 if(!document.startViewTransition||matchMedia('(prefers-reduced-motion:reduce)').matches)return apply()
 switching=true
 root.style.setProperty('--origin',x+'px '+y+'px')
 root.style.setProperty('--reach',radius+'px')
 try{await document.startViewTransition(apply).finished}finally{switching=false}
}
function render(){
 if(FolderUpdates.busy()){pending=true;return}
 cleanupDemo()
 if(location.hash==='#beta'&&!ids.some(hasBeta))history.replaceState(history.state,'','#stable')
 const route=location.hash.slice(1)||'home'
 main.dataset.route=route
 document.documentElement.lang=en?'en':'ru'
 document.documentElement.classList.toggle('light',light)
 $('header .wrap').innerHTML='<a class="brand" href="#home"><img src="'+assets+'a.svg" alt="">Aven</a><nav>'+[['pulse','Pulse'],['glide','Glide'],['hub','Hub'],['install',t('Установка','Install')]].map(([id,label])=>btn(id,label,id===route?'active':'')).join('')+'</nav><div class="tools"><button id="lang">'+(en?'RU':'EN')+'</button><button aria-label="'+t('Сменить тему','Change theme')+'" id="theme">'+(light?'☾':'☼')+'</button>'+btn('updates',t('Обновления','Updates'),'update')+'</div>'
 $('footer').innerHTML='<span>Aven　/　8.0</span>'+[['playground',t('Демо','Demos')],['hub','Hub'],['help',t('Помощь','Help')],['labs','Dvizh Labs'],['changes',t('История и обновления','History & updates')],['restore',t('Копии','Backups')],['beta',t('Бета','Beta')]].filter(visibleRoute).map(([id,label])=>btn(id,label,'')).join('')
 $('#lang').onclick=()=>{en=!en;remember('language',en?'en':'ru');render()}
 $('#theme').onclick=switchTheme
 const pages={account:hub,home,install,restore,hub,help,labs,stable:()=>updatePage(false),updates:()=>updatePage(false),beta:()=>updatePage(true),
 playground:()=>page(t('Демо Pulse и Glide','Pulse and Glide demos'),t('Попробуй демотрек и видео в стандартном PiP браузера. Демонстрации работают без установки.','Try a demo track and native browser PiP. No installation needed.'))+'<div class="grid">'+ids.map(id=>card(id,true)).join('')+'</div>',
 changes:()=>page(t('Что нового','What’s new'),'Aven Web 8.0')+'<div id="history"></div><article><h2>'+t('Студия Aven','Aven Studio')+'</h2><p>'+t('Сравни звук с оригиналом и проверь видео поверх окон прямо на главной. В Hub настройки и инструменты теперь на отдельных вкладках.','Compare sound presets and try PiP on the homepage. Hub now separates settings and tools.')+'</p></article>'+'<article><h2>'+t('Новые демо и упрощённый Hub','New demos and a simpler Hub')+'</h2><p>'+t('Сравни пресеты Pulse на новом треке и проверь мини-плеер Glide на пролёте вокруг планеты. В Hub теперь можно сразу выбрать нужное действие.','Compare Pulse presets with a new track and try Glide on an orbital flyby. Hub now lists actions directly.')+'</p>'+btn('hub','Aven Hub')+'</article><div class="grid">'+ids.map(id=>'<article><h2>'+name(id)+' '+builds[id].version+'</h2><p>'+latest(id)+'</p>'+btn('updates','Aven Update')+'</article>').join('')+'</div>'}
 main.innerHTML=ids.includes(route)?product(route):Object.hasOwn(pages,route)?pages[route]():home()
 wire()
 document.title=(ids.includes(route)?name(route)+' · ':'')+($('h1')?.innerText||'Aven').replace(/\n/g,' ')+' · Aven'
 window.scrollTo(0,0)
}
new MutationObserver(detect).observe(document.documentElement,{attributes:true,attributeFilter:['data-aven-pulse','data-aven-glide','data-beta-pulse','data-beta-glide','data-plus-pulse','data-plus-glide','data-main-plus-pulse','data-main-plus-glide']})
addEventListener('hashchange',render)
render()
function personalize(){
 document.querySelectorAll('[data-offer]').forEach(box=>{
  const id=box.dataset.offer
  const installed=[id,id+'-beta'].filter(key=>valid(read(key)))
  const key=installed[0]
  if(!key){box.innerHTML=link(id);return}
  if(key!==id&&!hasBeta(id)){box.innerHTML=btn('stable',t('Перейти на Stable','Switch to Stable'),'btn primary');return}
  const version=read(key),outdated=compare(version,builds[key].version)<0
  box.innerHTML=btn(outdated?(key===id?'updates':'beta'):'hub',(outdated?t('Обновить','Update'):t('В Hub','Hub'))+' · '+(key===id?'':'Beta ')+version+(outdated?' → '+builds[key].version:''),'btn primary')
  if(key!==id)box.innerHTML+=' '+btn('stable',t('Перейти на Stable','Switch to Stable'),'btn')
 })
}
function extras(){
 const route=main.dataset.route
 if(route==='install'){
  main.insertAdjacentHTML('beforeend','<article class="practice"><h2>'+t('Попробуй установку','Practice installing')+'</h2><p>'+t('Тренажёр Chrome. Он ничего не устанавливает и не читает файлы.','Chrome simulation. No installation or file access.')+'</p><div class="sim"></div></article>')
  const sim=$('.sim')
  sim.setAttribute('aria-live','polite')
  const steps=[t('Включить режим разработчика','Enable Developer mode'),t('Загрузить распакованное расширение','Load unpacked'),t('Выбрать папку','Select folder'),t('Закрепить','Pin'),t('Повторить','Restart')]
  let id='Glide'
  function step(i){
   const heading=[t('Расширения','Extensions'),t('Режим разработчика включён','Developer mode enabled'),t('Выбор папки','Select folder'),t('Расширение добавлено','Extension added'),t('Готово!','All set!')][i]
   const product=glyph(id.toLowerCase())+'<strong>'+id+'</strong>'
   sim.innerHTML='<div class="chromeBar"><i></i><span>chrome://extensions</span><b>'+(i<4?i+1+' / 4':'✓')+'</b></div><div class="simulation"><h3>'+heading+'</h3><div class="mockRow"><div class="mark">'+(i===0?'<select aria-label="Extension"><option>Glide</option><option>Pulse</option></select>':i===2?'📁 '+id+' / manifest.json':product+(i===4?' · '+t('Закреплено','Pinned'):''))+'</div><button class="primary">'+steps[i]+'</button></div></div>'
   sim.querySelector('button').onclick=()=>{if(!i)id=sim.querySelector('select').value;step((i+1)%5)}
  }
  step(0)
 }
 if(route==='glide'||route==='playground'){
  const game=document.createElement('article')
  game.className='practice'
  game.innerHTML='<h2>'+t('Glide в игре','Glide in a game')+'</h2><p>'+t('Запусти видео поверх окон, затем лови звёзды внизу поля. Управляй стрелками или касанием.','Pop out the video, then catch stars at the bottom using arrows or touch.')+'</p><div class="actions"><button class="pop">PiP ↗</button><button class="run"></button><b class="score">★ 0</b></div><div class="arena" tabindex="0" role="group" aria-label="'+t('Поле игры','Game area')+'"><i>✦</i><b>▲</b></div>'
  main.append(game)
  const arena=$('.arena'),star=arena.firstChild,ship=arena.lastChild,run=$('.run')
  let x=50,y=0,z=50,score=0,active=false,last,raf
  const label=()=>run.textContent=active?t('Пауза','Pause'):t('Играть','Play')
  label()
  function tick(now){
   if(!active||!arena.isConnected)return
   y+=Math.min(65,now-last)*.047;last=now
   if(y>89){
    if(Math.abs(x-z)<7)$('.score').textContent='★ '+(++score)
    y=0;z=6+Math.random()*88
   }
   star.style.left=z+'%';star.style.top=y+'%'
   raf=requestAnimationFrame(tick)
  }
  const move=n=>{x=Math.min(96,Math.max(4,n));ship.style.left=x+'%'}
  arena.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(x+(e.key==='ArrowLeft'?-5:5))}}
  arena.onpointermove=arena.onpointerdown=e=>move((e.clientX-arena.getBoundingClientRect().left)*100/arena.clientWidth)
  run.onclick=()=>{active=!active;label();cancelAnimationFrame(raf);if(active){arena.focus();last=performance.now();raf=requestAnimationFrame(tick)}}
  $('.pop').onclick=()=>$('#pip').click()
 }
 if($('#history')){
  const events=[['Pulse 4.9',t('Управление звуком и обновление из папки.','Sound controls and folder updates.')],['Glide 0.1',t('Первый плавающий видеоплеер.','The first floating player.')],['Web 4.0',t('Общий обновлятор Pulse и Glide.','One updater for both extensions.')],['Web 5.0',t('Связка расширений через Hub.','Pair extensions in Hub.')],['Web 6.5',t('На главной появилась волна.','The wave arrives on the homepage.')],['Web 7.0',t('Музыка и орбитальное видео в демо.','Music and an orbital video demo.')],['Web 7.2',t('Оба демо на главной, общий плеер, тренажёр установки и игра.','Both demos on the homepage, shared player, practice installation and game.')]]
  events.push(['Web 7.3',t('Отдельные карточки расширений в Hub, компактные обновления и новый тренажёр Chrome.','Individual Hub cards, compact updates and a new Chrome simulator.')])
  events.push(['Web 7.6',t('Новые беты Pulse и Glide, сравнение звука в Mini Pulse и сохранение пропорций Cinema.','Updated betas, Mini Pulse audio comparison and Cinema aspect lock.')])
  events.push(['Web 8.0',t('Общее обновление с откатом, три локальные копии и история Aven ID.','Paired updates with rollback, three local backups and Aven ID history.')])
  events.push(['Pulse 6.1',change('pulse')],['Glide 5.1',change('glide')],['Pulse 6.2',latest('pulse')],['Glide 5.2',latest('glide')])
  $('#history').innerHTML='<article><h2>'+t('Как менялся Aven','Aven through the years')+'</h2><div class="actions">'+events.map(([title],i)=>'<button data-era="'+i+'">'+title+'</button>').join('')+'</div><p id="era" role="status"></p><h3>'+t('Главная · 7.0 слева, 7.2 справа','Homepage · 7.0 left, 7.2 right')+'</h3><div class="wipe"></div><input type="range" id="beforeafter" aria-label="7.0 / 7.2" value="50"></article>'
  const all=[...document.querySelectorAll('[data-era]')]
  all.forEach((b,i)=>b.onclick=()=>{all.forEach(el=>el.setAttribute('aria-pressed',el===b));$('#era').textContent=events[i][1]})
  all.at(-1).click()
  const w=$('.wipe')
  for(const theme of ['light','dark'])for(const n of [1,0])w.insertAdjacentHTML('beforeend','<img alt="Aven '+(n?'7.2':'7.0')+'" class="'+theme+'pic v'+n+'" src="'+assets+theme+n+'.webp">')
  $('#beforeafter').oninput=e=>w.style.setProperty('--cut',e.target.value+'%')
 }
}
