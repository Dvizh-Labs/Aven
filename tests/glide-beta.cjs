const assert=require('node:assert/strict'),vm=require('node:vm'),{execFileSync}=require('node:child_process')
const builds=JSON.parse(require('node:fs').readFileSync('docs/releases.js','utf8').split('=')[1].split(';')[0])
for(const [id,b] of Object.entries(builds)){
 const file=n=>execFileSync('unzip',['-p','downloads/'+b.file,b.file.split('-'+b.version)[0]+'/'+n],{encoding:'utf8'})
 const manifest=JSON.parse(file('manifest.json'))
 if(id==='glide-beta'){
  assert.deepEqual(Object.keys(manifest.commands).sort(),['native','toggle'])
  for(const c of Object.values(manifest.commands))assert(!c.suggested_key)
 }
 for(const supported of [true,false]){
  const hook={addListener(){}},messages=[],external=[]
  let commands=0
  const chrome={runtime:{id:'a'.repeat(32),getManifest:()=>manifest,onInstalled:hook,onStartup:hook,onMessage:{addListener:f=>messages.push(f)},onMessageExternal:{addListener:f=>external.push(f)}},storage:{onChanged:hook},tabs:{onRemoved:hook,onUpdated:hook},permissions:{onRemoved:hook,onAdded:hook},contextMenus:{onClicked:hook}}
  if(supported)chrome.commands={onCommand:{addListener(){commands++}}}
  const ctx=vm.createContext({chrome,URL,setTimeout,console,importScripts:(...names)=>names.forEach(n=>vm.runInContext(file(n),ctx))})
  vm.runInContext(file(manifest.background.service_worker),ctx)
  assert.equal(commands,Number(supported))
  const s={tab:{id:2},id:chrome.runtime.id,frameId:0,url:'https://dvizh-labs.github.io/Aven/#hub'},peer='b'.repeat(32)
  const request={op:'aven-pair',beta:id.endsWith('-beta'),pulse:id.startsWith('glide')}
  let accepted=0
  const ask=(tab)=>external.at(-1)(request,{...s,id:peer,tab:{id:tab}},r=>accepted+=Number(r.accepted))
  ask(2)
  messages.at(-1)({aven:'pair',peer},s,ok=>assert(ok))
  ask(3);assert.equal(accepted,0)
  ask(2);assert.equal(accepted,1)
 }
 console.log(id,'worker ± commands + pair checks OK')
}
