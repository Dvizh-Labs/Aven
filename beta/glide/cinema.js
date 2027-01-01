 // Runs inside the injected player, using its existing media and lifecycle handlers.
 if(b.dataset.skin==='cinema'){
  const center=add('div',b)
  center.className='transport'
  center.append(back,play,next)
  for(const [btn,sign] of [[back,-1],[next,1]]){
   icon(btn,sign<0?'M3 11a9 9 0 1 1 2 7M3 5v6h6':'M21 11a9 9 0 1 0-2 7M21 5v6h-6')
   add('span',btn).textContent=cfg.step
   btn.setAttribute('aria-label',btn.title)
  }
  const exit=button(t('Закрыть и остановить','Close and pause'),()=>{v.pause();w.close()})
  icon(exit,'M6 6L18 18M18 6L6 18')
  header.append(exit)
  style.textContent+=`
  .transport{position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);display:flex;align-items:center;gap:2vw;z-index:3;transition:opacity .18s}
  .chat .transport{left:calc(50% - min(22.5vw,170px))}
  .transport button{position:relative;padding:0;width:clamp(34px,9vw,68px);height:auto;aspect-ratio:1;border-radius:50%;filter:drop-shadow(0 1px 5px #0009)}
  .transport svg{width:70%;height:70%;stroke-width:1.55}
  .transport button:nth-child(2){background:#11141a66;width:clamp(40px,11vw,80px);border:1px solid #fff3}
  .transport button:nth-child(2):hover{background:#ffffff40}
  .transport button:nth-child(2) svg{width:47%;fill:white;stroke-width:2.3}
  .transport span{position:absolute;font:600 clamp(8px,1.65vw,14px) system-ui}
  .sleep .transport,body:has(aside:not([hidden])) .transport{opacity:0;pointer-events:none}
  body[data-skin=cinema] nav button:not([hidden]){display:grid}
  body[data-skin=cinema] section{padding:10px 3vw 5px}
  body[data-skin=cinema] header{padding:4px 3vw 10px}
  body[data-skin=cinema] nav output{margin:0}
  body.compact .transport button:not(:nth-child(2)){display:none}
  @media(max-height:165px),(max-width:280px){
    .transport button:not(:nth-child(2)){display:none}
    body[data-skin=cinema] section{padding:0 6px}
    body[data-skin=cinema] header{padding:0 6px}
    .transport{top:45%}
    .transport button:nth-child(2){width:32px}
  }
  @media(max-height:114px){.transport{left:22px;top:auto;bottom:0;transform:translateX(-50%)}body[data-skin=cinema] nav{padding-left:40px}}
  @media(prefers-reduced-motion:reduce){body *{transition:none!important}}
  `
 }
