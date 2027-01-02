from pathlib import Path
def release(product,name,data):
 def sub(old,new):
  nonlocal data
  assert data.count(old.encode())==1,(product,name,old)
  data=data.replace(old.encode(),new.encode())
 def module(file):return Path('stable',file).read_text()
 if product=='Pulse':
  if name=='popup.js':
   sub('function draw(){',module('volume.js')+'\nfunction draw(){\n paintSwap()')
  if name=='popup43.css':
   data+=b'\n#swapVolume{flex:none;min-width:63px;border-radius:10px;padding:6px 7px;color:var(--accent);background:var(--wash);font-variant-numeric:tabular-nums}#swapVolume[aria-disabled=true]{color:var(--dim)}.mini #swapVolume{display:none}#scale43 #vol{min-width:0;flex:1}\n'
  if name=='popup.html':
   sub('Pulse 6.0','Pulse 6.1')
   sub('<button id="save"','<button id="swapVolume"></button><button id="save"')
  if name=='customize.html':
   sub('Pulse · 6.0','Pulse · 6.1');sub('<small>6.0</small>','<small>6.1</small>')
 elif name=='player.js':
  sub(' update();progress();paintRanges()\n}',module('cinema.js')+' update();progress();paintRanges()\n}')
  sub(" const time=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')",
      """ const time=t=>[...(t>=3600?[Math.floor(t/3600)]:[]),Math.floor(t/60)%60,Math.floor(t%60)].map((n,i)=>i?String(n).padStart(2,'0'):n).join(':')""")
  sub("toast.hidden=true\n let hideNotice","toast.style.top='27%';toast.style.zIndex='9';toast.hidden=true\n let hideNotice")
 elif name=='popup.js':
  sub(" if(action==='toggle')"," if(action==='rate'&&!stream&&[.75,1,1.25,1.5,2].includes(value))v.playbackRate=value\n if(action==='toggle')")
  sub('pure,img,paused:', 'pure,img,rate:v.playbackRate,paused:')
  sub(' let current=null,step,reading=false',' let current=null,step,reading=false\n'+module('quick.js'))
  sub("  $('#timeline').hidden=!finite","  displayRates()\n  $('#timeline').hidden=!finite")
  sub("const changed=!current||current.paused","const changed=!current||current.rate!==state.rate||current.paused")
  sub(" $('#seek').onchange=", """ $('#seek').oninput=e=>{
  if(!current?.duration)return
  const n=current.duration*Number(e.target.value)/1000
  $('#elapsed').textContent=Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')
  paint(e.target)
 }
 $('#seek').onchange=""")
 elif name=='popup.html':
  sub('Glide 5.0','Glide 5.1');sub('<small>5.0</small>','<small>5.1</small>')
  sub('<div id="mix"','<div id="rates" role="group" hidden></div><div id="mix"')
 elif name=='popup.css':
  data+=b'\n#rates:not([hidden]){display:flex;gap:3px;margin-top:10px;background:#8795a218;border-radius:12px;padding:3px}#rates button{padding:6px 0;flex:1;justify-content:center;font:600 12px system-ui;border-radius:9px}#rates button:hover{background:#8795a229}#rates button[aria-pressed=true]{background:var(--mint);color:var(--bg)}\n'
 elif name=='settings.html':
  sub('AVEN　 /　 5.0','AVEN　 /　 5.1')
 elif name=='settings.js':
  sub(" heading(t('Плеер','Player'))",""" heading(t('Cinema · быстрые действия','Cinema shortcuts'))
 for(const [key,caption] of [
  ['[  ]',t('Начало и конец повтора A–B','Loop start and end')],
  ['\\\\',t('Выключить повтор','Clear loop')],
  ['Shift',t('Удерживать для 2×','Hold for 2×')],
  ['0–9',t('Перейти к 0–90% видео','Jump to 0–90%')],
  ['Z',t('Отменить перемотку, если Z свободна','Undo seek if Z is unassigned')],
  [',  .',t('Шаг на 0,1 секунды','Step by 0.1 seconds')]
 ]){
  const l=document.createElement('label'),k=document.createElement('kbd')
  k.textContent=key;l.append(caption,k);group.append(l)
 }
 heading(t('Плеер','Player'))""")
 return data
