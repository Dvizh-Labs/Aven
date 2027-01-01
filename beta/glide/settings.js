const $=s=>document.querySelector(s)
let cfg,slide=0,pos=0,playing=false,tab=0
function validKeys(s){
 return typeof s==='string'&&/^[A-LN-Z]{3}$/.test(s)&&new Set(s).size===3
}
function draw(){
 const t=translate(cfg)
 document.documentElement.lang=t('ru','en')
 document.documentElement.style.colorScheme=cfg.theme==='auto'?'light dark':cfg.theme
 document.documentElement.style.setProperty('--accent',cfg.accent==='mint'?'#178374':'#6358ce')
 $('#keys').textContent=t('Горячие клавиши','Shortcuts')
 $('#reset').textContent=t('Сбросить','Reset')
 const tabs=$('#tabs')
 tabs.replaceChildren()
 const names=[t('Оформление','Appearance'),t('Управление','Controls'),t('Субтитры','Captions')]
 names.forEach((name,i)=>{
  const btn=document.createElement('button')
  btn.textContent=name;btn.setAttribute('aria-pressed',tab===i)
  btn.onclick=()=>{tab=i;draw();$('#tabs').children[i].focus()}
  tabs.append(btn)
 })
 const profiles=$('#profiles')
 profiles.replaceChildren()
 for(const [name,profile,gaming,eco,compact] of [
  [t('Обычный','Default'),'normal',false,false,false],
  [t('Кино','Cinema'),'cinema',false,false,false],
  [t('Игра','Game'),'game',true,true,true],
  [t('Работа','Work'),'normal',false,true,true]]){
  const patch={profile,gaming,eco,compact}
  const btn=document.createElement('button')
  btn.textContent=name;btn.setAttribute('aria-pressed',Object.keys(patch).every(k=>cfg[k]===patch[k]))
  btn.onclick=async()=>{
   await chrome.storage.local.set(patch);Object.assign(cfg,patch);draw()
   $('[role=status]').textContent=t('Сохранено · для следующего окна','Saved · applies to next window')
  }
  profiles.append(btn)
 }
 const tour=[
 [t('Видео поверх окон','Video on top'),t('Запусти ролик и открой меню Glide. Попробуй кнопки на макете выше.','Play a video and open the Glide menu. Try the preview controls above.')],
 [t('Вернуть или остановить?','Return or stop?'),t('Стрелка вверху вернёт видео во вкладку. Крестик закроет окно и поставит видео на паузу.','The top arrow returns video to the tab. Closing the window pauses playback.')],
 [t('Игра без лишних движений','Quiet controls'),t('Игровой режим убирает анимации и быстрее прячет панель. Для сложных сайтов попробуй стандартный PiP из меню Glide.','Game mode removes transitions and hides controls sooner. For tricky sites try native PiP with Alt + Shift + G.')]]
 $('h1').textContent=tour[slide][0];$('p').textContent=tour[slide][1]
 $('#guide').textContent=slide===2?t('К настройкам','Settings'):t('Далее','Next')+'  '+(slide+1)+'/3 →'
 const form=$('#form');form.replaceChildren()
 let group
 function heading(title){
  let h=document.createElement('h2');h.textContent=title;group=document.createElement('article');form.append(h,group);h.hidden=group.hidden=page!==tab
 }
 function field(key,title,opts){
  const l=document.createElement('label'),e=document.createElement(opts?'select':'input')
  l.append(title,e);group.append(l);e.id='cfg-'+key
  if(opts){for(const o of opts)e.add(new Option(Array.isArray(o)?o[1]:o,Array.isArray(o)?o[0]:o));e.value=key==='pure'?(cfg.pure?'pure':'cinema'):cfg[key]}
  else{e.type='checkbox';e.checked=cfg[key]}
  e.onchange=async()=>{
   cfg[key]=key==='pure'?e.value==='pure':opts?(typeof defaults[key]==='number'?+e.value:e.value):e.checked
   await chrome.storage.local.set({[key]:cfg[key]})
   if(['theme','language','accent','gaming','eco','profile','compact'].includes(key)){restorePanel();draw();$('#cfg-'+key).focus()}
   preview()
   if(key==='direct'&&cfg.direct==='launch'){
    $('[role=status]').textContent=t('Правый клик по значку → Настройки, чтобы вернуть меню','Right-click the icon → Settings to restore the menu')
    return
   }
   $('[role=status]').textContent=translate(cfg)('Сохранено · для следующего окна','Saved · applies to next window')
  }
 }
 let page=0
 heading(t('Оформление','Appearance'))
 field('language','Язык / Language',[['auto',t('Авто','Auto')],['ru','Русский'],['en','English']])
 field('direct',t('Нажатие на значок Glide','Toolbar click'),[['menu',t('Открыть меню','Show menu')],['launch',t('Сразу открыть / вернуть PiP','Open / return PiP')]])
 field('lockRatio',t('Сохранять пропорции Cinema','Keep Cinema aspect ratio'))
 field('rememberSize',t('Запоминать размер Cinema по сайтам','Remember Cinema size per site'))
 field('pure',t('Режим по умолчанию','Default mode'),[['cinema','Cinema'],['pure','Pure+']])
 field('pausePure',t('Pure+ · Пауза при выходе через Chrome, включая возврат','Pure+ · Pause on Chrome exit, including return'))
 field('mediaSeek',t('Pure+ · Перемотка Media Session вместо команд сайта до перезагрузки страницы','Pure+ · Override site Media Session seek until page reload'))
 field('skin',t('Стиль Cinema','Cinema style'),[['classic','Classic'],['cinema','Cinema'],['floating','Floating']])
 field('theme',t('Тема настроек','Settings theme'),[['auto',t('Системная','System')],['light',t('Светлая','Light')],['dark',t('Тёмная','Dark')]])
 field('accent',t('Акцент плеера','Player accent'),[['mint',t('Мята','Mint')],['iris',t('Ирис','Iris')]])
 field('width',t('Начальная ширина, px','Initial width, px'),[320,400,480,560,640,800])
 field('contain',t('Показывать кадр целиком','Fit entire frame'))
 field('blur',t('Размытый фон вне игрового режима','Blur background outside game mode'))
 field('profile',t('Изображение','Picture'),[['normal',t('Стандарт','Standard')],['cinema',t('Кино','Cinema')],['game',t('Игра','Game')]])
 heading(t('Видимые элементы','Visible controls'))
 field('title',t('Название при наведении','Title on hover'))
 field('clock',t('Время','Time'))
 field('remaining',t('Показывать остаток','Show remaining time'))
 field('volume',t('Ползунок громкости','Volume slider'))
 field('stats',t('Разрешение и пропуски кадров','Resolution and dropped frames'))
 field('compact',t('Компактная панель','Compact controls'))
 page=1
 heading(t('Плеер','Player'))
 field('gaming',t('Игровой режим','Game mode'))
 field('eco',t('Экономия ресурсов','Eco mode'))
 field('autoPiP',t('Авто-PiP · сайты с кнопкой Glide, если разрешит браузер','Auto PiP · sites with Glide button, if allowed by browser'))
 field('smartPause',t('Пауза при запуске другого видео на разрешённых сайтах','Pause on another video on allowed sites'))
 field('restore',t('Вернуть при переходе на вкладку','Return when tab becomes visible'))
 const keyLabel=document.createElement('label'),keys=document.createElement('span')
 keyLabel.append(t('Назад / пауза / вперёд · в Pure+ с Alt','Back / pause / forward · Alt in Pure+'),keys)
 group.append(keyLabel)
 keys.style.cssText='display:flex;gap:4px;flex:none'
 const actions=[t('Назад','Back'),t('Пауза','Pause'),t('Вперёд','Forward')]
 actions.forEach((action,i)=>{
  const key=document.createElement('select')
  key.id='key-'+i;key.ariaLabel=action
  key.style.cssText='padding:7px 3px;width:42px;max-width:none'
  for(const letter of 'ABCDEFGHIJKLNOPQRSTUVWXYZ')key.add(new Option(letter,letter))
  key.value=cfg.keymap[i]
  key.onchange=async()=>{
   const letters=[...cfg.keymap],other=letters.indexOf(key.value)
   if(other!==-1)letters[other]=letters[i]
   letters[i]=key.value
   cfg.keymap=letters.join('')
   Array.from(keys.children).forEach((el,k)=>el.value=letters[k])
   await chrome.storage.local.set({keymap:cfg.keymap})
   $('[role=status]').textContent=t('Сохранено · для следующего окна','Saved · applies to next window')
  }
  keys.append(key)
 })
 field('step',t('Шаг перемотки, с','Seek step, s'),[5,10,15,30])
 field('edgeSeek',t('Двойной клик по краям для перемотки','Double-click edges to seek'))
 field('wheel',t('Шаг громкости колёсиком','Volume wheel step'),[[0,t('Выкл','Off')],...[1,2,5,10].map(n=>[n,n+'%'])])
 field('previews',t('Кадры на шкале вне игры','Timeline previews outside games'))
 field('rememberSpeed',t('Запоминать скорость для сайта','Remember speed per site'))
 field('skipAd',t('Кнопка пропуска YouTube','YouTube skip button'))
 field('delay',t('Скрывать панель через, с','Hide after, s'),[1,1.5,2.2,3,5])
 page=2
 heading(t('Субтитры HTML5','HTML5 captions'))
 field('captionSize',t('Размер, %','Size, %'),[75,100,125,150,175])
 field('captionColor',t('Цвет','Color'),[['white',t('Белый','White')],['gold',t('Жёлтый','Yellow')],['cyan',t('Голубой','Cyan')]])
 field('captionBg',t('Фон','Background'),[['dark',t('Тёмный','Dark')],['black',t('Чёрный','Black')],['clear',t('Прозрачный','Clear')]])
 field('captionPos',t('Положение','Position'),[[85,t('Снизу','Bottom')],[65,t('Выше панели','Above controls')],[20,t('Сверху','Top')]])
 preview()
}
function preview(){
 $('#prev').textContent='−'+cfg.step;$('#next').textContent='+'+cfg.step
 $('#play').textContent=playing?'Ⅱ':'▶︎'
 const duration=120
 pos=Math.floor(offset+clip.currentTime)
 $('#position').max=duration||1
 $('#position').value=offset+clip.currentTime
 $('#position').setAttribute('aria-label',translate(cfg)('Перемотка','Seek'))
 $('#play').setAttribute('aria-label',translate(cfg)('Пуск или пауза','Play or pause'))
 $('#mini').style.setProperty('--tint',cfg.accent==='mint'?'#85f1d2':'#beaaff')
 clip.style.objectFit=cfg.contain?'contain':'cover'
 const sample=$('#sample')
 sample.hidden=tab!==2
 sample.textContent=translate(cfg)('Пример субтитров','Sample captions')
 Object.assign(sample.style,{top:cfg.captionPos+'%',fontSize:cfg.captionSize*.14+'px',color:cfg.captionColor,background:({dark:'#0009',black:'#000',clear:'transparent'})[cfg.captionBg]})
 $('#time').hidden=!cfg.clock||cfg.compact
 const n=cfg.remaining?Math.floor(duration)-pos:pos
 $('#time').textContent=(cfg.remaining?'−':'')+Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
 $('#vol').hidden=!cfg.volume||cfg.compact
 $('#mini b').hidden=!cfg.title
 $('#mini').dataset.skin=cfg.skin
 $('#mini').classList.toggle('compact',cfg.compact)
 $('#mini').style.width=Math.min(100,60+cfg.width/20)+'%'
 $('#scene').style.filter=cfg.profile==='cinema'?'saturate(1.35) contrast(1.08)':cfg.profile==='game'?'brightness(1.12)':''
 $('#mini b').textContent='Cinema · '+cfg.skin+' · '+cfg.width+' px'
 $('#vol').textContent=cfg.gaming?'GAME':cfg.eco?'ECO':'◖ ))'
 $('#scene').classList.toggle('quiet',cfg.gaming||cfg.eco)
}
$('#keys').onclick=()=>chrome.tabs.create({url:'chrome://extensions/shortcuts'})
$('#guide').onclick=()=>{slide=(slide+1)%3;draw();if(!slide)$('#form').scrollIntoView()}
$('#reset').onclick=async()=>{cfg={...defaults};await chrome.storage.local.set(cfg);draw();$('[role=status]').textContent='✓'}
const clip=$('#mini video')
let offset=0
function seekDemo(n){
 if(!clip.duration)return
 const next=Math.max(0,Math.min(119.99,n))
 offset=Math.floor(next/clip.duration)*clip.duration
 clip.currentTime=next-offset
 preview()
}
clip.onended=()=>{offset=(offset+clip.duration)%120;clip.play()}
$('#position').oninput=e=>seekDemo(+e.target.value)
$('#prev').onclick=()=>seekDemo(pos-cfg.step)
$('#next').onclick=()=>seekDemo(pos+cfg.step)
$('#play').onclick=()=>clip.paused?clip.play():clip.pause()
for(const event of ['play','pause','loadedmetadata','timeupdate','seeked'])clip.addEventListener(event,()=>{
 if(!cfg)return
 playing=!clip.paused
 preview()
})
chrome.storage.local.get(defaults).then(v=>{cfg=v;draw()})
const toolsPane=document.createElement('article')
$('footer').after(toolsPane)
toolsPane.style.padding='16px'
function restorePanel(){
 const t=translate(cfg)
 toolsPane.replaceChildren()
 const title=document.createElement('strong');title.textContent='Aven Restore';toolsPane.append(title)
 const msg=document.createElement('p')
 msg.textContent=t('Копия включает настройки и домены профилей.','Backups include settings and profile domains.')
 toolsPane.append(msg)
 const button=(label,fn)=>{const b=document.createElement('button');b.textContent=label;b.onclick=fn;toolsPane.append(b)}
 button(t('Экспорт','Export'),async()=>{
  const data=await chrome.storage.local.get({...defaults,sites:{}})
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({app:'Glide',schema:1,data})],{type:'application/json'}))
  a.download='Glide-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
 })
 const file=document.createElement('input');file.type='file';file.accept='.json'
 button(t('Импорт','Import'),()=>file.click())
 file.onchange=async()=>{
  const f=file.files[0];if(!f)return
  try{
   if(f.size>512000)throw Error()
   const {app,schema,data}=JSON.parse(await f.text())
   if(app!=='Glide'||schema!==1||!data||typeof data.sites!=='object'||Array.isArray(data.sites))throw Error()
   const allowed={direct:['menu','launch'],skin:['classic','cinema','floating'],wheel:[0,1,2,5,10],profile:['normal','cinema','game'],captionSize:[75,100,125,150,175],captionColor:['white','gold','cyan'],captionPos:[85,65,20],captionBg:['dark','black','clear'],width:[320,400,480,560,640,800],step:[5,10,15,30],delay:[1,1.5,2.2,3,5],language:['auto','ru','en'],theme:['auto','light','dark'],accent:['mint','iris']}
   const valid=(k,v)=>k==='keymap'?validKeys(v):allowed[k]?.includes(v)??(typeof defaults[k]==='boolean'&&typeof v==='boolean')
   const next={sites:{}}
   for(const k of Object.keys(defaults)){if(!Object.hasOwn(data,k)){next[k]=defaults[k];continue}if(!valid(k,data[k]))throw Error();next[k]=data[k]}
   for(const [domain,profile] of Object.entries(data.sites)){
    if(!/^[a-z0-9.-]+$/i.test(domain)||Object.hasOwn(Object.prototype,domain)||typeof profile!=='object'||Array.isArray(profile))throw Error()
    for(const [k,v] of Object.entries(profile))if(!['gaming','step','width','profile','autoPiP','pure','rememberSize'].includes(k)||!valid(k,v))throw Error()
    next.sites[domain]=profile
   }
   if(!confirm(t('Заменить настройки Glide?','Replace Glide settings?')))return
   const previous=await chrome.storage.local.get({...defaults,sites:{}})
   await chrome.storage.local.set({...next,previous});location.reload()
  }catch{msg.textContent=t('Не удалось загрузить копию Glide','Invalid Glide backup')}
 }
 button(t('Отменить импорт','Undo import'),async()=>{
  const {previous}=await chrome.storage.local.get('previous')
  if(!previous){msg.textContent=t('Нет копии','No backup');return}
  await chrome.storage.local.set(previous);await chrome.storage.local.remove('previous');location.reload()
 })
}
chrome.storage.local.get(defaults).then(v=>{cfg=v;restorePanel()})
