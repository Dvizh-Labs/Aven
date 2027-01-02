// A second level belongs to the open popup. Never change mute state or site caps.
let otherLevel
function paintSwap(){
 const swap=$('#swapVolume')
 if(otherLevel===undefined)otherLevel=s.vol>=100?50:100
 const next=Math.min(maxHere(),otherLevel)
 swap.textContent='⇄ '+next+'%'
 swap.title=tr('Поменять громкость местами. Shift + клик — запомнить текущую.','Swap volume. Shift + click to store the current level.')
 swap.setAttribute('aria-label',swap.title+' '+next+'%')
 swap.setAttribute('aria-disabled',String(s.vol===next))
 swap.onclick=e=>{
  if(e.shiftKey){otherLevel=s.vol;paintSwap();return}
  if(next===s.vol)return
  otherLevel=s.vol
  change({vol:Math.min(maxHere(),next)})
 }
}
