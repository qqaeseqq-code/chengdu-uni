// Uni's app view and H5 entry both sit beside the packaged static directory.
export function asset(name){
 return new URL('./static/'+name,document.baseURI).href
}
export async function backing(){
 const url=asset('performance-grid.wav')
 if(/^https?:/.test(url)){
  const response=await fetch(url)
  if(!response.ok)throw Error(response.status)
  return response.arrayBuffer()
 }
 return new Promise((resolve,reject)=>{
  const req=new XMLHttpRequest()
  req.open('GET',url)
  req.responseType='arraybuffer'
  req.onload=()=>req.response?.byteLength?resolve(req.response):reject(Error('空音轨'))
  req.onerror=reject
  req.send()
 })
}

// 原录音只唱一遍。提前 100 ms 淡接到副歌弱起，两轨使用完全相同的采样位置。
// 拼接后一直播放至原录音末尾，保留第二遍到尾奏的自然过渡。
export function expandRecording(data,sr,beat,starts){
 const [, , ,pickup,repeat,outro,end]=starts
 const frame=t=>Math.round(t*sr*beat)
 const input=frame(end-(repeat-pickup)), length=frame(end)
 const header=new DataView(data)
 if(data.byteLength!==44+input*4||header.getUint32(0)!==0x52494646||
    header.getUint32(24,true)!==sr||header.getUint16(22,true)!==2||
    header.getUint16(34,true)!==16||repeat>=outro)throw Error('音频规格不匹配')
 const samples=new Int16Array(data,44),mix=new Float32Array(length),vocal=new Float32Array(length)
 const shift=length-input,join=frame(repeat),fade=Math.round(.1*sr)
 for(let i=0;i<length;i++){
  const j=(i<join?i:i-shift)*2
  let m=samples[j],v=samples[j+1]
  if(i>=join-fade&&i<join){
   const a=.5+.5*Math.cos(Math.PI*(join-i)/fade)
   m+=(samples[j-2*shift]-m)*a
   v+=(samples[j-2*shift+1]-v)*a
  }
  mix[i]=m/32768;vocal[i]=v/24576
 }
 return [mix,vocal]
}
