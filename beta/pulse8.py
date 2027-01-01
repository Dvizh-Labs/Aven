"""Only transform the experimental audio and popup sources."""
def tune(name,data):
 def replace(old,new):
  nonlocal data
  assert data.count(old.encode())==1,(name,old)
  data=data.replace(old.encode(),new.encode())
 if name=="popup.html":replace("Pulse 5.2","Pulse 5.8 Beta")
 if name=="customize.html":
  replace("Pulse · 5.0","Pulse · 5.8 Beta")
  replace("<small>5.2</small>","<small>5.8 Beta</small>")
 if name=='level.js':
  # Ignore tiny movements near unity. Hold longer between speech syllables.
  replace('this.smart=!music&&!speech','this.speech=speech;this.smart=!music&&!speech')
  replace('if(target<old*.97)this.hold=this.smart?.17:.095','''if(Math.abs(target-old)<old*.025&&openness>.95)target=old
   if(target<old*.97)this.hold=this.speech?.21:this.smart?.17:.095''')
 if name=='peak.js':
  replace('this.release=1-Math.exp','this.slow=1-Math.exp(-1/(sampleRate*.19))\n   this.release=1-Math.exp')
  replace('this.g+=(1-this.g)*this.release','this.g+=(1-this.g)*(this.g<.65?this.slow:this.release)')
 if name=='audio.js':
  replace('*(x-2)/4','*Math.log(x/2)/Math.log(3)')
 if name=='rack.js':
  replace('reflection(air,9,.25,6500)','reflection(air,9,.21,6100)')
  replace('reflection(speech,14,.078,3400)','reflection(speech,14,.044,3400)')
  replace('reflection(speech,24,-.07,2700)','reflection(speech,24,-.038,2700)')
  replace('space*.01,ctx.currentTime,.035','(space/100)*(1-dialog*.002),ctx.currentTime,.055')
 if name=='popup.js':
  replace("tr('Чистый звук','Clean audio')","s.bypass?tr('Вернуть FX','Restore FX'):tr('Оригинал','Original')")
  replace("const num=$('#num')","""const num=$('#num')
 const ratio=s.vol/100
 const gain=prefs.curve==='ear'?(ratio<=2?ratio**(Math.log2(10)/2):Math.sqrt(10)+(6-Math.sqrt(10))*Math.log(ratio/2)/Math.log(3)):ratio
 num.title=tr('Усиление до ограничителя','Pre-limiter gain')+' · '+(gain?(20*Math.log10(gain)).toFixed(1):'−∞')+' dB'""")
 if name=='pro.js':
  replace("  ['G435 · '+tr('Речь'", """  ['G435 · '+tr('Кино','Cinema'),[1,1,0,-1,-1,1,2,1,0,-1],42,32],
  ['G435 · '+tr('Музыка','Music'),[1,2,1,0,-1,0,1,1,0,0],0,8],
  ['G435 · '+tr('Речь'""")
  replace('row.append(select,apply)',"""const saveHeadset=button(tr('Запомнить','Save current'),async()=>{
   const profile={eq:[...s.eq],dialog:s.dialog,space:s.space}
   await chrome.storage.local.set({headset8:profile})
   showHeadset(profile)
  })
  function showHeadset(p){
   if(!Array.isArray(p?.eq)||p.eq.length!==10||!p.eq.every(v=>Number.isFinite(v)&&Math.abs(v)<=12)||![p.dialog,p.space].every(v=>Number.isFinite(v)&&v>=0&&v<=100))return
   const i=list.length-(select.dataset.saved?1:0)
   list[i]=[tr('Мои наушники','My headphones'),p.eq,p.dialog,p.space]
   if(!select.dataset.saved)select.add(new Option(list[i][0],i))
   select.dataset.saved='yes'
   select.value=String(i)
  }
  chrome.storage.local.get('headset8').then(v=>{if(!select.dataset.saved&&v.headset8)showHeadset(v.headset8)})
  row.style.flexWrap='wrap'
  row.append(select,apply,saveHeadset)""")
 return data
