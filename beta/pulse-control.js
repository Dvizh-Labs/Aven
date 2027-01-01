// Runs in the same serialized worker queue as the Pulse mixer. No capture path.
async function miniControl({id,patch}){
 const {pairedId,prefs,personal}=await chrome.storage.local.get(['pairedId','prefs','personal'])
 if(!pairedId||pairedId!==patch.sender)return null
 const current=(await states())[id]
 if(!current||current.privateMode||!current.site||current.site!==patch.site)return {idle:true}
 const max=Math.min(prefs?.max||defaults.max,personal?.sites?.[current.site]?.cap||600)
 const {vol,mode,mute,bypass}=patch
 if(bypass!==undefined){
  if(typeof bypass!=='boolean')return null
  current.bypass=bypass
 }
 if(vol!==undefined){
  if(!Number.isInteger(vol))return null
  current.vol=Math.max(1,clamp(vol,max))
 }
 if(mute!==undefined){
  if(typeof mute!=='boolean')return null
  current.mute=mute
 }
 if(mode!==undefined){
  if(typeof mode!=='string'||!Object.hasOwn(presets,mode))return null
  if(current.mode==='night'&&mode!=='night')current.fx=[...(current.fx||initial().fx).slice(0,4),0]
  Object.assign(current,{mode,eq:[...presets[mode]],amount:100,bypass:false})
 }
 if(bypass!==undefined||vol!==undefined||mode!==undefined||mute!==undefined){
  await audio('set',id,{state:current})
  await badge(id,current)
  if(vol!==undefined)await rememberVolume(current)
  chrome.runtime.sendMessage({to:'desk',op:'refresh'}).catch(()=>{})
 }
 return {vol:current.vol,max,mode:current.bypass?'bypass':current.mode,mute:!!current.mute,game:!!current.game,mixerMuted:!!current.mixerMuted,mini:2,compare:true,bypass:!!current.bypass}
}
chrome.runtime.onMessageExternal.addListener((m,s,reply)=>{
 if(m?.op!=='miniPulse'||!s.id||!s.tab||s.tab.incognito||s.frameId!==0||!/^https?:/.test(s.url||''))return
 const {vol,mute,mode,bypass}=m
 send({op:'miniControl',id:s.tab.id,patch:{sender:s.id,site:host(s.url),vol,mute,mode,bypass}}).then(reply,()=>reply(null))
 return true
})
