 // Keep the menu in sync when a stream adds tracks or changes languages after opening.
 const tracks=[],watched=new WeakSet()
 const cc=choice(t('Субтитры','Captions'),[],n=>{
  for(const [i,track] of tracks.entries())track.mode=i===+n?'showing':'disabled'
 })
 const toggleCC=button(t('Субтитры','Captions'),()=>{
  const active=tracks.findIndex(track=>track.mode==='showing')
  cc.value=String(active<0?0:-1)
  cc.onchange()
  wake()
 },'CC')
 header.insertBefore(toggleCC,move)
 toggleCC.style.fontSize='11px'
 function syncCC(){
  cc.value=String(tracks.findIndex(track=>track.mode==='showing'))
  toggleCC.setAttribute('aria-pressed',cc.value!=='-1')
  toggleCC.style.color=cc.value!=='-1'?'var(--mint)':''
  const label=cc.parentElement.querySelector('small')
  if(label)label.textContent=(cc.selectedOptions[0]?.textContent||'')+'  ›'
 }
 function listCC(){
  tracks.splice(0,tracks.length,...Array.from(v.textTracks).filter(x=>['captions','subtitles'].includes(x.kind)))
  cc.replaceChildren()
  const off=add('option',cc);off.value='-1';off.textContent=t('Выкл','Off')
  for(const [i,track] of tracks.entries()){
   const option=add('option',cc);option.value=String(i);option.textContent=track.label||track.language||String(i+1)
   if(!watched.has(track)){
    watched.add(track)
    track.addEventListener('cuechange',positionCues,{signal:abort.signal})
   }
  }
  toggleCC.hidden=cc.parentElement.hidden=!tracks.length
  syncCC()
 }
 listCC()
 for(const event of ['addtrack','removetrack'])v.textTracks.addEventListener(event,()=>{listCC();positionCues()},{signal:abort.signal})
 v.textTracks.addEventListener('change',syncCC,{signal:abort.signal})
