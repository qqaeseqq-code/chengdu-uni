// Send small mono blocks, timestamped in the same clock as the backing track.
class PracticeInput extends AudioWorkletProcessor {
 constructor(){super();this.buf=new Float32Array(512);this.offset=0}
 process(inputs){
  const x=inputs[0][0]; if(!x)return true;
  for(let i=0;i<x.length;i++){
   if(!this.offset)this.start=currentFrame+i;
   this.buf[this.offset++]=x[i];
   if(this.offset===512){
    this.port.postMessage({at:this.start/sampleRate,data:this.buf},[this.buf.buffer]);
    this.buf=new Float32Array(512);this.offset=0
   }
  }
  return true
 }
}
registerProcessor('practice-input',PracticeInput)
