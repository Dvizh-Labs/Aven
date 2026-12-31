const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const hook={addListener(){}},pairedId='a'.repeat(32)
let listener,channel={site:'example.org',vol:80}
const chrome={
 runtime:{onMessage:hook,onInstalled:hook,onMessageExternal:{addListener:fn=>listener=fn},
 getContexts:async()=>[{}],sendMessage:async m=>{
  if(m.op==='all')return {4:{...channel}}
  if(m.op==='set')channel=m.state
 }},
 commands:{onCommand:hook},tabs:{onRemoved:hook,onUpdated:hook},action:{setBadgeText:async()=>{}},
 storage:{local:{get:async()=>({pairedId,prefs:{max:150}})},onChanged:hook}
}
const ctx=vm.createContext({chrome,importScripts(){},URL,console})
for(const f of ['common','worker'])vm.runInContext(fs.readFileSync('Pulse/'+f+'.js','utf8'),ctx)
const call=(vol,id=pairedId,tab=4)=>new Promise(resolve=>{
 if(!listener({op:'miniPulse',vol},{id,frameId:0,url:'https://example.org/video',tab:{id:tab}},resolve))resolve(null)
})
;(async()=>{
 assert.equal((await call()).vol,80)
 await call(125,'b'.repeat(32));assert.equal(channel.vol,80)
 await call(125,pairedId,8);assert.equal(channel.vol,80)
 await call(125);assert.equal(channel.vol,125)
 await call(600);assert.equal(channel.vol,150)
 console.log('Mini Pulse sender, tab and volume cap OK')
})()
