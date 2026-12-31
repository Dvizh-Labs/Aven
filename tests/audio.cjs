const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict')
const processors={}
const api={
 sampleRate:48000, registerProcessor:(name,klass)=>processors[name]=klass,
 AudioWorkletProcessor:class {port={postMessage:v=>this.last=v}}
}
for(const file of ['peak','level'])vm.runInNewContext(fs.readFileSync('Pulse/'+file+'.js','utf8'),api)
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
