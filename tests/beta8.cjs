const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process')
const builds=JSON.parse(fs.readFileSync('docs/releases.js','utf8').split('=')[1].split(';')[0])
const zip='downloads/'+builds['pulse-beta'].file
function source(name){return execFileSync('unzip',['-p',zip,'Pulse-Beta/'+name],{encoding:'utf8'})}
const levels=source('audio.js').split('const channels')[0]
const gain=vm.runInNewContext(levels+';levelGain')
for(let n=1;n<=600;n++){
 assert(gain(n,'ear')>gain(n-1,'ear'))
 assert.equal(gain(n,'linear'),n/100)
}
assert.equal(gain(100,'ear'),1)
assert(gain(300,'ear')>4)
assert(Math.abs(gain(600,'ear')-6)<1e-8)
const processors={}
const api={
 sampleRate:48000, registerProcessor:(name,klass)=>processors[name]=klass,
 AudioWorkletProcessor:class {port={postMessage:v=>this.last=v}}
}
for(const file of ['peak','level'])vm.runInNewContext(source(file+'.js'),api)
function drive(processor,amp){
 const x=new Float32Array(128).fill(amp),out=new Float32Array(128)
 for(let i=0;i<750;i++)processor.process([[x,x]],[[out,new Float32Array(128)]])
 return out[127]
}
const limiter=new processors['pulse-peak']()
assert(drive(limiter,3)<.981)
assert(limiter.last>=9)
const level=new processors['pulse-level']()
assert(drive(level,.03)>.035)
assert(drive(level,.6)<.5)
console.log('Peak ceiling, gain reduction, quiet and loud leveling OK')
const control=fs.readFileSync('beta/glide/window.js','utf8')
for(const lockRatio of [true,false]){
 const w=new EventTarget(),v=new EventTarget(),calls=[]
 Object.assign(v,{videoWidth:1920,videoHeight:1080})
 Object.assign(w,{innerWidth:480,innerHeight:270,outerHeight:310,outerWidth:480,
 screen:{availWidth:1920,availHeight:1080},clearTimeout(){},setTimeout(f){f()},resizeTo(...args){calls.push(args)}})
 vm.runInNewContext(control,{w,v,cfg:{lockRatio},abort:new AbortController(),b:{classList:{contains:()=>false}}})
 w.innerWidth=w.outerWidth=640
 w.dispatchEvent(new Event('resize'))
 assert.deepEqual(calls,lockRatio?[[640,400]]:[])
}
console.log('Beta gain, original scale and Cinema locked/free resize OK')
