 const sizes=add('div',content)
 roots.push(sizes)
 const sizeTitle=t('Размер окна','Window size')
 resizeButton.onclick=()=>show(sizes,sizeTitle)
 for(const [width,label] of [[320,t('Маленькое','Small')],[480,t('Среднее','Medium')],[720,t('Большое','Large')]]){
  const choice=add('button',sizes)
  choice.textContent=label
  choice.dataset.width=width
  const hint=add('small',choice)
  hint.textContent=width+' px'
  choice.onclick=()=>{
   const ratio=v.videoWidth/v.videoHeight||16/9
   const dw=Math.max(0,w.outerWidth-w.innerWidth),dh=Math.max(0,w.outerHeight-w.innerHeight)
   const x=Math.floor(Math.min(width,w.screen.availWidth-dw-16,(w.screen.availHeight-dh-16)*ratio))
   if(x<180||x/ratio<100||b.classList.contains('chat')){
    notify(t('Измени размер вручную','Resize manually'));return
   }
   try{
    w.resizeTo(x+dw,Math.round(x/ratio)+dh)
    priorWidth=0;menu.hidden=true;wake()
   }catch{notify(t('Измени размер вручную','Resize manually'))}
  }
 }
 sizes.hidden=true
