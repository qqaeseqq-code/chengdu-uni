import {barCount,slots} from './score.js'
// Use full bars on phones, retain the authored phrase breaks on wider screens.
export function pageRanges(width, lo=0, hi=slots){
 const step=width<305?1:width<525?2:width<670?3:4
 const cuts=step===4?[4,9,13,17,21,26,30,34,38,42,46,50,54,59,63,67,71,76,80]:
   Array.from({length:Math.floor(barCount/step)},(_,i)=>(i+1)*step)
 const bounds=[lo,...cuts.map(q=>q*6).filter(t=>t>lo&&t<hi),hi]
 if(bounds.length>2&&bounds[1]-lo<5)bounds.splice(1,1)
 if(bounds.length>2&&hi-bounds.at(-2)<5)bounds.splice(-2,1)
 return bounds.slice(0,-1).map((start,i)=>({start,end:bounds[i+1]}))
}
