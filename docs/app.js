const main=document.querySelector('main'),keys=Object.keys(releases)
const link=(id,text='Скачать ZIP')=>{const r=releases[id];return '<a class="btn primary" download href="downloads/'+r.name+'-'+r.version+'.zip">'+text+'</a>'}
const btn=(route,text)=>'<a class="btn" href="#'+route+'">'+text+'</a>'
const page=(title,text)=>'<div class="page"><h1>'+title+'</h1><p>'+text+'</p></div>'
function ribbon(){
 let paths=''
 for(let i=0;i<88;i++){
  const k=i/87
  paths+='<path d="M 0 '+(258-88*k)+' C 180 '+(96+400*k)+' 232 '+(460-520*k)+' 384 '+(222-120*k)+' S 553 '+(18+465*k)+' 765 '+(100+116*k)+'"/>'
 }
 return '<svg viewBox="0 0 765 415" aria-hidden="true"><defs><linearGradient id="wave"><stop stop-color="#96aaff" stop-opacity="0"/><stop offset=".28" stop-color="#8071ff"/><stop offset=".55" stop-color="#d8baff"/><stop offset=".8" stop-color="#ff9b89"/><stop offset="1" stop-color="#ffbc81" stop-opacity=".06"/></linearGradient></defs><g stroke="url(#wave)" fill="none" stroke-width="1.15" opacity=".78">'+paths+'</g></svg>'
}
function hills(id){
 let a='<svg viewBox="0 0 500 270" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="'+id+'" x2="0" y2="1"><stop stop-color="#724677"/><stop offset=".52" stop-color="#ff986b"/><stop offset=".74" stop-color="#ffd79a"/></linearGradient></defs><path fill="url(#'+id+')" d="M0 0H500V270H0Z"/><circle cx="305" cy="124" r="39" fill="#ffebbd"/>'
 for(let i=0;i<5;i++){
  let points='M0 270'
  for(let x=0;x<=500;x+=4)points+='L'+x+' '+Math.round(135+i*23+Math.sin(x/57+i*4)*24+Math.sin(x/19+i)*6+Math.cos(x*2)*2)
  a+='<path fill="'+['#bd6768','#914f65','#573951','#302640','#19192e'][i]+'" d="'+points+'V270Z"/>'
 }
 return a+'</svg>'
}
const pulse='<div class="panel"><div class="row">Громкость вкладки<output>125%</output></div><div class="bars">'+Array.from({length:48},()=>'<i></i>').join('')+'</div><input aria-label="Пробная громкость" id="gain" type="range" max="300" value="125"></div>'
const glide=hills('sky')+'<div class="screen">'+hills('sun')+'<div class="row"><button aria-label="Пуск или пауза" id="play">▶</button><input type="range" value="43" max="180" aria-label="Позиция в демо" id="pos"><time>0:43</time><button aria-label="Изменить размер" id="size">⛶</button></div></div>'
function card(id){
 const r=releases[id]
 return '<section class="card"><div class="art '+id+'">'+(id==='pulse'?pulse:glide)+'<span class="demo">Демо</span></div><div class="info"><div class="row"><h2>'+r.name+'</h2><small>v'+r.version+'</small></div><p>'+r.text+'</p><div class="actions">'+link(id)+btn(id===route?'install':id,id===route?'Как установить':'Подробнее')+'</div></div></section>'
}
function details(id){
 return '<article><h2>Попробуй в демо</h2><p>'+(id==='pulse'?'Передвинь ползунок и посмотри, как меняется форма волны. Это макет, он не меняет звук браузера.':'Включи воспроизведение на макете, прокрути время и измени размер окна. В расширении вместо пейзажа будет твоё видео.')+'</p><h3>После установки</h3><p>'+(id==='pulse'?'Открой вкладку со звуком и нажми на Pulse. Передвинь ползунок, чтобы подключить вкладку. Для речи попробуй усиление диалогов, а для музыки — десятиполосный эквалайзер.':'На вкладке с видео нажми Alt + G. Крестик поставит ролик на паузу. Стрелка вернёт его на страницу. Если сайт не разрешает запуск, попробуй Alt + Shift + G для стандартного PiP.')+'</p>'+btn('updates','Проверить версию')+'</article>'
}
const install='<article><h2>Установка из ZIP</h2><ol><li>Скачай архив и распакуй в постоянную папку.</li><li>В адресной строке Chrome открой <code>chrome://extensions</code> и включи режим разработчика.</li><li>Нажми «Загрузить распакованное расширение». Выбери папку Pulse или Glide, где лежит manifest.json.</li><li>Закрепи значок через меню расширений и обнови вкладку с видео.</li></ol><div class="actions">'+link('pulse','Скачать Pulse')+link('glide','Скачать Glide')+'</div></article><article><h2>Что видит сайт</h2><p>Сборки Pulse 4.9.1 и Glide 1.0.1 сообщают странице Aven номер своей версии. Файлы для ручной проверки читаются в браузере и никуда не отправляются.</p></article>'
function updateCard(id){
 const r=releases[id]
 return '<article><div class="row"><h2>'+r.name+'</h2><small>Последняя '+r.version+'</small></div><div role="status" class="status" id="state-'+id+'"></div><p>'+r.change+'</p><div class="actions" id="download-'+id+'"></div><details><summary>Проверить по manifest.json</summary><p>Выбери файл из установленной папки '+r.name+'.</p><input aria-label="'+r.name+' manifest.json" type="file" accept=".json" data-app="'+id+'"></details></article>'
}
const valid=v=>typeof v==='string'&&/^\d{1,5}(\.\d{1,5}){0,3}$/.test(v)
function compare(a,b){
 const p=a.split('.'),q=b.split('.')
 for(let i=0;i<4;i++){const diff=Number(p[i]||0)-Number(q[i]||0);if(diff)return diff}
 return 0
}
function check(id,v){
 const r=releases[id],el=document.querySelector('#state-'+id)
 if(!el)return
 const c=valid(v)?compare(v,r.version):null
 el.textContent=c===null?'Версия не определена':v+' · '+(c<0?'Есть обновление':c===0?'Актуальная версия':'Новее версии в каталоге')
 document.querySelector('#download-'+id).innerHTML=c>0?'':link(id,c===null?'Скачать ZIP':c===0?'Скачать повторно':'Скачать обновление')
}
function detect(){
 for(const id of keys)check(id,document.documentElement.getAttribute('data-aven-'+id))
}
function updates(){
 main.innerHTML=page('Обновления','Проверяем версии расширений в этом браузере. Для старых сборок выбери manifest.json из установленной папки.')+'<button id="scan">Проверить снова</button><div class="grid">'+keys.map(updateCard).join('')+'</div><article><h2>Как применить обновление</h2><p>Распакуй скачанный ZIP. Замени файлы в прежней папке расширения, сохранив путь к manifest.json. В <code>chrome://extensions</code> нажми круглую стрелку на карточке расширения. Перезагрузи эту страницу для повторной проверки.</p><p>Сайт не меняет файлы на компьютере автоматически. Если Chrome запросит доступ к сайту Aven, он нужен для определения версии.</p></article>'
 detect()
 document.querySelector('#scan').onclick=()=>location.reload()
 document.querySelectorAll('[data-app]').forEach(input=>input.onchange=async()=>{
  const id=input.dataset.app,f=input.files[0]
  if(!f)return
  try{
   if(f.size>131072)throw Error()
   const m=JSON.parse(await f.text())
   if(!valid(m.version)||!new RegExp('^'+releases[id].name+'( |$)','i').test(m.name)||!m.manifest_version)throw Error()
   check(id,m.version)
  }catch{check(id,null);document.querySelector('#state-'+id).textContent='Выбери manifest.json от '+releases[id].name}
 })
}
let route,interval
function render(){
 clearInterval(interval)
 route=location.hash.slice(1)||'home'
 document.querySelectorAll('header a').forEach(a=>a.classList.toggle('active',a.hash==='#'+route))
 if(route==='updates')updates()
 else if(route==='install')main.innerHTML=page('Установка','Расширения работают отдельно. Для них нужен Chrome 116 или новее на компьютере.')+install
 else if(route==='changes')main.innerHTML=page('Что нового','Последние версии расширений Aven.')+keys.map(id=>'<article><h2>'+releases[id].name+' '+releases[id].version+'</h2><p>'+releases[id].change+'</p>'+btn('updates','Проверить обновления')+'</article>').join('')
 else if(keys.includes(route))main.innerHTML=page(releases[route].name,route==='pulse'?'Звук каждой вкладки под контролем.':'Видео поверх других окон.')+'<div class="grid">'+card(route)+details(route)+'</div>'
 else main.innerHTML='<div class="hero"><div class="tag">Aven　/　Расширения для Chrome</div><h1>Звук и видео<br>под контролем</h1><p>Настраивай звук во вкладках и смотри видео поверх игры. Бесплатно, без рекламы и подписок.</p>'+ribbon()+'</div><div class="grid">'+keys.map(card).join('')+'</div>'
 const gain=document.querySelector('#gain')
 if(gain){
  gain.oninput=()=>{
   document.querySelector('output').textContent=gain.value+'%'
   document.querySelectorAll('.bars i').forEach((el,i)=>el.style.height=3+Math.abs(Math.sin(i*.32)*Math.cos(i*2.4))*Math.sqrt(gain.value/300)*48+'px')
  };gain.oninput()
 }
 const pos=document.querySelector('#pos')
 if(pos){
  const play=document.querySelector('#play')
  pos.oninput=()=>{
   document.querySelector('time').textContent=Math.floor(pos.value/60)+':'+String(pos.value%60).padStart(2,'0')
   document.querySelector('.screen circle').setAttribute('cx',240+pos.value*.7)
  }
  play.onclick=()=>{if(play.textContent==='▶'){interval=setInterval(()=>{pos.value=(+pos.value+1)%181;pos.oninput()},1000);play.textContent='Ⅱ'}else{clearInterval(interval);play.textContent='▶'}}
  document.querySelector('#size').onclick=()=>document.querySelector('.screen').classList.toggle('wide')
 }
 scrollTo(0,0)
}
new MutationObserver(detect).observe(document.documentElement,{attributes:true,attributeFilter:keys.map(k=>'data-aven-'+k)})
addEventListener('hashchange',render);render()
