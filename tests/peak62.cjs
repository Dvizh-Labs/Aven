const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),cp=require('node:child_process')
const catalog=JSON.parse(fs.readFileSync('docs/releases.js','utf8').split('=')[1].split(';')[0])
function processor(file,sampleRate){
 let Peak
 const code=cp.execFileSync('unzip',['-p','downloads/'+file,'Pulse/peak.js'],{encoding:'utf8'})
 vm.runInNewContext(code,{sampleRate,registerProcessor:(_,c)=>Peak=c,AudioWorkletProcessor:class{port={postMessage:()=>{}}}})
 return new Peak()
}
for(const rate of [44100,48000,96000]){
 const a=processor('Pulse-6.1.0.zip',rate),b=processor(catalog.pulse.file,rate)
 const input=[new Float32Array(128),new Float32Array(128)]
 const output=()=>[new Float32Array(128),new Float32Array(128)]
 const x=output(),y=output()
 for(let i=0;i<1500;i++){
  if(i===900){a.port.onmessage();b.port.onmessage()}
  for(let c=0;c<2;c++)for(let j=0;j<128;j++)
   input[c][j]=[0,.12,.98,4,.5,1.2][Math.floor(i/250)]*Math.sin((128*i+j)*(c+1)*.053)
  a.process([input],[x]);b.process([input],[y])
  assert.deepEqual(y,x)
 }
 console.log(rate,'Hz: identical stereo samples')
}
