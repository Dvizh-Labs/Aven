// ZIP backup writer adapted from xsite-alt/Pulse 4.9.
function archiveCopy(folder,files){
 const local=[],central=[]
 let offset=0,count=0
 const block=n=>new DataView(new ArrayBuffer(n))
 const put=(d,k,v)=>d.setUint32(k,v,true)
 const short=(d,k,v)=>d.setUint16(k,v,true)
 const table=Uint32Array.from({length:256},(_,i)=>{
   for(let n=0;n<8;n++)i=(i>>>1)^((i&1)?0xedb88320:0)
   return i
 })
 for(const [name,bytes] of Object.entries(files)){
   if(!bytes)continue
   const path=new TextEncoder().encode(folder+'/'+name)
   let crc=0xffffffff
   for(const byte of bytes)crc=table[(crc^byte)&255]^(crc>>>8)
   const l=block(30),c=block(46)
   put(l,0,0x04034b50);short(l,4,20);short(l,6,0x800);short(l,12,33)
   put(l,14,crc^0xffffffff);put(l,18,bytes.length);put(l,22,bytes.length);short(l,26,path.length)
   put(c,0,0x02014b50);short(c,4,20)
   new Uint8Array(c.buffer).set(new Uint8Array(l.buffer,4,26),6)
   put(c,42,offset)
   local.push(l.buffer,path,bytes);central.push(c.buffer,path)
   offset+=30+path.length+bytes.length;count++
 }
 const end=block(22)
 put(end,0,0x06054b50);short(end,8,count);short(end,10,count)
 put(end,12,central.reduce((n,item)=>n+item.byteLength,0));put(end,16,offset)
 return new Blob([...local,...central,end.buffer],{type:'application/zip'})
}

const FolderUpdates=(()=>{
 const same=(a,b)=>a===b||!!a&&!!b&&a.length===b.length&&a.every((n,i)=>n===b[i])
 const label=id=>name(id)+(id.endsWith('-beta')?' Beta':'')
 const fail=(ru,en)=>{throw new Error(t(ru,en))}
 const digest=async data=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),n=>n.toString(16).padStart(2,'0')).join('')
 const safe=n=>/^[a-z0-9_-]+\.(js|css|html|png|txt|md|json)$/i.test(n)
 const decode=bytes=>JSON.parse(new TextDecoder().decode(bytes))
 let busy=false
 const plans=new Map(),urls=new Set()
 const available=()=>!!(window.isSecureContext&&window.showDirectoryPicker&&window.DecompressionStream&&window.crypto?.subtle)
 function store(key,value){
  return new Promise((resolve,reject)=>{
   const request=indexedDB.open('aven-folder-v1',1)
   request.onupgradeneeded=()=>request.result.createObjectStore('local')
   request.onerror=()=>reject(request.error)
   request.onblocked=()=>reject(Error('IndexedDB'))
   request.onsuccess=()=>{
    const db=request.result
    try{
     const tx=db.transaction('local',value===undefined?'readonly':'readwrite'),table=tx.objectStore('local')
     const job=value===undefined?table.get(key):value===null?table.delete(key):table.put(value,key)
     tx.oncomplete=()=>resolve(job.result)
     tx.onabort=()=>reject(tx.error)
    }catch(e){reject(e)}finally{db.close()}
   }
  })
 }
 async function readBytes(dir,key){
  try{
   const file=await (await dir.getFileHandle(key)).getFile()
   if(file.size>4000000)fail('Слишком большой файл. Проверь папку.','Unexpected file size. Check the folder.')
   return new Uint8Array(await file.arrayBuffer())
  }catch(e){if(e.name==='NotFoundError')return null;throw e}
 }
 function identify(id,bytes){
  let m
  try{m=decode(bytes)}catch{}
  const expected=id==='glide'?'Glide — Picture in Picture':label(id)
  if(!m||m.name!==expected||!valid(m.version)||m.manifest_version!==3||m.background?.service_worker!=='worker.js')
   fail('Нужна папка '+label(id)+' с manifest.json. Проверь канал сборки.','Choose the '+label(id)+' folder containing manifest.json. Check the channel.')
  return m.version
 }
 async function unpack(id){
  const release=builds[id]
  const response=await fetch(assets+'downloads/'+release.file,{cache:'no-store',credentials:'omit',redirect:'error'})
  if(!response.ok)fail('Архив недоступен. Повтори позже.','Archive unavailable. Retry later.')
  const data=await response.arrayBuffer()
  if(await digest(data)!==release.sha256)fail('Ошибка проверки SHA-256. Запись отменена.','SHA-256 mismatch. Update cancelled.')
  const files={}
  for(const [key,[start,len,size]] of Object.entries(ranges[id])){
   if(!safe(key)||size>4000000||start+len>data.byteLength)throw Error('ZIP')
   const stream=new Blob([data.slice(start,start+len)]).stream().pipeThrough(new DecompressionStream('deflate-raw'))
   files[key]=new Uint8Array(await new Response(stream).arrayBuffer())
   if(files[key].length!==size)throw Error('ZIP')
  }
  if(identify(id,files['manifest.json'])!==release.version)throw Error('Version')
  return files
 }
 async function inspect(id,dir){
  const before={'manifest.json':await readBytes(dir,'manifest.json')}
  const version=identify(id,before['manifest.json'])
  if(compare(version,builds[id].version)>0)fail('В папке более новая версия. Откат отменён.','Folder contains a newer version. Downgrade cancelled.')
  const after=await unpack(id)
  for(const key of Object.keys(after))if(key!=='manifest.json')before[key]=await readBytes(dir,key)
  if(!before['worker.js']||!before['popup.js']&&!before['player.js']&&!before['audio.js'])
   fail('Не удалось распознать файлы расширения.','Extension files not recognized.')
  const keys=Object.keys(after).filter(k=>!same(before[k],after[k])).sort((a,b)=>Number(a==='manifest.json')-Number(b==='manifest.json'))
  return {id,dir,version,before,after,keys}
 }
 async function replace(dir,key,bytes){
  const h=await dir.getFileHandle(key,{create:true})
  const writer=await h.createWritable()
  try{await writer.write(bytes);await writer.close()}catch(e){await writer.abort().catch(()=>{});throw e}
  if(!same(await readBytes(dir,key),bytes))throw Error('Verification: '+key)
 }
 async function unchanged(plan,key){
  if(!same(await readBytes(plan.dir,key),plan.before[key]))
   fail('Файлы изменились. Выбери папку заново.','Files changed. Select the folder again.')
 }
 async function stage(plan){
  const {id,version,before}=plan
  for(const key of Object.keys(before))await unchanged(plan,key)
  const zip=archiveCopy(label(id).replace(' ','-'),before)
  const hash=await digest(await zip.arrayBuffer())
  const previous=await store('backup:'+id)
  const history=previous?[{version:previous.version,zip:previous.zip,at:previous.at,hash:previous.hash},...(previous.history||[])]:[]
  await store('backup:'+id,{zip,hash,version,at:Date.now(),history:history.filter(x=>x.hash!==hash).slice(0,2)})
  const check=await store('backup:'+id)
  if(await digest(await check.zip.arrayBuffer())!==hash)throw Error('Backup verification')
 }
 async function transaction(items){
  const journal=[]
  // Validate and persist all backups before opening any file for writing.
  for(const item of items){
   item.box.querySelector('.message').textContent=t('Проверяю файлы и создаю копию…','Checking files and creating backup…')
   await stage(item)
  }
  try{
   for(const item of items){
    const {box,keys,dir,after}=item,bar=box.querySelector('progress')
    bar.hidden=false;bar.max=keys.length;bar.value=0
    for(const key of keys){
     await unchanged(item,key)
     journal.push([item,key])
     await replace(dir,key,after[key])
     bar.value++
     box.querySelector('.message').textContent=bar.value+' / '+keys.length
    }
   }
   for(const {dir,after} of items)for(const [key,bytes] of Object.entries(after)){
    if(!same(await readBytes(dir,key),bytes))throw Error('Verification')
   }
  }catch(e){
   let restored=true
   for(const [{dir,before,after},key] of journal.reverse()){
    try{
     const now=await readBytes(dir,key)
     if(same(now,before[key]))continue
     if(!same(now,after[key])&&!(before[key]===null&&now?.length===0)){restored=false;continue}
     if(before[key])await replace(dir,key,before[key])
     else await dir.removeEntry(key)
    }catch{restored=false}
   }
   if(!restored)fail('Откат не завершён. Проверь папки и скачай копии.','Rollback incomplete. Check folders and download backups.')
   fail('Ошибка записи. Изменения отменены во всех выбранных папках.','Write failed. Changes rolled back in all selected folders.')
  }
 }
 function card(id){
  return '<div class="folder" data-folder="'+id+'">'+(available()?'<div class="actions"><button class="primary pick">'+t('Выбрать папку','Select folder')+'</button><button class="saved" hidden></button></div><div class="remember"><label><input type="checkbox"> '+t('Запомнить папку','Remember folder')+'</label><button class="forget" hidden>'+t('Забыть','Forget')+'</button></div>':'<p>'+t('Для записи в папку открой сайт в Chrome на ПК. Можно скачать ZIP вручную.','Use desktop Chrome for folder access or download the ZIP manually.')+'</p>')+'<div role="status" class="message"></div><progress hidden></progress><div class="review"></div><a class="copy" hidden download></a></div>'
 }
 function batch(){
  const all=$('#apply-all')
  if(all)all.hidden=plans.size<2
 }
 const lock=value=>{busy=value;document.querySelectorAll('.folder button,#apply-all,#scan,#lang,.folder input').forEach(el=>el.disabled=value)}
 function message(e){
  if(e?.name==='AbortError')return t('Выбор отменён','Selection cancelled')
  if(e?.name==='NotAllowedError'||e?.name==='SecurityError')return t('Браузер запретил запись. Используй ZIP.','Browser blocked access. Download the ZIP instead.')
  return e?.message||t('Ошибка доступа','Access error')
 }
 async function commit(items){
  if(busy||!items.length)return
  lock(true)
  try{
   try{
    if(navigator.locks)await navigator.locks.request('aven-files-v8',{ifAvailable:true},lock=>{
     if(!lock)fail('Обновление уже идёт в другой вкладке.','Another tab is updating.')
     return transaction(items)
    })
    else await transaction(items)
   }catch(e){
    for(const {id,box} of items){
     box.querySelector('.message').textContent=message(e)
     box.querySelector('progress').hidden=true
     plans.delete(id);box.querySelector('.review').replaceChildren()
     await showBackup(id,box)
    }
    return
   }
   for(const {id,box} of items){
    const bar=box.querySelector('progress'),out=box.querySelector('.message')
    try{
     const state=$('#state-'+id)
     if(state)state.textContent=t('Осталось перезагрузить расширение','Reload your extension to finish')
     const manual=$('#download-'+id+' a')
     if(manual)manual.textContent=t('Скачать ZIP','Download ZIP')
     out.textContent=t('Файлы обновлены до ','Files updated to ')+builds[id].version+t('. Нажми ↻ на карточке в chrome://extensions и обнови вкладки.','. Click ↻ in chrome://extensions and reload your tabs.')
     const root=document.documentElement
     if(root.hasAttribute('data-bridge-'+id)){
      root.removeAttribute('data-reload-'+id)
      root.setAttribute('data-written',id)
      document.dispatchEvent(new Event('aven-written'))
      root.removeAttribute('data-written')
      for(let n=0;n<12&&!root.hasAttribute('data-reload-'+id);n++)await new Promise(r=>setTimeout(r,100))
      if(root.getAttribute('data-reload-'+id)==='sent'){
       if(state)state.textContent=t('Запрошена перезагрузка','Reload requested')
       out.textContent=t('Обнови эту страницу и вкладки с видео. Если версия не изменилась, нажми ↻ в chrome://extensions.','Refresh this page and media tabs. If the version is unchanged, click ↻ in chrome://extensions.')
      }
     }
    }catch(e){out.textContent=message(e)}
    finally{
     plans.delete(id);bar.hidden=true;box.querySelector('.review').replaceChildren()
     await showBackup(id,box)
    }
   }
  }finally{lock(false);batch();window.dispatchEvent(new Event('aven-idle'))}
 }
 async function showBackup(id,box){
  const stored=await store('backup:'+id).catch(()=>null)
  if(!stored||!box.isConnected||!valid(stored.version)||!(stored.zip instanceof Blob))return
  const a=box.querySelector('.copy')
  box.querySelector('.versions')?.remove()
  const history=document.createElement('details'),title=document.createElement('summary')
  title.textContent=t('Предыдущие копии программы','Earlier program backups')
  history.className='versions';history.append(title)
  const entries=[stored,...(stored.history||[])]
  for(const [i,record] of entries.entries()){
   if(!(record.zip instanceof Blob)||!valid(record.version))continue
   const link=i?document.createElement('a'):a
   if(link.href){URL.revokeObjectURL(link.href);urls.delete(link.href)}
   link.href=URL.createObjectURL(record.zip);urls.add(link.href)
   link.download=label(id).replace(' ','-')+'-backup-'+record.version+'-'+(record.at||0)+'.zip'
   link.textContent=t('Скачать копию ','Download backup ')+record.version+(record.at?' · '+new Date(record.at).toLocaleString(en?'en-GB':'ru-RU'):'')
   link.hidden=false
   if(i){link.className='copy';history.append(link)}
  }
  if(history.children.length>1)a.after(history)

 }
 function mount(box){
  const id=box.dataset.folder,q=sel=>box.querySelector(sel),saved=q('.saved'),forget=q('.forget'),out=q('.message'),review=q('.review')
  showBackup(id,box)
  if(!available())return
  let handle
  function use(h){
   handle=h;saved.hidden=forget.hidden=!h
   saved.textContent=h?'↻ '+h.name:''
   q('input').checked=!!h
  }
  store('folder:'+id).then(h=>{if(h?.kind==='directory'&&!busy)use(h)}).catch(()=>{})
  q('input').onchange=async()=>{
   const plan=plans.get(id)
   try{
    if(!q('input').checked&&handle){await store('folder:'+id,null);use(null)}
    else if(q('input').checked&&plan){await store('folder:'+id,plan.dir);use(plan.dir)}
   }catch(e){out.textContent=message(e)}
  }
  forget.onclick=async()=>{try{await store('folder:'+id,null);use(null);plans.delete(id);review.replaceChildren();out.textContent='';batch()}catch(e){out.textContent=message(e)}}
  async function select(reuse){
   if(busy)return
   lock(true);plans.delete(id);batch();review.replaceChildren();out.textContent=''
   try{
    const dir=reuse?handle:await window.showDirectoryPicker({id:'aven-'+id,mode:'readwrite'})
    if(reuse&&await dir.requestPermission({mode:'readwrite'})!=='granted')throw new DOMException('','NotAllowedError')
    out.textContent=t('Проверяю папку и архив…','Checking folder and archive…')
    const plan=await inspect(id,dir)
    if(!box.isConnected)return
    if(q('input').checked){await store('folder:'+id,dir);use(dir)}
    else if(handle){await store('folder:'+id,null);use(null)}
    out.textContent=dir.name+' · '+plan.version
    check(id,plan.version)
    if(!plan.keys.length){out.textContent+=t(' · Файлы актуальны',' · Files up to date');return}
    out.textContent+=' → '+builds[id].version
    const details=document.createElement('details'),summary=document.createElement('summary'),names=document.createElement('p')
    summary.textContent=t('Изменится файлов: ','Files to change: ')+plan.keys.length
    names.textContent=plan.keys.join(', ');details.append(summary,names)
    const apply=document.createElement('button')
    apply.dataset.updateId=id;apply.className='primary';apply.textContent=t('Обновить ','Update ')+label(id)
    plan.box=box;plans.set(id,plan)
    apply.onclick=()=>commit([plan]);review.append(details,apply);batch()
   }catch(e){out.textContent=message(e)}finally{lock(false);window.dispatchEvent(new Event('aven-idle'))}
  }
  q('.pick').onclick=()=>select(false)
  saved.onclick=()=>select(true)
 }
 window.addEventListener('beforeunload',e=>{if(busy){e.preventDefault();e.returnValue=true}})
 return {busy:()=>busy,wire(){
  plans.clear();urls.forEach(url=>URL.revokeObjectURL(url));urls.clear()
  document.querySelectorAll('[data-folder]').forEach(mount)
  if($('#apply-all'))$('#apply-all').onclick=()=>commit([...plans.values()])
 },card}
})()
