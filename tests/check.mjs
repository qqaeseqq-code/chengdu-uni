import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import song from '../player/score.js'
import {Judge,estimate,tuning,assess,noteHz} from '../player/analysis.js'
import {burst} from '../player/effects.js'
assert.equal(song[0].length,509)
assert.equal(readFileSync(new URL('../static/performance-grid.wav',import.meta.url)).length,44+Math.round(408*20/60.69*24000)*4)
for(const [ms,grade] of [[0,0],[45,0],[46,1],[90,1],[91,2],[139,2],[141,3]]){
 for(const sign of [-1,1]){
 const j=new Judge([{time:1}],()=>{})
 j.hit(1+sign*ms/1000);j.expire(2)
 assert.equal(j.events[0].grade,grade)
 }
}
for(const sr of [44100,48000]){
 for(const target of [...tuning,69]){
 const samples=Int16Array.from({length:sr*.25},(_,k)=>k<sr*.1?0:Math.round(9000*Math.sin(2*Math.PI*k*noteHz(target)/sr)))
 assert.ok(Math.abs(estimate(samples.subarray(Math.ceil(sr*.11)),sr,32768).midi-target)<.1)
 const e={target,time:.1}
 assess({samples,filled:samples.length,sr,lag:0},e,0)
 assert.equal(e.pitch,'音准正确')
 }
}
globalThis.window={matchMedia:()=>({matches:false})}
const ctx=new Proxy({globalAlpha:1},{get:(o,k)=>o[k]??((...a)=>assert.ok(a.every(Number.isFinite)))})
for(const grade of [0,1,2,3])for(const t of [0,.06,.12,.2,.32])burst(ctx,20,30,16,[[0,3],[5,3]],'',grade,'gold',t)
console.log('PASS score, WAV, timing, pitch, effect geometry')

import {pageRanges} from '../player/pages.js'
import {markup} from '../player/layout.js'
const header=markup.split('</header>')[0]
assert.deepEqual([...header.matchAll(/<button [^>]*>(.*?)<\/button>/g)].map(m=>m[1]),['速度设置','录音评分'])
assert.ok(!header.includes('<select'))
for(const [width,bars] of [[290,1],[377,2],[550,3],[705,4],[1200,4]]){
 assert.equal(pageRanges(width)[0].end,bars*6)
 for(const [lo,hi] of [[0,510],[17,147],[150,151],[292,510]]){
  const pages=pageRanges(width,lo,hi)
  assert.equal(pages[0].start,lo);assert.equal(pages.at(-1).end,hi)
  assert.ok(pages.every((p,i)=>p.start<p.end&&(!i||pages[i-1].end===p.start)))
 }
}
console.log('PASS header, portrait/landscape ranges, loops')

import {expandRecording} from '../player/media.js'
import {barCount,slots,starts,fx,forms,printed} from '../player/score.js'
assert.equal(barCount,85)
assert.equal(slots,510)
const [notes,chords,lyrics]=song
const slice=(events,bar,count=1)=>events.filter(([t])=>t>=(bar-1)*6&&t<(bar-1+count)*6).map(([t,...v])=>[t-(bar-1)*6,...v])
for(const list of song)assert.ok(list.every(([t],i)=>t>=0&&t<slots&&(!i||t>list[i-1][0])))
const expected=[
 'C Am Fmaj7 C C Am Fmaj7 C C C Em F G C Em F G Em',
 'Am F/G C Em Am F/G C C C Em F G C Em F G Em Am F/G C Em F/G C C7',
 'C Am F/G C C Am F/G C F/G C F/G C Dm Dm Dm G G',
 'C Am F/G C C Am F/G C F/G C F/G C Dm Dm Dm G G',
 'C Am Fmaj7 C C Am Fmaj7 C C'
].join(' ').split(' ')
for(let b=1;b<=85;b++){
 assert.deepEqual(slice(chords,b),expected[b-1].split('/').map((ch,i)=>[i*3,ch]),'bar '+b)
 assert.ok(slice(notes,b).length>0)
}
assert.equal(forms.F,'133211');assert.equal(forms.Dm,'xx0231')
for(const a of [notes,chords]){
 assert.deepEqual(slice(a,1,8),slice(a,77,8))
 assert.deepEqual(slice(a,43,17),slice(a,60,17))
 assert.deepEqual(slice(a,10,12),slice(a,27,12))
}
assert.deepEqual(slice(lyrics,43,16),slice(lyrics,60,16))
assert.deepEqual(slice(lyrics,59),[[5,'和']]);assert.deepEqual(slice(lyrics,76),[])
assert.deepEqual(slice(lyrics,39),[[0,'都'],[4,'带'],[5,'不']])
for(const bar of [58,75]){
 assert.deepEqual(slice(notes,bar).slice(3).map(e=>e[1][0]),[[0,5],[0,3],[0,0]])
 assert.ok(printed.has(((bar-1)*6+3)*6))
}
assert.equal(fx[153],'拍')
assert.deepEqual(slice(notes,26).at(-1),[3,[]])
for(const bar of [59,76])assert.equal(slice(notes,bar).filter(([t])=>fx[(bar-1)*6+t]==='琶').length,6)
for(const [i,[t,v]] of notes.entries()){
 assert.ok(v.every(([j,f])=>j>=0&&j<6&&f>=0&&f<=5))
 if(['H','S','P'].includes(fx[t]))assert.equal(v.at(-1)[0],notes[i+1][1][0][0])
}
const wav=readFileSync(new URL('../static/performance-grid.wav',import.meta.url))
const pcm=expandRecording(wav.buffer.slice(wav.byteOffset,wav.byteOffset+wav.length),24000,20/60.69,starts)
const frame=t=>Math.round(t*24000*20/60.69)
for(const [channel,track] of pcm.entries()){
 assert.equal(track.length,frame(510))
 const offset=frame(510)-frame(408)
 for(let i=frame(353);i<frame(456);i+=239)assert.equal(track[i],Math.fround(wav.readInt16LE(44+4*(i-offset)+channel*2)/(channel?24576:32768)))
 assert.ok(track.every(Number.isFinite))
}
console.log('PASS 85 bars, 2 choruses, tab, lyrics, techniques, dual-channel audio',pcm[0].length/24000)
