// Used in both the popup and the isolated Document PiP window. Only sends explicit changes.
function miniPanel(box,t,request){
 const doc=box.ownerDocument
 const make=(tag,parent,text)=>{
  const el=doc.createElement(tag);if(text)el.textContent=text
  parent.append(el);return el
 }
 box.classList.add('miniPulse')
 const css=make('style',box)
 css.textContent=`
 .miniPulse{display:block;border-top:1px solid #8c95a93b;padding:10px 0 0;margin-top:10px;--mini:var(--mint,#92eed4)}
 .miniPulse[hidden],.miniPulse [hidden]{display:none!important}
 .miniPulse .mpRow{display:flex;align-items:center;justify-content:space-between;gap:6px;font:600 12px system-ui}
 .miniPulse .mpRow+.mpRow{margin-top:6px}
 .miniPulse .mpRow button{display:block;flex:1;background:#8c95a91a;border:0;border-radius:9px;min-width:0;width:auto;height:auto;min-height:28px;padding:5px 3px;font:550 12px system-ui;text-align:center;color:inherit;cursor:pointer}
 .miniPulse .mpRow button:hover{background:#8c95a936}
 .miniPulse .mpRow button[aria-pressed=true]{background:color-mix(in srgb,var(--mini) 16%,transparent);color:var(--mini)}
 .miniPulse .mpRow input{flex:1;min-width:45px;accent-color:var(--mini)}
 .miniPulse .mpRow strong{white-space:nowrap;font-variant-numeric:tabular-nums}
 .miniPulse .mpRow .mpMute{flex:none;width:auto;padding:5px 8px}
 .miniPulse .mpModes{display:grid;grid-template-columns:repeat(4,1fr);gap:3px}
 aside .miniPulse .mpModes{grid-template-columns:repeat(2,1fr)}
 .miniPulse .mpNote{font:12px system-ui;line-height:1.4;opacity:.8;padding-top:4px}
 .miniPulse .mpNote:empty{display:none}`
 const top=make('div',box);top.className='mpRow'
 make('span',top,'Pulse')
 const range=make('input',top);range.type='range';range.min=1;range.step=1;range.setAttribute('aria-label',t('Громкость Pulse','Pulse volume'))
 const level=make('strong',top)
 const mute=make('button',top);mute.className='mpMute'
 const tools=make('div',box);tools.className='mpRow'
 for(const [label,delta] of [['−5',-5],['100%',0],['+5',5]]){
  const button=make('button',tools,label)
  button.onclick=e=>{if(e.isTrusted&&last)load({vol:Math.min(+range.max,Math.max(1,delta?+range.value+delta:100))})}
 }
 const compare=make('button',tools,t('Оригинал','Original'))
 compare.className='mpCompare'
 compare.onclick=e=>{if(e.isTrusted&&last?.compare)load({bypass:!last.bypass})}
 const modes=make('div',box);modes.className='mpRow mpModes'
 const note=make('div',box);note.className='mpNote';note.setAttribute('role','status')
 let last,seq=0
 function paint(){
  level.textContent=range.value+'%'
  const pct=100*(range.value-1)/Math.max(1,range.max-1)+'%'
  range.style.setProperty('--pct',pct)
 }
 async function load(patch={}){
  const n=++seq
  const state=await request(patch).catch(()=>null)
  if(n!==seq)return
  last=state
  top.hidden=!state||state.idle
  tools.hidden=top.hidden
  compare.hidden=!state?.compare
  compare.setAttribute('aria-pressed',!!state?.bypass)
  compare.textContent=state?.bypass?t('Вернуть FX','Restore FX'):t('Оригинал','Original')
  modes.hidden=mute.hidden=state?.mini!==2
  if(top.hidden){
   note.textContent=state?.idle?t('Включи Pulse на этой вкладке','Start Pulse on this tab'):t('Проверь связь в Aven Hub','Check pairing in Aven Hub')
   return
  }
  range.max=state.max;range.value=state.vol;paint()
  mute.textContent=state.mute?t('Включить','Unmute'):t('Выкл.','Mute')
  mute.setAttribute('aria-pressed',!!state.mute)
  for(const btn of modes.children)btn.setAttribute('aria-pressed',btn.dataset.mode===state.mode)
  note.textContent=state.mixerMuted?t('Звук отключён в микшере','Muted in mixer'):state.game?t('Игровое приглушение активно','Game ducking active'):state.mini!==2?t('Обнови Pulse Beta для пресетов','Update Pulse Beta for presets'):''
 }
 range.oninput=paint
 range.onchange=e=>{if(e.isTrusted)load({vol:+range.value})}
 mute.onclick=e=>{if(e.isTrusted&&last)load({mute:!last.mute})}
 for(const [mode,name] of [['flat',t('Ровно','Flat')],['bass',t('Бас','Bass')],['voice',t('Речь','Voice')],['night',t('Ночь','Night')]]){
  const btn=make('button',modes,name);btn.dataset.mode=mode
  btn.onclick=e=>{if(e.isTrusted)load({mode})}
 }
 return load
}
