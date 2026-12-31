// Start the packaged worker with and without commands, as older Beta manifests omitted them.
const assert=require('node:assert/strict'),vm=require('node:vm'),{execFileSync}=require('node:child_process')
const catalog=JSON.parse(require('node:fs').readFileSync('docs/releases.js','utf8').split('=')[1].split(';')[0])
const file=key=>execFileSync('unzip',['-p','downloads/'+catalog['glide-beta'].file,'Glide-Beta/'+key],{encoding:'utf8'})
const manifest=JSON.parse(file('manifest.json'))
assert.deepEqual(Object.keys(manifest.commands).sort(),['native','toggle'])
for(const c of Object.values(manifest.commands))assert(!c.suggested_key)
for(const supported of [true,false]){
 let listeners=0,commands=0
 const hook={addListener(){}}
 const chrome={runtime:{onInstalled:hook,onMessage:{addListener(){listeners++}}},permissions:{onRemoved:hook,onAdded:hook},contextMenus:{onClicked:hook}}
 if(supported)chrome.commands={onCommand:{addListener(){commands++}}}
 const ctx=vm.createContext({chrome,importScripts:(...names)=>names.forEach(n=>vm.runInContext(file(n),ctx))})
 vm.runInContext(file(manifest.background.service_worker),ctx)
 assert.equal(listeners,3)
 assert.equal(commands,Number(supported))
}
console.log('Glide Beta worker initialized with and without commands')
