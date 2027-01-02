// Exercise the shipped workers with isolated message buses and an in-memory audio channel.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process')
const stable=process.argv.includes('--stable')
const builds=JSON.parse(fs.readFileSync('docs/releases.js','utf8').split('=')[1].split(';')[0])
const a='a'.repeat(32),b='b'.repeat(32),peers={}
let channel={site:'example.org',vol:70,mode:'flat',game:false},writes=0
function extension(product,id,peer){
 const file=n=>execFileSync('unzip',['-p','downloads/'+builds[product.toLowerCase()+(stable?'':'-beta')].file,product+(stable?'/':'-Beta/')+n],{encoding:'utf8'})
 const messages=[],external=[],changed=[],hook={addListener(){}}
 const data={pairedId:peer,prefs:{max:300,theme:'auto'},personal:{sites:{'example.org':{cap:120}}},theme:'dark'}
 const local={get:async key=>typeof key==='object'&&!Array.isArray(key)?{...key,...data}:{...data},set:async patch=>{
  const changes={}
  for(const [k,value] of Object.entries(patch)){changes[k]={oldValue:data[k],newValue:value};data[k]=value}
  for(const fn of changed)fn(changes,'local')
 },remove:async keys=>{for(const k of [keys].flat())delete data[k]}}
 const runtime={id,getManifest:()=>JSON.parse(file('manifest.json')),getURL:x=>'chrome-extension://'+id+'/'+x,onInstalled:hook,onStartup:hook,onMessage:{addListener:f=>messages.push(f)},onMessageExternal:{addListener:f=>external.push(f)},getContexts:async()=>[{}],sendMessage:async(m,msg)=>{
  if(typeof m==='string')return peers[m].external(msg,{id})
  if(m.op==='all')return {3:structuredClone(channel)}
  if(m.op==='set'){writes++;channel=m.state}
 }}
 const chrome={runtime,storage:{local,onChanged:{addListener:fn=>changed.push(fn)}},commands:{onCommand:hook},tabs:{onRemoved:hook,onUpdated:hook},contextMenus:{onClicked:hook},permissions:{onRemoved:hook,onAdded:hook},action:{setBadgeText:async()=>{}}}
 const ctx=vm.createContext({chrome,URL,console,setTimeout,importScripts:(...names)=>names.forEach(n=>vm.runInContext(file(n),ctx))})
 vm.runInContext(file('worker.js'),ctx)
 const call=(list,m,s)=>new Promise(resolve=>{
  for(const fn of list)if(fn(m,s,resolve))return
  resolve(null)
 })
 return peers[id]={data,local,external:(m,s)=>call(external,m,s),hub:(aven,mode)=>call(messages,{aven,mode},{id,frameId:0,tab:{id:2},url:'https://dvizh-labs.github.io/Aven/#hub'})}
}
;(async()=>{
 const pulse=extension('Pulse',a,b),glide=extension('Glide',b,a)
 const mini=(patch,s={})=>pulse.external({op:'miniPulse',...patch},{id:b,frameId:0,tab:{id:3},url:'https://example.org/movie',...s})
 for(const s of [{id:a},{frameId:1},{url:'https://other.org'},{tab:{id:3,incognito:true}},{tab:{id:9}}])await mini({vol:90},s)
 for(const mode of ['bogus','__proto__',null])await mini({mode})
 assert.equal(writes,0)
 assert.equal((await mini({vol:250})).vol,120)
 for(const mode of ['bass','night','voice','flat']){assert.equal((await mini({mode})).mode,mode);assert.equal(channel.eq.length,10)}
 assert.equal((await mini({bypass:true})).bypass,true)
 assert.equal((await mini({bypass:false})).bypass,false)
 assert.equal(await mini({bypass:'oops'}),null)
 assert.equal((await mini({mute:true})).mute,true)
 for(const ext of [pulse,glide])assert.equal(await ext.hub('mirror-on'),true)
 assert.equal(await glide.hub('theme-push'),true)
 assert.equal(pulse.data.prefs.theme,'dark')
 await pulse.local.set({prefs:{...pulse.data.prefs,theme:'light'}})
 await new Promise(r=>setTimeout(r,30));assert.equal(glide.data.theme,'light')
 for(const ext of [pulse,glide])assert.equal(await ext.hub('shared','play'),true)
 assert.equal(channel.game,true);assert.equal(glide.data.pure,true)
 for(const ext of [pulse,glide])await ext.hub('shared','watch')
 assert.equal(channel.game,false);assert.equal(glide.data.pure,false)
 await pulse.hub('disconnect')
 assert.equal(await mini({vol:33}),null)
 console.log(stable?'Stable pair OK':'Beta pairing controls, sender scope, caps, EQ, mute, theme sync, profile restore, disconnect OK')
})()
