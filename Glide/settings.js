const $=s=>document.querySelector(s)
let cfg,slide=0,pos=45,playing=false
function draw(){
 const t=translate(cfg)
 document.documentElement.lang=t('ru','en')
 document.documentElement.style.colorScheme=cfg.theme==='auto'?'light dark':cfg.theme
 document.documentElement.style.setProperty('--accent',cfg.accent==='mint'?'#178374':'#6358ce')
 $('#keys').textContent=t('Горячие клавиши','Shortcuts')
 $('#reset').textContent=t('Сбросить','Reset')
 const tour=[
 [t('Видео поверх окон','Video on top'),t('Запусти ролик и нажми Alt + G или значок Glide. Попробуй кнопки на макете выше.','Play a video and press Alt + G or click Glide. Try the preview controls above.')],
 [t('Вернуть или остановить?','Return or stop?'),t('Стрелка вверху вернёт видео во вкладку. Крестик закроет окно и поставит видео на паузу.','The top arrow returns video to the tab. Closing the window pauses playback.')],
 [t('Игра без лишних движений','Quiet controls'),t('Игровой режим убирает анимации и быстрее прячет панель. Для сложных сайтов попробуй стандартный PiP через Alt + Shift + G.','Game mode removes transitions and hides controls sooner. For tricky sites try native PiP with Alt + Shift + G.')]]
 $('h1').textContent=tour[slide][0];$('p').textContent=tour[slide][1]
 $('#guide').textContent=slide===2?t('К настройкам','Settings'):t('Далее','Next')+'  '+(slide+1)+'/3 →'
 const form=$('#form');form.replaceChildren()
 let group
 function heading(title){
  let h=document.createElement('h2');h.textContent=title;group=document.createElement('article');form.append(h,group)
 }
 function field(key,title,opts){
  const l=document.createElement('label'),e=document.createElement(opts?'select':'input')
  l.append(title,e);group.append(l);e.id='cfg-'+key
  if(opts){for(const o of opts)e.add(new Option(Array.isArray(o)?o[1]:o,Array.isArray(o)?o[0]:o));e.value=cfg[key]}
  else{e.type='checkbox';e.checked=cfg[key]}
  e.onchange=async()=>{
   cfg[key]=opts?(typeof defaults[key]==='number'?+e.value:e.value):e.checked
   await chrome.storage.local.set({[key]:cfg[key]})
   if(['theme','language','accent'].includes(key)){draw();$('#cfg-'+key).focus()}
   preview()
   $('[role=status]').textContent=translate(cfg)('Сохранено · для следующего окна','Saved · applies to next window')
  }
 }
 heading(t('Плеер','Player'))
 field('gaming',t('Игровой режим','Game mode'))
 field('compact',t('Компактная панель','Compact controls'))
 field('restore',t('Вернуть при переходе на вкладку','Return when tab becomes visible'))
 field('step',t('Шаг перемотки, с','Seek step, s'),[5,10,15,30])
 field('width',t('Начальная ширина, px','Initial width, px'),[320,400,480,560,640,800])
 field('delay',t('Скрывать панель через, с','Hide after, s'),[1,1.5,2.2,3,5])
 heading(t('Видимые элементы','Visible controls'))
 field('title',t('Название при наведении','Title on hover'))
 field('clock',t('Время','Time'))
 field('remaining',t('Показывать остаток','Show remaining time'))
 field('volume',t('Ползунок громкости','Volume slider'))
 field('stats',t('Разрешение и пропуски кадров','Resolution and dropped frames'))
 heading(t('Оформление','Appearance'))
 field('language','Язык / Language',[['auto',t('Авто','Auto')],['ru','Русский'],['en','English']])
 field('theme',t('Тема настроек','Settings theme'),[['auto',t('Системная','System')],['light',t('Светлая','Light')],['dark',t('Тёмная','Dark')]])
 field('accent',t('Акцент плеера','Player accent'),[['mint',t('Мята','Mint')],['iris',t('Ирис','Iris')]])
 preview()
}
function preview(){
 $('#prev').textContent='−'+cfg.step;$('#next').textContent='+'+cfg.step
 $('#play').textContent=playing?'Ⅱ':'▶'
 $('progress').value=pos
 $('#time').hidden=!cfg.clock||cfg.compact
 const n=cfg.remaining?120-pos:pos
 $('#time').textContent=(cfg.remaining?'−':'')+Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
 $('#vol').hidden=!cfg.volume||cfg.compact
 $('#mini b').hidden=!cfg.title
}
$('#keys').onclick=()=>chrome.tabs.create({url:'chrome://extensions/shortcuts'})
$('#guide').onclick=()=>{slide=(slide+1)%3;draw();if(!slide)$('#form').scrollIntoView()}
$('#reset').onclick=async()=>{cfg={...defaults};await chrome.storage.local.set(cfg);draw();$('[role=status]').textContent='✓'}
$('#prev').onclick=()=>{pos=Math.max(0,pos-cfg.step);preview()}
$('#next').onclick=()=>{pos=Math.min(120,pos+cfg.step);preview()}
let tick
$('#play').onclick=()=>{
 playing=!playing;clearInterval(tick)
 if(playing)tick=setInterval(()=>{pos=(pos+1)%121;preview()},1000)
 preview()
}
chrome.storage.local.get(defaults).then(v=>{cfg=v;draw()})
