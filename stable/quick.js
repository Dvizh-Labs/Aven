 const rates=$('#rates')
 rates.setAttribute('aria-label',t('Скорость видео','Playback speed'))
 for(const rate of [.75,1,1.25,1.5,2]){
  const btn=document.createElement('button')
  btn.type='button';btn.textContent=rate+'×';btn.dataset.rate=String(rate)
  btn.onclick=()=>refresh('rate',rate)
  rates.append(btn)
 }
 function displayRates(){
  rates.hidden=!current?.duration
  for(const btn of rates.children)btn.setAttribute('aria-pressed',Number(btn.dataset.rate)===current?.rate?'true':'false')
 }
