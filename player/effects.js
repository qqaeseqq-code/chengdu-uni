// Score-time anchors stay attached to each string while the playhead advances.
export function burst(g,x,top,dy,notes,tech,grade,color,age){
 const p=age/[.34,.26,.17,.16][grade]
 if(!(p>=0 && p<1)||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const ease=1-(1-p)**3, alpha=g.globalAlpha*(1-p*p)
 const sweep=['↑','↓','琶'].includes(tech)
 const strings=sweep?[tech==='↑'?5*ease:5*(1-ease)]:notes.length?notes.map(n=>n[0]):[2.5]
 for(const j of strings){
  g.save()
  g.translate(x,top+j*dy)
  g.fillStyle=g.strokeStyle=color
  const size=Math.min(dy,28)*(strings.length>1?.66:1)
  const r=size*(.42+ease*(grade===0?.78:.48))
  g.globalAlpha=alpha*.22
  g.beginPath();g.arc(0,0,size*.58*(1-p),0,Math.PI*2);g.fill()
  g.globalAlpha=alpha
  g.lineWidth=1.6
  g.rotate(.35+ease*1.2)
  if(grade<2){
   for(let i=0;i<2;i++){
    g.beginPath();g.arc(0,0,r*.87,i*Math.PI,i*Math.PI+2.23);g.stroke()
   }
   g.globalAlpha=alpha*.6
   g.lineWidth=1
   g.strokeRect(-r,-r,r*2,r*2)
   if(grade===0){
    g.rotate(Math.PI/4-p*.48)
    g.strokeRect(-r*.84,-r*.84,r*1.68,r*1.68)
   }
   g.rotate(-ease*1.2)
   g.globalAlpha=alpha
   for(let i=0;i<(grade===0?4:2);i++){
    const angle=i*(grade===0?1.57:3.14)+.15
    const travel=r*(1.15+ease*.58+i*.09),d=size*.22*(1-p)
    g.fillRect(Math.cos(angle)*travel-d/2,Math.sin(angle)*travel-d/2,d,d)
   }
  }else{
   g.beginPath();g.arc(0,0,grade===3?size*.55:r,0,Math.PI*2);g.stroke()
  }
  g.restore()
 }
}
