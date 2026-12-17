// Positive spectral change across guitar frequencies. A 23 ms frame advances every 6 ms.
class AttackDetector {
 constructor(sr,emit){
  this.sr=sr;this.emit=emit;this.n=1024;this.step=Math.round(sr*.006);
  this.samples=new Float32Array(this.n);this.head=0;this.count=0;
  this.window=Float32Array.from({length:this.n},(_,i)=>.5-.5*Math.cos(i*2*Math.PI/this.n));
  this.prev=new Float32Array(256);this.h=[];this.last=-1;this.peak=0;
  this.cos=Float32Array.from({length:512},(_,i)=>Math.cos(-2*Math.PI*i/1024));
  this.sin=Float32Array.from({length:512},(_,i)=>Math.sin(-2*Math.PI*i/1024));
  this.reverse=Uint16Array.from({length:1024},(_,i)=>parseInt(i.toString(2).padStart(10,'0').split('').reverse().join(''),2));
  this.re=new Float32Array(1024);this.im=new Float32Array(1024)
 }
 push(x,at){
  for(let i=0;i<x.length;i++){
   this.samples[this.head]=x[i];this.head=(this.head+1)&1023;
   if(++this.count===this.step){this.count=0;this.analyze(at+i/this.sr)}
  }
 }
 analyze(now){
  const {re,im}=this;im.fill(0);let energy=0;
  for(let i=0;i<1024;i++){
   const v=this.samples[(this.head+i)&1023];energy+=v*v;re[this.reverse[i]]=v*this.window[i]
  }
  this.peak=Math.sqrt(energy/1024);
  for(let h=1;h<1024;h*=2)for(let i=0;i<1024;i+=2*h)for(let j=0;j<h;j++){
   const k=i+j,b=k+h,u=j*512/h,c=this.cos[u],s=this.sin[u];
   const x=c*re[b]-s*im[b],y=s*re[b]+c*im[b];
   re[b]=re[k]-x;im[b]=im[k]-y;re[k]+=x;im[k]+=y
  }
  let flux=0;
  for(let i=2;i<Math.min(256,6200*1024/this.sr);i++){
   const v=Math.log1p(12*Math.sqrt(re[i]**2+im[i]**2));
   flux+=Math.max(0,v-this.prev[i]);this.prev[i]=v
  }
  const h=this.h;
  if(h.length>=3){
   const f=h.at(-1),t=now-(512+this.step)/this.sr;
   if(f>flux&&f>=h.at(-2)&&this.peak>.0015&&t-this.last>.085){
    const a=h.slice(0,-2).sort((a,b)=>a-b);
    const threshold=Math.max(2.2,(a[Math.floor(a.length*.5)]||0)*1.85+1,(a[Math.floor(a.length*.85)]||0)*.98);
    if(f>threshold){this.last=t;this.emit(t)}
   }
  }
  h.push(flux);if(h.length>40)h.shift()
 }
}
class Judge {
 constructor(targets,notify,check){this.check=check;
  this.events=targets.map(t=>({...t,grade:null,ms:null}));
  this.notify=notify;this.cursor=0;this.combo=this.best=this.points=0;
 }
 mark(ms){
  const event=this.events[this.cursor++],d=Math.abs(ms);
  event.ms=ms;if(this.check)this.check(event,ms);event.grade=event.wrong||ms===null?3:d<=45?0:d<=90?1:2;
  this.combo=event.grade===3?0:this.combo+1;
  this.best=Math.max(this.best,this.combo);
  this.points+=[100,80,50,0][event.grade];this.notify(event,this)
 }
 expire(now){
  while(this.cursor<this.events.length&&this.events[this.cursor].time<now-.14)this.mark(null)
 }
 hit(time){
  this.expire(time);
  let cur=this.events[this.cursor],next=this.events[this.cursor+1];
  if(!cur||time<cur.time-.14)return;
  if(next&&Math.abs(time-next.time)<Math.abs(time-cur.time)){
   this.mark(null);cur=next
  }
  this.mark(Math.round((time-cur.time)*1000))
 }
}


// Standard tuning E4..E2, fret numbers measured from the capo.
const tuning=[64,59,55,50,45,40],noteHz=m=>440*2**((m-69)/12);
function noteName(m){return ['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'][(m+120)%12]+(Math.floor(m/12)-1)}
function estimate(x,sr,scale=1){
 const step=Math.max(1,Math.round(sr/12000)),hz=sr/step;
 const n=Math.floor(x.length/step),v=new Float32Array(n);
 let power=0;
 for(let i=0;i<n;i++){
  let a=0;for(let j=0;j<step;j++)a+=x[i*step+j];
  v[i]=a/step/scale;power+=v[i]*v[i]
 }
 if(n<360||power/n<.0000015)return null;
 const max=Math.min(Math.floor(hz/68),Math.floor(n/2)-1),d=new Float32Array(max+1);
 let total=0;
 for(let lag=1;lag<=max;lag++){
  let sum=0;
  for(let j=0;j<n-max;j++){const delta=v[j]-v[j+lag];sum+=delta*delta}
  total+=sum;d[lag]=sum*lag/(total||1)
 }
 for(let i=Math.floor(hz/950);i<max;i++){
  if(d[i]>.15||d[i]>d[i-1]||d[i]>d[i+1])continue;
  const a=d[i-1],b=d[i],c=d[i+1],lag=i+.5*(a-c)/(a+c-2*b||1);
  const freq=hz/lag,midi=69+12*Math.log2(freq/440);
  return {freq,midi,confidence:1-b}
 }
 return null
}
// Compare against the preceding resonance, so a ringing bass string cannot
// turn a new treble note into a spurious low-octave mistake.
function freshTone(t,start,target){
 const span=Math.floor(t.sr*.082),from=start+Math.floor(t.sr*.012);
 if(from<0||from+span>t.filled)return null;
 function power(at,f){
  let re=0,im=0,phase=2*Math.PI*f/t.sr,cs=Math.cos(phase),sn=Math.sin(phase),c=1,s=0;
  const stride=Math.max(1,Math.floor(t.sr/10000));cs=Math.cos(phase*stride);sn=Math.sin(phase*stride);
  for(let k=0;k<span;k+=stride){
   const v=(t.samples[at+k]||0)*(.5-.5*Math.cos(2*Math.PI*k/span));
   re+=v*c;im+=v*s;
   const temp=c*cs-s*sn;s=s*cs+c*sn;c=temp
  }
  return Math.hypot(re,im)*4*stride/span/32768
 }
 const freq=noteHz(target),before=start-span-Math.round(.009*t.sr);
 let best=-1,bestC=0,base=0;
 for(let c=-120;c<=120;c+=10){
  const f=freq*2**(c/1200),a=power(from,f),b=power(before,f);
  const gain=a-b*.92;
  if(gain>best){best=gain;bestC=c;base=b}
 }
 if(best<Math.max(.0025,base*.28)||Math.abs(bestC)>30)return null;
 const center=power(from,freq);
 if(center<Math.max(power(from,freq-23),power(from,freq+23))*1.4)return null;
 return bestC
}
function assess(t,e,ms){
 if(ms===null||e.target==null)return;
 const start=Math.round((e.time+ms/1000+t.lag)*t.sr),slice=(lo,hi)=>t.samples.subarray(Math.max(0,start+Math.round(lo*t.sr)),Math.min(t.filled,start+Math.round(hi*t.sr)));
 const a=estimate(slice(.012,.066),t.sr,32768),b=estimate(slice(.047,.101),t.sr,32768);
 e.pitch='待确认';
 const stable=a&&b&&Math.abs(a.midi-b.midi)<=.26&&Math.min(a.confidence,b.confidence)>=.9;
 if(!stable){
  const fresh=freshTone(t,start,e.target);
  if(fresh!==null){e.cents=fresh;e.heard=e.target;e.pitch='音准正确'}
  return
 }
 const pitch=(a.midi+b.midi)/2;
 e.cents=Math.round((pitch-e.target)*100);e.heard=Math.round(pitch);
 const d=Math.abs(e.cents);
 if(d<=35)e.pitch='音准正确';
 else if(d>=65&&Math.abs(e.cents-100*Math.round(e.cents/100))<=30){
  const fresh=freshTone(t,start,e.target);
  if(fresh!==null){e.cents=fresh;e.heard=e.target;e.pitch='音准正确';return}
  if(e.heard<42||e.heard>82||freshTone(t,start,e.heard)===null){e.cents=null;e.heard=null;return}
  e.wrong=true;e.pitch=e.cents>0?'偏高':'偏低'
 }
}
function pitchText(e){
 if(e.ms===null)return '漏弹';
 if(e.target==null)return '仅评节奏';
 const expected=noteName(e.target);
 if(e.cents==null||e.pitch==='待确认')return expected+' · 待确认';
 return (e.wrong?noteName(e.heard)+' / 目标 '+expected:expected)+' · '+e.pitch+' '+(e.cents>0?'+':'')+e.cents+'¢'
}

export {AttackDetector,Judge,tuning,noteName,noteHz,estimate,assess,pitchText}
