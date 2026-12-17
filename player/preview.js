// Effects only. No mic, transport writes, Judge, or saved takes.
export function createPreview($,position,render){
 const buttons=Array.from($('simBar').querySelectorAll('[data-grade]'))
 let enabled=false,grade=0,last=-1,raf=0,events=[],combo=0,expires=0
 function reset(){
  cancelAnimationFrame(raf);events=[];last=-1;combo=0
  $('simCount').textContent='0'
 }
 function show(value){
  enabled=value
  $('simBar').hidden=!enabled
  $('simulate').setAttribute('aria-pressed',String(value))
  reset()
  if(enabled)manual(grade)
  else render()
 }
 function fire(note,now){
  if(!note)return
  const rate=$('simSlow').checked?0.35:1
  events=events.filter(e=>e.slot!==note[0]&&now<e.end).slice(-4)
  expires=now+360/rate
  events.push({slot:note[0],notes:note[1],grade,at:now,end:expires,rate})
  combo=grade===3?0:combo+1
  $('simCount').textContent=combo
  const label=$('simLabel')
  label.textContent=buttons[grade].textContent
  label.style.color=buttons[grade].style.color
  label.classList.remove('hit');void label.offsetWidth;label.classList.add('hit')
 }
 function manual(index){
  grade=index
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===grade)))
  cancelAnimationFrame(raf)
  const {notes,pos,start,end}=position()
  const closest=notes.filter(([t])=>t>=start&&t<end).sort((a,b)=>Math.abs(a[0]-pos)-Math.abs(b[0]-pos))[0]
  fire(closest,performance.now())
  function tick(){
   if(!enabled||position().playing)return
   render()
   if(performance.now()<expires)raf=requestAnimationFrame(tick)
  }
  tick()
 }
 $('simulate').onclick=()=>show(!enabled)
 $('endSim').onclick=()=>show(false)
 buttons.forEach((b,i)=>b.onclick=()=>manual(i))
 $('simSlow').onchange=()=>manual(grade)
 return {reset,clearEffects(){events=[];cancelAnimationFrame(raf)},close(){if(enabled)show(false)},advance(note){
  if(!enabled||!note||note[0]===last)return
  last=note[0];fire(note,performance.now())
 },paint(start,end,paintNote){
  if(!enabled)return
  const now=performance.now()
  for(const e of events)if(e.slot>=start&&e.slot<end&&now<e.end)
   paintNote(e.slot,e.notes,e.grade,(now-e.at)*e.rate/1000)
 }}
}
