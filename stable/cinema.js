 // Session-only controls. Keep source-site keyboard handlers untouched.
 {
  const signal=abort.signal
  const vod=()=>!b.classList.contains('stream')&&Number.isFinite(v.duration)&&v.duration>0
  let start=null,end=null,prior=null,rateBefore=null,lastSource=v.currentSrc
  const panel=add('div',playback);panel.className='clipTools'
  playback.prepend(panel)
  const title=add('div',panel);title.className='clipTitle'
  const actions=add('div',panel);actions.className='clipActions'
  const tool=(parent,text,fn)=>{
   const btn=add('button',parent);btn.type='button';btn.textContent=text;btn.onclick=fn
   return btn
  }
  const stamp=n=>time(n)+'.'+Math.floor(n*10)%10
  function renderClip(){
   panel.hidden=!vod()
   title.textContent=start===null?t('Повтор фрагмента','Repeat section'):stamp(start)+' — '+(end===null?'…':stamp(end))
   markB.disabled=clear.disabled=start===null
   undo.disabled=prior===null
   undo.textContent=prior===null?t('Отменить перемотку','Undo seek'):t('Назад к ','Back to ')+time(prior)
   tag.hidden=end===null
   tag.textContent=end===null?'':'A–B ×'
  }
  function resetLoop(){
   start=end=null
   v.removeEventListener('timeupdate',repeat)
   v.removeEventListener('ended',repeatEnd)
   renderClip()
  }
  function repeat(){
   if(end===null||v.seeking||v.paused)return
   if(!vod()){resetLoop();return}
   if(v.currentTime>=end)v.currentTime=start
  }
  function repeatEnd(){
   if(end!==null&&vod()&&end>=v.duration-.3){
    v.currentTime=start;v.play().catch(()=>{})
   }
  }
  function first(){
   if(!vod())return
   resetLoop();start=v.currentTime;renderClip()
   notify('A · '+stamp(start))
  }
  function second(){
   if(!vod())return
   if(start===null||v.currentTime-start<.5){notify(t('B минимум на 0,5 с позже A','B must follow A by 0.5 s'));return}
   end=v.currentTime
   v.addEventListener('timeupdate',repeat,{signal})
   v.addEventListener('ended',repeatEnd,{signal})
   v.currentTime=start;renderClip();notify('A–B · '+(end-start).toFixed(1)+t(' с',' s'))
   menu.hidden=true;wake()
  }
  const markA=tool(actions,'A',first),markB=tool(actions,'B',second)
  markA.title=t('Начало повтора','Start of loop');markB.title=t('Конец повтора','End of loop')
  const clear=tool(actions,t('Сброс','Clear'),resetLoop)
  const undo=tool(panel,'',backTo)
  const tag=tool(b,'',resetLoop);tag.className='loopTag';tag.title=t('Отключить повтор','Stop repeating')
  const tips=add('div',panel);tips.className='clipHelp'
  tips.textContent=t('0–9 · позиция   /   Z · назад   /   удерживай Shift для 2×','0–9 · position   /   Z · undo   /   hold Shift for 2×')
  style.textContent+=`
   aside .clipTools{padding:7px 3px 10px;border-bottom:1px solid #ffffff20;margin-bottom:5px}
   .clipTitle,.clipHelp{padding:4px 2px;font:600 12px/1.4 system-ui;color:#eef2f8}
   .clipHelp{font-weight:400;color:#b6c1cd}
   aside .clipActions{display:flex;gap:4px;margin:6px 0}
   aside .clipTools button{height:auto;min-height:30px;display:block;text-align:center;background:#ffffff12;border-radius:9px;width:100%;padding:6px 3px;font-size:12px}
   aside .clipActions button{flex:1;min-width:0}
   aside .clipTools button:hover:enabled{background:#fff3}
   aside .clipTools button:disabled{opacity:.45}
   .loopTag{position:fixed;left:8px;top:40px;z-index:4;background:#0c131fe8;color:#a1eaff;height:26px;padding:0 9px;font-size:12px}
   .sleep .loopTag,body:has(aside:not([hidden])) .loopTag,.loopTag[hidden],.clipTools[hidden]{display:none!important}
  `
  function remember(){
   if(!vod())return
   prior=v.currentTime;renderClip()
  }
  function backTo(){
   if(!vod()||prior===null)return
   const dest=prior;prior=null;resetLoop()
   v.currentTime=Math.min(dest,v.duration)
   notify('↶ '+time(dest));menu.hidden=true;wake()
  }
  function restoreRate(){
   if(rateBefore===null)return
   const old=rateBefore;rateBefore=null
   if(v.playbackRate===2)v.playbackRate=old
  }
  const onSource=()=>{
   restoreRate();prior=null;lastSource=v.currentSrc;resetLoop()
  }
  v.addEventListener('emptied',onSource,{signal})
  v.addEventListener('loadedmetadata',onSource,{signal})
  v.addEventListener('seeking',()=>{
   if(end!==null&&(v.currentTime<start-.1||v.currentTime>end+.1))resetLoop()
  },{signal})
  const openMenu=more.onclick
  more.onclick=e=>{if(v.currentSrc!==lastSource||!vod())onSource();renderClip();openMenu(e)}
  seek.addEventListener('pointerdown',remember,{signal})
  for(const btn of [back,next])btn.addEventListener('click',remember,{signal,capture:true})
  let lastJump=-Infinity
  function grouped(){
   const now=performance.now()
   if(now-lastJump>700)remember()
   lastJump=now
  }
  seek.addEventListener('wheel',grouped,{signal,capture:true})
  v.addEventListener('click',e=>{
   if(e.detail!==2||!cfg.edgeSeek)return
   const r=v.getBoundingClientRect(),x=(e.clientX-r.left)/r.width
   if(x<.28||x>.72)remember()
  },{signal,capture:true})
  const normal=w.onkeydown
  w.onkeydown=e=>{
   if(!menu.hidden||!vod()||e.ctrlKey||e.altKey||e.metaKey||/^(INPUT|SELECT|TEXTAREA)$/.test(e.target?.tagName)||e.target?.isContentEditable)return normal(e)
   const key=e.code
   const mapped=cfg.keymap.indexOf(key.replace(/^Key/,''))
   if(['ArrowLeft','ArrowRight'].includes(key)||mapped===0||mapped===2)grouped()
   if(mapped>=0)return normal(e)
   if(key==='ShiftLeft'||key==='ShiftRight'){
    if(!e.repeat&&rateBefore===null&&!v.paused){rateBefore=v.playbackRate;v.playbackRate=2;notify('2×')}
    return
   }
   if(e.shiftKey)return normal(e)
   if(/^Digit[0-9]$/.test(key)){
    if(!e.repeat){remember();v.currentTime=v.duration*Number(key[5])/10;notify(key[5]*10+'%')}
   }else if(key==='KeyZ'){if(!e.repeat)backTo()}
   else if(key==='BracketLeft'){if(!e.repeat)first()}
   else if(key==='BracketRight'){if(!e.repeat)second()}
   else if(key==='Backslash'){resetLoop()}
   else if(key==='Comma'||key==='Period'){
    v.pause();v.currentTime=Math.max(0,Math.min(v.duration,v.currentTime+(key==='Comma'?-.1:.1)))
    notify(stamp(v.currentTime))
   }else return normal(e)
   e.preventDefault();wake()
  }
  w.addEventListener('keyup',e=>{if(e.key==='Shift')restoreRate()},{signal})
  w.addEventListener('blur',restoreRate,{signal})
  signal.addEventListener('abort',restoreRate,{once:true})
  clock.style.cursor='pointer';clock.title=t('Показать прошедшее или оставшееся время','Switch elapsed / remaining')
  clock.onclick=()=>{cfg.remaining=!cfg.remaining;progress()}
  renderClip()
 }
