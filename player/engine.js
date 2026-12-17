import {pageRanges} from './pages.js'
import {AttackDetector,Judge,tuning,noteName,noteHz,estimate,assess,pitchText} from './analysis.js'
import song, {forms,fx,printed,ties,barCount,slots,starts} from './score.js'
import {markup,styles} from './layout.js'
import {theme} from './theme.js'
import {burst} from './effects.js'
import {backing,asset,expandRecording} from './media.js'
export function mount(host,fullscreen){
 const root=host.shadowRoot||host.attachShadow({mode:'open'})
 root.innerHTML='<style>'+styles+theme+'</style>'+markup
const $=id=>root.getElementById(id),raw=song,key='chengdu.recording.85',read=()=>{try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}},state=read(),mods=state.mods||{},parts=['前奏','主歌 1','主歌 2','副歌 1','副歌 2','尾奏'],
 cuts=[53,77,101,125,155,179,203,227,251,275,299,311,323,335,353,377,401,413,425,437];
$('seek').max=slots;
let lines=[];
let N,C,L,pos=state.pos??0,rate=state.rate||1,playing=false,ctx,base,epoch,until,loop=-1,voices=[],frame,unit,center,editStart;
const cv=$('score'),g=cv.getContext('2d'),idx=(arr,t)=>arr.findLastIndex(e=>e[0]<=t+.00001),part=()=>Math.min(parts.length-1,starts.findLastIndex(v=>v<=pos)),flag=id=>$(id).getAttribute('aria-pressed')==='true',set=(id,v)=>$(id).setAttribute('aria-pressed',v),clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
function persist(){try{localStorage.setItem(key,JSON.stringify({pos,rate,segmented,sectionRates,mods,vocal:flag("vocal"),delay,abA,abB,abTimes,guitar:flag('guitar'),tick:flag('tick'),mode:flag('mode')}))}catch{}}
function rebuild(){[N,C,L]=raw.map((a,i)=>a.filter(([t])=>!mods[Math.floor(t/6)*6]).concat(...Object.values(mods).map(x=>x[i])).sort((a,b)=>a[0]-b[0]));C=C.filter((e,i,a)=>!i||a[i-1][1]!=e[1]);
lines=[...new Set([0,...cuts,starts.at(-2)])].map((t,i,arr)=>L.filter(e=>e[0]>=t&&e[0]<(arr[i+1]??slots))).filter(a=>a.length)}
rebuild();
for(let id of ['guitar','vocal','tick','mode']){set(id,state[id]??['guitar','vocal'].includes(id));$(id).onclick=()=>{set(id,!flag(id));if(id==='tick'&&!flag(id)){for(const o of voices)o.stop();voices=[]}updateMix();persist();draw()}}
function box(x,y,w,h,r,fill,stroke){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.stroke()}}
function line(x,y,u,v,color,width=1){g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=color;g.lineWidth=width;g.stroke();g.lineWidth=1}
function txt(s,x,y,size,color='#eff5ff',weight=600){g.fillStyle=color;g.font=weight+' '+size+'px -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y)}
function diagram(c,x,y,d,col){let a=forms[c];for(let k=0;k<6;k++){line(x+k*d,y,x+k*d,y+4*d,col);txt(a[k],x+k*d,y-d*.8,d*.91,col)}for(let k=0;k<=4;k++)line(x,y+k*d,x+5*d,y+k*d,col,k?1:2);[...a].forEach((v,k)=>{if(+v)box(x+(k-.35)*d,y+(v-.85)*d,d*.7,d*.7,d,col)})}

const colors={H:'#66efc9',P:'#ffca65',S:'#73c7ff','↓':'#c6aaff','↑':'#c6aaff','琶':'#c6aaff','拍':'#ffc182'};
const names={H:'击弦',P:'勾弦',S:'滑弦','↓':'下扫','↑':'上扫','琶':'琶奏','拍':'拍弦'};
let wordHits=[];
function action(t){let m=mods[Math.floor(t/6)*6];return m?m[3]?.[t]||'':fx[t]||''}
$('closePrefs').onclick=()=>$('prefs').close();
$('help').onclick=()=>{$('prefs').close();pause();$('guide').showModal()};
$('dismiss').onclick=()=>$('guide').close();
for(let [id,t] of Object.entries({slide:6,combo:12,pull:18,brush:348}))$(id).onclick=()=>{$('guide').close();jump(t)};





function link(i){
let e=N[i],next=N[i+1];if(!e||!next)return null;
let f=action(e[0]);if(!['H','P','S'].includes(f))return null;
let to=next[1][0],from=e[1].find(n=>n[0]===to?.[0]);if(!from)return null;
return {t:e[0],u:next[0],f,j:from[0],v:from[1],z:to[1]}
}
function paintNotes(w,h,X,Y,dy,ni,start,end,pos){
let radius=Math.min(15,dy*.43,unit*.29),first=Math.max(0,idx(N,start)),tags=[];
g.save(); // The enclosing row clips the transition. Leave room below string six.
for(let i=first;i<N.length;i++){
 let e=link(i);if(!e||e.t<start||e.u>=end)continue;let {t,u,f,j,v,z}=e,x=X(t),b=X(u),y=Y+j*dy;if(x>w||b<0)continue;
 let live=pos>=t&&pos<u,ink=pos>=u?'#a4aeba':colors[f],mid=(x+b)/2,up=Math.min(h*.059,dy*1.4);
 if(f==='S'){let k=z>v?1:-1;line(x+radius*.66,y+k*radius*.55,b-radius*.66,y-k*radius*.55,ink,live?4:3)}
 else{g.strokeStyle=ink;g.lineWidth=live?3.8:2.5;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(mid,y-2*up,b,y);g.stroke();g.lineWidth=1}
 let label=b-x>=58?f+' '+names[f]:f,tw=label.length>1?55:17,ty=y-up-Math.min(8,h*.021);
 if(tags.length&&mid-tags.at(-1)[0]<(tw+tags.at(-1)[1])/2+2&&Math.abs(ty-tags.at(-1)[2])<19){label=f;tw=16;ty-=10}
 tags.push([mid,tw,ty]);box(mid-tw/2,ty-8,tw,17,7,live?ink:'#14233b');txt(label,mid,ty,Math.min(12,h*.054),live?'#0a2132':ink,750)
}
for(let i=first;i<N.length;i++){
 let [t,notes]=N[i],x=X(t);if(t>=end)break;if(t<start)continue;
 let result=take?.marks?.get(t);let f=action(t),a=i===ni&&pos-t<1,muted=t<pos&&!a,edge=link(i),prev=link(i-1);
 if(!notes.length||['琶','↓','↑'].includes(f)){
 let ink=result|| (muted?'#a8afb9':colors[f||'拍']),top=Y,bot=Y+dy*(f==='琶'?4:5);
 if(!notes.length){for(let j=1;j<=4;j++)txt('×',x,Y+j*dy,dy*.9,ink,800)}
 else{let down=f==='↑',target=down?bot:top;
 if(f==='琶'){for(let k=0;k<24;k++){let wave=q=>x+3*Math.sin(q*Math.PI/2);line(wave(k),top+(bot-top)*k/24,wave(k+1),top+(bot-top)*(k+1)/24,ink,2.5)}}
 else line(x,top,x,bot,ink,3);
 for(let s of [-1,1])line(x,target,x+7*s,target+(down?-10:10),ink,3)}
 txt(names[f]||'拍弦',x,Y-h*.06,Math.min(14,h*.06),ink);continue}
 if(ties.has(t)&&t+3<end){
  g.beginPath();g.moveTo(x,Y+dy-radius);g.quadraticCurveTo(X(t+1.5),Y-dy,X(t+3),Y+dy-radius);g.strokeStyle='#d8eaff';g.stroke()
 }
 if(notes.length>1)line(x,Y+Math.min(...notes.map(n=>n[0]))*dy,x,Y+Math.max(...notes.map(n=>n[0]))*dy,muted?'#bdc5ce':'#bacde2',1.6);
 for(let [j,v] of notes){let y=Y+j*dy,tech=prev?.j===j?prev:edge?.j===j?edge:null;
 if(tech){let col=result||(muted?'#a1a9b4':colors[tech.f]),rr=radius*(a?1.22:1);
 if(tech.u-tech.t<=.5||edge&&edge.u-t<=.5)rr=Math.min(rr,unit*.232);
 if(tech.u-tech.t<=.26||edge&&edge.u-t<=.26)rr=Math.min(rr,unit*.12);
 box(x-rr,y-rr,rr*2,rr*2,rr,a?col:'#14233b',col);txt(v,x,y,rr*1.28,a?'#0a2132':col,750)}
 else{let z=Math.min(34,dy*.99,unit*.85);box(x-z*.5,y-z*.5,z,z,6,a?'#23534b':'#14233b');
 let ink=result||(a?'#87ffca':muted?'#a6aeb8':'#f7fbff');
 if(flag('mode')||printed.has(t*6+j))txt(v,x,y,z*.87,ink,700);
 else{let arm=z*.248,stroke=Math.max(1.05,z*.102);
 line(x-arm,y-arm,x+arm,y+arm,ink,stroke);
 line(x-arm,y+arm,x+arm,y-arm,ink,stroke)}}
 }
}g.restore()
}
const linkEnds=new Set(N.filter(([t])=>t%6===5.5).map(([t])=>Math.floor(t/6)));
let pages=[],rowHits=[],lastPage=-1,motion=null;
function layout(){
 pages=pageRanges(cv.clientWidth,low(),high());
 lastPage=-1;motion=null
}
function after(i){return i+1<pages.length?i+1:loop>=0&&(!abTimes||pass<abTimes)?0:-1}
function card(ch,x,y,w,h,live,done,ready){
 let ink=live?'#effffa':done?'#83898f':'#f3f7ff';
 box(x+2,y,w-4,h,Math.min(h*.12,10),live?'#48e6ac38':'#c2dcff0d',live||ready?'#72f7c0':'#b6d6ff5e');
 let tag=live&&w>245&&h>76,room=w-(tag?63:0),d=Math.min(h/6.6,room/(ch.length>3?20:15),18);
 let grid=d>=4.4,fs=Math.min(h*.42,46,(room-(grid?6.5*d:0)-12)/(ch.length*.65+.55));
 let mid=x+room*.5;
 txt(ch,mid-(grid?3.45*d:0),y+h*.51,Math.max(10,fs),ink,730);
 if(grid)diagram(ch,mid+Math.min(fs*ch.length*.27,d*3.8)-.8*d,y+h*.5-1.52*d,d,ink);
 if(tag){box(x+w-69,y+h*.5-13,54,26,13,'#80f5c4');txt('当前',x+w-42,y+h*.5,14,'#092638')}
}
function drawRow(page,y,h,kind,w,alpha=1){
 if(page<0||!pages[page]||h<1)return;
 let {start,end}=pages[page],active=kind==='active',out=kind==='out',pre=!active&&!out;
 let waiting=after(lastPage)>=0&&pages[lastPage].end-pos<=3&&pos<slots;
 let left=Math.min(37,w*.042),right=w-7,span=right-left;
 unit=span/(end-start);
 let margin=Math.min(.46*unit,h*.057),X=t=>left+(t-start+.5-(t%6>=5&&linkEnds.has(Math.floor(t/6)) ? .24 : 0))*unit;
 let top=h*.043,H=h*.233,Y=h*.418,dy=h*.061,beat=Y+dy*5+h*.072,ly=h*.887;
 if(active){const count=String(Math.ceil((end-start)/6));if(cv.dataset.bars!==count)cv.dataset.bars=count}
 let current=pos<end&&active,ni=current?idx(N,pos):-1,ci=idx(C,start);
 g.save();g.translate(0,y);g.beginPath();g.rect(0,0,w,h);g.clip();g.globalAlpha=alpha*(pre?(waiting?.91:.77):1);
 if(!out)rowHits.push({y,h,start,end,left,unit,top,H});
 for(let i=ci;i<C.length&&C[i][0]<end;i++){
  let from=Math.max(start,C[i][0]),to=Math.min(end,C[i+1]?.[0]??slots);
  while(from<to){
   let close=Math.min(to,(Math.floor(from/6)+1)*6),x=left+(from-start)*unit;
   if(close-from>=1.5)card(C[i][1],x,top,(close-from)*unit,H,current&&pos>=from&&pos<close,out||active&&pos>=close,pre&&waiting&&from===start);
   else{let sel=current&&pos>=from&&pos<close;box(x+1,top,Math.max(1,(close-from)*unit-2),H,5,sel?'#285951':'#263858');txt(C[i][1],x+(close-from)*unit/2,top+H*.5,Math.min(17,unit*.47),'#92fdda')}
   from=close
  }
 }
 let rail=active?Math.min(right,X(pos)):right;
 for(let j=0;j<6;j++){let yy=Y+j*dy;line(left,yy,right,yy,'#d8eaff9c',.8+.1*j);txt(j+1,left/2,yy,Math.min(19,dy*.82),'#edf3ff',530)}
 for(let t=start;t<end;){
  let a=left+(t-start)*unit,z=Math.min(end,(Math.floor(t/6)+1)*6);
  line(a,Y-dy*.72,a,Y+dy*5.5,'#c7ddff70');txt(Math.floor(t/6)+1,a+Math.min(17,unit*.46),h*.339,Math.min(19,h*.053),'#dde8ff',550);
  for(let p=t;p<z;){
   let q=Math.min(z,(Math.floor(p/3)+1)*3);
   line(X(p),beat,X(q-1),beat,'#abc1dc',1.5);
   for(let k=p;k<q;k++)line(X(k),beat,X(k),beat-h*.024,'#abc1dc',1.25);
   p=q
  }t=z
 }
 line(right,Y-dy*.72,right,Y+dy*5.5,'#c7ddff70');
 if(current){
  g.save();g.shadowColor='#60f7ba';g.shadowBlur=9;line(rail,H+top+6,rail,h*.84,'#76ffc1',Math.min(3,h*.008));
  g.fillStyle='#76ffc1';g.beginPath();g.moveTo(rail-8,H+top+4);g.lineTo(rail+8,H+top+4);g.lineTo(rail,H+top+14);g.fill();g.restore()
 }
 paintNotes(w,h,X,Y,dy,ni,start,end,pre?-1:out?end:pos);
 drawMarks(start,end,X,beat,h,w,current);
 let words=L.filter(([t])=>t>=start&&t<end),hit=current?idx(words,pos):-1;
 let size=Math.min(h*.079,unit*.78,40);
 for(let i=0;i<words.length;i++){
  let [t,s]=words[i],x=X(t),hot=i===hit&&pos-t<6;
  let close=words[i+1]?.[0]-t<1||t-words[i-1]?.[0]<1;
  let font=close?Math.min(size,unit*.425):size;
  if(t%1===.5&&t+0.5===end)x-=unit*.22;
  if(words[i+1]?.[0]===end-.5&&t===end-1)x-=unit*.22;
  txt(s,x,ly,font,pre?'#c5d2e4':out||t<=pos?'#80f5c4':'#f6f9ff',650);
  if(!out)wordHits.push([x,ly+y,Math.min(font*.8,unit*.49),t])
 }
 if(!words.length){
  let ops=[];
  N.forEach(([t],i)=>{if(t<start||t>=end)return;let a=link(i);
    if(a&&ops.at(-1)?.end===t&&ops.at(-1).j===a.j){let b=ops.at(-1);b.text='击勾弦  '+b.v+' → '+b.z+' → '+a.z;b.end=a.u;return}
    if(a)ops.push({start:t,end:a.u,j:a.j,v:a.v,z:a.z,f:a.f,text:names[a.f]+'  '+a.v+' → '+a.z});
  });
  let op=ops.find(e=>current&&e.end+.8>=pos)||ops[0];
  let caption=op?(op.j+1)+' 弦   ·   '+op.text:start>=starts.at(-2)?'尾奏  ·  保持延音':start<53?'前奏':'';
  txt(caption,w/2,ly,Math.min(24,h*.068),op&&current&&pos>=op.start&&pos<op.end+.8?colors[op.f]:'#d0def3',600)
 }
 if(active&&waiting)txt(after(page)===0?'↻ 即将循环':'↑ 即将换行',w-56,h*.969,Math.min(15,h*.039),'#8affe0',650);
 g.restore()
}
function draw(){
 speedUI();
 syncControls();
 let w=cv.clientWidth,h=cv.clientHeight,r=devicePixelRatio||1;
 if(!w||!h)return;
 if(cv.width!==Math.round(w*r)||cv.height!==Math.round(h*r)){cv.width=Math.round(w*r);cv.height=Math.round(h*r);layout()}
 if(!pages.length)layout();
 g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,w,h);
 wordHits=[];rowHits=[];
 let i=Math.max(0,pages.findLastIndex(a=>a.start<=pos));
 if(playing&&lastPage>=0&&i!==lastPage&&after(lastPage)===i)motion={old:lastPage,at:ctx.currentTime};
 lastPage=i;
 if(!playing)motion=null;
 let u=motion?Math.min(1,(ctx.currentTime-motion.at)/.30):1;
 let progress=u*u*(3-2*u),A=h*.62,B=h-A;
 if(u<1)drawRow(motion.old,-A*progress,A,'out',w,1-progress);
 else motion=null;
 let y=A*(1-progress),size=B+(A-B)*progress;
 drawRow(i,y,size,'active',w);
 let boundary=y+size;line(0,boundary,w,boundary,'#bddaff32');
 let next=after(i);
 if(next>=0)drawRow(next,boundary,B,'next',w,progress);
 else if(u>=1){txt(done()?'练习完成':loop>=0?'最后一遍':'尾奏 · 最后一行',w*.5,A+B*.46,Math.min(24,B*.13),'#ccdaf0');txt(loop>=0?'点击此处回到起点':'点击此处回到前奏',w*.5,A+B*.65,14,'#7cffbe')}
 const partText=parts[part()];if($('partLabel').textContent!==partText)$('partLabel').textContent=partText;$('bar').textContent=Math.min(barCount,Math.floor(pos/6)+1)+' / '+barCount+' 小节';$('mode').textContent=flag('mode')?'品位谱':'节奏谱';$('seek').value=pos;$('now').textContent=clock(elapsed(pos));$('total').textContent=clock(elapsed(slots))
}


function note(freq,t,click=false){let o=ctx.createOscillator(),a=ctx.createGain();o.type=click?'sine':'triangle';o.frequency.value=freq;o.connect(a).connect(ctx.destination);a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(click?.13:.16,t+.005);a.gain.exponentialRampToValueAtTime(.0001,t+(click?.065:1.55));o.start(t);o.stop(t+(click?.08:1.6));voices.push(o);o.onended=()=>voices=voices.filter(v=>v!==o)}
// Both channels were aligned together to this score grid. No recording lead-in.
const sr=24000, bpm=60.69, beat=20/bpm, duration=slots*beat;
const timeAt=t=>Math.max(0,Math.min(t,slots))*beat;
const slotAt=s=>Math.max(0,Math.min(slots,s/beat));
const elapsed=t=>mapClock.at(t);
let pcm,readyBuffer,readyRate,source,gains=[],runningRate,sourceZero,completedPasses=0,tickCycle=0;
function stretch(a,b,r,plan){
 if(!plan&&r===1)return [a,b];
 const len=Math.round(plan?plan.seconds*sr:a.length/r),hop=720,window=2*hop;
 const out=[new Float32Array(len),new Float32Array(len)],blend=Float32Array.from({length:hop},(_,i)=>(1-Math.cos(Math.PI*i/hop))/2);
 let previous=0;
 for(let i=0;i<len;i+=hop){
  const center=Math.round(plan?plan.slot(i/sr)*beat*sr:i*r);
  let best=center,score=-Infinity;
  if(i&&center+window+220<a.length){
   const match=previous+hop;
   function test(s){
    if(s<0||s+window>=a.length)return;
    let dot=0,norm=.00001;
    for(let j=0;j<hop;j+=6){let v=a[s+j];dot+=v*a[match+j];norm+=v*v}
    const q=dot/Math.sqrt(norm)-.00012*Math.abs(s-center);
    if(q>score){score=q;best=s}
   }
   for(let s=center-210;s<=center+210;s+=6)test(s);
   const coarse=best;
   for(let s=coarse-5;s<=coarse+5;s++)test(s)
  }
  for(let k=0;k<2;k++){
   const dest=out[k],src=k?b:a;
   for(let j=0;j<Math.min(window,len-i);j++){
    const z=src[best+j]||0;
    dest[i+j]=i&&j<hop?dest[i+j]*(1-blend[j])+z*blend[j]:z
   }
  }
  previous=best
 }
 return out
}
async function loadRecording(){
 $('load').disabled=true;$('load').textContent='正在载入录音…';
 try{
  const data=await backing();
  pcm=expandRecording(data,sr,beat,starts);
  $('load').hidden=true;
  for(const id of ['play','replay','loop','record','retryBar'])$(id).disabled=false
 }catch(err){$('load').textContent='录音加载失败 · 点此重试';$('load').disabled=false}
}
$('load').onclick=loadRecording;
function prepare(){
 if(readyRate===mapClock.key)return;
 const [mix,vocal]=stretch(...pcm,mapClock.speeds[0],mapClock.speeds.every(v=>v===mapClock.speeds[0])?null:mapClock);
 readyBuffer=ctx.createBuffer(2,mix.length,sr);
 const g=readyBuffer.getChannelData(0),v=readyBuffer.getChannelData(1);
 for(let i=0;i<mix.length;i++){g[i]=mix[i]-vocal[i];v[i]=vocal[i]}
 readyRate=mapClock.key
}
function updateMix(){
 const ids=['guitar','vocal'];
 gains.forEach((a,k)=>a.gain.setTargetAtTime(+flag(ids[k]),ctx.currentTime,.008));

}
function silence(){
 if(source){source.stop();source.disconnect();source=null}
 for(const a of gains)a.disconnect();
 gains=[];for(let o of voices)try{o.stop()}catch{}voices=[]
}
function anchor(){
 silence();prepare();
 base=pos;until=Math.ceil(pos/3)*3;tickCycle=0;runningRate=1;sourceZero=elapsed(pos);completedPasses=0;
 source=ctx.createBufferSource();source.buffer=readyBuffer;
 let split=ctx.createChannelSplitter(2);source.connect(split);
 for(let k=0;k<2;k++){
  let a=ctx.createGain();a.gain.value=+flag(k?'vocal':'guitar');split.connect(a,k);a.connect(ctx.destination);gains.push(a)
 }
 const left=elapsed(low()),right=elapsed(high());
 source.loop=loop>=0;source.loopStart=left;source.loopEnd=right;
 epoch=ctx.currentTime+.018;
 source.start(epoch,elapsed(pos));
 if(loop>=0&&abTimes)source.stop(epoch+right-elapsed(pos)+(abTimes-pass)*(right-left))
}
function run(){
 practiceFrame();
 if(!playing)return;
 const limit=high(),a=elapsed(low()),b=elapsed(limit),span=b-a;
 let time=sourceZero+Math.max(0,ctx.currentTime-epoch)*runningRate;
 if(time>=b){
  let turns=1+Math.floor((time-b)/span);
  if(loop<0||abTimes&&pass+turns-completedPasses>abTimes){
   if(loop>=0)pass=abTimes;
   pos=limit;practiceFrame();pause();return
  }
  time=a+(time-b)%span;
  if(turns!==completedPasses){pass+=turns-completedPasses;completedPasses=turns}
 }
 pos=Math.max(low(),mapClock.slot(time));
 // Queue across the loop boundary before it sounds, including the first downbeat.
 if(flag('tick')){
  if(tickCycle<completedPasses){tickCycle=completedPasses;until=Math.ceil(low()/3)*3}
  while(true){
   if(until>=limit){
    if(loop<0||abTimes&&pass+tickCycle-completedPasses>=abTimes)break;
    const first=Math.ceil(low()/3)*3;
    if(first>=limit)break;
    tickCycle++;until=first
   }
   const at=epoch+(tickCycle*span+elapsed(until)-sourceZero)/runningRate;
   if(at>ctx.currentTime+.12)break;
   if(at>=ctx.currentTime-.025)note(until%6?840:1270,at,true);
   until+=3
  }
 }else{tickCycle=completedPasses;until=Math.ceil(pos/3)*3}
 draw();frame=requestAnimationFrame(run)
}
let delay=state.delay??5, abA=state.abA, abB=state.abB, abTimes=state.abTimes??0;
let pass=1,deadline=null,draftA,draftB;
const low=()=>loop<0?0:loop===6?abA:starts[loop];
const high=()=>loop<0?slots:loop===6?abB:starts[loop+1];
const done=()=>pos>=high();
$('delay').value=delay;

function marks(a,b,first,last,band){
 const pct=t=>t/slots*100+'%';
 $(first).style.left=$(band).style.left=pct(a);
 $(last).style.left=pct(b);
 $(band).style.width=pct(b-a)
}
let controlKey='';
function syncControls(){
 const k=[playing,loop,pass,abTimes,low(),high(),done()].join('/');
 if(k===controlKey)return;
 controlKey=k;
 const active=loop>=0, end=done();
 $('play').textContent=end?'重播':playing?'Ⅱ':'▶';
 $('play').className=end?'finished':'';
 $('play').setAttribute('aria-label',end?'重播':playing?'暂停':'播放');
 $('replay').hidden=end;
 $('markers').hidden=$('exitLoop').hidden=!active;
 $('foot').className=active?'hasRange':'';
 set('loop',active);
 $('loop').textContent=active?(loop===6?'A–B':parts[loop])+' '+pass+'/'+(abTimes||'∞'):'片段循环';
 if(active)marks(low(),high(),'markA','markB','rangeBand')
}
function pause(){

 playing=false;deadline=null;cancelAnimationFrame(frame);
 if($('countdown').open)$('countdown').close();
 silence();finishTake();controlKey="";draw();persist()
}
function startNow(){
 if(deadline===null)return;
 deadline=null;cancelAnimationFrame(frame);
 if($('countdown').open)$('countdown').close();
 playing=true;anchor();if(take)take.started=true;run();recordingUI()
}
function countdownFrame(){
 if(deadline===null)return;
 const left=Math.ceil(deadline-ctx.currentTime);
 if(left<=0)return startNow();
 const digit=$('digit'),remaining=deadline-ctx.currentTime
 if(+digit.textContent!==left)digit.textContent=left
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches
 const phase=left-remaining
 digit.style.opacity=reduced?1:Math.min(1,.5+phase*5,(1-phase)*5)
 const blur=reduced?0:Math.min(10,Math.max(0,(remaining-.78)*8))
 $('countdown').style.setProperty('--soft',blur+'px')
 $('countdown').style.setProperty('--shade',String(.22+.33*Math.min(1,remaining)))
 frame=requestAnimationFrame(countdownFrame)
}
function toggle(){
 if(playing||deadline!==null)return pause();
 beginPlayback(done()?0:delay)
}
function beginPlayback(wait){
 if(!pcm)return;
 ctx??=new AudioContext();ctx.resume();
 prepare(); if(done()){pass=1;jump(low())}
 deadline=ctx.currentTime+wait;
 if(!wait)return startNow();
 $('countdown').showModal();countdownFrame()
}
$('abort').onclick=pause;
$('countdown').oncancel=e=>{e.preventDefault();pause()};
$('skip').onclick=startNow;
$('replay').onclick=()=>{pause();pass=1;jump(low());beginPlayback(0)};
function retime(){if(playing)anchor();draw();persist()}
function jump(t){
 
 if(done())pass=1;
 pos=Math.max(0,Math.min(slots,t));
 if(loop===6){if(pos<abA)pos=abA;if(pos>=abB)pos=abB-1}
 else if(loop>=0&&part()!==loop){loop=part();pass=1;layout()}
 lastPage=-1;motion=null;if(playing)anchor();draw();persist()
}
$('exitLoop').onclick=()=>{loop=-1;pass=1;layout();if(playing)anchor();draw();persist()};
function quantity(){return +$('repeats').value===-1?+$('custom').value:+$('repeats').value}
function refreshClip(){
 marks(draftA,draftB,'pinA','pinB','band');
 for(const id of ['A','B']){
  const t=id==='A'?draftA:draftB-1;
  $('bar'+id).value=Math.floor(t/6);
  $('beat'+id).value=t%6;
  $('time'+id).textContent=clock(elapsed(id==='A'?draftA:draftB))
 }
 $('custom').hidden=+$('repeats').value!==-1;
 const n=quantity(),valid=$('custom').hidden||Number.isInteger(n)&&n>=1&&n<=999;
 $('beginClip').disabled=$('partLoop').disabled=!valid;
 $('summary').textContent=valid?'每遍 '+(elapsed(draftB)-elapsed(draftA)).toFixed(1)+' 秒 · '+(n?'共 '+n+' 遍，结束停在 B 点':'无限循环，随时可暂停'):'请输入 1 至 999 的整数'
}
function adjust(id,t){
 t=Math.min(slots-1,Math.max(0,t));
 if(id==='A'){draftA=t;draftB=Math.max(t+1,draftB)}
 else{draftB=t+1;draftA=Math.min(t,draftA)}
 refreshClip()
}
$('fields').innerHTML=['A','B'].map(id=>'<div class="field"><b>'+id+'</b><span id="time'+id+'"></span><select id="bar'+id+'" aria-label="'+id+' 小节"></select><select id="beat'+id+'" aria-label="'+id+' 格"></select><button id="here'+id+'">用当前</button></div>').join('');
for(const id of ['A','B']){
 const bar=$('bar'+id),beat=$('beat'+id),pin=$('pin'+id);
 for(let i=0;i<barCount;i++)bar.add(new Option('第 '+(i+1)+' 小节',i));
 for(let i=0;i<6;i++)beat.add(new Option('第 '+(i+1)+' 格',i));
 bar.onchange=beat.onchange=()=>adjust(id,6*bar.value+Number(beat.value));
 $('here'+id).onclick=()=>adjust(id,Math.floor(pos));
 pin.onpointerdown=e=>{
  const x=e.clientX,t=id==='A'?draftA:draftB-1,width=$('track').getBoundingClientRect().width;
  pin.setPointerCapture(e.pointerId);
  pin.onpointermove=m=>{
   if(m.pointerId!==e.pointerId)return;
   let slot=t+Math.round((m.clientX-x)*slots/width);
   adjust(id,id==='A'?Math.min(slot,draftB-1):Math.max(slot,draftA))
  }
 };
 pin.onlostpointercapture=()=>pin.onpointermove=null
}
$('custom').oninput=$('repeats').onchange=refreshClip;
$('loop').onclick=()=>{
 pause();
 draftA=loop>=0?low():abA??Math.min(slots-6,Math.floor(pos/6)*6);
 draftB=loop>=0?high():abB??Math.min(slots,draftA+24);
 $('length').textContent=clock(elapsed(slots));
 $('repeats').value=[0,2,3,5,10].includes(abTimes)?abTimes:-1;
 if(+$('repeats').value===-1)$('custom').value=abTimes;
 $('partLoop').textContent='循环'+parts[part()];
 refreshClip();$('clip').showModal()
};
$('closeClip').onclick=()=>$('clip').close();
function beginPractice(type){
 abTimes=quantity();
 if(type===6){abA=draftA;abB=draftB}
 $('clip').close();loop=type;pass=1;layout();jump(low());toggle()
}
$('beginClip').onclick=()=>beginPractice(6);
$('partLoop').onclick=()=>beginPractice(part());



$('play').onclick=toggle;$('prev').onclick=()=>jump((Math.floor(pos/6)-1)*6);$('next').onclick=()=>jump((Math.floor(pos/6)+1)*6);
$('seek').oninput=e=>jump(+e.target.value);cv.onclick=e=>{
let x=e.offsetX,y=e.offsetY,spot=wordHits.find(([u,v,r])=>Math.abs(x-u)<r&&Math.abs(y-v)<r);
if(spot){jump(spot[3]);return}
let row=rowHits.find(r=>y>=r.y&&y<r.y+r.h);
if(!row){if((pos>=pages.at(-1).start||loop>=0)&&y>cv.clientHeight*.62)jump(low());return}
let v=(x-row.left)/row.unit+row.start;
if(y-row.y<row.top+row.H)jump(Math.min(row.end-1,Math.max(row.start,Math.floor(v/6)*6,C[idx(C,Math.max(row.start,Math.min(v,row.end-.001)))][0])));
else jump(Math.min(row.end-1,Math.max(row.start,Math.floor(v))))
};
const keyDown=e=>{if($('speedPanel').open||$('studio').open||$('review').open)return;if(take){if(e.code==="Space"){e.preventDefault();if(!e.repeat)pause()}return}if(e.metaKey||e.altKey||e.ctrlKey)return;if(deadline!==null||$('clip').open||$('prefs').open||$('dlg').open||$('guide').open||['TEXTAREA','SELECT'].includes(e.target.tagName))return;if(['KeyR','Space','ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();if(e.code==='Space'&&e.target.tagName==='BUTTON')$('play').focus();if(!e.repeat)({KeyR:$('replay').onclick,Space:toggle,ArrowLeft:$('prev').onclick,ArrowRight:$('next').onclick})[e.code]()}};const leave=()=>{cancelRequest();if(take||playing||deadline!==null)pause();player.pause();persist()};const onVisible=()=>{if(document.hidden){player.pause();if(playing||deadline!==null)pause()}};
$('edit').onclick=()=>{$('prefs').close();pause();editStart=Math.min(slots-6,Math.floor(pos/6)*6);let m=new Map;[N,raw[1].filter(([t])=>!mods[Math.floor(t/6)*6]).concat(...Object.values(mods).map(x=>x[1])),L].forEach((arr,i)=>arr.forEach(([t,v])=>{if(t<editStart||t>=editStart+6)return;let x=m.get(t)||['-','-','-'];x[[2,0,1][i]]=i?v:!v.length?'拍':v.map(([j,f])=>(j+1)+'/'+f).join(',');m.set(t,x)}));$('rows').value=[...m].sort((a,b)=>a[0]-b[0]).map(([t,x])=>[+(t-editStart).toFixed(3),...x,...(action(t)&&action(t)!=='拍'?[action(t)]:[])].join(' ')).join('\n');$('heading').textContent='第 '+(1+editStart/6)+' 小节';$('error').textContent='';$('dlg').showModal()};
function commit(){rebuild();persist();draw();$('dlg').close()}
$('cancel').onclick=()=>$('dlg').close();$('reset').onclick=()=>{delete mods[editStart];commit()};
$('save').onclick=()=>{try{let a=[[],[],[],{}],last=-1;for(let line of $('rows').value.trim().split('\n')){if(!line.trim())continue;let [p,c,w,n,tech,...extra]=line.trim().split(/\s+/),t=editStart+(+p);if(!n||extra.length||!(+p>=0&&+p<6&&+p>last)||c!='-'&&!Object.hasOwn(forms,c)||w.length>2)throw 1;last=+p;if(tech){if(!['S','H','P','↓','↑','琶'].includes(tech)||n==='-'||n==='拍')throw 1;a[3][t]=tech}if(c!='-')a[1].push([t,c]);if(w!='-')a[2].push([t,w]);if(n==='拍')a[0].push([t,[]]);else if(n!='-')a[0].push([t,n.split(',').map(v=>{if(!/^[1-6]\/([0-9]|1[0-9]|2[0-4])$/.test(v))throw 1;let [j,f]=v.split('/').map(Number);return[j-1,f]})])}if(!editStart&&a[1][0]?.[0]!==0)throw 1;for(let [i,[t,ns]] of a[0].entries()){let f=a[3][t];if(['S','H','P'].includes(f)){let target=a[0][i+1]?.[1]?.[0];if(!target||!ns.some(x=>x[0]===target[0]))throw 1}}mods[editStart]=a;commit()}catch{$('error').textContent='请检查位置递增、弦号和品位。可用和弦 '+Object.keys(forms).join(' ')}};

// Positions are eighth-note slots. All audio, cursor and review offsets use one map.
function tempoMap(speeds){
 const ends=[0];
 for(let i=0;i<speeds.length;i++)ends.push(ends[i]+(starts[i+1]-starts[i])*beat/speeds[i]);
 const at=t=>{
  t=Math.max(0,Math.min(slots,t));
  const i=Math.min(speeds.length-1,starts.findLastIndex(s=>s<=t));
  return ends[i]+(t-starts[i])*beat/speeds[i]
 };
 const slot=s=>{
  s=Math.max(0,Math.min(ends.at(-1),s));
  const i=Math.min(speeds.length-1,ends.findLastIndex(e=>e<=s));
  return Math.min(slots,starts[i]+(s-ends[i])*speeds[i]/beat)
 };
 return {at,slot,seconds:ends.at(-1),speeds,key:speeds.join('/')}
}
const clampSpeed=x=>Math.max(.4,Math.min(1.2,Math.round(x*100)/100));
let segmented=!!state.segmented,sectionRates=parts.map((_,i)=>clampSpeed(state.sectionRates?.[i]||rate)),mapClock;
function refreshMap(){mapClock=tempoMap(segmented?sectionRates.slice():parts.map(()=>rate))}
function speedHere(){return segmented?sectionRates[part()]:rate}
function changeSpeed(value){
 if(segmented)sectionRates[part()]=clampSpeed(value);
 else rate=clampSpeed(value);
 refreshMap();retime()
}
function speedUI(){
 const v=speedHere();
 $('tempo').textContent=(bpm*v).toFixed(1)+' BPM';
 set('sections',segmented);
 const i=part(),next=starts[i+1],show=segmented&&playing&&next<high()&&next-pos<=6&&sectionRates[i+1]!==v;
 $('upNext').hidden=!show;
 if(show)$('upNext').textContent='即将进入'+parts[i+1]+' · '+sectionRates[i+1].toFixed(2)+'×'
}
function speedLabel(speeds){
 return speeds.every(x=>x===speeds[0])?speeds[0].toFixed(2)+'×':'分段变速'
}
function openSpeeds(){
 $('delay').value=delay;
 pause();
 $('rateMode').value=segmented?'parts':'all';
 for(let i=-1;i<parts.length;i++){
  const el=$('slider'+i);
  el.value=Math.round((i<0?rate:sectionRates[i])*100);el.oninput()
 }
 $('rateMode').onchange();$('speedPanel').showModal()
}
function initSpeed(){
 $('speedRows').innerHTML=['全曲',...parts].map((label,k)=>{
  const i=k-1;
  return '<div class="rateRow" id="rr'+i+'"><label for="slider'+i+'">'+label+'</label><button aria-label="'+label+'减速" id="dec'+i+'">−</button><div class="rateDrag"><input type="range" min="40" max="120" id="slider'+i+'"></div><button id="inc'+i+'" aria-label="'+label+'加速">+</button><output id="num'+i+'"></output></div>'
 }).join('');
 for(let i=-1;i<parts.length;i++){
  const el=$('slider'+i);
  const track=el.parentElement;
  // Ignore vertical swipes so the section list can still scroll.
  let drag=null;
  function update(e){
   const rect=track.getBoundingClientRect();
   const fraction=(e.clientX-rect.left-10)/Math.max(1,rect.width-20);
   el.value=Math.round(+el.min+fraction*(el.max-el.min));
   el.oninput()
  }
  track.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return;
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,active:false};
   track.setPointerCapture(e.pointerId)
  };
  track.onpointermove=e=>{
   if(drag?.id!==e.pointerId)return;
   if(!drag.active){
    const dx=Math.abs(e.clientX-drag.x),dy=Math.abs(e.clientY-drag.y);
    if(Math.max(dx,dy)<5)return;
    if(dy>dx){drag=null;return}
    drag.active=true
   }
   update(e)
  };
  track.onpointerup=e=>{if(drag?.id===e.pointerId){update(e);drag=null}};
  track.onpointercancel=track.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null};
  el.oninput=()=>{$('num'+i).textContent=(el.value/100).toFixed(2)+'×'};
  for(const d of [-1,1])$((d===1?'inc':'dec')+i).onclick=()=>{el.value=Math.min(120,Math.max(40,+el.value+d));el.oninput()}
 }
 $('rateMode').onchange=()=>{for(let i=-1;i<parts.length;i++)$('rr'+i).hidden=(i<0)!==($('rateMode').value==='all')};
 $('sections').onclick=openSpeeds;
 $('cancelRates').onclick=()=>$('speedPanel').close();
 $('resetRates').onclick=()=>{for(let i=-1;i<parts.length;i++){$('slider'+i).value=100;$('slider'+i).oninput()}};
 $('applyRates').onclick=()=>{
  delay=+$('delay').value;
  segmented=$('rateMode').value==='parts';rate=$('slider-1').value/100;
  sectionRates=parts.map((_,i)=>$('slider'+i).value/100);
  $('speedPanel').close();refreshMap();retime()
 };
 $('normal').onclick=()=>{segmented=false;sectionRates.fill(1);changeSpeed(1)}
}

function drawMarks(start,end,X,y,h,w,active){
 if(!take||!take.started)return;
 for(const e of take.judge.events){
  if(e.slot<start||e.slot>=end||e.grade===null)continue;
  const x=X(e.slot),ink=inks[e.grade];
  box(x-4,y-4,8,8,4,ink);
  if(active && e.flashAt!=null){
   const notes=N[idx(N,e.slot)]?.[1]||[];
   burst(g,x,h*.418,h*.061,notes,action(e.slot),e.grade,ink,ctx.currentTime-e.flashAt)
  }
 }
}

const grades=['PERFECT','GREAT','GOOD','MISS'],inks=['#ffdc8d','#77e7ff','#f7fbff','#ff8598'];
let take=null,lastTake=null,loadedInput=false,micRequest=0,noticeTimer,reviewURL,chosen=-1,barList=[],storageMsg='',opening=false;
const dbReady=new Promise(resolve=>{
 try{
  const req=indexedDB.open('chengdu.practice.v1',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('takes');
  req.onsuccess=()=>resolve(req.result);
  req.onerror=req.onblocked=()=>resolve(null)
 }catch{resolve(null)}
});
async function localTake(action,value){
 const db=await dbReady;
 if(!db)throw Error('存储不可用');
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('takes',action==='read'?'readonly':'readwrite'),table=tx.objectStore('takes');
  const req=action==='read'?table.get('last85'):action==='write'?table.put(value,'last85'):table.delete('last85');
  tx.oncomplete=()=>resolve(req.result);tx.onerror=tx.onabort=()=>reject(Error('保存失败'))
 })
}
localTake('read').then(x=>{if(x&&!lastTake){lastTake=x;$('history').hidden=false}}).catch(()=>{});
function lockPractice(on){
 host.classList.toggle('taking',on);
 for(const id of ['sections','record','history','delay','prev','next','seek','loop','exitLoop','replay']){
  $(id).disabled=on
 }
 $('live').hidden=!on
}
function recordingUI(){
 if(!take)return;
 $('play').textContent='■';$('play').setAttribute('aria-label','停止并结算')
}
$('record').onclick=()=>{

 if(!pcm||take)return;
 pause();
 const current=done()?0:Math.floor(pos/6)*6;
 $('startOption').hidden=loop>=0||current===0;
 $('fromCurrent').checked=false;
 $('fromCurrent').onchange=()=>{
  const start=loop>=0?low():$('fromCurrent').checked?current:0;
  $('scope').dataset.start=start;
  $('scope').textContent=(loop>=0?'所选区间录一遍':start?'从当前小节录到结束':'整曲挑战')+' · 第 '+(1+Math.floor(start/6))+'–'+Math.ceil(high()/6)+' 小节 · '+speedLabel(mapClock.speeds)+' · '+(delay?'倒计时 '+delay+' 秒后':'立即')+'自动起播';
 };
 $('fromCurrent').onchange();
 $('micError').textContent='';
 try{$('lag').value=localStorage.getItem('practice.lag')||0}catch{}
 $('lag').oninput();$('studio').showModal()
};
$('lag').oninput=()=>{$('lagText').textContent=$('lag').value+' ms'};
function cancelRequest(){micRequest++;$('goRecord').disabled=false;opening=false}
$('studio').oncancel=cancelRequest;
$('leaveStudio').onclick=()=>{cancelRequest();$('studio').close()};
function release(t){
 if(t.input){t.input.onaudioprocess=null;if(t.input.port)t.input.port.onmessage=null;t.input.disconnect()}
 if(t.mic)t.mic.disconnect();
 for(const track of t.stream.getTracks()){track.onended=null;track.stop()}
}
function acceptBlock(t,data,at){
 if(t!==take||!playing||!t.started)return;
 const start=Math.round((at-epoch)*t.sr);
 const i=Math.max(0,-start),end=Math.min(data.length,t.samples.length-start);
 if(i>=end)return;
 for(let k=i;k<end;k++)t.samples[start+k]=Math.round(Math.min(1,Math.max(-1,data[k]))*32767);
 t.filled=Math.max(t.filled,start+end);
 t.detector.push(data.subarray(i,end),at-epoch+i/t.sr);
 while(t.queue.length&&t.filled/t.sr>=t.queue[0]+.105)t.judge.hit(t.queue.shift()-t.lag);
 t.judge.expire(at-epoch-t.lag-.13);
 t.max=Math.max(t.max,t.detector.peak)
}
function feedback(e,j){
 $('judgement').textContent=grades[e.grade];$('judgement').style.color=inks[e.grade];
 $('offset').textContent=timing(e);
 $('pitchLive').textContent=pitchText(e);
 $('pitchLive').style.color=e.wrong?inks[3]:'#93f6cc';
 $('judgement').textContent=e.wrong?'MISS · 错音':grades[e.grade];
 const el=$('judgement');el.classList.remove('hit');void el.offsetWidth;el.classList.add('hit');
 if(j.combo&&j.combo%10===0){const c=$('comboLive');c.classList.remove('hit');void c.offsetWidth;c.classList.add('hit')}
 $('comboLive').textContent=j.combo;
 $('pointsLive').textContent=Math.round(j.points*100/j.events.length);
}
function timing(e){return e.ms===null?'漏弹':Math.abs(e.ms)<=20?'正拍':(e.ms<0?'EARLY ':'LATE ')+Math.abs(e.ms)+' ms'}
function practiceFrame(){
 const t=take;if(!t||!t.started)return;
 $('level').value=Math.min(1,t.detector.peak*10);
 const now=ctx.currentTime-epoch;
 if(now>1&&t.filled===0){$('judgement').textContent='收音中断';$('pitchLive').textContent='请检查麦克风权限'}else if(now>1&&t.max<.0015)$('offset').textContent='未检测到琴声';
 while(t.nextBar*6<=t.end&&now>=(elapsed(t.nextBar*6)-elapsed(t.start))){
  const b=t.nextBar++;
  const events=t.judge.events.filter(e=>e.bar===b);if(events.some(e=>e.grade===null)){t.nextBar--;break}
  if(t.start<=(b-1)*6&&events.length&&events.every(e=>e.grade!==null&&e.grade<3)){
   const el=$('reward');el.textContent='✓ 第 '+b+' 小节全中';el.className='';void el.offsetWidth;el.className='pop'
  }
 }
}
$('goRecord').onclick=async()=>{
 if(opening)return;
 const start=+$('scope').dataset.start,end=high(),lag=+$('lag').value/1000;
 const events=N.filter(([n])=>n>=start&&n<end).map(([n,notes])=>{
  const i=idx(N,n),solo=notes.length===1&&!action(n)&&!link(i-1);
  return {bar:1+Math.floor(n/6),slot:n,time:elapsed(n)-elapsed(start),target:solo?tuning[notes[0][0]]+notes[0][1]+2:null}
 });
 if(!events.length){$('micError').textContent='这段没有拨弦点，请扩大范围。';return}
 const token=++micRequest;
 let t;opening=true;$('goRecord').disabled=true;$('micError').textContent='正在连接麦克风…';
 try{
  if(!navigator.mediaDevices?.getUserMedia)throw Error('此环境无法访问麦克风，请用支持收音的浏览器打开 HTTPS 页面或本机预览。');
  ctx??=new AudioContext();const resume=ctx.resume();
  const stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
  t={stream,start,end,lag,sr:ctx.sampleRate,oldTimes:abTimes,max:0,filled:0,nextBar:Math.floor(start/6)+1};
  await resume;
  if(token!==micRequest||document.hidden){release(t);return}
  t.mic=ctx.createMediaStreamSource(stream);
  t.samples=new Int16Array(Math.ceil((elapsed(end)-elapsed(start))*t.sr));
  t.marks=new Map();t.queue=[];
  t.judge=new Judge(events,(e,j)=>{t.marks.set(e.slot,inks[e.grade]);e.flashAt=ctx.currentTime;feedback(e,j)},(e,ms)=>assess(t,e,ms));
  t.detector=new AttackDetector(t.sr,at=>t.queue.push(at));
  try{
   if(!loadedInput){await ctx.audioWorklet.addModule(asset('capture.js'));loadedInput=true}
   t.input=new AudioWorkletNode(ctx,'practice-input',{outputChannelCount:[1]});
   t.input.port.onmessage=({data})=>acceptBlock(t,data.data,data.at)
  }catch{
   t.input=ctx.createScriptProcessor(1024,1,1);
   t.input.onaudioprocess=e=>{const x=e.inputBuffer.getChannelData(0);acceptBlock(t,x,ctx.currentTime-x.length/t.sr)}
  }
  if(token!==micRequest||document.hidden){release(t);return}
  t.mic.connect(t.input);t.input.connect(ctx.destination);
  stream.getAudioTracks()[0].onended=()=>{if(take===t)pause()};
  try{localStorage.setItem('practice.lag',String(lag*1000))}catch{}
  prepare();pass=1;jump(start);
  if(loop>=0)abTimes=1;
  take=t;lockPractice(true);$('level').value=0;
  $('pointsLive').textContent=$('comboLive').textContent='0';
  $('pitchLive').textContent='等待拨弦';$('judgement').textContent='准备';$('judgement').style.color='#82f0ce';$('offset').textContent='';
  $('studio').close();beginPlayback(delay)
 }catch(err){
  if(t)release(t);
  if(take===t&&t){take=null;abTimes=t.oldTimes;lockPractice(false);pause()}
  if(token===micRequest){
   if(!$('studio').open)$('studio').showModal();
   $('micError').textContent=err.name==='NotAllowedError'?'麦克风未获允许，请在浏览器的网站设置中允许麦克风，或使用 Safari 直接打开。':err.name==='NotFoundError'?'没有找到麦克风，请检查输入设备。':'无法开始录音。'+err.message
  }
 }finally{if(token===micRequest){opening=false;$('goRecord').disabled=false}}
};
$('finish').onclick=()=>pause();
function waveFile(data,sr){
 const header=new ArrayBuffer(44),v=new DataView(header);
 const str=(i,s)=>[...s].forEach((c,k)=>v.setUint8(i+k,c.charCodeAt(0)));
 str(0,'RIFF');str(8,'WAVEfmt ');str(36,'data');
 for(const [i,n] of [[4,data.byteLength+36],[16,16],[24,sr],[28,sr*2],[40,data.byteLength]])v.setUint32(i,n,true);
 for(const [i,n] of [[20,1],[22,1],[32,2],[34,16]])v.setUint16(i,n,true);
 return new Blob([header,data],{type:'audio/wav'})
}
function finishTake(){
 const t=take;if(!t)return;
 take=null;release(t);abTimes=t.oldTimes;lockPractice(false);
 if(!t.started)return;
 const dur=Math.min(elapsed(t.end)-elapsed(t.start),Math.max(0,ctx.currentTime-epoch));
 if(!t.filled||dur<.12){
  $('record').onclick();$('micError').textContent='没有收到有效录音，原有复盘已保留。请检查麦克风。';return
 }
 const complete=pos>=t.end-.00001,j=t.judge;
 for(const at of t.queue)j.hit(at-t.lag);
 if(complete)j.expire(Infinity);else j.expire(dur-t.lag);
 const events=j.events.filter(e=>e.grade!==null);
 const full=complete&&t.max>=.0015&&t.start===0&&t.end===slots&&t.filled/t.sr>=dur-.1;
 const score=Math.round(j.points*100/Math.max(events.length,1));
 let progress={count:0,best:0};
 try{
  let key='chengdu.pitch.85.'+mapClock.key;
  progress=JSON.parse(localStorage.getItem(key)||'null')||progress;
  if(full){progress.count++;progress.best=Math.max(score,progress.best);localStorage.setItem(key,JSON.stringify(progress))}
 }catch{}
 const clip=waveFile(t.samples.subarray(0,Math.round(dur*t.sr)),t.sr);
 const result={clip,rate,speeds:mapClock.speeds,segmented,score,events,full,complete,progress,combo:j.best,dur,start:t.start,end:Math.min(t.end,mapClock.slot(elapsed(t.start)+dur)),date:Date.now(),silent:t.max<.0015};
 lastTake=result;storageMsg='正在保存到本机…';$('history').hidden=false;
 showReport();
 localTake('write',result).then(()=>storeMessage(result,'已保存在本机 · 仅保留最近一次录音')).catch(()=>storeMessage(result,'本机存储不可用，请在关闭页面前下载录音。'))
}
function storeMessage(result,msg){if(lastTake===result){storageMsg=msg;$('storageNote').textContent=msg}}
const player=$('reviewAudio');
function openBar(index,play=false){
 const r=lastTake,b=barList[index];if(!r||!b)return;
 if(chosen!==index){
  chosen=index;
  const buttons=$('strip').children;
  for(let i=0;i<buttons.length;i++)buttons[i].className=i===index?'selected':'';
  const btn=buttons[index];$('strip').scrollLeft=btn.offsetLeft-$('strip').offsetLeft-$('strip').clientWidth/2+btn.clientWidth/2;
  $('spotTitle').textContent='第 '+b.bar+' 小节 · 点判定回听';
  $('detail').innerHTML='';
  for(const e of b.notes){
   const el=document.createElement('button');el.style.setProperty('--color',inks[e.grade]);
   el.innerHTML=grades[e.grade]+'<span>'+timing(e)+'</span>'+(r.speeds?'<span>'+pitchText(e)+'</span>':'');if(e.wrong)el.classList.add('bad');
   el.onclick=()=>{player.currentTime=Math.max(b.time,e.time-.12);player.play()};$('detail').append(el)
  }
 }
 if(play){player.currentTime=b.time;player.play()}
}
function follow(){
 if(!lastTake||chosen<0)return;
 const t=player.currentTime;
 if($('repeatBar').checked&&t>=barList[chosen].end-.005){player.currentTime=barList[chosen].time;return}
 const idx=barList.findLastIndex(b=>b.time<=t+.001);
 if(idx>=0)openBar(idx);
 $('position').textContent=clock(t)+' / '+clock(lastTake.dur);
 const k=barList[chosen].notes.findLastIndex(e=>t>=e.time);
 Array.from($('detail').children).forEach((btn,i)=>btn.classList.toggle('selected',i===k))
}
let followFrame;
player.onplay=()=>{cancelAnimationFrame(followFrame);function step(){follow();if(!player.paused)followFrame=requestAnimationFrame(step)}step()};
player.onseeked=follow;
player.onended=()=>{if($('repeatBar').checked)openBar(chosen,true)};
function showReport(){
 const r=lastTake;if(!r)return;
 const {score,events,full,combo,progress}=r;
 const plan=tempoMap(r.speeds||parts.map(()=>r.rate)),from=plan.at(r.start);
 const eligible=events.filter(e=>e.target!=null&&e.ms!==null),wrong=eligible.filter(e=>e.wrong),ok=eligible.filter(e=>e.pitch==='音准正确');
 $('pitchSummary').textContent=r.speeds?'单音正确 '+ok.length+' 次 · 错音 '+wrong.length+' 次 · 待确认 '+(eligible.length-ok.length-wrong.length)+' 次':'旧版录音 · 仅节奏评分';
 $('errors').innerHTML='';
 for(const e of wrong){
  const btn=document.createElement('button');btn.textContent='第 '+e.bar+' 小节 · '+pitchText(e);
  btn.onclick=()=>{openBar(barList.findIndex(b=>b.bar===e.bar));player.currentTime=Math.max(0,e.time-.12);player.play()};
  $('errors').append(btn)
 }
 const level=score>=9500?'精通':score>=8500?'熟练':score>=7000?'进阶':'练习中';
 $('reportTitle').textContent=full?'单曲熟练度 · '+level:r.complete?'片段结算':'本次练习 · 提前结束';
 $('takeMeta').textContent='成都 · '+speedLabel(plan.speeds)+' · '+new Date(r.date).toLocaleString('zh-CN')+' · '+(full?'同速完整演奏 '+progress.count+' 次，最佳 '+progress.best+' 分':'不计入整曲纪录');
 const counts=grades.map((_,i)=>events.filter(e=>e.grade===i).length);
 const pct=events.length?Math.round(100*(1-counts[3]/events.length)):0;
 $('stats').innerHTML=[[score,'得分 / 万分'],[pct+'%','命中率'],[combo,'最高连击'],[events.length,'判定次数']].map(([n,s])=>'<div><b>'+n+'</b>'+s+'</div>').join('');
 $('breakdown').innerHTML=grades.map((g,i)=>'<b>'+g+'<br>'+counts[i]+'</b>').join('');
 const early=events.filter(e=>e.ms< -20).length,late=events.filter(e=>e.ms>20).length;
 barList=[];$('strip').innerHTML='';
 for(let bar=Math.floor(r.start/6)+1;bar<=Math.ceil(r.end/6);bar++){
  const notes=events.filter(e=>e.bar===bar),time=Math.max(0,plan.at((bar-1)*6)-from);
  if(time>=r.dur)break;
  const i=barList.length;
  barList.push({bar,notes,time,end:Math.min(r.dur,plan.at(bar*6)-from),loss:notes.reduce((s,e)=>s+[0,20,50,100][e.grade],0)});
  const btn=document.createElement('button');btn.textContent=bar;btn.title='回听第 '+bar+' 小节';
  btn.style.setProperty('--color',notes.length?inks[Math.max(...notes.map(e=>e.grade))]:'#bbc5c9');
  btn.onclick=()=>openBar(i,true);$('strip').append(btn)
 }
 const weak=barList.reduce((a,b)=>b.loss>a.loss?b:a);
 $('advice').textContent=r.silent?'录音电平很低，请检查麦克风和吉他距离。':'提前 '+early+' 次 · 落后 '+late+' 次。'+(weak.loss?'建议先回听第 '+weak.bar+' 小节。':'按小节编号回听演奏。');
 $('storageNote').textContent=storageMsg||'本机录音 · 仅保留最近一次';
 $('repeatBar').checked=false;chosen=-1;
 if(reviewURL)URL.revokeObjectURL(reviewURL);
 reviewURL=URL.createObjectURL(r.clip);player.src=$('downloadTake').href=reviewURL;
 $('position').textContent='0:00 / '+clock(r.dur);
 $('retryBar').disabled=!pcm;
 $('review').showModal();openBar(0)
}
$('history').onclick=()=>{if(!take){cancelRequest();$('studio').close();pause();showReport()}};
$('review').onclose=()=>{player.pause();cancelAnimationFrame(followFrame);player.removeAttribute('src');player.load();URL.revokeObjectURL(reviewURL);reviewURL=null;chosen=-1};
$('closeReview').onclick=()=>$('review').close();
$('erase').onclick=async()=>{
 if(!confirm('删除最近一次录音及复盘？单曲最佳分数会保留。'))return;
 try{await localTake('delete')}catch{if(await dbReady){$('storageNote').textContent='删除失败，请重试';return}}
 lastTake=null;$('history').hidden=true;$('review').close()
};
$('retryBar').onclick=()=>{
 const bar=barList[chosen].bar,r=lastTake;
 $('review').close();player.pause();segmented=!!r.segmented;rate=r.rate;if(segmented)sectionRates=r.speeds.slice();refreshMap();
 abA=(bar-1)*6;abB=abA+6;abTimes=0;loop=6;pass=1;layout();jump(abA);toggle()
};


initSpeed();refreshMap();updateMix();draw();loadRecording()

 window.addEventListener('resize',draw)
 window.addEventListener('keydown',keyDown)
 window.addEventListener('pagehide',leave)
 document.addEventListener('visibilitychange',onVisible)
 const resize=new ResizeObserver(draw)
 resize.observe(cv)
 return {pause:leave,dispose(){
  leave();resize.disconnect();ctx?.close()
  window.removeEventListener('keydown',keyDown)
  window.removeEventListener('pagehide',leave)
  window.removeEventListener('resize',draw)
  document.removeEventListener('visibilitychange',onVisible)
 }}
}
