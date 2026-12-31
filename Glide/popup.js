const $=s=>document.querySelector(s),root=document.documentElement
const demo=location.protocol!=='chrome-extension:'
const paths={
 gear:'M10 2h4l.7 2.4 2.2 1.2 2.5-.5 2 3.5-1.8 2v2.8l1.8 2-2 3.5-2.5-.5-2.2 1.2L14 22h-4l-.7-2.4-2.2-1.2-2.5.5-2-3.5 1.8-2v-2.8l-1.8-2 2-3.5 2.5.5 2.2-1.2z M15.5 12a3.5 3.5 0 1 1-7 0a3.5 3.5 0 1 1 7 0',
 pip:'M6 18H4Q2 18 2 16V6Q2 4 4 4H19Q21 4 21 6V9M10 12H22V20H10ZM6 8L9 11M6 11H9V8',
 game:'M8 6H16Q20 6 21 13L22 17Q22 22 17 17L15 15H9L7 17Q2 22 2 17L3 13Q4 6 8 6ZM6 11H10M8 9V13M15 12h.1M18 10h.1',
 auto:'M3 10a9 9 0 1 1 1 7M3 4V10H9M10 9V15L15 12Z',
 sliders:'M3 7H7M11 7H21M3 17H13M17 17H21M7 5H11V9H7ZM13 15H17V19H13Z',
 back:'M15 5L8 12L15 19',right:'M9 5L16 12L9 19',tick:'M5 13L10 18L20 6',video:'M3 5H21V19H3ZM10 9L15 12L10 15Z'
}
function icon(key){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('width',19);svg.setAttribute('height',19)
 const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',paths[key]);svg.append(path);return svg
}
function inspectVideo(current){
 const pip=!!globalThis.glideSession&&!globalThis.glideSession.closed
 const v=pip?globalThis.glideSession.document.querySelector('video'):[...document.querySelectorAll('video')].filter(v=>v.videoWidth&&!v.ended).sort((a,b)=>a.paused-b.paused||b.videoWidth-a.videoWidth)[0]
 if(!v)return
 let img
 if(current)try{
  const c=document.createElement('canvas');c.width=420;c.height=Math.max(1,Math.min(720,Math.round(420*v.videoHeight/v.videoWidth)))
  c.getContext('2d').drawImage(v,0,0,c.width,c.height);img=c.toDataURL('image/jpeg',.75)
 }catch{}
 return {pip:pip||!!document.pictureInPictureElement,img}
}
async function init(){
 const ext=demo?null:chrome
 const [tab]=demo?[{id:1,url:'https://aven.example',title:localStorage.language==='en'?'Sunset over the lake':'Закат над озером'}]:await ext.tabs.query({active:true,currentWindow:true})
 const url=new URL(tab.url||'about:blank'),host=url.hostname,origin=url.protocol+'//'+host+'/*'
 const valid=/^https?:$/.test(url.protocol)
 const cfg=demo?{...defaults,language:localStorage.language||'ru',theme:'dark',sites:{},skin:'cinema'}:await ext.storage.local.get({...defaults,sites:{},skin:'cinema'})
 const t=translate(cfg),local=cfg.sites[host]||{},msg=$('#msg')
 const canGrant=valid&&!host.endsWith('chatgpt.site')&&host!=='dvizh-labs.github.io'
 let allowed=demo||canGrant&&await ext.permissions.contains({origins:[origin]})
 root.toggleAttribute('data-demo',demo)
 root.toggleAttribute('data-light',cfg.theme==='light'||cfg.theme==='auto'&&matchMedia('(prefers-color-scheme: light)').matches)
 const emit=(action,value)=>{if(demo)parent.postMessage({action,value},location.origin)}
 function render(){
  root.dataset.skin=cfg.skin
  root.toggleAttribute('data-gaming',local.gaming??cfg.gaming)
  $('#quick').replaceChildren()
  if(valid)for(const [k,title,path] of [['gaming',t('Игровой режим','Game mode'),'game'],['autoPiP',t('Авто-PiP','Auto PiP'),'auto']]){
   toggle($('#quick'),title,local[k]??cfg[k],async on=>{
    if(k==='autoPiP'&&on&&!allowed){
     if(!canGrant){msg.textContent=t('Недоступно на этом сайте','Unavailable on this site');return}
     if(!await access(true))return
    }
    local[k]=on;await save();render();emit(k,on)
   },path)
  }
 }
 async function access(on){
  try{
   if(!demo){
    if(on)allowed=await ext.permissions.request({origins:[origin]})
    else {await ext.permissions.remove({origins:[origin]});allowed=false}
   }else allowed=on
   msg.textContent=allowed===on?t('Обнови вкладку с видео','Refresh the video tab'):t('Нужен доступ к сайту','Site access required')
   return allowed===on
  }catch{msg.textContent=t('Проверь разрешения сайта','Check site permissions');return false}
 }
 async function save(){
  if(demo)return
  if(Object.keys(local).length)cfg.sites[host]=local;else delete cfg.sites[host]
  await ext.storage.local.set({sites:cfg.sites})
 }
 const item=(parent,title,fn)=>{
  const b=document.createElement('button');b.className='item';b.onclick=fn
  const text=document.createElement('span');text.textContent=title;b.append(text);parent.append(b);return b
 }
 function toggle(parent,title,on,fn,path){
  const b=item(parent,title,()=>fn(!on));b.setAttribute('role','switch');b.setAttribute('aria-checked',!!on)
  if(path)b.prepend(icon(path))
  b.append(document.createElement('i'))
 }
 const list=$('#list')
 function front(){$('#front').hidden=false;$('#inner').hidden=true}
 function panel(title,back=front){
  $('#inner').hidden=false;$('#front').hidden=true;list.replaceChildren()
  $('#back').replaceChildren(icon('back'),title);$('#back').onclick=back
 }
 function site(){
  panel(host||'Glide')
  function field(key,title,choices){
   const value=key==='skin'?cfg.skin:local[key]??cfg[key]
   const b=item(list,title,()=>{
    panel(title,site)
    for(const [k,label] of choices){
     const opt=item(list,label,async()=>{
      if(key==='skin'){cfg.skin=k;if(!demo)await ext.storage.local.set({skin:k});emit('skin',k)}
      else{local[key]=k;await save()}
      render();site()
     })
     if(k===value)opt.append(icon('tick'))
    }
   })
   const detail=document.createElement('small');detail.textContent=choices.find(x=>x[0]===value)?.[1]||value
   b.append(detail,icon('right'))
  }
  field('skin',t('Стиль Glide','Glide style'),[['classic','Classic'],['cinema','Cinema'],['floating','Floating']])
  if(!valid)return
  if(canGrant)toggle(list,t('Кнопка на видео','Video button'),allowed,async on=>{
   if(await access(on)){if(!on){local.autoPiP=false;await save()}render();site()}
  })
  field('profile',t('Изображение','Picture'),[['normal',t('Стандарт','Standard')],['cinema',t('Кино','Cinema')],['game',t('Игра','Game')]])
  field('width',t('Ширина','Width'),[320,400,480,560,640,800].map(n=>[n,n+' px']))
  field('step',t('Перемотка','Seek'),[5,10,15,30].map(n=>[n,n+t(' с',' s')]))
  item(list,t('Сбросить для сайта','Reset this site'),async()=>{for(const k of Object.keys(local))delete local[k];await save();render();front()})
 }
 $('#keys').append(icon('gear'));$('#keys').ariaLabel=t('Все настройки','All settings')
 $('#keys').onclick=()=>demo?site():ext.runtime.openOptionsPage()
 $('#site').append(icon('sliders'),t('Настройки сайта','Site settings'),icon('right'));$('#site').onclick=site
 $('#host').textContent=demo?'Aven Studio':host||'Chrome'
 $('#name').textContent=tab.title||host
 $('#thumb').append(icon('video'))
 const run=async(id,native=false)=>{
  if(demo){emit(native?'native':'play');return}
  try{
   if(id!==tab.id){await ext.runtime.sendMessage({op:'switch',id});return}
   const [r]=await ext.scripting.executeScript({target:{tabId:id},func:glidePlayer,args:[native,await configFor(host)]})
   if(r?.result)msg.textContent=r.result;else window.close()
  }catch{msg.textContent=t('Открой вкладку с видео','Open a video tab')}
 }
 $('#go').onclick=()=>run(tab.id);$('#native').onclick=()=>run(tab.id,true)
 $('#aven').onclick=()=>demo?window.open('../#beta','_blank','noopener'):ext.tabs.create({url:'https://dvizh-labs.github.io/Aven/#updates'})
 $('#go').append(icon('pip'),t('Открыть поверх окон','Open picture in picture'))
 render()
 document.onkeydown=e=>{if(e.key==='Escape'&&!$('#inner').hidden){e.preventDefault();$('#back').click()}}
 const videos=[]
 $('#source i').append(icon('right'))
 $('#source').onclick=()=>{
  panel(t('Вкладки с видео','Video tabs'))
  for(const page of videos)item(list,page.title,()=>{front();run(page.id)}).prepend(icon('video'))
  if(!videos.length)item(list,t('Запусти видео на сайте','Play a video first'),front)
 }
 if(demo)window.addEventListener('message',e=>{if(e.origin===location.origin&&e.source===parent&&['classic','cinema','floating'].includes(e.data)){cfg.skin=e.data;render();front()}})
 const pages=demo?[tab]:await ext.tabs.query({currentWindow:true})
 await Promise.all(pages.map(async page=>{
  const current=page.id===tab.id
  if(!current&&(!/^https?:/.test(page.url)||page.discarded))return
  try{
   const [r]=demo?[{result:{img:'../dusk.webp'}}]:await ext.scripting.executeScript({target:{tabId:page.id},func:inspectVideo,args:[current]})
   if(!r.result)return
   videos.push(page)
   if(!current)return
   if(r.result.img){$('#thumb').replaceChildren();$('#thumb').style.backgroundImage='url("'+r.result.img+'")'}
   if(r.result.pip)$('#go').replaceChildren(icon('back'),t('Вернуть во вкладку','Return to tab'))
  }catch{}
 }))
 if(!videos.some(x=>x.id===tab.id)&&videos.length){
  $('#go').replaceChildren(icon('video'),t('Выбрать видео','Select video'))
  $('#go').onclick=$('#source').onclick
 }
 emit('ready')
}
init().catch(()=>$('#msg').textContent='Glide · Reload / Перезагрузи расширение')
