 // Included inside glidePlayer so executeScript can serialize the entire UI.
 b.dataset.skin=cfg.skin||'cinema'
 style.textContent+=`
 body{--mint:${cfg.accent==='iris'?'#beaaff':'#85f1d2'};color-scheme:dark}
 body section,body.game section{padding:42px 13px 8px;background:linear-gradient(transparent,#0009 66%,#000b)}
 body header,body.game header{background:linear-gradient(#0009,transparent);padding:6px 12px 22px}
 body header span{font-size:12px;font-weight:500}
 body header button,body nav,body.game nav{background:transparent;border:none;padding:0}
 body nav{gap:5px;justify-content:flex-start}
 nav button,header button{border-radius:50%;height:30px;min-width:30px;padding:4px}
 nav button:last-child{margin-left:2px}
 nav svg{stroke-width:1.8;width:19px;height:19px}
 nav button:nth-child(2) svg{width:23px;height:23px}
 nav output{margin:0 4px;font-size:11px}
 nav .speaker{margin-left:auto}
 section input{appearance:none;display:block;background:transparent;height:15px;min-width:0}
 section input::-webkit-slider-runnable-track{height:3px;border-radius:3px;background:linear-gradient(to right,var(--mint) var(--pct,0%),#ffffff62 var(--pct,0%))}
 section input::-webkit-slider-thumb{appearance:none;width:9px;height:9px;border-radius:100%;background:var(--mint);margin-top:-3px}
 section input:hover::-webkit-slider-thumb{transform:scale(1.3)}
 body nav input{display:block;width:0;opacity:0;transition:width .16s,opacity .16s}
 body nav .speaker:is(:hover,:focus)+input,body nav input:is(:hover,:focus){width:clamp(35px,14vw,84px);opacity:1}
 body nav .speaker:after{content:'';position:absolute;width:8px;right:-7px;height:30px}
 .speaker{position:relative}
 body[data-skin=classic] section{background:linear-gradient(transparent,#05070899);padding:20px 12px 9px}
 body[data-skin=classic] nav{background:#121517ed;padding:3px 7px;border-radius:12px}
 body[data-skin=floating] nav{width:max-content;max-width:100%;margin:5px auto;background:#101318e8;padding:4px 9px;border-radius:32px;box-shadow:0 3px 12px #0004}
 body[data-skin=floating] section{background:transparent}
 body[data-skin=floating] nav output{display:none}
 body aside{padding:6px;right:8px;bottom:7px;width:min(236px,calc(100vw - 30px));max-height:calc(100vh - 30px);background:#15171bf7;box-shadow:0 5px 30px #0006;border-radius:16px;overscroll-behavior:contain;scrollbar-width:none}
 body aside::-webkit-scrollbar{display:none}
 body aside button{background:none;display:flex;align-items:center;gap:9px;border-radius:10px;min-height:30px;padding:6px 9px;text-align:left;font:500 13px system-ui;margin:0!important}
 body aside button:hover{background:#ffffff12}
 body aside button svg{width:16px;height:16px;color:#c6cad0}
 body aside button small{color:#b8bdc5;font-size:12px;margin-left:auto}
 body aside button[data-selected=true]{color:var(--mint);background:#91efd214}
 body aside .return{color:var(--mint);position:sticky;top:0;background:#15171b;z-index:1}
 body aside label{display:block;margin:0}
 body aside .options{display:grid;grid-template-columns:repeat(3,1fr);gap:3px}
 body aside .options button{justify-content:center;padding:5px}
 body aside p:empty{display:none}
 body:has(aside:not([hidden])) section,body:has(aside:not([hidden])) header{opacity:0;pointer-events:none}
 @media(min-width:385px){body:not(.compact):not(.chat):not([data-skin=floating]) nav output{display:block}}
 @media(max-width:340px){body nav{justify-content:space-between;gap:2px}body section{padding:28px 7px 5px}body nav:has(.speaker:hover,input:focus,input:hover) button:nth-child(-n+3):not(:nth-child(2)){display:none}}
 @media(max-height:174px){body aside button{min-height:25px;padding:3px 7px;font-size:12px}body header{padding:2px 6px}body section{padding-top:6px}}
 .game *{transition:none!important}
 `
 sound.className='speaker'
 icon(back,'M3 11a9 9 0 1 1 2 7M3 5v6h6M12 8v5l3 1')
 icon(next,'M21 11a9 9 0 1 0-2 7M21 5v6h-6M12 8v5l3 1')
 back.title+=' · '+cfg.step+'s';next.title+=' · '+cfg.step+'s'
 icon(more,'M5 12h.1M12 12h.1M19 12h.1')
 more.querySelector('svg').style.strokeWidth='4'
 function paintRanges(){
  for(const el of [seek,volume])el.style.setProperty('--pct',100*el.value/el.max+'%')
 }
 for(const ev of ['timeupdate','volumechange'])v.addEventListener(ev,paintRanges,{signal:abort.signal})
 paintRanges()
 const labels=Array.from(menu.querySelectorAll('label'))
 const resizeButton=menu.querySelector('button')
 resizeButton.textContent=t('Размер окна','Window size')
 const icons=['M12 3a9 9 0 1 0 9 9 9 9 0 0 0-9-9M10 8l6 4-6 4z','M3 5h18v14H3zM3 16l6-6 4 4 3-3 5 5','M12 3h8v8M20 3l-7 7M4 13v8h8M4 21l7-7','M3 7h18M3 17h18M7 4v6M16 14v6']
 const rootPanel=add('div',menu),sub=add('div',menu),extra=add('div',menu)
 const subhead=add('button',sub),content=add('div',sub)
 subhead.className='return'
 const playback=add('div',content),visual=add('div',content),options=add('div',content)
 const roots=[playback,visual,extra,options]
 function show(panel,title,prev){
  rootPanel.hidden=!!panel;sub.hidden=!panel
  for(const x of roots)x.hidden=x!==panel
  if(panel){
   subhead.replaceChildren('‹　'+title)
   subhead.onclick=prev||(()=>show())
  }
  menu.scrollTop=0
 }
 function entry(parent,title,n,fn){
  const entry=add('button',parent)
  icon(entry,icons[n]);entry.append(title)
  const val=add('small',entry);val.textContent='›'
  entry.onclick=fn
  return val
 }
 const playbackTitle=t('Воспроизведение','Playback'),visualTitle=t('Изображение','Picture')
 const rateInfo=entry(rootPanel,playbackTitle,0,()=>show(playback,playbackTitle))
 entry(rootPanel,visualTitle,1,()=>show(visual,visualTitle))
 icon(resizeButton,icons[2]);resizeButton.append(t('Размер окна','Window size'));rootPanel.append(resizeButton)
 entry(rootPanel,t('Ещё','More'),3,()=>show(extra,t('Ещё','More')))
 const refreshValues=[]
 for(const label of labels){
  const select=label.querySelector('select'),title=label.firstChild.textContent
  const group=[speed,sleep].includes(select)?playback:visual
  const parentTitle=group===playback?playbackTitle:visualTitle
  group.append(label);label.firstChild.remove();select.hidden=true
  const rowButton=add('button',label);rowButton.type='button';rowButton.append(title)
  const value=add('small',rowButton)
  const refresh=()=>{value.textContent=(select.selectedOptions[0]?.textContent||'')+'  ›'}
  refreshValues.push(refresh)
  rowButton.onclick=e=>{
   e.preventDefault()
   options.replaceChildren();options.className=select.options.length>5?'options':''
   for(const o of select.options){
    const opt=add('button',options);opt.textContent=o.textContent;opt.dataset.selected=String(o.selected)
    opt.onclick=()=>{select.value=o.value;select.onchange();refresh();show(group,parentTitle)}
   }
   show(options,title,()=>show(group,parentTitle))
  }
 }
 playback.append(live)
 for(const el of [...menu.children])if(![rootPanel,sub,extra,close].includes(el))extra.append(el)
 sub.append(extra);extra.append(stats);close.remove()
 new w.MutationObserver(records=>{
  for(const r of records)for(const el of r.addedNodes)if(el.parentNode===menu)extra.append(el)
 }).observe(menu,{childList:true})
 more.onclick=()=>{
  show();refreshValues.forEach(f=>f())
  rateInfo.textContent=speed.parentElement.hidden?'›':v.playbackRate+'×  ›'
  menu.hidden=false;wake()
 }
 show()
 close.textContent='×';close.title=t('Закрыть','Close');close.setAttribute('aria-label',close.title)
 b.append(close)
 close.style.cssText='position:fixed;top:8px;left:8px;z-index:5;background:#101216d9;border-radius:50%;width:30px;min-width:30px;height:30px;font-size:19px'
 style.textContent+='aside[hidden]+button{display:none}body:not(:has(aside:not([hidden])))>button{display:none}@media(max-width:290px){body aside{width:calc(100vw - 66px)}}'
 style.textContent+='@media(hover:hover){body:not(:hover) header span{opacity:0}}body.game header span{transition:none}body:not(.game) header span{transition:opacity .16s}'
